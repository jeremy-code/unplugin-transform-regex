import type {
  CallExpression,
  Node,
  TaggedTemplateExpression,
  TemplateLiteral,
} from "oxc-parser";
import {
  ScopeTrackerVariable,
  type ScopeTracker,
  type ScopeTrackerNode,
} from "oxc-walker";
import { regex, type RegexTagOptions } from "regex";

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
 * evaluate a {@link TaggedTemplateExpression} or {@link TemplateLiteral} node
 * that is either "String.raw`abc`", "regex('g')`abc`", "regex`abc`", or
 * "`abc`".
 *
 * It returns a `string` when the template function is `String.raw` or a bare
 * string literal, and a `RegExp` when the template function is `regex`. Returns
 * null when the template is anything else, or a dynamic variable that was not
 * declared in the current file was used.
 *
 * `scopeTracker` is used for mapping identifiers to their declarations.
 * Optional only for testing.
 *
 * `evaluatedNodes` maps each node's scoped identifier to its evaluated value.
 * Prevents re-evaluating nodes unnecessarily and avoids infinite loops.
 */
const transformTemplateExpressionOrLiteral = (
  node: TaggedTemplateExpression | TemplateLiteral,
  pluginOptions?: Options,
  scopeTracker?: ScopeTracker,
  evaluatedNodes?: WeakMap<ScopeTrackerNode, string | number | RegExp | null>,
): string | RegExp | null => {
  const expressions = (
    node.type === "TaggedTemplateExpression" ? node.quasi : node
  ).expressions.map((expression) =>
    transformRegexSource(
      expression,
      pluginOptions,
      scopeTracker,
      evaluatedNodes,
    ),
  );
  if (!isNonNullArray(expressions)) {
    return null;
  }
  if (
    node.type === "TaggedTemplateExpression" &&
    isRegexTaggedTemplateExpression(node)
  ) {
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
  if (node.type === "TaggedTemplateExpression" && isStringRaw(node)) {
    return String.raw(
      { raw: node.quasi.quasis.map((quasi) => quasi.value.raw) },
      ...expressions,
    );
  }
  if (node.type === "TemplateLiteral") {
    return String.raw(
      { raw: node.quasis.map((quasi) => quasi.value.cooked ?? "") },
      ...expressions,
    );
  }
  return null;
};

/**
 * Resolves a node to a value that can be interpolated by the regex package.
 * Returns null when it cannot resolve the value (e.g. comes from runtime value
 * like function argument, is imported constant, etc.).
 */
const transformRegexSource = (
  node: Node,
  pluginOptions?: Options,
  scopeTracker?: ScopeTracker,
  evaluatedNodes?: WeakMap<ScopeTrackerNode, string | number | RegExp | null>,
): string | number | RegExp | null => {
  if (
    node.type === "TaggedTemplateExpression" ||
    node.type === "TemplateLiteral"
  ) {
    return transformTemplateExpressionOrLiteral(
      node,
      pluginOptions,
      scopeTracker,
      evaluatedNodes,
    );
  }
  if (
    node.type === "Literal" &&
    (typeof node.value === "string" || typeof node.value === "number")
  ) {
    return node.value;
  }
  if (node.type === "Literal" && "regex" in node) {
    const { pattern, flags } = node.regex;
    return new RegExp(pattern, flags);
  }
  if (
    (node.type === "NewExpression" || node.type === "CallExpression") &&
    node.callee.type === "Identifier" &&
    node.callee.name === "RegExp" &&
    node.arguments[0] !== undefined
  ) {
    const regexString = transformRegexSource(
      node.arguments[0],
      pluginOptions,
      scopeTracker,
      evaluatedNodes,
    );
    if (typeof regexString === "string") {
      const flags =
        node.arguments[1] !== undefined
          ? (transformRegexSource(
              node.arguments[1],
              pluginOptions,
              scopeTracker,
              evaluatedNodes,
            ) ?? undefined)
          : undefined;
      // toString is appropriate here because it makes no sense to use a RegExp
      // or number as a flags argument
      return new RegExp(regexString, flags?.toString());
    } else if (isObject(regexString) && regexString instanceof RegExp) {
      return new RegExp(regexString);
    }
  }
  // /./.source
  if (
    node.type === "ExpressionStatement" &&
    node.expression.type === "MemberExpression" &&
    node.expression.property.type === "Identifier" &&
    node.expression.property.name === "source"
  ) {
    const re = transformRegexSource(node.expression.object);
    // Dynamic variable, non-RegExp with .source property, or something else
    if (!(isObject(re) && re instanceof RegExp)) {
      return null;
    }
    return re.source;
  }
  if (node.type === "Identifier") {
    const declaration = scopeTracker?.getDeclaration(node.name) ?? null;
    if (declaration === null) {
      return null;
    }

    // If the node was evaluated to `null`, it should be treated as null.
    // Nullish coalescing can't be used here
    if (evaluatedNodes?.has(declaration)) {
      // is never undefined, only here to satisfy type checker
      return evaluatedNodes?.get(declaration) ?? null;
    }

    if (
      !(declaration instanceof ScopeTrackerVariable) ||
      // `let` is explicitly mutable. While `var` is also mutable, there are use
      // cases where it may be used due to TDZ mechanics.
      declaration.variableNode.kind === "let"
    ) {
      return null;
    }

    const declarator = declaration.variableNode.declarations.find(
      (variableDeclarator) => variableDeclarator.id === declaration.node,
    );
    if (declarator?.init === undefined || declarator.init === null) {
      return null;
    }
    const evaluatedNode = transformRegexSource(
      declarator.init,
      pluginOptions,
      scopeTracker,
      evaluatedNodes,
    );
    evaluatedNodes?.set(declaration, evaluatedNode);
    return evaluatedNode;
  }
  return null;
};

export {
  getRegexCallArg,
  isRegexTaggedTemplateExpression,
  transformRegexSource,
  transformTemplateExpressionOrLiteral,
};
