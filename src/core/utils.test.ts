import type { Node } from "oxc-parser";
import { describe, expect, it } from "vitest";

import { getNonDynamicString, getSimpleObject } from "./utils.js";

describe("getNonDynamicString", () => {
  it.for<[string, Node, string | null]>([
    [
      "string literal",
      {
        type: "Literal",
        value: "a",
        raw: '"a"',
        start: 0,
        end: 3,
      },
      "a",
    ],
    [
      "template literal",
      {
        type: "TemplateLiteral",
        quasis: [
          {
            type: "TemplateElement",
            value: { raw: "a", cooked: "a" },
            tail: true,
            start: 0,
            end: 3,
          },
        ],
        expressions: [],
        start: 0,
        end: 3,
      },
      "a",
    ],
    [
      "String.raw template",
      {
        type: "TaggedTemplateExpression",
        tag: {
          type: "MemberExpression",
          object: {
            type: "Identifier",
            name: "String",
            start: 0,
            end: 6,
          },
          property: {
            type: "Identifier",
            name: "raw",
            start: 7,
            end: 10,
          },
          optional: false,
          computed: false,
          start: 0,
          end: 10,
        },
        quasi: {
          type: "TemplateLiteral",
          quasis: [
            {
              type: "TemplateElement",
              value: { raw: "a", cooked: "a" },
              tail: true,
              start: 11,
              end: 12,
            },
          ],
          expressions: [],
          start: 10,
          end: 13,
        },
        start: 0,
        end: 13,
      },
      "a",
    ],
    [
      "template literal (dynamic)",
      {
        type: "TaggedTemplateExpression",
        tag: {
          type: "MemberExpression",
          object: {
            type: "Identifier",
            name: "String",
            start: 0,
            end: 6,
          },
          property: {
            type: "Identifier",
            name: "raw",
            start: 7,
            end: 10,
          },
          optional: false,
          computed: false,
          start: 0,
          end: 10,
        },
        quasi: {
          type: "TemplateLiteral",
          quasis: [
            {
              type: "TemplateElement",
              value: { raw: "", cooked: "" },
              tail: false,
              start: 11,
              end: 11,
            },
            {
              type: "TemplateElement",
              value: { raw: "", cooked: "" },
              tail: true,
              start: 15,
              end: 15,
            },
          ],
          expressions: [{ type: "Identifier", name: "a", start: 13, end: 14 }],
          start: 10,
          end: 16,
        },
        start: 0,
        end: 16,
      },
      null,
    ],
  ])("%s", ([, node, expected]) => {
    expect(getNonDynamicString(node)).toBe(expected);
  });
});

describe("getSimpleObject", () => {
  it.for<[string, Node, Record<PropertyKey, unknown> | null]>([
    [
      "object literal",
      {
        type: "ObjectExpression",
        properties: [
          {
            type: "Property",
            kind: "init",
            key: { type: "Identifier", name: "a", start: 12, end: 13 },
            value: {
              type: "Literal",
              value: "a",
              raw: '"a"',
              start: 15,
              end: 18,
            },
            method: false,
            shorthand: false,
            computed: false,
            start: 12,
            end: 18,
          },
        ],
        start: 10,
        end: 20,
      },
      { a: "a" },
    ],
  ])("%s", ([, node, expected]) => {
    expect(getSimpleObject(node)).toEqual(expected);
  });
});
