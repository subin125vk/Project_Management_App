import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],
    // The backend only accepts requests from this port (react.server.url)
    server: { port: 3000, strictPort: true },
    test: { environment: "jsdom", globals: true, setupFiles: "./src/test-setup.js" },
});
