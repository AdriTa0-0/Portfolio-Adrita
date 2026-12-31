import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  server: { host: "0.0.0.0", port: 3000, allowedHosts: true },
  build: { chunkSizeWarningLimit: 1500 },
  resolve: {
    dedupe: ["react", "react-dom", "@tanstack/react-router", "@tanstack/react-start"],
  },
  plugins: [
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    // src/server.ts is the server entry (it wraps SSR errors).
    tanstackStart({ server: { entry: "server" } }),
    // Nitro detects Vercel by itself during deployment.
    nitro(),
    viteReact(),
  ],
});
