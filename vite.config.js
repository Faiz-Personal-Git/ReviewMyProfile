import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { loadEnv } from "vite";

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), "");
    const apiBase = (env.VITE_API_BASE_URL || "http://localhost:5000/api/v1").replace(/\/+$/, "");
    const apiOrigin = new URL(apiBase).origin;
    return {
        plugins: [react(), tailwindcss()],
        server: {
            proxy: {
                "/uploads": { target: apiOrigin, changeOrigin: true },
            },
        },
    };
});
