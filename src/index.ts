import { createUnplugin, type TransformResult } from "unplugin";

import { transformRegex } from "./core/transform.js";
import type { Options } from "./types.js";

export const unplugin = /* #__PURE__ */ createUnplugin<Options | undefined>(
  (options) => ({
    name: "unplugin-regex",
    enforce: "pre",
    transform: {
      async handler(code, id) {
        try {
          return transformRegex(code, id, options);
        } catch (error) {
          if (error instanceof AggregateError) {
            this.warn(error.message);
            return null;
          }
          throw error;
        }
      },
    },
  }),
);

export default unplugin;
