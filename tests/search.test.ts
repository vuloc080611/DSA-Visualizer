import { describe, expect, it } from "vitest";
import { ALGORITHMS } from "@/lib/algorithms";
import { normalizeSearchText, searchAlgorithms } from "@/lib/search";

const ids = (query: string) => searchAlgorithms(ALGORITHMS, query).map((alg) => alg.id);

describe("normalizeSearchText", () => {
  it("strips Vietnamese diacritics, including đ", () => {
    expect(normalizeSearchText("Quy hoạch động — Đồ thị")).toBe("quy hoach dong do thi");
  });
});

describe("searchAlgorithms", () => {
  it.each([
    ["sap xep", "sắp xếp"],
    ["quy hoach dong", "quy hoạch động"],
    ["do thi", "đồ thị"],
    ["cay", "cây"],
  ])("finds the same results for %s and %s", (plain, accented) => {
    expect(ids(plain).length).toBeGreaterThan(0);
    expect(ids(plain)).toEqual(ids(accented));
  });

  it("accepts names typed as one word", () => {
    expect(ids("quicksort")).toEqual(["quick-sort"]);
    expect(ids("linkedlist")).toContain("reverse-linked-list");
  });

  it("puts name matches first", () => {
    expect(ids("quick sort")[0]).toBe("quick-sort");
    expect(ids("dijkstra")[0]).toBe("dijkstra");
  });

  it("returns everything for a blank query and nothing for noise", () => {
    expect(ids("   ")).toHaveLength(ALGORITHMS.length);
    expect(ids("???")).toEqual([]);
    expect(ids("khongcothuattoannay")).toEqual([]);
  });
});
