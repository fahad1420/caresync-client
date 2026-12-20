import assert from "node:assert/strict";
export async function videoTest(browser, patient, password, client) {
  const db = client.db();
  const doctor = await db
    .collection("users")
    .findOne({ email: "doctor@caresync.com" });
  const user = await db
    .collection("users")
    .findOne({ email: "patient@caresync.com" });
  const id = crypto.randomUUID();
  await db.collection("appointments").insertOne({
    id,
    createdAt: new Date(),
    start: new Date(),
    slot: crypto.randomUUID(),
    patient: user.id,
    doctor: doctor.id,
    patientName: user.name,
    doctorName: doctor.name,
    mode: "Online",
    status: "In-Progress",
    verified: true,
    amount: 500,
  });
  const clinician = await browser.newPage();
  await clinician.goto(process.env.WEB + "/login");
  await clinician.waitForTimeout(600);
  await clinician.getByLabel("Email").fill(doctor.email);
  await clinician.getByLabel("Password").fill(password);
  await clinician.getByRole("button", { name: "Sign in" }).click();
  await clinician.waitForURL("**/dashboard/operator");
  await patient.goto(process.env.WEB + "/dashboard/patient");
  for (const page of [clinician, patient]) {
    await page
      .locator("summary")
      .filter({ hasText: "In-Progress" })
      .first()
      .click();
    // Supply deterministic frames in headless Edge. The actual peer connection,
    // signaling and media playback remain browser and application code.
    await page.evaluate(() => {
      const devices = navigator.mediaDevices;
      const capture = devices.getUserMedia.bind(devices);
      devices.getUserMedia = async () => {
        const audio = await capture({ audio: true });
        const canvas = document.createElement("canvas");
        canvas.width = 320;
        canvas.height = 240;
        const ctx = canvas.getContext("2d");
        const stream = canvas.captureStream(15);
        stream.addTrack(audio.getAudioTracks()[0]);
        let n = 0;
        const timer = setInterval(() => {
          if (!stream.active) {
            clearInterval(timer);
            return;
          }
          ctx.fillStyle = "teal";
          ctx.fillRect(0, 0, 320, 240);
          ctx.fillStyle = "white";
          ctx.fillRect(n++ % 300, 90, 20, 20);
        }, 65);
        return stream;
      };
    });
    await page.getByText("Join video", { exact: true }).click();
  }
  for (const page of [patient, clinician]) {
    await page.bringToFront();
    await page
      .waitForFunction(
        () => {
          const v = document.querySelector(
            'video[aria-label="Other participant"]',
          );
          return (
            v?.videoWidth >= 160 &&
            v.currentTime > 0.25 &&
            v.srcObject?.getAudioTracks()[0]?.readyState === "live"
          );
        },
        null,
        { timeout: 16000 },
      )
      .catch(async (e) => {
        for (const p of [patient, clinician])
          console.log(
            await p.locator("p[role=status]").allTextContents(),
            await p
              .locator("video")
              .evaluateAll((vs) => vs.map((v) => [v.videoWidth, v.paused])),
          );
        throw e;
      });
  }
  await patient.getByText("Mute", { exact: true }).click();
  assert.equal(
    await patient
      .locator('video[muted],video[aria-label="My camera"]')
      .last()
      .evaluate((v) => v.srcObject.getAudioTracks()[0].enabled),
    false,
  );
  await patient.getByText("Leave video").click();
  await clinician
    .getByText(/other participant left/)
    .waitFor({ timeout: 10000 });
  console.log(
    "PASS two browser contexts received WebRTC video and audio tracks with synthetic media. Mute and leave passed.",
  );
}
