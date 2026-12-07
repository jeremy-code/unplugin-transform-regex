import { fileURLToPath } from "node:url";

import { nodeResolve } from "@rollup/plugin-node-resolve";
import { rolldown, type OutputChunk } from "rolldown";
import { rollup } from "rollup";
import { build } from "vite";
import { expect, it, describe } from "vitest";

import pluginTransformRegex from "../src/index.js";

const fixture = fileURLToPath(new URL("./fixtures/basic.ts", import.meta.url));

describe("bundler integration", () => {
  it("works with Rolldown", async () => {
    const bundle = await rolldown({
      input: fixture,
      plugins: [pluginTransformRegex.rolldown()],
    });
    const { output } = await bundle.generate({ format: "es" });
    expect(output[0].code).toMatchSnapshot();
  });

  it("works with Rollup", async () => {
    const bundle = await rollup({
      input: fixture,
      plugins: [pluginTransformRegex.rollup(), nodeResolve()],
    });
    const { output } = await bundle.generate({ format: "es" });
    expect(output[0].code).toMatchSnapshot();
  });

  it("transforms code during a vite build", async () => {
    const result = await build({
      input: fixture,
      logLevel: "silent",
      build: {
        write: false, // Prevents writing dist/ files to disk during tests
      },
      plugins: [pluginTransformRegex.vite()],
    });
    const output = Array.isArray(result) ? result[0] : result;
    if (output === undefined || !("output" in output)) {
      throw new Error("dfsd");
    }
    const mainChunk = output.output.find(
      (chunk): chunk is OutputChunk => chunk.type === "chunk" && chunk.isEntry,
    );
    expect(mainChunk?.code).toMatchSnapshot();
  });
});
