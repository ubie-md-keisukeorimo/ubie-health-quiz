import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/ubie-health-quiz/",
  server: {
    port: 5173
  }
});
