import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const EM_DASH = String.fromCharCode(0x2014);

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

describe("copy rules (PRD G6)", () => {
  it("has no em dash in source, seed or tests", () => {
    const root = path.resolve(__dirname, "../..");
    const all = [...files(path.join(root, "src")), ...files(path.join(root, "e2e"))];
    const hits = all.filter((f) => readFileSync(f, "utf8").includes(EM_DASH));
    expect(hits).toEqual([]);
  });
});
