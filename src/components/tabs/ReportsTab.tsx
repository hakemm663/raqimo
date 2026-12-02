import React, { useMemo, useState } from "react";
import {
  Sparkles,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Target,
  AlertTriangle,
  Package,
  Timer,
  Wallet,
  Pencil,
  Check,
  X,
  BarChart2,
  LineChart as LineChartIcon,
  Layers,
  ArrowUpRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  Area,
  AreaChart,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  CartesianGrid,
} from "recharts";
import { PeriodKey } from "../../types";
import { useWorkspace } from "../../context/WorkspaceContext";
import {
  alignTrendData,
  computeLiveFinancialReport,
  getChartThemeColors,
  formatMoney,
  formatChange,
} from "../../utils/reportsMetrics";

interface ReportsTabProps {
  isDark: boolean;
  language: "en" | "ar";
}

const PERIODS: { key: PeriodKey; en: string; ar: string }[] = [
  { key: "month", en: "This month", ar: "هذا الشهر" },
  { key: "quarter", en: "This quarter", ar: "هذا الربع" },
  { key: "ytd", en: "This year", ar: "هذا العام" },
  { key: "all", en: "All time", ar: "كل الفترات" },
];

const CAT_COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ec4899", "#8b5cf6", "#14b8a6", "#ef4444", "#64748b"];

const AGING: Record<string, { en: string; ar: string; bar: string; text: string }> = {
  not_due: { en: "Not due yet", ar: "لم يحن موعده", bar: "bg-emerald-400", text: "text-emerald-400" },
  no_due_date: { en: "No due date", ar: "بدون تاريخ استحقاق", bar: "bg-white/40", text: "text-white/60" },
  "1_30": { en: "1–30 days late", ar: "متأخر ١–٣٠ يومًا", bar: "bg-amber-400", text: "text-amber-400" },
  "31_60": { en: "31–60 days late", ar: "متأخر ٣١–٦٠ يومًا", bar: "bg-orange-400", text: "text-orange-400" },
  "61_90": { en: "61–90 days late", ar: "متأخر ٦١–٩٠ يومًا", bar: "bg-rose-400", text: "text-rose-400" },
  "90_plus": { en: "Over 90 days late", ar: "متأخر أكثر من ٩٠ يومًا", bar: "bg-red-500", text: "text-red-400" },
};

const AGING_ORDER = ["90_plus", "61_90", "31_60", "1_30", "not_due", "no_due_date"];

export const ReportsTab: React.FC<ReportsTabProps> = ({ isDark, language }) => {
  const isAr = language === "ar";
  const { data, todayISO, setActiveSection, pushToast } = useWorkspace();

  const [period, setPeriod] = useState<PeriodKey>("quarter");
  const [chartType, setChartType] = useState<"bar" | "line" | "area">("bar");
  const [budget, setBudget] = useState<number>(1000);
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState("1000");
  const [recalcTick, setRecalcTick] = useState(0);

  const colors = useMemo(() => getChartThemeColors(isDark), [isDark]);

  const liveBundle = useMemo(
    () => computeLiveFinancialReport(data, period, todayISO),
    [data, period, todayISO, recalcTick]
  );

  const { homeReport, products, customers, categories, aging, speed, audit, fxDisclosure } =
    liveBundle;
  const fxDisclosureEn =
    fxDisclosure.convertedNonReportingCount > 0
      ? `Figures normalized to ${fxDisclosure.reportingCurrency} (1 USD = ${fxDisclosure.fxRateFromUSD} ${fxDisclosure.reportingCurrency}). ${fxDisclosure.convertedNonReportingCount} multi-currency record(s) converted.`
      : `All figures reported live in ${fxDisclosure.reportingCurrency} (1 USD = ${fxDisclosure.fxRateFromUSD} ${fxDisclosure.reportingCurrency}).`;
  const fxDisclosureAr =
    fxDisclosure.convertedNonReportingCount > 0
      ? `تم توحيد جميع الأرقام بعملة ${fxDisclosure.reportingCurrency} (1 USD = ${fxDisclosure.fxRateFromUSD} ${fxDisclosure.reportingCurrency}) مع تحويل ${fxDisclosure.convertedNonReportingCount} سجل/سجلات بعملات أخرى.`
      : `جميع الأرقام معروضة مباشرة بعملة ${fxDisclosure.reportingCurrency} (1 USD = ${fxDisclosure.fxRateFromUSD} ${fxDisclosure.reportingCurrency}).`;

  const periodLabel = PERIODS.find((p) => p.key === period) || PERIODS[1];

  const chartData = useMemo(() => {
    if (!homeReport.trend || homeReport.trend.length === 0) return [];
    return alignTrendData(
      homeReport.trend,
      period,
      homeReport.period?.granularity || "month",
      isAr
    );
  }, [homeReport, period, isAr]);

  const agingRows = useMemo(() => {
    return (aging || [])
      .filter((a) => a.amount > 0)
      .sort((a, b) => AGING_ORDER.indexOf(a.bucket) - AGING_ORDER.indexOf(b.bucket));
  }, [aging]);

  const owedTotal = agingRows.reduce((sum, a) => sum + a.amount, 0);

  const cats = useMemo(() => {
    return (categories || []).map((c, i) => ({
      name: c.category || (isAr ? "أخرى" : "Other"),
      amount: Number(c.amount || 0),
      share: Number(c.share || 0),
      color: CAT_COLORS[i % CAT_COLORS.length],
    }));
  }, [categories, isAr]);

  const currencyCode = homeReport.currency_code || "USD";

  const handleSaveBudget = () => {
    const val = Number(budgetInput);
    if (Number.isFinite(val) && val > 0) {
      setBudget(val);
      pushToast(isAr ? "تم تحديث ميزانية المصروفات" : "Monthly expense budget updated", formatMoney(val, currencyCode, isAr));
    }
    setEditingBudget(false);
  };

  return (
    <div className="space-y-5 pb-12 max-w-7xl mx-auto px-1 sm:px-2">
      {/* Reports Header & Period Tabs */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight">
            {isAr ? "التقارير المالية الحية" : "Reports"}
          </h2>
          <span className="text-xs text-white/60">
            {isAr
              ? "محسوبة مباشرةً من الفواتير والطلبات والمصروفات الفعلية في مساحة العمل"
              : "How your business is doing — computed live from workspace invoices, orders & expenses"}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex gap-1.5 flex-wrap p-1 rounded-full bg-white/5 border border-white/5" role="tablist">
            {PERIODS.map((p) => {
              const isSelected = period === p.key;
              return (
                <button
                  key={p.key}
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setPeriod(p.key)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-emerald-500 text-black font-extrabold shadow-sm scale-[1.02]"
                      : "text-white/70 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {isAr ? p.ar : p.en}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setRecalcTick((t) => t + 1);
              pushToast(isAr ? "تمت مزامنة الأرقام الحية" : "Live report figures synced");
            }}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-colors cursor-pointer"
            title={isAr ? "تحديث الأرقام الحية" : "Recalculate from workspace"}
            aria-label={isAr ? "تحديث الأرقام الحية" : "Recalculate from workspace"}
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Period in brief (Live summary card) */}
      <section className="p-5 rounded-3xl bg-[#0F0F0F] border border-white/5 space-y-3 relative overflow-hidden transition-colors shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-emerald-400">
                {isAr ? `${periodLabel.ar} باختصار` : `${periodLabel.en} in brief`}
              </h3>
              <p className="text-[10px] text-white/50">
                {isAr ? "ملخص فوري من السجلات المحاسبية الحية" : "From your live workspace ledger"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveSection("finance-analytics")}
            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-cyan-400 flex items-center gap-1 cursor-pointer"
          >
            <span>{isAr ? "تحليلات الأعمال" : "Open Analytics BI"}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-1.5 pt-1">
          <p className="text-sm font-black text-white">
            {isAr ? audit.headline.ar : audit.headline.en}
          </p>
          <p className="text-xs text-white/70 leading-relaxed">
            {isAr ? audit.summary.ar : audit.summary.en}
          </p>

          <ol className="space-y-2 pt-2">
            {audit.actions.map((action, i) => (
              <li key={i} className="flex items-center gap-2.5 text-xs text-white/80">
                <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-400 font-bold text-[10px] flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <span>{isAr ? action.ar : action.en}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4 Headline KPI Cards (Clickable Drilldowns) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Sales */}
        <button
          type="button"
          onClick={() => setActiveSection("invoices")}
          className="text-start p-4 rounded-3xl bg-[#0F0F0F] border border-white/5 hover:border-cyan-500/40 transition-colors shadow-sm cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-bold text-white/60">{isAr ? "المبيعات" : "Sales"}</div>
            <ArrowUpRight className="w-3.5 h-3.5 text-white/40 group-hover:text-cyan-400 transition-colors" />
          </div>
          <div className="text-[10px] text-white/40">{isAr ? "فواتير صدرت (غير ملغاة)" : "Invoices issued (excl. void)"}</div>
          <div className="mt-2 text-xl font-black text-white font-mono">
            {formatMoney(homeReport.invoiced, currencyCode, isAr)}
          </div>
          {homeReport.invoiced_change_pct != null && (
            <div className="mt-1 text-[10px] font-bold text-emerald-400 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>{formatChange(homeReport.invoiced_change_pct)}</span>
            </div>
          )}
        </button>

        {/* Money received */}
        <button
          type="button"
          onClick={() => setActiveSection("invoices")}
          className="text-start p-4 rounded-3xl bg-[#0F0F0F] border border-white/5 hover:border-emerald-500/40 transition-colors shadow-sm cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-bold text-white/60">{isAr ? "المبالغ المحصلة" : "Money received"}</div>
            <ArrowUpRight className="w-3.5 h-3.5 text-white/40 group-hover:text-emerald-400 transition-colors" />
          </div>
          <div className="text-[10px] text-white/40">{isAr ? "مدفوعات فعلية" : "Actual payments"}</div>
          <div className="mt-2 text-xl font-black text-white font-mono">
            {formatMoney(homeReport.collected, currencyCode, isAr)}
          </div>
          {homeReport.collected_change_pct != null && (
            <div className="mt-1 text-[10px] font-bold text-emerald-400 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>{formatChange(homeReport.collected_change_pct)}</span>
            </div>
          )}
        </button>

        {/* Expenses */}
        <button
          type="button"
          onClick={() => setActiveSection("expenses")}
          className="text-start p-4 rounded-3xl bg-[#0F0F0F] border border-white/5 hover:border-rose-500/40 transition-colors shadow-sm cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-bold text-white/60">{isAr ? "المصروفات" : "Expenses"}</div>
            <ArrowUpRight className="w-3.5 h-3.5 text-white/40 group-hover:text-rose-400 transition-colors" />
          </div>
          <div className="text-[10px] text-white/40">{isAr ? "ما أنفقته" : "What you spent"}</div>
          <div className="mt-2 text-xl font-black text-white font-mono">
            {formatMoney(homeReport.expenses, currencyCode, isAr)}
          </div>
          {homeReport.expenses_change_pct != null && (
            <div className="mt-1 text-[10px] font-bold text-rose-400 flex items-center gap-1">
              <TrendingDown className="w-3 h-3" />
              <span>{formatChange(homeReport.expenses_change_pct)}</span>
            </div>
          )}
        </button>

        {/* Net cash */}
        <button
          type="button"
          onClick={() => setActiveSection("ops-orders")}
          className="text-start p-4 rounded-3xl bg-[#0F0F0F] border border-white/5 hover:border-cyan-500/40 transition-colors shadow-sm cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-bold text-white/60">{isAr ? "صافي النقد" : "Net cash"}</div>
            <ArrowUpRight className="w-3.5 h-3.5 text-white/40 group-hover:text-cyan-400 transition-colors" />
          </div>
          <div className="text-[10px] text-white/40">{isAr ? "المحصل − المصروفات" : "Received − expenses"}</div>
          <div className="mt-2 text-xl font-black text-white font-mono">
            {formatMoney(homeReport.net_cash, currencyCode, isAr)}
          </div>
          {homeReport.net_cash_change_pct != null && (
            <div className="mt-1 text-[10px] font-bold text-emerald-400 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>{formatChange(homeReport.net_cash_change_pct)}</span>
            </div>
          )}
        </button>
      </section>

      {/* Live FX conversion disclosure */}
      <p className="text-[11px] text-white/60 px-1 -mt-2">
        {isAr ? fxDisclosureAr : fxDisclosureEn}
      </p>

      {/* Main Data Visualization: Money In vs Money Out */}
      <section className="p-5 rounded-3xl bg-[#0F0F0F] border border-white/5 space-y-4 transition-colors shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>{isAr ? "الداخل والخارج" : "Money in vs. money out"}</span>
              <span className="text-white/40 font-normal">·</span>
              <span className="text-white/60 font-medium">{isAr ? periodLabel.ar : periodLabel.en}</span>
            </h3>
            <p className="text-[10px] text-white/50 mt-0.5">
              {isAr
                ? "مقارنة الإيرادات المحصلة مقابل المصروفات التشغيلية عبر الفترات"
                : "Cash collected vs. operating expenses across aligned reporting intervals"}
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white/5 border border-white/5">
            <button
              type="button"
              onClick={() => setChartType("bar")}
              className={`p-1.5 px-2.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                chartType === "bar"
                  ? "bg-white/10 text-white font-bold shadow-sm"
                  : "text-white/60 hover:text-white"
              }`}
              title="Bar Chart"
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isAr ? "أعمدة" : "Bar"}</span>
            </button>
            <button
              type="button"
              onClick={() => setChartType("line")}
              className={`p-1.5 px-2.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                chartType === "line"
                  ? "bg-white/10 text-white font-bold shadow-sm"
                  : "text-white/60 hover:text-white"
              }`}
              title="Line Chart"
            >
              <LineChartIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isAr ? "خطي" : "Line"}</span>
            </button>
            <button
              type="button"
              onClick={() => setChartType("area")}
              className={`p-1.5 px-2.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                chartType === "area"
                  ? "bg-white/10 text-white font-bold shadow-sm"
                  : "text-white/60 hover:text-white"
              }`}
              title="Area Chart"
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isAr ? "مساحي" : "Area"}</span>
            </button>
          </div>
        </div>

        {chartData.length === 0 ? (
          <div className="h-64 rounded-2xl bg-white/5 flex items-center justify-center text-xs text-white/50">
            {isAr ? "لا حركة في هذه الفترة بعد." : "No money moved in this period yet."}
          </div>
        ) : (
          <div className="w-full h-64 sm:h-72 transition-colors relative" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === "bar" ? (
                <BarChart
                  data={chartData}
                  margin={{ top: 12, right: 16, left: -10, bottom: 4 }}
                  barCategoryGap="25%"
                  barGap={4}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colors.gridLine} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fontWeight: 600, fill: colors.axisText }}
                    axisLine={false}
                    tickLine={false}
                    interval={chartData.length > 20 ? "preserveStartEnd" : 0}
                  />
                  <YAxis
                    tick={{ fontSize: 9, fontWeight: 600, fill: colors.axisText }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => (Math.abs(v) >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
                  />
                  <Tooltip
                    cursor={{ fill: isDark ? "rgba(255,255,255,0.04)" : "rgba(15,23,42,0.04)" }}
                    contentStyle={{
                      backgroundColor: colors.tooltipBg,
                      borderColor: colors.tooltipBorder,
                      borderRadius: 12,
                      fontSize: 11,
                      color: colors.tooltipText,
                      boxShadow: "0 10px 25px -5px rgba(0,0,0,0.3)",
                    }}
                    formatter={(val: any, name: any) => [
                      formatMoney(Number(val), currencyCode, isAr),
                      name === "income" ? (isAr ? "محصّل" : "Received") : (isAr ? "مصروفات" : "Expenses"),
                    ]}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="rect"
                    iconSize={10}
                    wrapperStyle={{ paddingTop: 8, fontSize: 11 }}
                    formatter={(k) => (
                      <span style={{ color: colors.axisText, fontWeight: 600, paddingLeft: 4, paddingRight: 4 }}>
                        {k === "income" ? (isAr ? "محصّل" : "Received") : (isAr ? "مصروفات" : "Expenses")}
                      </span>
                    )}
                  />
                  <Bar dataKey="expenses" fill={colors.expenseBar} radius={[4, 4, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="income" fill={colors.incomeBar} radius={[4, 4, 0, 0]} maxBarSize={32} />
                </BarChart>
              ) : chartType === "line" ? (
                <LineChart data={chartData} margin={{ top: 12, right: 16, left: -10, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colors.gridLine} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fontWeight: 600, fill: colors.axisText }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 9, fontWeight: 600, fill: colors.axisText }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => (Math.abs(v) >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: colors.tooltipBg,
                      borderColor: colors.tooltipBorder,
                      borderRadius: 12,
                      fontSize: 11,
                      color: colors.tooltipText,
                    }}
                    formatter={(val: any, name: any) => [
                      formatMoney(Number(val), currencyCode, isAr),
                      name === "income" ? (isAr ? "محصّل" : "Received") : (isAr ? "مصروفات" : "Expenses"),
                    ]}
                  />
                  <Legend
                    verticalAlign="bottom"
                    wrapperStyle={{ paddingTop: 8, fontSize: 11 }}
                    formatter={(k) => (
                      <span style={{ color: colors.axisText, fontWeight: 600, paddingLeft: 4, paddingRight: 4 }}>
                        {k === "income" ? (isAr ? "محصّل" : "Received") : (isAr ? "مصروفات" : "Expenses")}
                      </span>
                    )}
                  />
                  <Line
                    type="monotone"
                    dataKey="income"
                    stroke={colors.incomeBar}
                    strokeWidth={3}
                    dot={{ r: 4, fill: colors.incomeBar }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="expenses"
                    stroke={colors.expenseBar}
                    strokeWidth={3}
                    dot={{ r: 4, fill: colors.expenseBar }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              ) : (
                <AreaChart data={chartData} margin={{ top: 12, right: 16, left: -10, bottom: 4 }}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={colors.incomeBar} stopOpacity={0.35} />
                      <stop offset="95%" stopColor={colors.incomeBar} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={colors.expenseBar} stopOpacity={0.35} />
                      <stop offset="95%" stopColor={colors.expenseBar} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colors.gridLine} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fontWeight: 600, fill: colors.axisText }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 9, fontWeight: 600, fill: colors.axisText }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => (Math.abs(v) >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: colors.tooltipBg,
                      borderColor: colors.tooltipBorder,
                      borderRadius: 12,
                      fontSize: 11,
                      color: colors.tooltipText,
                    }}
                    formatter={(val: any, name: any) => [
                      formatMoney(Number(val), currencyCode, isAr),
                      name === "income" ? (isAr ? "محصّل" : "Received") : (isAr ? "مصروفات" : "Expenses"),
                    ]}
                  />
                  <Legend
                    verticalAlign="bottom"
                    wrapperStyle={{ paddingTop: 8, fontSize: 11 }}
                    formatter={(k) => (
                      <span style={{ color: colors.axisText, fontWeight: 600, paddingLeft: 4, paddingRight: 4 }}>
                        {k === "income" ? (isAr ? "محصّل" : "Received") : (isAr ? "مصروفات" : "Expenses")}
                      </span>
                    )}
                  />
                  <Area
                    type="monotone"
                    dataKey="income"
                    stroke={colors.incomeBar}
                    fillOpacity={1}
                    fill="url(#colorIncome)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="expenses"
                    stroke={colors.expenseBar}
                    fillOpacity={1}
                    fill="url(#colorExpense)"
                    strokeWidth={2}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Row 2: Getting Paid & Money Owed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Getting paid */}
        <section className="p-5 rounded-3xl bg-[#0F0F0F] border border-white/5 space-y-4 transition-colors shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-2xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center shrink-0">
              <Timer className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">{isAr ? "سرعة التحصيل" : "Getting paid"}</h3>
              <p className="text-[10px] text-white/50">{isAr ? periodLabel.ar : periodLabel.en}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-2xl bg-[#0A0A0A] border border-white/5">
              <div className="text-lg font-black text-white font-mono">{homeReport.collection_rate}%</div>
              <div className="text-[10px] text-white/50 mt-0.5">{isAr ? "نسبة التحصيل" : "Collected of billed"}</div>
            </div>
            <div className="p-3 rounded-2xl bg-[#0A0A0A] border border-white/5">
              <div className="text-lg font-black text-white font-mono">
                {speed.avg_days != null ? `${speed.avg_days} ${isAr ? "يوم" : "d"}` : "—"}
              </div>
              <div className="text-[10px] text-white/50 mt-0.5">{isAr ? "متوسط أيام السداد" : "Avg. days to pay"}</div>
            </div>
            <div className="p-3 rounded-2xl bg-[#0A0A0A] border border-white/5">
              <div className="text-lg font-black text-white font-mono">
                {`${speed.on_time_count}/${speed.paid_invoice_count}`}
              </div>
              <div className="text-[10px] text-white/50 mt-0.5">{isAr ? "سُددت في موعدها" : "Paid on time"}</div>
            </div>
          </div>

          <p className="text-[11px] text-white/60">
            {isAr
              ? `محسوبة من ${speed.paid_invoice_count} فاتورة سُددت بالكامل في هذه الفترة.`
              : `Based on ${speed.paid_invoice_count} invoice(s) fully paid in this period.`}
          </p>
        </section>

        {/* Money owed right now */}
        <section className="p-5 rounded-3xl bg-[#0F0F0F] border border-white/5 space-y-4 transition-colors shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">{isAr ? "المستحق لك الآن" : "Owed to you right now"}</h3>
                <p className="text-[10px] text-white/50">{isAr ? "تعمير الذمم المدينة" : "Outstanding receivables aging"}</p>
              </div>
            </div>
            <span className="text-sm font-black text-white font-mono">
              {formatMoney(owedTotal, currencyCode, isAr)}
            </span>
          </div>

          <div className="space-y-2.5">
            {agingRows.length === 0 ? (
              <div className="p-4 rounded-2xl bg-[#0A0A0A] border border-white/5 text-center text-xs text-emerald-400 font-bold">
                {isAr ? "لا توجد ذمم مدينة مستحقة حالياً" : "All issued invoices are settled."}
              </div>
            ) : (
              agingRows.map((a) => {
                const m = AGING[a.bucket] ?? { en: a.bucket, ar: a.bucket, bar: "bg-white/40", text: "text-white/60" };
                const pct = owedTotal ? Math.round((a.amount / owedTotal) * 100) : 100;
                return (
                  <div key={a.bucket} className="space-y-1 p-2 rounded-xl bg-[#0A0A0A] border border-white/5">
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-bold ${m.text}`}>{isAr ? m.ar : m.en}</span>
                      <span className="font-bold text-white font-mono">
                        {formatMoney(a.amount, currencyCode, isAr)}{" "}
                        <span className="text-white/40 font-normal">· {a.invoice_count}</span>
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div className={`h-full rounded-full ${m.bar}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Row 3: What Earns You Most & Best Customers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Products */}
        <section className="p-5 rounded-3xl bg-[#0F0F0F] border border-white/5 space-y-4 transition-colors shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-2xl bg-blue-500/15 text-blue-400 flex items-center justify-center shrink-0">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">{isAr ? "ما يحقق لك أكثر دخل" : "What earns you the most"}</h3>
              <p className="text-[10px] text-white/50">{isAr ? periodLabel.ar : periodLabel.en}</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {products.length === 0 ? (
              <div className="p-4 rounded-2xl bg-[#0A0A0A] border border-white/5 text-center text-xs text-white/50">
                {isAr ? "لا توجد مبيعات أصناف في هذه الفترة." : "No catalog revenue recorded in this period."}
              </div>
            ) : (
              products.map((p, idx) => (
                <div key={p.product_id || idx} className="p-3 rounded-2xl bg-[#0A0A0A] border border-white/5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-bold text-white truncate">{p.name}</span>
                    </div>
                    <span className="text-xs font-bold text-emerald-400 font-mono shrink-0">
                      {formatMoney(p.revenue, currencyCode, isAr)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-white/50 px-1">
                    <span>{isAr ? `الكمية: ${p.quantity}` : `Qty: ${p.quantity}`}</span>
                    <span>{isAr ? `${p.invoice_count} طلب/فاتورة` : `${p.invoice_count} order/inv(s)`}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Best Customers */}
        <section className="p-5 rounded-3xl bg-[#0F0F0F] border border-white/5 space-y-4 transition-colors shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
              <Target className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">{isAr ? "أفضل عملائك" : "Your best customers"}</h3>
              <p className="text-[10px] text-white/50">{isAr ? periodLabel.ar : periodLabel.en}</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {customers.length === 0 ? (
              <div className="p-4 rounded-2xl bg-[#0A0A0A] border border-white/5 text-center text-xs text-white/50">
                {isAr ? "لا توجد فواتير عملاء في هذه الفترة." : "No customer invoices in this period."}
              </div>
            ) : (
              customers.map((c, idx) => (
                <div key={c.customer_id || idx} className="p-3 rounded-2xl bg-[#0A0A0A] border border-white/5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-bold text-white truncate">{c.name}</span>
                    </div>
                    <span className="text-xs font-bold text-emerald-400 font-mono shrink-0">
                      {formatMoney(c.invoiced, currencyCode, isAr)}
                    </span>
                  </div>
                  <div className="text-[10px] text-amber-400 px-1">
                    {c.outstanding > 0 ? (
                      isAr
                        ? `متبقٍ ${formatMoney(c.outstanding, currencyCode, isAr)}`
                        : `Still owes ${formatMoney(c.outstanding, currencyCode, isAr)}`
                    ) : (
                      <span className="text-emerald-400">{isAr ? "مسدد بالكامل" : "Fully paid"}</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Row 4: Where Your Money Goes (Expenses & Pie Chart) */}
      <section className="p-5 rounded-3xl bg-[#0F0F0F] border border-white/5 space-y-4 transition-colors shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">{isAr ? "أين تذهب أموالك" : "Where your money goes"}</h3>
              <p className="text-[10px] text-white/50">{isAr ? periodLabel.ar : periodLabel.en}</p>
            </div>
          </div>
          <span className="text-sm font-black text-white font-mono">
            {formatMoney(homeReport.expenses, currencyCode, isAr)}
          </span>
        </div>

        {/* Interactive Budget progress bar */}
        <div className="p-3 rounded-2xl bg-[#0A0A0A] border border-white/5 space-y-2">
          <div className="flex items-center justify-between text-xs flex-wrap gap-2">
            <div className="flex items-center gap-2 text-white/60">
              <span>{isAr ? "من ميزانية المصروفات" : "of expense budget"}</span>
              {editingBudget ? (
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="1"
                    value={budgetInput}
                    onChange={(e) => setBudgetInput(e.target.value)}
                    aria-label={isAr ? "قيمة الميزانية" : "Expense budget"}
                    className="w-24 px-2 py-0.5 rounded-lg bg-white/10 border border-white/15 text-white font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleSaveBudget}
                    aria-label="Save budget"
                    className="p-1 rounded-lg bg-emerald-500/20 text-emerald-400 cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingBudget(false)}
                    aria-label="Cancel editing budget"
                    className="p-1 rounded-lg bg-white/5 text-white/60 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setBudgetInput(String(budget));
                    setEditingBudget(true);
                  }}
                  className="font-bold text-white font-mono inline-flex items-center gap-1 hover:text-cyan-400 cursor-pointer"
                  title={isAr ? "تعديل الميزانية" : "Edit budget"}
                >
                  <span>{formatMoney(budget, currencyCode, isAr)}</span>
                  <Pencil className="w-3 h-3 text-white/40" />
                </button>
              )}
            </div>
            <span className="font-bold text-emerald-400 font-mono">
              {budget > 0 ? Math.round((homeReport.expenses / budget) * 100) : 0}%
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{
                width: `${Math.min(100, budget > 0 ? Math.round((homeReport.expenses / budget) * 100) : 0)}%`,
              }}
            />
          </div>
        </div>

        {/* Pie Chart and breakdown */}
        <div className="grid grid-cols-12 gap-4 items-center">
          <div className="col-span-12 sm:col-span-5 h-44" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={cats}
                  dataKey="amount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={68}
                  paddingAngle={3}
                >
                  {cats.map((c, i) => (
                    <Cell key={i} fill={c.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: colors.tooltipBg,
                    borderColor: colors.tooltipBorder,
                    borderRadius: 12,
                    fontSize: 11,
                    color: colors.tooltipText,
                  }}
                  formatter={(val: any) => formatMoney(Number(val), currencyCode, isAr)}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <ul className="col-span-12 sm:col-span-7 space-y-2 text-xs">
            {cats.length === 0 ? (
              <li className="p-3 rounded-xl bg-[#0A0A0A] border border-white/5 text-white/50 text-center">
                {isAr ? "لا توجد مصروفات مسجلة في هذه الفترة." : "No expenses recorded in this period."}
              </li>
            ) : (
              cats.map((c) => (
                <li
                  key={c.name}
                  className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#0A0A0A] border border-white/5"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: c.color }}
                      aria-hidden="true"
                    />
                    <span className="text-white/80 font-medium truncate">{c.name}</span>
                  </span>
                  <span className="font-bold text-white font-mono shrink-0">
                    {formatMoney(c.amount, currencyCode, isAr)}{" "}
                    <span className="text-white/50 font-normal">· {c.share}%</span>
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>
      </section>
    </div>
  );
};
