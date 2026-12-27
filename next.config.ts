export default {
  devIndicators: false,
  env: { NEXT_PUBLIC_BROWSER_DEMO: process.env.VERCEL === "1" ? "1" : "0" },
};
