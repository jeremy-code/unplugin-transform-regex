import { MagicString } from "magic-string";
import {
  Visitor,
  parseSync,
  type Node,
  type TaggedTemplateExpression,
} from "oxc-parser";
import type { RegexTagOptions } from "regex";
import type { TransformResult } from "unplugin";

import type { Options } from "../types.js";
import {
  isRegexTaggedTemplateExpression,
  transformTaggedTemplateExpression,
} from "./transformRegexSource.js";
import { getSimpleObject, isObject } from "./utils.js";

const isSimpleOptionsObject = (options: unknown): options is RegexTagOptions =>
  isObject(options) &&
  (("flags" in options && typeof options.flags === "string") ||
    ("force" in options && isObject(options.force)) ||
    ("disable" in options && isObject(options.disable)));

const getSimpleOptionsObject = (node: Node): RegexTagOptions | null => {
  const options = getSimpleObject(node);
  if (isSimpleOptionsObject(options)) {
    return options;
  }
  return null;
};

const getRegexCallArg = (
  node: TaggedTemplateExpression,
): string | RegexTagOptions | null => {
  const args = node.tag.type == "CallExpression" ? node.tag.arguments : [];

  if (args[0] !== undefined) {
    const arg = args[0];
    // This means that template strings and `String.raw` won't count, but since
    // a string implies regex flags and there really isn't any point in using
    // literals for that, this is (hopefully) fine
    const options =
      arg.type === "Literal" && typeof arg.value === "string"
        ? arg.value
        : getSimpleOptionsObject(arg);
    if (options !== null) {
      return options;
    }
  }
  return null;
};

function getRegexOptions(
  callArg: string | RegexTagOptions,
  pluginOptions: Options,
): RegexTagOptions {
  const options: RegexTagOptions =
    typeof callArg === "string" ? { flags: callArg } : callArg;
  // The optimizer doesn't support flag v
  if (pluginOptions.disableUnicodeSets || pluginOptions.optimize) {
    options.disable ??= {};
    options.disable.v = true;
  }
  return options;
}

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

  if (errors.length) {
    throw new AggregateError(errors);
  }

  const magicString = new MagicString(code);

  const optimizer = options.optimize ? await import("regexp-tree") : null;

  new Visitor({
    ImportDeclaration(node) {
      if (options.removeImport && node.source.value === "regex") {
        magicString.remove(node.start, node.end);
      }
    },
    TaggedTemplateExpression(node) {
      if (!isRegexTaggedTemplateExpression(node)) {
        return;
      }

      let regexOptions: string | RegexTagOptions | null = null;

      if (
        node.tag.type === "CallExpression" &&
        node.tag.arguments.length === 1
      ) {
        const callArg = getRegexCallArg(node);
        if (callArg === null) {
          return;
        }
        regexOptions = getRegexOptions(callArg, options);
      } else {
        regexOptions = getRegexOptions({}, options);
      }

      let re = transformTaggedTemplateExpression(node, {
        ...regexOptions,
        subclass: false,
      });

      if (
        re === null ||
        // `transformTaggedTemplateExpression` will only ever output a string
        // when the template function is `String.raw`, which we know is already
        // not true. Hence, this is only to satisify the type checker.
        typeof re === "string"
      ) {
        return;
      }
      if (options.optimize && !regexOptions.force?.v) {
        re = getOptimizedRegex(optimizer, re);
      }
      magicString.overwrite(node.start, node.end, `/${re.source}/${re.flags}`);
    },
  }).visit(program);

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
