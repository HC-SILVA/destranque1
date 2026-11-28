import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// Configuração principal do Vite
export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173, // porta padrão do servidor de desenvolvimento
        open: true, // abre automaticamente o navegador
        proxy: {
            "/api": {
                target: "http://localhost:4000",
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/api/, ""),
            },
        },
    },
    build: {
        outDir: "dist", // pasta de saída do build
        sourcemap: false,
    },
    resolve: {
        extensions: [".tsx", ".ts", ".jsx", ".js", ".mts", ".mjs", ".json"],
        alias: {
            "@": "/src", // permite importar arquivos com "@/caminho"
        },
    },
});
