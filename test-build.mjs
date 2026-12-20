import { execFileSync } from "node:child_process";
execFileSync(
  process.execPath,
  ["node_modules/next/dist/bin/next", "build", "--webpack"],
  {
    env: { ...process.env, CARESYNC_TEST: "1", NEXT_PUBLIC_GOOGLE_ID: "" },
    stdio: "inherit",
  },
);
