import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "musab-rashid",
    compatibilityDate: "2026-12-17",
    domains: ["musabrashid.com"],
    workersDev: false,
    previewUrls: true,
    observability: { enabled: true },
  },
});
