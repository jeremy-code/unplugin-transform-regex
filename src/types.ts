interface Options {
  /** Remove imports from `regex` after transforming the file. */
  removeImport?: boolean;

  /** Disable the implicit Unicode Sets (`v`) flag for transformed expressions. */
  disableUnicodeSets?: boolean;

  /** Add this comment at the beginning of processed files. */
  headerComment?: string;

  /** Apply the experimental regexp-tree optimization to generated expressions. */
  optimize?: boolean;
}

export type { Options };
