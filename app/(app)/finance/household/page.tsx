"use client";

import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { CopyHouseholdPlanButton } from "@/components/finance/household/CopyHouseholdPlanButton";
import { HouseholdLineForm } from "@/components/finance/household/HouseholdLineForm";
import { HouseholdLineList } from "@/components/finance/household/HouseholdLineList";
import { PersonalCostDisclosure } from "@/components/finance/household/PersonalCostDisclosure";
import { HouseholdSummaryCards } from "@/components/finance/household/HouseholdSummaryCards";
import { PersonalInclusionControl } from "@/components/finance/household/PersonalInclusionControl";
import { FinanceMonthSwitcher } from "@/components/finance/FinanceMonthSwitcher";
import { Money } from "@/components/finance/Money";
import { Button } from "@/components/ui/button";
import { useHouseholdExpenseGrouping } from "@/hooks/finance/use-household-expense-grouping";
import { useHouseholdPlan } from "@/hooks/finance/use-household-plan";
import { pl } from "@/lib/i18n";
import { useFinanceUiStore } from "@/stores/finance-ui.store";
import type {
  CreateHouseholdLineInput,
  HouseholdLineDto,
  HouseholdLineKind,
  UpdateHouseholdLineInput,
} from "@/types";

export default function HouseholdPlanPage() {
  const { year, month } = useFinanceUiStore();
  const { grouping, setGrouping } = useHouseholdExpenseGrouping();
  const [formOpen, setFormOpen] = useState(false);
  const [formKind, setFormKind] = useState<HouseholdLineKind>("income");
  const [editingLine, setEditingLine] = useState<HouseholdLineDto | null>(null);

  const {
    plan,
    loading,
    addLine,
    editLine,
    removeLine,
    setPersonalInclusion,
    copyFromPrevious,
    toggleRealized,
    isCopying,
    isUpdatingInclusion,
    togglingId,
  } = useHouseholdPlan(year, month);

  const currency = plan?.summary.currency ?? "PLN";
  const expenses = plan?.expenses ?? [];
  const hasLines = (plan?.incomes.length ?? 0) + expenses.length > 0;
  const plannedExpenses = expenses.reduce((total, line) => total + line.amount, 0);
  const realizedExpenses = expenses.reduce(
    (total, line) => total + (line.isRealized ? line.amount : 0),
    0,
  );

  const openCreate = (kind: HouseholdLineKind) => {
    setEditingLine(null);
    setFormKind(kind);
    setFormOpen(true);
  };

  const openEdit = (line: HouseholdLineDto) => {
    setEditingLine(line);
    setFormKind(line.kind);
    setFormOpen(true);
  };

  const handleSubmit = async (
    input: CreateHouseholdLineInput | UpdateHouseholdLineInput,
    id?: string,
  ) => {
    if (id) {
      await editLine(id, input);
      return;
    }
    await addLine(input as CreateHouseholdLineInput);
  };

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {pl.finance.household.title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {pl.finance.household.subtitle}
        </p>
      </div>

      <FinanceMonthSwitcher />
      <HouseholdSummaryCards summary={plan?.summary} loading={loading} />

      <div className="sm:flex sm:justify-end">
        <CopyHouseholdPlanButton
          year={year}
          month={month}
          disabled={hasLines}
          loading={isCopying}
          onCopy={copyFromPrevious}
        />
      </div>

      <section className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">{pl.finance.household.income}</h2>
            <p className="text-sm text-muted-foreground">
              {pl.finance.household.incomeHint}
            </p>
          </div>
          <Button
            variant="outline"
            className="self-start"
            onClick={() => openCreate("income")}
          >
            <PlusIcon />
            {pl.finance.household.addIncome}
          </Button>
        </div>
        <HouseholdLineList
          items={plan?.incomes ?? []}
          currency={currency}
          loading={loading}
          emptyTitle={pl.finance.household.emptyIncome}
          emptyHint={pl.finance.household.emptyIncomeHint}
          onEdit={openEdit}
          onDelete={removeLine}
        />
      </section>

      <section className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="text-lg font-semibold">
                {pl.finance.household.expenses}
              </h2>
              {!loading && expenses.length > 0 ? (
                <p className="text-sm tabular-nums text-muted-foreground">
                  {pl.finance.household.planned}{" "}
                  <Money
                    amount={plannedExpenses}
                    currency={currency}
                    className="font-medium text-foreground"
                  />
                  {" · "}
                  {pl.finance.household.realized}{" "}
                  <Money
                    amount={realizedExpenses}
                    currency={currency}
                    className="font-medium text-emerald-600 dark:text-emerald-400"
                  />
                </p>
              ) : null}
            </div>
            <p className="text-sm text-muted-foreground">
              {pl.finance.household.expensesHint}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 self-start">
            <div
              className="flex rounded-lg border border-border p-0.5"
              role="group"
              aria-label={pl.finance.household.grouping}
            >
              <Button
                variant={grouping === "list" ? "secondary" : "ghost"}
                size="sm"
                aria-pressed={grouping === "list"}
                onClick={() => setGrouping("list")}
              >
                {pl.finance.household.groupList}
              </Button>
              <Button
                variant={grouping === "category" ? "secondary" : "ghost"}
                size="sm"
                aria-pressed={grouping === "category"}
                onClick={() => setGrouping("category")}
              >
                {pl.finance.household.groupCategory}
              </Button>
            </div>
            <Button variant="outline" onClick={() => openCreate("expense")}>
              <PlusIcon />
              {pl.finance.household.addExpense}
            </Button>
          </div>
        </div>
        <HouseholdLineList
          items={expenses}
          currency={currency}
          loading={loading}
          emptyTitle={pl.finance.household.emptyExpenses}
          emptyHint={pl.finance.household.emptyExpensesHint}
          groupByCategory={grouping === "category"}
          onEdit={openEdit}
          onDelete={removeLine}
          onToggleRealized={async (id, isRealized) => {
            try {
              await toggleRealized(id, isRealized);
            } catch (error) {
              toast.error(
                error instanceof Error ? error.message : pl.common.requestFailed,
              );
            }
          }}
          togglingId={togglingId}
        />
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold">
            {pl.finance.household.personalSection}
          </h2>
          <p className="text-sm text-muted-foreground">
            {pl.finance.household.personalHint}
          </p>
        </div>
        <PersonalInclusionControl
          value={plan?.personalInclusion ?? "consolidated"}
          disabled={loading || isUpdatingInclusion || !plan}
          onChange={(mode) => {
            void setPersonalInclusion(mode).catch((error: unknown) => {
              toast.error(
                error instanceof Error ? error.message : pl.common.requestFailed,
              );
            });
          }}
        />
        <PersonalCostDisclosure
          groups={plan?.personalGroups ?? []}
          currency={currency}
          framed
        />
        <Link
          href="/finance/personal-expenses"
          className="inline-block text-sm font-medium text-muted-foreground underline-offset-4 hover:underline"
        >
          {pl.finance.household.openPersonal}
        </Link>
      </section>

      <HouseholdLineForm
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingLine(null);
        }}
        year={year}
        month={month}
        kind={formKind}
        line={editingLine}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
