import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    chunkSizeWarningLimit: 500,
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router-dom"],
          "motion-vendor": ["framer-motion"],
          "firebase-vendor": ["firebase/app", "firebase/firestore"],
          "ui-vendor": [
            "@radix-ui/react-dialog",
            "lucide-react",
            "react-icons/fc",
            "sonner",
            "axios",
          ],
        },
      },
    },
  },
});
