import type { Node } from "oxc-parser";
import { describe, expect, it } from "vitest";

import { getSimpleObject } from "./utils.js";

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
