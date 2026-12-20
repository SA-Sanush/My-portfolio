import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const env = (
  globalThis as { process?: { env?: Record<string, string | undefined> } }
).process?.env;

export default defineConfig({
  base: env?.GITHUB_ACTIONS === "true" ? "/My-portfolio/" : "/",
  plugins: [react(), tailwindcss()],
});
