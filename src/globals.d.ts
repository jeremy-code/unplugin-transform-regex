declare module "babel-plugin-transform-regex" {
  import type { PluginObject } from "@babel/core";

  export default function (
    api: Pick<typeof import("@babel/core"), "types">,
  ): PluginObject;
}
