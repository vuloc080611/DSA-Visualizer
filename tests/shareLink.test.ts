import { describe, expect, it } from "vitest";
import { decodePlaygroundShareHash, encodePlaygroundShareHash } from "@/lib/playground/storage";

const encode = (payload: unknown) =>
  `#share=${Buffer.from(JSON.stringify(payload)).toString("base64")}`;

describe("playground share links", () => {
  it("round-trips Vietnamese code and input", () => {
    const payload = { mode: "array" as const, code: "// sắp xếp\nfunction run() {}", array: [3, 1, 2], target: 2 };
    expect(decodePlaygroundShareHash(`#${encodePlaygroundShareHash(payload)}`)).toEqual(payload);
  });

  it("rejects malformed payloads", () => {
    expect(decodePlaygroundShareHash("#share=not-base64!")).toBeNull();
    expect(decodePlaygroundShareHash(encode(null))).toBeNull();
    expect(decodePlaygroundShareHash(encode({ mode: "shell", code: "x" }))).toBeNull();
    expect(decodePlaygroundShareHash(encode({ mode: "array", code: "x".repeat(20_001) }))).toBeNull();
  });

  it("drops input of the wrong type instead of passing it on", () => {
    const decoded = decodePlaygroundShareHash(encode({ mode: "array", code: "x", array: ["1", {}], target: "9" }));
    expect(decoded).toEqual({ mode: "array", code: "x", array: undefined, target: undefined });
  });
});
