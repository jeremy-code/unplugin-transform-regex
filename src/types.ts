import type { FilterPattern } from "unplugin";

interface Options {
  /**
   * @default [/\.[cm]?[jt]sx?$/]
   */
  include?: FilterPattern;
  /**
   * @default [/node_modules/]
   */
  exclude?: FilterPattern;
  /**
   * Remove imports from `regex` after transforming the file.
   *
   * This only exists for compatibaility with babel-plugin-transform-regex.
   * Prefer using a bundler with dead code elimination.
   */
  removeImport?: boolean;
  /**
   * Disable the implicit Unicode Sets (`v`) flag for transformed expressions.
   */
  disableUnicodeSets?: boolean;
  /**
   * Add this comment at the beginning of processed files.
   */
  headerComment?: string;
  /**
   * Apply the experimental regexp-tree optimization to generated expressions.
   */
  optimize?: boolean;
}

export type { Options };
