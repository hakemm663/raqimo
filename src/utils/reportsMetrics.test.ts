import test from "node:test";
import assert from "node:assert/strict";
import {
  alignTrendData,
  computeLiveFinancialReport,
  getChartThemeColors,
  formatMoney,
  formatChange,
} from "./reportsMetrics";
import { createInitialWorkspaceData } from "../services/demoDataService";
import { TrendPoint } from "../types";

test("alignTrendData trims leading empty months for all time period", () => {
  // Generate 100 empty months from 2000 to 2026, with data only in late 2026
  const dummyTrend: TrendPoint[] = [];
  for (let y = 2000; y <= 2025; y++) {
    dummyTrend.push({ date: `${y}-01-01`, income: 0, expenses: 0 });
  }
  // Add active months
  dummyTrend.push({ date: "2026-10-01", income: 0, expenses: 0 });
  dummyTrend.push({ date: "2026-11-01", income: 12000, expenses: 400 });

  const aligned = alignTrendData(dummyTrend, "all", "month", false);
  assert.ok(aligned.length < 30, "Should truncate the 25 years of dead zero columns");
  assert.equal(aligned[aligned.length - 1].income, 12000);
  assert.equal(aligned[aligned.length - 1].expenses, 400);
  assert.equal(aligned[aligned.length - 1].net, 11600);
});

test("alignTrendData preserves small periods without loss", () => {
  const quarterTrend: TrendPoint[] = [
    { date: "2026-10-01", income: 0, expenses: 0 },
    { date: "2026-11-01", income: 12000, expenses: 400 },
  ];
  const aligned = alignTrendData(quarterTrend, "quarter", "month", false);
  assert.equal(aligned.length, 2);
  assert.equal(aligned[1].income, 12000);
  assert.equal(aligned[1].net, 11600);
});

test("getChartThemeColors guarantees contrast in both dark and light modes", () => {
  const darkColors = getChartThemeColors(true);
  const lightColors = getChartThemeColors(false);

  // In dark mode, axis text must be light (#CBD5E1 or similar light tone)
  assert.equal(darkColors.axisText, "#CBD5E1");

  // In light mode, axis text must be dark slate (#334155), NOT transparent or white
  assert.equal(lightColors.axisText, "#334155");
  assert.notEqual(lightColors.axisText, "rgba(255,255,255,0.4)");
  assert.equal(lightColors.cardBg, "#FFFFFF");
});

test("formatMoney correctly formats USD currency", () => {
  assert.equal(formatMoney(11600, "USD", false), "$11,600.00");
  assert.equal(formatMoney(400, "USD", false), "$400.00");
});

test("formatChange formats percentage changes with signs", () => {
  assert.equal(formatChange(34), "+34%");
  assert.equal(formatChange(-12), "-12%");
  assert.equal(formatChange(null), "");
});

test("computeLiveFinancialReport calculates baseline, reflects recorded payments, excludes cancelled invoices, and converts currency", () => {
  const snapshot = createInitialWorkspaceData();
  const base = computeLiveFinancialReport(snapshot, "all", "2026-11-23");
  assert.equal(base.homeReport.invoiced, 35200);
  assert.equal(base.homeReport.collected, 12000);
  assert.equal(base.homeReport.expenses, 400);
  assert.equal(base.homeReport.net_cash, 11600);
  assert.equal(base.homeReport.outstanding, 23200);

  // Simulate paying $5,000 against open invoice and adding a cancelled draft that must be excluded
  snapshot.invoices[1].paidAmount += 5000;
  snapshot.invoices.push({
    id: "inv_void",
    number: "INV-VOID",
    customerId: "ct_test",
    title: "Voided",
    amount: 9999,
    paidAmount: 0,
    currency: "USD",
    status: "cancelled",
    issuedDate: "2026-11-23",
    dueDate: "2026-11-30",
  });

  const updated = computeLiveFinancialReport(snapshot, "all", "2026-11-23");
  assert.equal(updated.homeReport.invoiced, 35200);
  assert.equal(updated.homeReport.collected, 17000);
  assert.equal(updated.homeReport.net_cash, 16600);
  assert.equal(updated.homeReport.outstanding, 18200);

  // Switch display currency to SAR (3.75x USD)
  snapshot.businessProfile.defaultCurrency = "SAR";
  const sar = computeLiveFinancialReport(snapshot, "all", "2026-11-23");
  assert.equal(sar.homeReport.currency_code, "SAR");
  assert.equal(sar.homeReport.collected, 17000 * 3.75);
});
