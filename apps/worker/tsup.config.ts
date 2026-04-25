import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  target: "es2023",
  outDir: "dist",
  dts: true,
  clean: true,
  splitting: false,
});
