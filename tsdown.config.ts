import { defineConfig } from "tsdown";

const tsdownConfig = defineConfig({
  entry: ["./src/*.ts"],
  deps: {
    neverBundle: ["vite", "rollup", "rolldown"],
    onlyBundle: [],
  },
  platform: "neutral",
  target: false,
  treeshake: true,
  minify: "dce-only",
  unbundle: true,
  exports: true,
});

export default tsdownConfig;
