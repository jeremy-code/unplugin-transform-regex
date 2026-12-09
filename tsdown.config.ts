import { format, parse } from "node:path";

import { defineConfig } from "tsdown";

const tsdownConfig = defineConfig({
  entry: ["./src/*.ts"],
  deps: {
    neverBundle: ["vite", "rollup", "rolldown"],
    onlyBundle: [],
  },
  platform: "neutral",
  target: "es2024",
  treeshake: true,
  minify: "dce-only",
  unbundle: true,
  publint: true,
  attw: true,
  // Does not support "types" package.json export condition
  // https://github.com/rolldown/tsdown/issues/875
  exports: {
    customExports(exports) {
      return Object.entries(exports).reduce<Record<string, unknown>>(
        (acc, [exportKey, exportedFile]) => {
          const { root, dir, ext, name } = parse(exportedFile);
          acc[exportKey] =
            ext === ".js"
              ? {
                  types: format({ root, dir, name, ext: ".d.ts" }),
                  default: exportedFile,
                }
              : exportedFile;
          return acc;
        },
        {},
      );
    },
  },
});

export default tsdownConfig;
