"use client";
import { useEffect, useRef, useState } from "react";
import { api } from "./api";

export function Video({
  appointment,
  doctor,
}: {
  appointment: string;
  doctor: boolean;
}) {
  const [joined, setJoined] = useState(false),
    [status, setStatus] = useState(""),
    [muted, mute] = useState(false),
    [hidden, hide] = useState(false);
  const local = useRef<HTMLVideoElement>(null),
    remote = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!joined) return;
    const id = crypto.randomUUID(),
      path = "video/" + appointment;
    let pc: RTCPeerConnection | undefined,
      stream: MediaStream | undefined,
      closed = false,
      timer: ReturnType<typeof setTimeout>,
      partner: string | undefined;
    function stop() {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      pc?.close();
      stream?.getTracks().forEach((t) => t.stop());
      void api(path, { id, leave: true }).catch(() => {});
    }
    function end(message: string) {
      stop();
      setJoined(false);
      setStatus(message);
    }
    async function signal() {
      if (closed || !pc) return;
      try {
        const sdp =
          pc.iceGatheringState === "complete"
            ? pc.localDescription?.sdp
            : undefined;
        const state = await api(path, {
          id,
          sdp,
          replyTo: doctor ? undefined : partner,
        });
        if (closed) return;
        if (partner && state.remote !== partner)
          return end("The other participant left. Rejoin to reconnect.");
        partner = state.remote;
        if (state.sdp && !pc.remoteDescription) {
          await pc.setRemoteDescription({
            type: doctor ? "answer" : "offer",
            sdp: state.sdp,
          });
          if (!doctor) await pc.setLocalDescription(await pc.createAnswer());
        }
        if (!closed)
          timer = setTimeout(
            signal,
            pc.connectionState === "connected" ? 4000 : 1500,
          );
      } catch {
        if (!closed)
          end(
            "Visit unavailable or already open. Check your connection and retry.",
          );
      }
    }
    async function start() {
      try {
        setStatus("Allow camera and microphone access…");
        await api(path, { id });
        if (closed) return;
        stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            frameRate: { ideal: 24 },
          },
        });
        if (closed) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        local.current!.srcObject = stream;
        const stun = process.env.NEXT_PUBLIC_STUN_URL;
        pc = new RTCPeerConnection({
          iceServers: stun ? [{ urls: stun }] : [],
        });
        pc.ontrack = (e) => {
          const player = remote.current;
          if (!player) return;
          if (player.srcObject !== e.streams[0])
            player.srcObject = e.streams[0];
          void player.play().catch(() => {
            player.controls = true;
            setStatus("Press play to start incoming video.");
          });
        };
        pc.onconnectionstatechange = () => {
          if (closed) return;
          if (pc?.connectionState === "failed")
            end("Network blocked the call. Try a different network.");
          else if (pc)
            setStatus(
              pc.connectionState === "connected"
                ? "Video connected"
                : "Connecting…",
            );
        };
        for (const track of stream.getTracks()) pc.addTrack(track, stream);
        if (doctor) await pc.setLocalDescription(await pc.createOffer());
        setStatus("Waiting for the other participant…");
        await signal();
      } catch {
        if (!closed)
          end(
            "Unable to join. Check visit access, camera, microphone and HTTPS.",
          );
      }
    }
    void start();
    window.addEventListener("pagehide", stop);
    return () => {
      window.removeEventListener("pagehide", stop);
      stop();
    };
  }, [appointment, doctor, joined]);
  function toggle(kind: "audio" | "video") {
    const stream = local.current?.srcObject as MediaStream | null;
    if (!stream) return;
    for (const t of stream.getTracks().filter((t) => t.kind === kind)) {
      t.enabled = !t.enabled;
      if (kind === "audio") mute(!t.enabled);
      else hide(!t.enabled);
    }
  }
  return (
    <div className="stack">
      <p role="status">{status}</p>
      {joined ? (
        <>
          <div className="tiles">
            <video
              className="w-full bg-black rounded-xl"
              aria-label="Other participant"
              controls
              autoPlay
              playsInline
              ref={remote}
            />
            <video
              className="w-full bg-black rounded-xl"
              aria-label="My camera"
              muted
              autoPlay
              playsInline
              ref={local}
            />
          </div>
          <div className="row">
            <button onClick={() => toggle("audio")}>
              {muted ? "Unmute" : "Mute"}
            </button>
            <button onClick={() => toggle("video")}>
              {hidden ? "Start camera" : "Stop camera"}
            </button>
            <button
              onClick={() => {
                setJoined(false);
                setStatus("Call ended");
              }}
            >
              Leave video
            </button>
          </div>
        </>
      ) : (
        <>
          <p>
            Direct video shares network information with the other participant.
            Keep personal health information private.
          </p>
          <button
            onClick={() => {
              mute(false);
              hide(false);
              setJoined(true);
            }}
          >
            Join video
          </button>
        </>
      )}
    </div>
  );
}
