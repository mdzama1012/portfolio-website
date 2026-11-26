// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
  },
  fonts: [
    {
      name: "Roboto",
      cssVariable: "--font-roboto",
      provider: fontProviders.google(),
      weights: [400, 700],
      styles: ["normal", "italic"],
    },
    {
      name: "Roboto Mono",
      cssVariable: "--font-roboto-mono",
      provider: fontProviders.google(),
      weights: [400, 700],
      styles: ["normal", "italic"],
    },
    {
      name: "Shantell Sans",
      cssVariable: "--font-shantell-sans",
      provider: fontProviders.google(),
      weights: [400, 700],
      styles: ["normal"],
    },
  ],
});
