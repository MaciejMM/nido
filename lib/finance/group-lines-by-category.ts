export interface GroupableLine {
  amount: number;
  category?: {
    id: string;
    name: string;
    icon: string;
    color: string;
  };
}

export interface LineCategoryGroup<T extends GroupableLine> {
  key: string;
  category?: GroupableLine["category"];
  items: T[];
  total: number;
}

export function groupLinesByCategory<T extends GroupableLine>(
  items: T[],
): LineCategoryGroup<T>[] {
  const named = new Map<string, LineCategoryGroup<T>>();
  const uncategorized: T[] = [];

  for (const item of items) {
    const category = item.category;
    if (!category) {
      uncategorized.push(item);
      continue;
    }

    const existing = named.get(category.id);
    if (existing) {
      existing.items.push(item);
      existing.total += item.amount;
      continue;
    }

    named.set(category.id, {
      key: category.id,
      category,
      items: [item],
      total: item.amount,
    });
  }

  const groups = [...named.values()].sort((left, right) =>
    (left.category?.name ?? "").localeCompare(right.category?.name ?? "", "pl"),
  );

  if (uncategorized.length > 0) {
    groups.push({
      key: "none",
      items: uncategorized,
      total: uncategorized.reduce((sum, item) => sum + item.amount, 0),
    });
  }

  return groups;
}
