import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    types: "src/types.ts",
  },
  format: ["esm"],
  target: "es2023",
  outDir: "dist",
  dts: true,
  clean: true,
  splitting: false,
});
