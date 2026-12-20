import { defineConfig, configDefaults } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig(({ mode }) => ({
  base: "/",
  server: { host: "::", port: 8080 },
  preview: { host: "::", port: 8080 },
  plugins: [react()],
  test: { exclude: [...configDefaults.exclude, "EduSolos_projeto/**"] },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
    extensions: [".mjs", ".js", ".ts", ".jsx", ".tsx", ".json"],
  },
  esbuild: { drop: mode === "production" ? ["console", "debugger"] : [] },
  build: {
    target: "es2020",
    sourcemap: mode === "development",
  },
}));
