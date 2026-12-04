"use client";

import { PencilIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { CategoryMark } from "@/components/finance/CategoryMark";
import { Money } from "@/components/finance/Money";
import { pl } from "@/lib/i18n";
import type { HouseholdLineDto } from "@/types";

interface HouseholdLineListProps {
  items: HouseholdLineDto[];
  currency: string;
  loading: boolean;
  emptyTitle: string;
  emptyHint: string;
  groupByCategory?: boolean;
  onEdit: (line: HouseholdLineDto) => void;
  onDelete: (id: string) => Promise<void>;
  onToggleRealized?: (id: string, isRealized: boolean) => Promise<void>;
  togglingId?: string | null;
}

const UNCATEGORIZED_KEY = "__uncategorized__";

interface ExpenseGroup {
  key: string;
  name: string;
  icon?: string;
  color?: string;
  total: number;
  items: HouseholdLineDto[];
}

function groupExpenses(items: HouseholdLineDto[]): ExpenseGroup[] {
  const groups = new Map<string, ExpenseGroup>();

  for (const item of items) {
    const key = item.categoryId ?? UNCATEGORIZED_KEY;
    const existing = groups.get(key);
    if (existing) {
      existing.items.push(item);
      existing.total += item.amount;
      continue;
    }

    groups.set(key, {
      key,
      name: item.category?.name ?? pl.finance.household.uncategorized,
      icon: item.category?.icon,
      color: item.category?.color,
      total: item.amount,
      items: [item],
    });
  }

  return [...groups.values()].sort((left, right) => {
    if (left.key === UNCATEGORIZED_KEY) return 1;
    if (right.key === UNCATEGORIZED_KEY) return -1;
    return left.name.localeCompare(right.name, "pl");
  });
}

export function HouseholdLineList({
  items,
  currency,
  loading,
  emptyTitle,
  emptyHint,
  groupByCategory = false,
  onEdit,
  onDelete,
  onToggleRealized,
  togglingId,
}: HouseholdLineListProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  if (loading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-16 rounded-xl" />
        <Skeleton className="h-16 rounded-xl" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border py-8 text-center">
        <p className="font-medium">{emptyTitle}</p>
        <p className="mt-1 text-sm text-muted-foreground">{emptyHint}</p>
      </div>
    );
  }

  const confirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await onDelete(deleteId);
      toast.success(pl.finance.household.deleted);
      setDeleteId(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : pl.common.requestFailed,
      );
    } finally {
      setDeleting(false);
    }
  };

  const renderItem = (item: HouseholdLineDto, hideCategory: boolean) => {
    const realized = Boolean(onToggleRealized) && item.isRealized;
    const isToggling = togglingId === item.id;

    return (
      <li
        key={item.id}
        className={`flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-3 ${
          realized ? "opacity-70" : ""
        }`}
      >
        {onToggleRealized ? (
          <Checkbox
            checked={item.isRealized}
            disabled={isToggling}
            onCheckedChange={(checked) =>
              void onToggleRealized(item.id, checked === true)
            }
            aria-label={
              item.isRealized
                ? pl.finance.household.markUnrealized
                : pl.finance.household.markRealized
            }
          />
        ) : null}
        <div className="min-w-0 flex-1">
          <p
            className={`truncate font-medium ${
              realized ? "text-muted-foreground line-through" : ""
            }`}
          >
            {item.title}
          </p>
          {!hideCategory && item.category ? (
            <CategoryMark
              name={item.category.name}
              icon={item.category.icon}
              color={item.category.color}
            />
          ) : null}
          <p className="text-sm tabular-nums text-muted-foreground">
            <Money amount={item.amount} currency={currency} />
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onEdit(item)}
          aria-label={pl.finance.household.edit}
        >
          <PencilIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setDeleteId(item.id)}
          aria-label={pl.finance.household.delete}
        >
          <Trash2Icon />
        </Button>
      </li>
    );
  };

  const grouped = groupByCategory && Boolean(onToggleRealized);

  return (
    <>
      {grouped ? (
        <div className="space-y-5">
          {groupExpenses(items).map((group) => (
            <section key={group.key} className="space-y-2">
              <div className="flex items-center justify-between gap-3 px-1">
                {group.icon && group.color ? (
                  <CategoryMark
                    name={group.name}
                    icon={group.icon}
                    color={group.color}
                  />
                ) : (
                  <p className="text-xs font-medium text-muted-foreground">
                    {group.name}
                  </p>
                )}
                <p className="text-xs tabular-nums text-muted-foreground">
                  <Money amount={group.total} currency={currency} />
                </p>
              </div>
              <ul className="space-y-2">
                {group.items.map((item) => renderItem(item, true))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => renderItem(item, false))}
        </ul>
      )}

      <Dialog
        open={deleteId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{pl.finance.household.deleteTitle}</DialogTitle>
            <DialogDescription>
              {pl.finance.household.deleteDescription}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              {pl.finance.household.cancel}
            </Button>
            <Button
              variant="destructive"
              disabled={deleting}
              onClick={() => void confirmDelete()}
            >
              {deleting
                ? pl.finance.household.deleting
                : pl.finance.household.delete}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
