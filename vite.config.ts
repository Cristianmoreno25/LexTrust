import { resolve } from "path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        login: resolve(__dirname, "index.html"),
        register: resolve(__dirname, "register.html"),
        clientPanel: resolve(__dirname, "dashboard.html"),
        chat: resolve(__dirname, "chat.html"),
        glossary: resolve(__dirname, "glossary.html"),
        lawyerPanel: resolve(__dirname, "lawyer-dashboard.html")
      }
    }
  }
});
