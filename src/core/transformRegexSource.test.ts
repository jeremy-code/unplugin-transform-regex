import { parseSync, type Node } from "oxc-parser";
import type { InterpolatedValue } from "regex";
import { describe, it, expect, assert } from "vitest";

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
    [
      "output",
      {
        type: "ExpressionStatement",
        start: 0,
        end: 10,
        expression: {
          type: "MemberExpression",
          start: 0,
          end: 10,
          object: {
            type: "Literal",
            start: 0,
            end: 3,
            value: /./,
            raw: "/./",
            regex: {
              pattern: ".",
              flags: "",
            },
          },
          property: {
            type: "Identifier",
            start: 4,
            end: 10,
            name: "source",
          },
          computed: false,
          optional: false,
        },
      },
      ".",
    ],
  ])("%s", ([, node, expected]) => {
    expect(transformRegexSource(node)).toBe(expected);
  });
});

describe("transformTemplateExpressionOrLiteral", () => {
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
      "arg (object)",
      {
        type: "TaggedTemplateExpression",
        tag: {
          type: "CallExpression",
          callee: { type: "Identifier", name: "regex", start: 0, end: 5 },
          arguments: [
            {
              type: "ObjectExpression",
              properties: [
                {
                  type: "Property",
                  kind: "init",
                  key: { type: "Identifier", name: "flags", start: 8, end: 13 },
                  value: {
                    type: "Literal",
                    value: "g",
                    raw: '"g"',
                    start: 15,
                    end: 18,
                  },
                  method: false,
                  shorthand: false,
                  computed: false,
                  start: 8,
                  end: 18,
                },
              ],
              start: 6,
              end: 20,
            },
          ],
          optional: false,
          start: 0,
          end: 21,
        },
        quasi: {
          type: "TemplateLiteral",
          quasis: [
            {
              type: "TemplateElement",
              value: { raw: ".*", cooked: ".*" },
              tail: true,
              start: 22,
              end: 24,
            },
          ],
          expressions: [],
          start: 21,
          end: 25,
        },
        start: 0,
        end: 25,
      },
      /.*/gv,
    ],
    [
      "arg (string)",
      {
        type: "TaggedTemplateExpression",
        tag: {
          type: "CallExpression",
          callee: { type: "Identifier", name: "regex", start: 0, end: 5 },
          arguments: [
            { type: "Literal", value: "d", raw: '"d"', start: 6, end: 9 },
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
      /.*/dv,
    ],
  ])("%s", ([, node, expected]) => {
    expect(transformRegexSource(node)).toEqual(expected);
  });

  it("returns valid RegExp from RegExp constructor", () => {
    const input =
      'new RegExp(`${"\\\\d{4}"}-${String.raw`\\d{2}`}-${`\\\\d{${2}}`}`)';
    const statement = parseSync("foo.js", input).program.body[0];
    assert(statement?.type === "ExpressionStatement");
    const regex = transformRegexSource(statement.expression);
    assert.instanceOf(regex, RegExp);
    expect(regex.test("2020-20-20")).toBe(true);
  });

  it("returns valid RegExp from regex template string", () => {
    const input =
      'regex`\\d{${4}}${"-"}\\d{${2}}-${new RegExp(String.raw`\\d{2}`)}`';
    const statement = parseSync("foo.js", input).program.body[0];
    assert(statement?.type === "ExpressionStatement");
    const regex = transformRegexSource(statement.expression);
    assert.instanceOf(regex, RegExp);
    expect(regex.test("2020-20-20")).toBe(true);
  });
});
