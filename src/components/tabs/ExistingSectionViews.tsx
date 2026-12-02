import React, { useState } from "react";
import {
  FileText,
  Wallet,
  Users,
  Handshake,
  CheckSquare,
  BarChart3,
  Sparkles,
  ArrowUpRight,
  Plus,
  PlusCircle,
  Receipt,
  Building2,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  DollarSign,
  X,
} from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { computeCRMKpis } from "../../utils/crmMetrics";
import { computeTaskKpis } from "../../utils/taskMetrics";
import { formatDisplayDate } from "../../utils/dateUtils";
import { PageHeader } from "../shared/PageHeader";
import { AIInsightPanel } from "../shared/AIInsightPanel";

export const ExistingSectionViews: React.FC<{ section: string }> = ({ section }) => {
  const {
    data,
    todayISO,
    currentUserId,
    language,
    insights,
    formatMoney,
    setActiveSection,
    openEntity,
    createInvoiceFromDeal,
    recordInvoicePayment,
    voidInvoice,
    can,
    setSelectedTaskId,
    pushToast,
  } = useWorkspace();

  const isAr = language === "ar";
  const crmKpis = computeCRMKpis(data.leads, data.contacts, data.deals, data.activities, todayISO);
  const taskKpis = computeTaskKpis(data.tasks, currentUserId, todayISO);

  const activeInvoices = data.invoices.filter((i) => i.status !== "cancelled");
  const totalInvoiced = activeInvoices.reduce((s, i) => s + Number(i.amount || 0), 0);
  const totalCollected = activeInvoices.reduce((s, i) => s + Number(i.paidAmount || 0), 0);
  const totalExpenses = data.expenses.reduce((s, e) => s + Number(e.amount || 0), 0);

  const [selectedDealForInvoice, setSelectedDealForInvoice] = useState<string>(data.deals[0]?.id || "");
  const [customInvoiceTitle, setCustomInvoiceTitle] = useState<string>("");
  const [customInvoiceAmount, setCustomInvoiceAmount] = useState<string>("");
  const [payingInvoiceId, setPayingInvoiceId] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<string>("");
  const [paymentNote, setPaymentNote] = useState<string>("");

  React.useEffect(() => {
    if (!payingInvoiceId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPayingInvoiceId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [payingInvoiceId]);

  if (section === "invoices" || section === "new-invoice") {
    const selectedDealObj = data.deals.find((d) => d.id === selectedDealForInvoice);

    return (
      <div className="space-y-5 pb-12 max-w-7xl mx-auto">
        <PageHeader
          icon={section === "new-invoice" ? <PlusCircle className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
          breadcrumb={isAr ? "المالية / الفواتير" : "Finance / Invoices"}
          title={
            section === "new-invoice"
              ? isAr
                ? "إصدار فاتورة مرتبطة بالعملاء والصفقات"
                : "New Linked Invoice"
              : isAr
              ? "سجل الفواتير المرتبطة"
              : "Invoices Ledger"
          }
          subtitle={
            isAr
              ? "يعرض الفواتير الأساسية والفواتير المنشأة مباشرة من صفقات CRM أو طلبات التجارة."
              : "Includes baseline billing plus invoice drafts generated directly from CRM Deals and Operations Orders."
          }
          actions={
            <div className="flex items-center gap-2">
              {section !== "new-invoice" ? (
                <button
                  onClick={() => setActiveSection("new-invoice")}
                  className="px-4 py-2 rounded-xl bg-brand-gradient text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isAr ? "إنشاء فاتورة" : "Create Invoice"}</span>
                </button>
              ) : (
                <button
                  onClick={() => setActiveSection("invoices")}
                  className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{isAr ? "كل الفواتير" : "View All Invoices"}</span>
                </button>
              )}
              <button
                onClick={() => setActiveSection("crm-deals")}
                className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Handshake className="w-3.5 h-3.5 text-cyan-400" />
                <span>{isAr ? "صفقات CRM" : "CRM Deals"}</span>
              </button>
            </div>
          }
        />

        {/* Quick KPI summary strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-[#0F0F0F] border border-white/5 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-white/50">{isAr ? "إجمالي المفوتر" : "Total Invoiced"}</p>
              <p className="text-lg font-black font-mono text-white mt-0.5">{formatMoney(totalInvoiced)}</p>
            </div>
            <Receipt className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="p-4 rounded-2xl bg-[#0F0F0F] border border-white/5 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-white/50">{isAr ? "المحصل الفعلي" : "Total Collected"}</p>
              <p className="text-lg font-black font-mono text-emerald-400 mt-0.5">{formatMoney(totalCollected)}</p>
            </div>
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="p-4 rounded-2xl bg-[#0F0F0F] border border-white/5 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-white/50">{isAr ? "المستحق للتحصيل" : "Outstanding Balance"}</p>
              <p className="text-lg font-black font-mono text-amber-400 mt-0.5">
                {formatMoney(Math.max(0, totalInvoiced - totalCollected))}
              </p>
            </div>
            <Clock className="w-5 h-5 text-amber-400" />
          </div>
        </div>

        {/* Interactive New Invoice Draft Card when on new-invoice */}
        {section === "new-invoice" && (
          <div className="p-5 rounded-3xl bg-[#0F0F0F] border border-cyan-500/20 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <PlusCircle className="w-4 h-4 text-cyan-400" />
              <span>{isAr ? "إصدار مسودة فاتورة من صفقة CRM" : "Draft New Invoice from CRM Deal"}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-[11px] text-white/50 mb-1">
                  {isAr ? "الصفقة المرتبطة" : "Linked CRM Deal"}
                </label>
                <select
                  value={selectedDealForInvoice}
                  onChange={(e) => setSelectedDealForInvoice(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0A0A0A] border border-white/10 text-white"
                >
                  {data.deals.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.title} ({formatMoney(d.value)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-white/50 mb-1">
                  {isAr ? "عنوان الفاتورة" : "Invoice Title"}
                </label>
                <input
                  value={customInvoiceTitle}
                  onChange={(e) => setCustomInvoiceTitle(e.target.value)}
                  placeholder={selectedDealObj ? `Invoice — ${selectedDealObj.title}` : "Milestone Invoice"}
                  className="w-full px-3 py-2 rounded-xl bg-[#0A0A0A] border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-white/50 mb-1">
                  {isAr ? "المبلغ (USD أساسي)" : "Amount (USD base)"}
                </label>
                <input
                  type="number"
                  min={1}
                  value={customInvoiceAmount}
                  onChange={(e) => setCustomInvoiceAmount(e.target.value)}
                  placeholder={selectedDealObj ? String(selectedDealObj.value) : "5000"}
                  className="w-full px-3 py-2 rounded-xl bg-[#0A0A0A] border border-white/10 text-white font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => {
                  if (!selectedDealForInvoice) {
                    pushToast(isAr ? "اختر صفقة أولاً" : "Select a deal first", undefined, "warning");
                    return;
                  }
                  const amt = Number(customInvoiceAmount) > 0 ? Number(customInvoiceAmount) : undefined;
                  const title = customInvoiceTitle.trim() || undefined;
                  const inv = createInvoiceFromDeal(selectedDealForInvoice, amt, title);
                  if (inv) {
                    setCustomInvoiceTitle("");
                    setCustomInvoiceAmount("");
                    setActiveSection("invoices");
                  }
                }}
                className="px-4 py-2 rounded-xl bg-brand-gradient text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{isAr ? "إنشاء مسودة الفاتورة" : "Generate Invoice Draft"}</span>
              </button>
            </div>
          </div>
        )}

        <div className="rounded-3xl bg-[#0F0F0F] border border-white/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 text-white/50 text-[11px]">
                  <th className="py-3 px-4 text-start">{isAr ? "رقم الفاتورة" : "Number"}</th>
                  <th className="py-3 px-3 text-start">{isAr ? "الوصف" : "Title"}</th>
                  <th className="py-3 px-3 text-start">{isAr ? "العميل" : "Customer"}</th>
                  <th className="py-3 px-3 text-start">{isAr ? "الحالة" : "Status"}</th>
                  <th className="py-3 px-3 text-end">{isAr ? "المبلغ" : "Amount"}</th>
                  <th className="py-3 px-3 text-end">{isAr ? "المدفوع" : "Paid"}</th>
                  <th className="py-3 px-4 text-end">{isAr ? "إجراءات" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.invoices.map((inv) => {
                  const customer = data.contacts.find((c) => c.id === inv.customerId);
                  const remaining = Math.max(0, Number(inv.amount || 0) - Number(inv.paidAmount || 0));
                  const canPay = inv.status !== "paid" && inv.status !== "cancelled" && remaining > 0;
                  const canVoid = inv.status !== "cancelled" && Number(inv.paidAmount || 0) === 0;
                  return (
                    <tr key={inv.id} className="hover:bg-white/5">
                      <td className="py-3 px-4 font-mono font-bold text-cyan-400">{inv.number}</td>
                      <td className="py-3 px-3 font-semibold text-white">{inv.title}</td>
                      <td className="py-3 px-3">
                        {customer ? (
                          <button
                            onClick={() => openEntity("contact", customer.id)}
                            className="text-cyan-400 hover:underline cursor-pointer"
                          >
                            {customer.name}
                          </button>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold capitalize ${
                            inv.status === "paid"
                              ? "bg-emerald-500/15 text-emerald-400"
                              : inv.status === "overdue"
                              ? "bg-rose-500/15 text-rose-400"
                              : inv.status === "cancelled"
                              ? "bg-white/10 text-white/50 line-through"
                              : "bg-amber-500/15 text-amber-400"
                          }`}
                        >
                          {inv.status === "paid" ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : inv.status === "overdue" ? (
                            <AlertCircle className="w-3 h-3" />
                          ) : inv.status === "cancelled" ? (
                            <XCircle className="w-3 h-3" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-end font-mono font-bold text-white">
                        {formatMoney(inv.amount)}
                      </td>
                      <td className="py-3 px-3 text-end font-mono text-emerald-400">
                        {formatMoney(inv.paidAmount)}
                      </td>
                      <td className="py-3 px-4 text-end">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {canPay && (
                            <button
                              type="button"
                              onClick={() => {
                                setPayingInvoiceId(inv.id);
                                setPaymentAmount(String(remaining));
                                setPaymentNote("");
                              }}
                              className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <DollarSign className="w-3 h-3" />
                              <span>{isAr ? "تسجيل دفعة" : "Record Payment"}</span>
                            </button>
                          )}
                          {canVoid && can("finance", "edit") && (
                            <button
                              type="button"
                              onClick={() => voidInvoice(inv.id, "Voided from Invoices Ledger")}
                              className="px-2 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-400 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <XCircle className="w-3 h-3" />
                              <span>{isAr ? "إلغاء" : "Void"}</span>
                            </button>
                          )}
                          {!canPay && !canVoid && (
                            <span className="text-[10px] text-white/40">—</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {payingInvoiceId && (() => {
          const inv = data.invoices.find((i) => i.id === payingInvoiceId);
          if (!inv) return null;
          const remaining = Math.max(0, Number(inv.amount || 0) - Number(inv.paidAmount || 0));
          return (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
              role="dialog"
              aria-modal="true"
              aria-label={isAr ? "تسجيل دفعة فاتورة" : "Record Invoice Payment"}
              onClick={(e) => {
                if (e.target === e.currentTarget) setPayingInvoiceId(null);
              }}
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const amt = Number(paymentAmount);
                  if (!Number.isFinite(amt) || amt <= 0) {
                    pushToast(isAr ? "أدخل مبلغاً صحيحاً" : "Enter a valid payment amount", undefined, "warning");
                    return;
                  }
                  const res = recordInvoicePayment(inv.id, amt, paymentNote.trim() || undefined);
                  if (res.ok) {
                    setPayingInvoiceId(null);
                  }
                }}
                className="w-full max-w-md p-6 rounded-3xl bg-[#0F0F0F] border border-white/10 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      {isAr ? "تسجيل دفعة للفاتورة" : "Record Payment"} · {inv.number}
                    </h3>
                    <p className="text-[11px] text-white/50 mt-0.5">
                      {inv.title} · {isAr ? "المتبقي:" : "Remaining:"} {formatMoney(remaining)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPayingInvoiceId(null)}
                    aria-label="Close payment modal"
                    className="p-1.5 rounded-xl text-white/50 hover:text-white hover:bg-white/5 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-white/70 mb-1">
                    {isAr ? "مبلغ الدفعة (USD)" : "Payment Amount (USD)"}
                  </label>
                  <input
                    type="number"
                    min={0.01}
                    max={remaining}
                    step="0.01"
                    required
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#0A0A0A] border border-white/10 text-xs text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-white/70 mb-1">
                    {isAr ? "ملاحظة السداد (اختياري)" : "Payment Note (Optional)"}
                  </label>
                  <input
                    type="text"
                    value={paymentNote}
                    onChange={(e) => setPaymentNote(e.target.value)}
                    placeholder={isAr ? "تحويل بنكي / نقدي..." : "Bank transfer / Ref #..."}
                    className="w-full px-3 py-2 rounded-xl bg-[#0A0A0A] border border-white/10 text-xs text-white"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setPayingInvoiceId(null)}
                    className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-white/80 cursor-pointer"
                  >
                    {isAr ? "إلغاء" : "Cancel"}
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-brand-gradient text-white text-xs font-bold cursor-pointer"
                  >
                    {isAr ? "تأكيد الدفع" : "Confirm Payment"}
                  </button>
                </div>
              </form>
            </div>
          );
        })()}
      </div>
    );
  }

  if (section === "expenses") {
    return (
      <div className="space-y-5 pb-12 max-w-7xl mx-auto">
        <PageHeader
          icon={<Wallet className="w-5 h-5" />}
          breadcrumb={isAr ? "المالية / المصروفات" : "Finance / Expenses"}
          title={isAr ? "المصروفات التشغيلية ومصروفات المشاريع" : "Expenses & Project Costs"}
          subtitle={
            isAr
              ? "مربوطة تلقائياً بميزانيات المشاريع وصفحة التقارير."
              : "Connected directly to Project Finances and Reports totals."
          }
          actions={
            <button
              onClick={() => setActiveSection("reports")}
              className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <BarChart3 className="w-3.5 h-3.5 text-cyan-400" />
              <span>{isAr ? "التقارير المالية" : "Financial Reports"}</span>
            </button>
          }
        />

        <div className="p-4 rounded-2xl bg-[#0F0F0F] border border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-xs text-white/70">
            <Wallet className="w-4 h-4 text-rose-400" />
            <span>{isAr ? "إجمالي المصروفات المسجلة" : "Total Recorded Expenses"}</span>
          </div>
          <span className="font-mono font-black text-base text-rose-400">{formatMoney(totalExpenses)}</span>
        </div>

        <div className="space-y-2.5">
          {data.expenses.map((exp) => {
            const proj = data.projects.find((p) => p.id === exp.projectId);
            return (
              <div
                key={exp.id}
                className="p-4 rounded-2xl bg-[#0F0F0F] border border-white/5 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                    <Receipt className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">{exp.title}</p>
                    <p className="text-[11px] text-white/50 truncate">
                      {exp.category} · {exp.vendor} · {formatDisplayDate(exp.date, isAr)}
                      {proj ? ` · ${proj.name}` : ""}
                    </p>
                  </div>
                </div>
                <span className="font-mono font-black text-rose-400 shrink-0">{formatMoney(exp.amount)}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (section === "customers") {
    return (
      <div className="space-y-5 pb-12 max-w-7xl mx-auto">
        <PageHeader
          icon={<Users className="w-5 h-5" />}
          breadcrumb={isAr ? "المالية / العملاء" : "Finance / Customers"}
          title={isAr ? "دليل العملاء المتصل بـ CRM" : "Customers Directory"}
          subtitle={
            isAr
              ? "جميع العملاء هنا متزامنون مع وحدة جهات الاتصال والشركات والطلبات."
              : "Customer accounts are unified with Raqimo CRM Contacts, Companies, and Orders."
          }
          actions={
            <button
              onClick={() => setActiveSection("crm-contacts")}
              className="px-4 py-2 rounded-xl bg-brand-gradient text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              <span>{isAr ? "فتح CRM جهات الاتصال" : "Open CRM Contacts"}</span>
            </button>
          }
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.contacts.map((c) => {
            const co = data.companies.find((x) => x.id === c.companyId);
            return (
              <button
                key={c.id}
                onClick={() => openEntity("contact", c.id)}
                className="p-5 rounded-3xl bg-[#0F0F0F] border border-white/5 hover:border-white/20 cursor-pointer space-y-2 text-start"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-cyan-400 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5" />
                    {c.customerType}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-white/40" />
                </div>
                <h3 className="text-sm font-bold text-white">{c.name}</h3>
                <p className="text-xs text-white/60">{co?.name || c.position}</p>
                <p className="text-[11px] text-white/50 font-mono truncate">{c.email}</p>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-12 max-w-7xl mx-auto">
      <PageHeader
        icon={<Sparkles className="w-5 h-5" />}
        breadcrumb={isAr ? "رقيمو" : "Raqimo"}
        title={isAr ? "نظرة عامة سريعة" : "Workspace Snapshot"}
      />
      <AIInsightPanel
        contextLabel={isAr ? "التقرير التنفيذي الموحد" : "Unified Workspace Brief"}
        promptButtonLabel={isAr ? "تحديث التوصيات" : "Refresh Brief"}
        responseSummary={
          isAr
            ? `لديك ${crmKpis.openDeals} صفقات مفتوحة بقيمة ${formatMoney(crmKpis.pipelineValue)}، و${taskKpis.overdue} مهام متأخرة، وفواتير مستحقة بقيمة ${formatMoney(
                Math.max(0, totalInvoiced - totalCollected)
              )}.`
            : `Pipeline stands at ${formatMoney(crmKpis.pipelineValue)} across ${crmKpis.openDeals} open deals, with ${taskKpis.overdue} overdue task(s) and ${formatMoney(
                Math.max(0, totalInvoiced - totalCollected)
              )} outstanding receivables.`
        }
        bullets={insights.map((i) => `${isAr ? i.titleAr : i.titleEn} — ${isAr ? i.descriptionAr : i.descriptionEn}`)}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {data.tasks
          .filter((t) => !t.parentTaskId && t.status !== "Done")
          .slice(0, 4)
          .map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setSelectedTaskId(t.id);
                setActiveSection("tasks-my");
              }}
              className="p-3 rounded-2xl bg-[#0F0F0F] border border-white/5 hover:border-white/20 flex items-center justify-between text-xs cursor-pointer"
            >
              <span className="font-bold text-white truncate flex items-center gap-2">
                <CheckSquare className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                {t.title}
              </span>
              <span className="text-cyan-400 shrink-0">{t.status}</span>
            </button>
          ))}
      </div>
    </div>
  );
};
