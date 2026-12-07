import { transformAsync } from "@babel/core";
import transformRegex from "babel-plugin-transform-regex";
import { createUnplugin, type TransformResult } from "unplugin";

import type { Options } from "./types.js";

export const unplugin = /* #__PURE__ */ createUnplugin<Options | undefined>(
  (options) => ({
    name: "unplugin-regex",
    enforce: "pre",
    async transform(code, id) {
      const result = await transformAsync(code, {
        filename: id,
        babelrc: false,
        configFile: false,
        sourceMaps: true,
        plugins: [
          options !== undefined ? [transformRegex, options] : transformRegex,
        ],
      });

      if (!result || result.code === code || result.code === null) {
        return null;
      }

      return {
        code: result.code,
        map:
          result.map === null ?
            undefined
          : {
              ...result.map,
              sources: result.map.sources.map((source) => source ?? ""),
              sourcesContent:
                result.map.sourcesContent !== undefined ?
                  [...result.map.sourcesContent]
                : undefined,
              names: [...result.map.names],
              file: result.map.file ?? undefined,
            },
      } satisfies TransformResult;
    },
  }),
);

export default unplugin;
