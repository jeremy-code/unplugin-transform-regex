import { type Node, type TaggedTemplateExpression } from "oxc-parser";
import { regex, type InterpolatedValue, type RegexTagOptions } from "regex";

import { isNonNullArray, isObject, isStringRaw } from "./utils.js";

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
  regexTagOptions: RegexTagOptions & { subclass: false },
): string | RegExp | null => {
  const expressions = node.quasi.expressions.map((expression) =>
    transformRegexSource(expression, regexTagOptions),
  );
  if (!isNonNullArray(expressions)) {
    return null;
  }
  if (isRegexTaggedTemplateExpression(node)) {
    return regex(regexTagOptions)(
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
  regexTagOptions: RegexTagOptions & { subclass: false },
): InterpolatedValue | null => {
  if (node.type === "TaggedTemplateExpression") {
    return transformTaggedTemplateExpression(node, regexTagOptions);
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
      transformRegexSource(expression, regexTagOptions),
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
    const regexString = transformRegexSource(
      node.arguments[0],
      regexTagOptions,
    );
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
  isRegexTaggedTemplateExpression,
  transformRegexSource,
  transformTaggedTemplateExpression,
};
