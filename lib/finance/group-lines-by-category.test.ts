import { describe, expect, it } from "vitest";

import { groupLinesByCategory } from "@/lib/finance/group-lines-by-category";

describe("groupLinesByCategory", () => {
  it("keeps category order alphabetical and leaves uncategorized last", () => {
    const groups = groupLinesByCategory([
      { amount: 10, category: { id: "b", name: "Żywność", icon: "Tag", color: "#000" } },
      { amount: 5 },
      { amount: 20, category: { id: "a", name: "Czynsz", icon: "Home", color: "#111" } },
      { amount: 7, category: { id: "b", name: "Żywność", icon: "Tag", color: "#000" } },
      { amount: 3 },
    ]);

    expect(groups.map((group) => group.key)).toEqual(["a", "b", "none"]);
    expect(groups.map((group) => group.total)).toEqual([20, 17, 8]);
    expect(groups[1]?.items).toHaveLength(2);
    expect(groups[2]?.category).toBeUndefined();
  });
});
