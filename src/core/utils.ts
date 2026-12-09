import { type Node, type TaggedTemplateExpression } from "oxc-parser";

/**
 * Returns null if any property is not statically initialized.
 */
const getSimpleObject = (node: Node): Record<PropertyKey, unknown> | null => {
  if (node.type !== "ObjectExpression") {
    return null;
  }
  const simpleObject: Record<PropertyKey, unknown> = {};

  for (const property of node.properties) {
    if (
      property.type !== "Property" ||
      property.kind !== "init" ||
      property.method ||
      property.computed ||
      property.key.type !== "Identifier"
    ) {
      return null;
    }
    if (property.value.type === "Literal") {
      simpleObject[property.key.name] = property.value.value;
    } else if (property.value.type === "ObjectExpression") {
      const nestedObject = getSimpleObject(property.value);
      if (nestedObject === null) {
        return null;
      }
      simpleObject[property.key.name] = nestedObject;
    } else {
      return null;
    }
  }
  return simpleObject;
};

const isObject = (val: unknown) => typeof val === "object" && val !== null;

const isStringRaw = (node: Node): node is TaggedTemplateExpression =>
  node.type === "TaggedTemplateExpression" &&
  node.tag.type === "MemberExpression" &&
  !node.tag.computed &&
  node.tag.object.type === "Identifier" &&
  node.tag.object.name === "String" &&
  node.tag.property.type === "Identifier" &&
  node.tag.property.name === "raw";

const isNonNullArray = <T>(arr: (T | null)[]): arr is T[] =>
  arr.every((item) => item !== null);

export { getSimpleObject, isObject, isStringRaw, isNonNullArray };
