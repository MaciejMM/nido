export interface ExpenseCategoryDto {
  id: string;
  name: string;
  icon: string;
  color: string;
  monthlyLimit: number | null;
  isDefault: boolean;
  createdAt: string;
}

export interface ExpenseDto {
  id: string;
  amount: number;
  title: string;
  categoryId: string;
  category?: ExpenseCategoryDto;
  date: string;
  notes?: string;
  currency: string;
  importHash?: string;
  importSource?: "mbank_csv";
  attributedYear?: number;
  attributedMonth?: number;
  carriedFromPreviousMonth?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ImportResult {
  imported: number;
  duplicatesSkipped: number;
  outOfMonthSkipped: number;
  carriedFromPreviousMonth: number;
  invalidRows: number;
  errors?: string[];
}

export interface CreateExpenseInput {
  amount: number;
  title: string;
  categoryId: string;
  date: Date;
  notes?: string;
}

export interface UpdateExpenseInput {
  amount?: number;
  title?: string;
  categoryId?: string;
  date?: Date;
  notes?: string;
}

export interface BulkUpdateExpenseCategoryInput {
  ids: string[];
  categoryId: string;
}

export interface BulkUpdateExpenseCategoryResult {
  updated: number;
}

export interface BulkDeleteExpensesInput {
  ids: string[];
}

export interface BulkDeleteExpensesResult {
  deleted: number;
}

export interface ListExpensesFilters {
  categoryId?: string;
  month?: number;
  year?: number;
  dateFrom?: Date;
  dateTo?: Date;
}

export interface CreateCategoryInput {
  name: string;
  icon: string;
  color: string;
  monthlyLimit?: number | null;
}

export interface UpdateCategoryInput {
  monthlyLimit?: number | null;
}

export interface MonthlyBudgetDto {
  id: string;
  year: number;
  month: number;
  limitAmount: number;
}

export interface UpsertBudgetInput {
  year: number;
  month: number;
  limitAmount: number;
}

export interface PaycheckAnchorDto {
  operationDate: string;
  amount: number;
  title: string;
}

export interface AccountBalanceDto {
  balance: number;
  asOf: string;
  source: "import" | "manual";
  updatedAt: string;
}

export interface UpdateAccountBalanceInput {
  balance: number;
  asOf?: Date;
}

export interface BudgetDashboardDto {
  year: number;
  month: number;
  limitAmount: number;
  spent: number;
  remaining: number;
  utilizationPercent: number;
  daysLeft: number;
  daysElapsed: number;
  daysInMonth: number;
  dailyAllowance: number;
  avgDailySpend: number;
  projectedOverspend: boolean;
  currency: string;
  spentSincePaycheck?: number;
  paycheckAnchor?: PaycheckAnchorDto;
  accountBalance?: number;
  accountBalanceAsOf?: string;
  accountBalanceSource?: "import" | "manual";
}

export interface CategorySpendItem {
  categoryId: string;
  categoryName: string;
  color: string;
  amount: number;
  percent: number;
  limitAmount: number | null;
  utilizationPercent: number | null;
}

export interface MonthlySpendItem {
  monthKey: string;
  label: string;
  spent: number;
  limit: number;
}

export interface DailySpendItem {
  day: number;
  amount: number;
}

export interface FinanceAnalyticsDto {
  year: number;
  month: number;
  limitAmount: number;
  categoryBreakdown: CategorySpendItem[];
  monthlyTrend: MonthlySpendItem[];
  dailySpending: DailySpendItem[];
  totalSpent: number;
}

export type AiInsightSeverity = "info" | "warning" | "success";

export interface AiInsight {
  id: string;
  title: string;
  message: string;
  severity: AiInsightSeverity;
}

export interface MonthAnalysisDto {
  year: number;
  month: number;
  summary: string;
  insights: AiInsight[];
}

export interface NotificationSettingsDto {
  enabled: boolean;
  reminderHour: number;
  timezone: string;
}

export interface UpdateNotificationSettingsInput {
  enabled: boolean;
  reminderHour: number;
  timezone: string;
}

export interface PushSubscribeInput {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export type PersonalExpenseVisibility = "private" | "shared";

export interface PersonalExpenseDto {
  id: string;
  year: number;
  month: number;
  title: string;
  amount: number;
  currency: string;
  isPaid: boolean;
  paidAt?: string;
  notes?: string;
  sortOrder: number;
  visibility: PersonalExpenseVisibility;
  categoryId?: string;
  category?: ExpenseCategoryDto;
  createdAt: string;
  updatedAt: string;
}

export interface PersonalExpenseSummary {
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  paidCount: number;
  unpaidCount: number;
  currency: string;
}

export interface PersonalExpenseListResponse {
  items: PersonalExpenseDto[];
  summary: PersonalExpenseSummary;
}

export interface CreatePersonalExpenseInput {
  year: number;
  month: number;
  title: string;
  amount: number;
  notes?: string;
  visibility?: PersonalExpenseVisibility;
  categoryId?: string | null;
}

export interface UpdatePersonalExpenseInput {
  title?: string;
  amount?: number;
  notes?: string | null;
  visibility?: PersonalExpenseVisibility;
  categoryId?: string | null;
}

export interface PatchPersonalExpenseInput {
  isPaid?: boolean;
  title?: string;
  amount?: number;
  notes?: string | null;
}

export interface CopyFromPreviousMonthInput {
  year: number;
  month: number;
  expenseIds: string[];
}

export interface CopyFromPreviousMonthResult {
  copied: number;
}

export type HouseholdLineKind = "income" | "expense";

export type PersonalInclusionMode = "all" | "consolidated" | "none";

export interface HouseholdLineDto {
  id: string;
  year: number;
  month: number;
  kind: HouseholdLineKind;
  title: string;
  amount: number;
  notes?: string;
  sortOrder: number;
  isRealized: boolean;
  realizedAt?: string;
  categoryId?: string;
  category?: ExpenseCategoryDto;
  createdAt: string;
  updatedAt: string;
}

export interface HouseholdPersonalLine {
  id: string;
  title: string;
  amount: number;
  source: "personal" | "consolidated";
  categoryName?: string;
  categoryIcon?: string;
  categoryColor?: string;
}

export interface HouseholdPersonalGroup {
  id: string;
  label: string;
  lines: HouseholdPersonalLine[];
  total: number;
}

export interface HouseholdPlanSummary {
  totalIncome: number;
  householdExpenses: number;
  personalExpenses: number;
  totalCosts: number;
  savings: number;
  currency: string;
  incomeCount: number;
  expenseCount: number;
  personalCount: number;
}

export interface HouseholdPlanDto {
  year: number;
  month: number;
  personalInclusion: PersonalInclusionMode;
  incomes: HouseholdLineDto[];
  expenses: HouseholdLineDto[];
  personalGroups: HouseholdPersonalGroup[];
  personalLines: HouseholdPersonalLine[];
  summary: HouseholdPlanSummary;
}

export interface CreateHouseholdLineInput {
  year: number;
  month: number;
  kind: HouseholdLineKind;
  title: string;
  amount: number;
  notes?: string;
  categoryId?: string | null;
}

export interface UpdateHouseholdLineInput {
  title?: string;
  amount?: number;
  notes?: string | null;
  categoryId?: string | null;
  isRealized?: boolean;
}

export interface UpdateHouseholdSettingsInput {
  year: number;
  month: number;
  personalInclusion: PersonalInclusionMode;
}

export interface CopyHouseholdPlanInput {
  year: number;
  month: number;
}

export interface CopyHouseholdPlanResult {
  copied: number;
}
