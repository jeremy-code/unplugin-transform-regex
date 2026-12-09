import {
  type CallExpression,
  type Node,
  type TaggedTemplateExpression,
} from "oxc-parser";
import { regex, type InterpolatedValue, type RegexTagOptions } from "regex";

import type { Options } from "../types.js";
import {
  getSimpleObject,
  isNonNullArray,
  isObject,
  isStringRaw,
} from "./utils.js";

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
  node: CallExpression,
): string | RegexTagOptions | null => {
  const args = node.arguments;
  const firstArg = args[0];

  if (firstArg !== undefined) {
    // This means that template strings and `String.raw` won't count, but since
    // a string implies regex flags and there really isn't any point in using
    // literals for that, this is (hopefully) fine
    return firstArg.type === "Literal" && typeof firstArg.value === "string"
      ? firstArg.value
      : getSimpleOptionsObject(firstArg);
  }
  return null;
};

function getRegexOptions(
  callArg: string | RegexTagOptions = {},
  pluginOptions: Options = {},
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

const isRegexTaggedTemplateExpression = (node: TaggedTemplateExpression) =>
  (node.tag.type === "Identifier" && node.tag.name === "regex") ||
  (node.tag.type === "CallExpression" &&
    node.tag.callee.type === "Identifier" &&
    node.tag.callee.name === "regex");

/**
 * This and {@link transformRegexSource} are mutually recursive functions to
 * evaluate a {@link TaggedTemplateExpression} node that is either
 * `String.raw`abc``, regex("abc")`abc`, or regex`abc`.
 *
 * It returns a `string` when the template function is `String.raw`, and a
 * `RegExp` when the template function is `regex`. Returns null when the
 * template function is anything else, or a dynamic variable is involved.
 */
const transformTaggedTemplateExpression = (
  node: TaggedTemplateExpression,
  pluginOptions?: Options,
): string | RegExp | null => {
  const expressions = node.quasi.expressions.map((expression) =>
    transformRegexSource(expression, pluginOptions),
  );
  if (!isNonNullArray(expressions)) {
    return null;
  }
  if (isRegexTaggedTemplateExpression(node)) {
    const callArg =
      node.tag.type === "CallExpression" ? getRegexCallArg(node.tag) : null;

    if (
      node.tag.type === "CallExpression" &&
      node.tag.arguments.length === 1 &&
      callArg === null
    ) {
      return null;
    }

    const regexOptions = getRegexOptions(
      typeof callArg === "string" ? { flags: callArg } : (callArg ?? undefined),
      pluginOptions,
    );

    return regex({ ...regexOptions, subclass: false })(
      { raw: node.quasi.quasis.map((quasi) => quasi.value.raw) },
      ...expressions,
    );
  }
  if (isStringRaw(node)) {
    return String.raw(
      { raw: node.quasi.quasis.map((quasi) => quasi.value.raw) },
      ...expressions,
    );
  }
  return null;
};

/**
 * Resolves a node to a {@link InterpolatedValue} if possible.
 */
const transformRegexSource = (
  node: Node,
  pluginOptions?: Options,
): InterpolatedValue | null => {
  if (node.type === "TaggedTemplateExpression") {
    return transformTaggedTemplateExpression(node, pluginOptions);
  }
  if (node.type === "Literal" && typeof node.value === "string") {
    return node.value;
  }
  if (node.type === "Literal" && typeof node.value === "number") {
    return node.value;
  }
  if (node.type === "Literal" && "regex" in node) {
    const { flags, pattern } = node.regex;
    return new RegExp(pattern, flags);
  }
  // Since `TaggedTemplateExpression.quasi` is never passed into
  // `transformRegexSource`, this is always a bare template literal with no
  // function
  if (node.type === "TemplateLiteral") {
    const expressions = node.expressions.map((expression) =>
      transformRegexSource(expression, pluginOptions),
    );
    return String.raw(
      { raw: node.quasis.map((quasi) => quasi.value.cooked ?? "") },
      ...expressions,
    );
  }
  if (
    node.type === "NewExpression" &&
    node.callee.type === "Identifier" &&
    node.callee.name === "RegExp" &&
    node.arguments[0] !== undefined
  ) {
    const regexString = transformRegexSource(node.arguments[0], pluginOptions);
    if (typeof regexString === "string") {
      const flags =
        node.arguments[1]?.type === "Literal" &&
        typeof node.arguments[1].value === "string"
          ? node.arguments[1].value
          : undefined;
      return new RegExp(regexString, flags);
    } else if (isObject(regexString) && regexString instanceof RegExp) {
      return new RegExp(regexString);
    }
  }
  return null;
};

export {
  getRegexCallArg,
  isRegexTaggedTemplateExpression,
  transformRegexSource,
  transformTaggedTemplateExpression,
};
