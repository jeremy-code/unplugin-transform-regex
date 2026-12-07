import { transformAsync } from "@babel/core";
import transformRegex from "babel-plugin-transform-regex";
import { createUnplugin } from "unplugin";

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
        map: result.map,
      };
    },
  }),
);

export default unplugin;
