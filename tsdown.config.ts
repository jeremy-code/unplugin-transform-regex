import { defineConfig } from "tsdown";

const tsdownConfig = defineConfig({
  entry: ["./src/*.ts"],
  deps: {
    onlyBundle: [],
  },
  platform: "neutral",
  target: false,
  treeshake: true,
  minify: "dce-only",
  unbundle: true,
  exports: true,
  external: ["vite", "rollup", "rolldown"],
});

export default tsdownConfig;
