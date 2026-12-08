import type { Node } from "oxc-parser";
import type { InterpolatedValue } from "regex";
import { describe, it, expect } from "vitest";

import { transformRegexSource } from "./transformRegexSource.js";

describe("transformRegexSource", () => {
  it.for<[string, Node, InterpolatedValue | null]>([
    [
      "string literal",
      { type: "Literal", value: "a", raw: '"a"', start: 0, end: 3 },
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
          object: { type: "Identifier", name: "String", start: 0, end: 6 },
          property: { type: "Identifier", name: "raw", start: 7, end: 10 },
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
          object: { type: "Identifier", name: "String", start: 0, end: 6 },
          property: { type: "Identifier", name: "raw", start: 7, end: 10 },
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
    [
      "nested template literals",
      {
        type: "TemplateLiteral",
        quasis: [
          {
            type: "TemplateElement",
            value: { raw: "", cooked: "" },
            tail: false,
            start: 1,
            end: 1,
          },
          {
            type: "TemplateElement",
            value: { raw: "", cooked: "" },
            tail: true,
            start: 10,
            end: 10,
          },
        ],
        expressions: [
          {
            type: "TemplateLiteral",
            quasis: [
              {
                type: "TemplateElement",
                value: { raw: "", cooked: "" },
                tail: false,
                start: 4,
                end: 4,
              },
              {
                type: "TemplateElement",
                value: { raw: "", cooked: "" },
                tail: true,
                start: 8,
                end: 8,
              },
            ],
            expressions: [
              { type: "Literal", value: 1, raw: "1", start: 6, end: 7 },
            ],
            start: 3,
            end: 9,
          },
        ],
        start: 0,
        end: 11,
      },
      "1",
    ],
  ])("%s", ([, node, expected]) => {
    expect(transformRegexSource(node, { subclass: false })).toBe(expected);
  });
});

describe("transformTaggedTemplateExpression", () => {
  it.for<[string, Node, string | RegExp]>([
    [
      "String.raw",
      {
        type: "TaggedTemplateExpression",
        tag: {
          type: "MemberExpression",
          object: { type: "Identifier", name: "String", start: 0, end: 6 },
          property: { type: "Identifier", name: "raw", start: 7, end: 10 },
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
              value: {
                raw: "C:\\Development\\profile\\about.html",
                cooked: "C:Developmentprofileabout.html",
              },
              tail: true,
              start: 11,
              end: 44,
            },
          ],
          expressions: [],
          start: 10,
          end: 45,
        },
        start: 0,
        end: 45,
      },
      "C:\\Development\\profile\\about.html",
    ],
    [
      "regex template",
      {
        type: "TaggedTemplateExpression",
        tag: { type: "Identifier", name: "regex", start: 0, end: 5 },
        quasi: {
          type: "TemplateLiteral",
          quasis: [
            {
              type: "TemplateElement",
              value: { raw: ".*", cooked: ".*" },
              tail: true,
              start: 6,
              end: 8,
            },
          ],
          expressions: [],
          start: 5,
          end: 9,
        },
        start: 0,
        end: 9,
      },
      /.*/v,
    ],
    [
      "arg",
      {
        type: "TaggedTemplateExpression",
        tag: {
          type: "CallExpression",
          callee: { type: "Identifier", name: "regex", start: 0, end: 5 },
          arguments: [
            { type: "Literal", value: "g", raw: "'g'", start: 6, end: 9 },
          ],
          optional: false,
          start: 0,
          end: 10,
        },
        quasi: {
          type: "TemplateLiteral",
          quasis: [
            {
              type: "TemplateElement",
              value: { raw: ".*", cooked: ".*" },
              tail: true,
              start: 11,
              end: 13,
            },
          ],
          expressions: [],
          start: 10,
          end: 14,
        },
        start: 0,
        end: 14,
      },
      // TODO: Update this so that it parses args
      /.*/v,
    ],
  ])("%s", ([, node, expected]) => {
    expect(transformRegexSource(node, { subclass: false })).toEqual(expected);
  });
});
