import dedent from "dedent";
import { describe, it, expect } from "vitest";

import type { Options } from "../types.js";
import { transformRegex } from "./transform.js";
import { isObject } from "./utils.js";

describe("transformRegex", () => {
  it.for<[string, string | null, ...([Options] | [])]>([
    [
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
      dedent`
        import { regex } from "regex";
        regex\`.*\`;
      `,
      "\n/.*/v;",
      { removeImport: true },
    ],
    [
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
      dedent`
        import { regex } from "regex";
        const callArg = "g";
        regex(callArg)\`a\`;
      `,
      null,
    ],
  ])("%s", async ([code, expected, options]) => {
    const output = await transformRegex(code, "foo.js", options);
    expect(isObject(output) && "code" in output ? output.code : output).toEqual(
      expected,
    );
  });

  it("should throw when features used are disabled", async () => {
    const input = dedent`
      import { regex } from "regex";
      regex({ flags: "g", disable: { atomic: true } })\`^(?>\w+\s?)+$\`;
    `;
    await expect(transformRegex(input, "foo.js")).rejects.toThrow(SyntaxError);
  });

  it("should return null for dynamic strings", async () => {
    const input = dedent`
      import { regex } from "regex";
      const a = ".";
      regex\`\${a}\`;
    `;
    expect(await transformRegex(input, "foo.js")).toBe(null);
  });
});
