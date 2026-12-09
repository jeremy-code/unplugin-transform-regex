# unplugin-transform-regex

[github-actions]: https://www.github.com/jeremy-code/unplugin-transform-regex/actions/workflows/ci.yml
[github-actions-badge]: https://www.github.com/jeremy-code/unplugin-transform-regex/actions/workflows/ci.yml/badge.svg
[license-badge]: https://img.shields.io/github/license/jeremy-code/unplugin-transform-regex
[npm-version-badge]: https://img.shields.io/npm/v/unplugin-transform-regex
[npm-package]: https://www.npmjs.com/package/unplugin-transform-regex

[![GitHub Actions][github-actions-badge]][github-actions] [![License][license-badge]](LICENSE) [![NPM version][npm-version-badge]][npm-package]

Compile regexes using [Regex+](https://github.com/slevithan/regex) (`regex` on npm) into native JavaScript `RegExp`s with unplugin. Equivalent to [babel-plugin-transform-regex](https://github.com/slevithan/babel-plugin-transform-regex).

## Installation

```bash
npm i -D unplugin-transform-regex
```

<details>
<summary>Vite</summary>

```ts
// vite.config.ts
import pluginTransformRegex from "unplugin-transform-regex/vite";

export default defineConfig({
  plugins: [pluginTransformRegex()],
});
```

</details>

<details>
<summary>Rollup</summary>

```ts
// rollup.config.js
import pluginTransformRegex from "unplugin-transform-regex/rollup";

export default {
  plugins: [pluginTransformRegex()],
};
```

</details>

<details>
<summary>Rolldown</summary>

```ts
// rolldown.config.js
import pluginTransformRegex from "unplugin-transform-regex/rolldown";

export default {
  plugins: [pluginTransformRegex()],
};
```

</details>

<details>
<summary>esbuild</summary>

```ts
import { build } from "esbuild";
import pluginTransformRegex from "unplugin-transform-regex/esbuild";

build({
  plugins: [pluginTransformRegex()],
});
```

</details>

<details>
<summary>Webpack</summary>

```js
// webpack.config.js
import pluginTransformRegex from "unplugin-transform-regex/webpack";

export default {
  /* ... */
  plugins: [pluginTransformRegex()],
};
```

</details>

<details>
<summary>Rspack</summary>

```ts
// rspack.config.js
import pluginTransformRegex from "unplugin-transform-regex/rspack";

export default {
  /* ... */
  plugins: [pluginTransformRegex()],
};
```

</details>

## Usage

<!-- [[[cog
from pathlib import Path

import cog

cog.outl(
    f"\n```ts\n"
    f"{"".join(Path("src/types.ts").read_text().splitlines(keepends=True)[:-2])}"
    f"```\n"
)
]]] -->

```ts
interface Options {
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
```

<!-- [[[end]]] -->

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
