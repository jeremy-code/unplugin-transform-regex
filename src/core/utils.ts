import { type Node, type TaggedTemplateExpression } from "oxc-parser";

const getSimpleObject = (node: Node): Record<PropertyKey, unknown> | null => {
  if (node.type !== "ObjectExpression") {
    return null;
  }
  const simpleObject: Record<PropertyKey, unknown> = {};

  node.properties.forEach((property) => {
    if (
      property.type === "Property" &&
      property.kind === "init" &&
      !property.method &&
      !property.computed &&
      property.key.type === "Identifier"
    ) {
      if (property.value.type === "Literal") {
        simpleObject[property.key.name] = property.value.value;
      } else if (property.value.type === "ObjectExpression") {
        simpleObject[property.key.name] =
          getSimpleObject(property.value) ?? null;
      }
    }
  });
  return simpleObject;
};

const getNonDynamicString = (node: Node) => {
  if (node.type === "Literal" && typeof node.value === "string") {
    return node.value;
  } else if (
    node.type === "TemplateLiteral" &&
    node.quasis.length === 1 &&
    node.quasis[0] !== undefined
  ) {
    return node.quasis[0].value.cooked;
  } else if (isStringRaw(node) && node.quasi.quasis[0] !== undefined) {
    return node.quasi.quasis[0].value.raw;
  }
  return null;
};

const isObject = (val: unknown) => typeof val === "object" && val !== null;

const isStringRaw = (node: Node): node is TaggedTemplateExpression =>
  node.type === "TaggedTemplateExpression" &&
  node.quasi.quasis.length === 1 &&
  node.tag.type === "MemberExpression" &&
  !node.tag.computed &&
  node.tag.object.type === "Identifier" &&
  node.tag.object.name === "String" &&
  node.tag.property.type === "Identifier" &&
  node.tag.property.name === "raw";

export { getSimpleObject, isObject, getNonDynamicString };
