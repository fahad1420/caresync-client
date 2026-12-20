if (
  process.env.VERCEL === "1" &&
  (!process.env.API?.startsWith("https://") ||
    new URL(process.env.API).origin !== process.env.API)
)
  throw Error("Set API to the Render HTTPS origin without a trailing slash");
const isolated = process.env.CARESYNC_TEST === "1";
export default {
  devIndicators: false,
  distDir: isolated ? ".next-test" : ".next",
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination:
          (isolated
            ? "http://localhost:4410"
            : process.env.API || "http://localhost:4000") + "/api/:path*",
      },
    ];
  },
};
