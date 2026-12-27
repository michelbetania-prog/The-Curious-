export default {
  devIndicators: false,
  allowedDevOrigins: process.env.CODEX_PREVIEW_HOST
    ? [process.env.CODEX_PREVIEW_HOST]
    : [],
  env: { NEXT_PUBLIC_BROWSER_DEMO: process.env.VERCEL === "1" ? "1" : "0" },
};
