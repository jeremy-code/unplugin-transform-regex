import { createUnplugin } from "unplugin";

import { transformRegex } from "./core/transform.js";
import type { Options } from "./types.js";

const unplugin = /* #__PURE__ */ createUnplugin<Options | undefined, false>(
  (options) => ({
    name: "unplugin-transform-regex",
    enforce: "pre",
    transform: {
      filter: {
        id: {
          include: options?.include ?? [/\.[cm]?[jt]sx?$/],
          exclude: options?.exclude ?? [/node_modules/],
        },
        code: {
          include: [/from\s*['"]regex['"]/, /import\(\s*['"]regex['"]\s*\)/],
        },
      },
      async handler(code, id) {
        try {
          return await transformRegex(code, id, options);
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

export { unplugin, type Options };
export default unplugin;
