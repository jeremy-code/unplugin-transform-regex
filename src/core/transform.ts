import { MagicString } from "magic-string";
import { parseSync, type ImportDeclarationSpecifier } from "oxc-parser";
import { ScopeTracker, walk, type ScopeTrackerNode } from "oxc-walker";
import type { TransformResult } from "unplugin";

import type { Options } from "../types.js";
import {
  isRegexTaggedTemplateExpression,
  transformTemplateExpressionOrLiteral,
} from "./transformRegexSource.js";

const isNamedRegexImport = (specifier: ImportDeclarationSpecifier): boolean =>
  specifier.type === "ImportSpecifier" &&
  (specifier.imported.type === "Identifier"
    ? specifier.imported.name === "regex"
    : specifier.imported.value === "regex");

const getOptimizedRegex = (
  optimizer: typeof import("regexp-tree") | null,
  re: RegExp,
): RegExp => {
  if (optimizer === null) {
    return re;
  }
  // https://github.com/slevithan/babel-plugin-transform-regex/blob/97095cd2f86f5ced1690c99eac2a4b9ab4669bb9/src/index.js#L211
  return optimizer
    .optimize(re, [
      // All options: https://github.com/DmitrySoshnikov/regexp-tree/tree/master/src/optimizer
      "charEscapeUnescape",
      "groupSingleCharsToCharClass",
      "removeEmptyGroup", // Incorrectly removes the empty group in e.g. `\0(?:)0`
      "ungroup", // Incorrectly removes the group in e.g. `(?:\0)0`
    ])
    .toRegExp();
};

const transformRegex = async (
  code: string,
  id: string,
  options: Options = {},
): Promise<TransformResult | null> => {
  const { program, errors } = parseSync(id, code);

  if (errors.length > 0) {
    throw new AggregateError(
      errors,
      `Failed to parse ${id}:\n${errors.map((error) => error.message).join("\n")}`,
    );
  }

  const magicString = new MagicString(code);
  const scopeTracker = new ScopeTracker();
  // Cache evaluatedNodes per file
  const evaluatedNodes = new WeakMap<
    ScopeTrackerNode,
    string | number | RegExp | null
  >();
  const optimizer = options.optimize ? await import("regexp-tree") : null;

  walk(program, {
    scopeTracker,
    enter(node) {
      if (node.type === "ImportDeclaration") {
        if (options.removeImport && node.source.value === "regex") {
          magicString.remove(node.start, node.end);
        }
        return;
      }
      if (node.type == "TaggedTemplateExpression") {
        if (!isRegexTaggedTemplateExpression(node)) {
          return;
        }

        // Validate that the "regex" identifier originates from the "regex"
        // package
        const regexDeclaration = scopeTracker.getDeclaration("regex");
        if (!(
          regexDeclaration?.type === "Import" &&
          regexDeclaration.importNode.source.value === "regex" &&
          isNamedRegexImport(regexDeclaration.node)
        )) {
          return;
        }

        let re = transformTemplateExpressionOrLiteral(
          node,
          options,
          scopeTracker,
          evaluatedNodes,
        );

        if (
          re === null ||
          // `transformTaggedTemplateExpression` will only ever output a string
          // when the template function is `String.raw` or it is a bare string
          // literal, which we know is already not true. Hence, this is only to
          // satisify the type checker.
          typeof re === "string"
        ) {
          return;
        }
        // The optimizer doesn't support flag v
        if (options.optimize && !re.unicodeSets) {
          re = getOptimizedRegex(optimizer, re);
        }
        magicString.overwrite(
          node.start,
          node.end,
          `/${re.source}/${re.flags}`,
        );
        this.skip();
        return;
      }
    },
  });

  if (options.headerComment) {
    const comment = `/*\n${options.headerComment}\n*/`;
    if (program.hashbang !== null) {
      magicString.appendLeft(program.hashbang.end, `\n${comment}`);
    } else {
      magicString.prepend(`${comment}\n`);
    }
  }

  if (!magicString.hasChanged()) {
    return null;
  }

  return {
    code: magicString.toString(),
    map: magicString.generateMap({
      source: id,
      includeContent: true,
      hires: "boundary",
    }),
  };
};

export { transformRegex };
