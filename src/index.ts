import { createUnplugin } from "unplugin";

import { transformRegex } from "./core/transform.js";
import type { Options } from "./types.js";

export const unplugin = /* #__PURE__ */ createUnplugin<Options | undefined>(
  (options) => ({
    name: "unplugin-regex",
    enforce: "pre",
    transform: {
      filter: {
        id: { include: [/\.[cm]?[jt]sx?$/], exclude: [/node_modules/] },
        code: {
          include: [
            /from\s*['"]regex['"]/,
            /import\(\s*['"]regex['"]\s*\)/,
            /require\(\s*['"]regex['"]\s*\)/,
          ],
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

export default unplugin;
