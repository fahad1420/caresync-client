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
