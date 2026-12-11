import dedent from "dedent";
import { describe, it, expect } from "vitest";

import type { Options } from "../types.js";
import { transformRegex } from "./transform.js";

describe("transformRegex", () => {
  it.for<[string, string, string | null, ...([Options] | [])]>([
    [
      "simple",
      dedent`
        import { regex } from "regex";
        regex\`.*\`;
      `,
      dedent`
        import { regex } from "regex";
        /.*/v;
      `,
    ],
    [
      "removeImport option",
      dedent`
        import { regex } from "regex";
        regex\`.*\`;
      `,
      "\n/.*/v;",
      { removeImport: true },
    ],
    [
      "headerComment option",
      dedent`
        import { regex } from "regex";
        regex\`.*\`;
      `,
      dedent`
        /*
        Hello world!
        */
        import { regex } from "regex";
        /.*/v;
      `,
      { headerComment: "Hello world!" },
    ],
    [
      "disableUnicodeSets option",
      dedent`
        import { regex } from "regex";
        regex\`.*\`;
      `,
      "\n/.*/u;",
      { removeImport: true, disableUnicodeSets: true },
    ],
    [
      "optimize option",
      dedent`
        import { regex } from "regex";
        regex\`\u0061\`;
      `,
      "\n/a/u;",
      { removeImport: true, disableUnicodeSets: true, optimize: true },
    ],
    [
      "inline interpolations",
      dedent`
        import { regex } from "regex";
        regex\`\${1}-\${"2"}-\${String.raw\`3\`}-\${new RegExp("4")}\`;
      `,
      dedent`
        import { regex } from "regex";
        /(?:1)-(?:2)-(?:3)-(?:4)/v;
      `,
    ],
    [
      "RegExp interpolation with flag",
      dedent`
        import { regex } from "regex";
        regex\`\${new RegExp("a", "i")}\`;
      `,
      dedent`
        import { regex } from "regex";
        /(?i:a)/v;
      `,
    ],
    [
      "regex function",
      dedent`
        import { regex } from "regex";
        regex("g")\`a\`;
      `,
      dedent`
        import { regex } from "regex";
        /a/gv;
      `,
    ],
    [
      "dynamic callArg for regex function",
      dedent`
        import { regex } from "regex";
        const callArg = "g";
        regex(callArg)\`a\`;
      `,
      null,
    ],
    [
      "dynamic variable",
      dedent`
        import { regex } from "regex";
        const a = ".";
        regex\`\${a}-\${a}\`;
      `,
      dedent`
        import { regex } from "regex";
        const a = ".";
        /(?:\.)-(?:\.)/v;
      `,
    ],
    [
      "reassigned variable",
      dedent`
        import { regex } from "regex";
        const a = ".";
        const b = a;
        regex\`\${b}\`;
      `,
      dedent`
        import { regex } from "regex";
        const a = ".";
        const b = a;
        /\./v;
      `,
    ],
    [
      "nested regex",
      dedent`
        import { regex } from "regex";
        regex\`a\${regex\`b\`}\`;
      `,
      dedent`
        import { regex } from "regex";
        /a(?:b)/v;
      `,
    ],
    [
      "multiple declarations",
      dedent`
        import { regex } from "regex";
        const a = "a", b = "b";
        regex\`\${b}\`;
      `,
      dedent`
        import { regex } from "regex";
        const a = "a", b = "b";
        /b/v;
      `,
    ],
  ])("%s", async ([, code, expected, options]) => {
    expect(
      (await transformRegex(code, "foo.js", options))?.code ?? null,
    ).toEqual(expected);
  });

  it("should throw when features used are disabled", async () => {
    const input = dedent`
      import { regex } from "regex";
      regex({ flags: "g", disable: { atomic: true } })\`^(?>\w+\s?)+$\`;
    `;
    await expect(transformRegex(input, "foo.js")).rejects.toThrow(SyntaxError);
  });

  it("should return null for non-regex identifier", async () => {
    const inputs = [
      dedent`
        function regex(strings, ...values) {
          return String.raw(strings, ...values)
        }
        regex\`abc\`
      `,
      dedent`
        import { pattern as regex } from "regex";
        const r = regex\`a|b\`;
      `,
    ];
    inputs.forEach(async (input) =>
      expect(await transformRegex(input, "foo.js")).toBe(null),
    );
  });

  it("should return null for non-identifier variables", async () => {
    const inputs = [
      dedent`
        import { regex } from "regex";

        function foo(a) {
          regex\`\${a}\`;
        }
      `,
      dedent`
        import { regex } from "regex";
        import { a } from "./a.js";

        regex\`\${a}\`;
      `,
      dedent`
        import { regex } from "regex";

        const { a } = { a: "." };
        regex\`\${a}\`;
      `,
    ];
    inputs.forEach(async (input) =>
      expect(await transformRegex(input, "foo.js")).toBe(null),
    );
  });

  it("should return null for dynamic options", async () => {
    const inputs = [
      dedent`
        import { regex } from "regex";
        const plugin = (x) => x;
        regex({ flags: "g", unicodeSetsPlugin: plugin })\`a+\`;
      `,
      dedent`
        import { regex } from "regex";
        const getFlags = () => "g";
        regex({ flags: getFlags(), disable: { x: true } })\`a+\`;
      `,
    ];
    inputs.forEach(async (input) =>
      expect(await transformRegex(input, "foo.js")).toBe(null),
    );
  });

  it("should return valid RegExp", async () => {
    const input = dedent`
      import { regex } from "regex";

      const year = new RegExp(String.raw\`\d{4}(?:\d{2})?\`);
      const month = /\d{2}/;
      const day = regex\`\d{\${2}}\`;
      const date = regex\`
        # Comment
        \${year}-\${month}-\${day}
      \`;
      const hours = new RegExp("\\d{2}");
      const minutes = hours;
      const seconds = minutes;
      const milliseconds = /\d{3}/;
      const secondsOrMilliseconds = regex\`\${seconds}(?:.\${milliseconds})?\`
      const time = regex\`\${hours}:\${minutes}(?::\${secondsOrMilliseconds})?Z\`;
      const datetime = regex\`\${date}T\${time}\`;
    `;

    const code = (
      await transformRegex(input, "foo.js", {
        removeImport: true,
      })
    )?.code;

    // oxlint-disable-next-line typescript/no-implied-eval -- the input is controlled by us + this is testing
    const dateRegex: RegExp = new Function(
      dedent`
        ${code}
        return date;
      `,
    )();
    expect(dateRegex).toBeInstanceOf(RegExp);
    expect(dateRegex.test("1968-06-01")).toBe(true);
    expect(dateRegex.test("275760-09-13")).toBe(true);
    expect(dateRegex.source).toEqual(
      /(?:\d{4}(?:\d{2})?)-(?:\d{2})-(?:\d{2})/v.source,
    );

    // oxlint-disable-next-line typescript/no-implied-eval -- the input is controlled by us + this is testing
    const dateTimeRegex: RegExp = new Function(
      dedent`
        ${code}
        return datetime;
      `,
    )();
    expect(dateTimeRegex).toBeInstanceOf(RegExp);
    expect(dateTimeRegex.test("2026-12-09T07:24:00Z")).toBe(true);
    expect(dateTimeRegex.test("2026-12-09T07:24:00.000Z")).toBe(true);
    expect(dateTimeRegex.test("275760-09-13T07:24:00Z")).toBe(true);
    expect(dateTimeRegex.source).toEqual(
      /(?:\d{4}(?:\d{2})?)-(?:\d{2})-(?:\d{2})T(?:(?:\d{2}):(?:\d{2})(?::(?:(?:\d{2})(?:.(?:\d{3}))?))?Z)/v
        .source,
    );
  });
});
