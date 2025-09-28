import { defineNitroConfig } from "nitropack/config";

// https://nitro.build/config
export default defineNitroConfig({
  compatibilityDate: "2025-09-26",
  srcDir: "server",
  imports: {
    exclude: [],
    dirs: ["trpc"],
    presets: [
      {
        from: "h3",
        imports: ["createRouter", "defineEventHandler", "readBody", "getQuery"],
      },
    ],
  },
  publicAssets: [
    {
      dir: "../dist/react",
      maxAge: 60 * 60 * 24 * 365,
    },
  ],
});
