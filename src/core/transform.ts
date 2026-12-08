import { MagicString } from "magic-string";
import {
  Visitor,
  parseSync,
  type Node,
  type TaggedTemplateExpression,
} from "oxc-parser";
import { regex, type RegexTagOptions } from "regex";
import type { TransformResult } from "unplugin";

import type { Options } from "../types.js";
import { getNonDynamicString, getSimpleObject, isObject } from "./utils.js";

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
    const options = getNonDynamicString(arg) ?? getSimpleOptionsObject(arg);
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
      if (!(
        (node.tag.type === "Identifier" && node.tag.name === "regex") ||
        (node.tag.type === "CallExpression" &&
          node.tag.callee.type === "Identifier" &&
          node.tag.callee.name === "regex")
      )) {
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

      const quasis = node.quasi.quasis.map((quasi) => quasi.value.raw);

      let isDynamic: boolean = false;
      const expressions = node.quasi.expressions.map((expression) => {
        if (expression.type === "Literal" && "regex" in expression) {
          const { flags, pattern } = expression.regex;
          return new RegExp(pattern, flags);
        }
        if (
          expression.type === "Literal" &&
          typeof expression.value === "number"
        ) {
          return expression.value;
        }
        if (
          expression.type === "NewExpression" &&
          expression.callee.type === "Identifier" &&
          expression.callee.name === "RegExp" &&
          expression.arguments[0] !== undefined
        ) {
          const regexString = getNonDynamicString(expression.arguments[0]);
          if (regexString !== null) {
            const flags = expression.arguments[1]
              ? getNonDynamicString(expression.arguments[1])
              : null;
            return new RegExp(regexString, flags ?? undefined);
          }
        }
        const nonDynamicString = getNonDynamicString(expression);
        if (nonDynamicString !== null) {
          return nonDynamicString;
        }
        isDynamic = true;
        return "";
      });

      if (isDynamic) {
        return;
      }
      let re = regex({ ...regexOptions, subclass: false })(
        { raw: quasis },
        ...expressions,
      );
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
