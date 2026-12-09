import { fileURLToPath } from "node:url";

import { nodeResolve } from "@rollup/plugin-node-resolve";
import { rolldown, type OutputChunk } from "rolldown";
import { rollup } from "rollup";
import { build } from "vite";
import { expect, it, describe } from "vitest";

import pluginTransformRegex from "../src/index.js";

describe.for(
  ["basic.ts", "nested.ts"].map((filename) =>
    fileURLToPath(new URL(`./fixtures/${filename}`, import.meta.url)),
  ),
)("bundler integration", (fixturePath) => {
  it("works with Rolldown", async () => {
    const bundle = await rolldown({
      input: fixturePath,
      plugins: [pluginTransformRegex.rolldown()],
    });
    const { output } = await bundle.generate({ format: "es" });
    expect(output[0].code).toMatchSnapshot();
  });

  it("works with Rollup", async () => {
    const bundle = await rollup({
      input: fixturePath,
      plugins: [pluginTransformRegex.rollup(), nodeResolve()],
    });
    const { output } = await bundle.generate({ format: "es" });
    expect(output[0].code).toMatchSnapshot();
  });

  it("transforms code during a vite build", async () => {
    const result = await build({
      input: fixturePath,
      logLevel: "silent",
      build: {
        write: false, // Prevents writing dist/ files to disk during tests
      },
      plugins: [pluginTransformRegex.vite()],
    });
    const output = Array.isArray(result) ? result[0] : result;
    if (output === undefined || !("output" in output)) {
      throw new Error("Vite produced no ouput chunks");
    }
    const mainChunk = output.output.find(
      (chunk): chunk is OutputChunk => chunk.type === "chunk" && chunk.isEntry,
    );
    expect(mainChunk?.code).toMatchSnapshot();
  });
});
