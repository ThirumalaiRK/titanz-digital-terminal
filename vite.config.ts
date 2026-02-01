import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";


import basicSsl from '@vitejs/plugin-basic-ssl';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "0.0.0.0", // Explicit IPv4 binding
    port: 8080,
    // https: true, // Handled by basicSsl plugin
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    basicSsl(),
  ],
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        admin: path.resolve(__dirname, 'admin/index.html'),
      },
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          ui: ['@radix-ui/react-slot', 'class-variance-authority', 'clsx', 'tailwind-merge'],
          gsap: ['gsap'],
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
