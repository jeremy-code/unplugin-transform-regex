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

The plugin attempts to turn any usage of the `regex` import from the `regex` package as a template literal into a native JavaScript `RegExp`. This only works for any interpolated variables that are declared in the same file. If you need support for imported constants, consider a plugin like [comptime](https://github.com/lukeed/comptime).

In other words, when using it as a plugin for Rolldown, it turns this:

<!-- [[[cog
from pathlib import Path

import cog

cog.outl(
    f"\n```ts\n"
    f"{"".join(Path("test/fixtures/example.ts").read_text())}"
    f"```\n"
)

cog.outl("into this:")

cog.outl(
    f"\n```ts\n"
    f"{"".join(Path("test/__file_snapshots__/example.ts").read_text())}"
    f"```\n"
)
]]] -->

```ts
import { regex } from "regex";

const yearRegex = /\d{4}(?:\d{2})?/;
const monthRegex = /\d{2}/;
const dayRegex = /\d{2}/;
const dateRegex = regex`${yearRegex}-${monthRegex}-${dayRegex}`;
const dateTimeRegex = regex`
  # Year may be 4 or 6 digits
  ${dateRegex}
  T
  # Seconds is optional
  \d{2}:\d{2}(?::\d{2})?
  Z
`;
export { dateRegex, dateTimeRegex };
```

into this:

```ts
const dateRegex = /(?:\d{4}(?:\d{2})?)-(?:\d{2})-(?:\d{2})/v;
const dateTimeRegex =
  /(?:\d{4}(?:\d{2})?)-(?:\d{2})-(?:\d{2})T\d{2}:\d{2}(?::\d{2})?(?:)Z/v;
export { dateRegex, dateTimeRegex };
```

<!-- [[[end]]] -->

The plugin accepts the following options:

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
```

<!-- [[[end]]] -->

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
