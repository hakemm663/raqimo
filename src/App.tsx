/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { LogIn, ShieldCheck, Globe, Sun, Moon } from "lucide-react";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { RaqimoLogo } from "./components/RaqimoLogo";
import { ReportsTab } from "./components/tabs/ReportsTab";
import { ExistingSectionViews } from "./components/tabs/ExistingSectionViews";
import { CommandCenterPage } from "./components/command-center/CommandCenterPage";
import { SocialInboxPage } from "./components/social/SocialInboxPage";
import { SocialPublishingPage } from "./components/social/SocialPublishingPage";
import { CRMOverview } from "./components/crm/CRMOverview";
import { LeadsPage } from "./components/crm/LeadsPage";
import { ContactsPage } from "./components/crm/ContactsPage";
import { CompaniesPage } from "./components/crm/CompaniesPage";
import { DealsPage } from "./components/crm/DealsPage";
import { ActivitiesPage } from "./components/crm/ActivitiesPage";
import { FollowUpsPage } from "./components/crm/FollowUpsPage";
import { TasksOverview } from "./components/tasks/TasksOverview";
import { MyTasksPage } from "./components/tasks/MyTasksPage";
import { ProjectsPage } from "./components/tasks/ProjectsPage";
import { BoardsPage } from "./components/tasks/BoardsPage";
import { CalendarPage } from "./components/tasks/CalendarPage";
import { TimelinePage } from "./components/tasks/TimelinePage";
import { WorkloadPage } from "./components/tasks/WorkloadPage";
import { ProductsCatalogPage, InventoryPage } from "./components/operations/ProductsInventoryPage";
import { OrdersPage, FulfillmentPage } from "./components/operations/OrdersFulfillmentPage";
import { DeliveriesPage, CustomerTrackingPage } from "./components/operations/DeliveriesTrackingPage";
import { TeamOverviewPage, EmployeesPage } from "./components/hr/TeamOverviewEmployees";
import { AttendancePage, ShiftsPage } from "./components/hr/AttendanceShiftsPage";
import {
  LeaveApprovalsPage,
  RolesPermissionsPage,
  PerformancePage,
} from "./components/hr/LeaveRolesPerformancePage";
import { BusinessAnalyticsPage } from "./components/finance/BusinessAnalyticsPage";
import {
  IntelligenceHubPage,
  AIProvidersPage,
  AutomationsHistoryPage,
} from "./components/intelligence/IntelligencePages";
import { FloatingAIAssistant } from "./components/intelligence/FloatingAIAssistant";
import { IntegrationsPage } from "./components/integrations/IntegrationsPage";
import { SettingsPages } from "./components/settings/SettingsPages";
import { GlobalCommandPalette } from "./components/shared/GlobalCommandPalette";
import { GlobalQuickCreate } from "./components/shared/GlobalQuickCreate";
import { ToastHost } from "./components/shared/ToastHost";
import { RaqimoDocsPage } from "./components/docs/RaqimoDocsPage";
import { WorkspaceProvider, useWorkspace } from "./context/WorkspaceContext";
import { authenticateTestUser } from "./lib/api";
import { NavSectionId } from "./types/shared";

interface ShellProps {
  isDark: boolean;
  onToggleTheme: () => void;
  language: "en" | "ar";
  onToggleLanguage: () => void;
  activeSection: NavSectionId;
  setActiveSection: (s: NavSectionId) => void;
}

const AppShell: React.FC<ShellProps> = ({
  isDark,
  onToggleTheme,
  language,
  onToggleLanguage,
  activeSection,
  setActiveSection,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { setCommandPaletteOpen, openQuickCreate, data, signedOut, signInDemo } = useWorkspace();
  const isAr = language === "ar";

  const totalCollected = data.invoices
    .filter((i) => i.status !== "cancelled")
    .reduce((s, i) => s + Number(i.paidAmount || 0), 0);
  const totalExpenses = data.expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const netCashAmount = totalCollected - totalExpenses;

  if (signedOut) {
    return (
      <div
        className={`min-h-screen flex flex-col items-center justify-center p-6 ${
          isDark ? "bg-[#050505] text-[#F0F0F0]" : "bg-[#F4F6F8] text-[#0B1220]"
        }`}
      >
        <div className="w-full max-w-md p-8 rounded-3xl bg-[#0F0F0F] border border-white/10 shadow-2xl space-y-6 text-center">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <RaqimoLogo className="w-10 h-10" />
              <div className="text-start">
                <h1 className="font-black text-base tracking-wider text-white">RAQIMO</h1>
                <p className="text-[11px] text-white/50">
                  {isAr ? "نظام تشغيل الأعمال" : "Business Operating System"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={onToggleTheme}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 cursor-pointer"
                aria-label="Toggle theme"
              >
                {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-blue-600" />}
              </button>
              <button
                onClick={onToggleLanguage}
                className="px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 text-xs font-bold flex items-center gap-1 cursor-pointer"
                aria-label="Toggle language"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{language === "en" ? "العربية" : "EN"}</span>
              </button>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0A0A0A] border border-white/5 space-y-2">
            <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 border border-cyan-500/25 text-cyan-400 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-base font-bold text-white">
              {isAr ? "تم تسجيل الخروج من جلسة العرض" : "Signed out of Demo Session"}
            </h2>
            <p className="text-xs text-white/60 leading-relaxed">
              {isAr
                ? `بيانات مساحة عمل ${data.businessProfile.nameAr} محفوظة محلياً في متصفحك. يمكنك العودة فوراً.`
                : `Your ${data.businessProfile.name} workspace state remains saved locally in your browser.`}
            </p>
          </div>

          <button
            onClick={signInDemo}
            className="w-full py-3 px-4 rounded-2xl bg-brand-gradient text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg hover:opacity-95 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>
              {isAr
                ? "تسجيل الدخول إلى مساحة العمل (testprod12@gmail.com)"
                : "Sign in to Demo Workspace (testprod12@gmail.com)"}
            </span>
          </button>
        </div>
        <ToastHost />
      </div>
    );
  }

  const renderSection = () => {
    switch (activeSection) {
      case "home":
        return <CommandCenterPage />;
      case "reports":
        return <ReportsTab isDark={isDark} language={language} />;
      case "finance-analytics":
        return <BusinessAnalyticsPage />;

      // Social Inbox & Publishing
      case "social-inbox":
        return <SocialInboxPage />;
      case "social-publishing":
        return <SocialPublishingPage />;

      // CRM
      case "crm-overview":
        return <CRMOverview />;
      case "crm-leads":
        return <LeadsPage />;
      case "crm-contacts":
        return <ContactsPage />;
      case "crm-companies":
        return <CompaniesPage />;
      case "crm-deals":
        return <DealsPage />;
      case "crm-activities":
        return <ActivitiesPage />;
      case "crm-followups":
        return <FollowUpsPage />;

      // Workspace Tasks
      case "tasks-overview":
        return <TasksOverview />;
      case "tasks-my":
        return <MyTasksPage />;
      case "tasks-work":
        return <MyTasksPage myWorkOnly />;
      case "tasks-projects":
        return <ProjectsPage />;
      case "tasks-boards":
        return <BoardsPage />;
      case "tasks-calendar":
        return <CalendarPage />;
      case "tasks-timeline":
        return <TimelinePage />;
      case "tasks-workload":
        return <WorkloadPage />;

      // Operations, Inventory, Orders & Deliveries
      case "products":
        return <ProductsCatalogPage />;
      case "ops-inventory":
        return <InventoryPage />;
      case "ops-movements":
        return <InventoryPage movementsOnly />;
      case "ops-orders":
        return <OrdersPage />;
      case "ops-fulfillment":
        return <FulfillmentPage />;
      case "ops-deliveries":
        return <DeliveriesPage />;
      case "ops-tracking":
        return <CustomerTrackingPage />;

      // Team & HRMS
      case "hr-overview":
        return <TeamOverviewPage />;
      case "hr-employees":
        return <EmployeesPage />;
      case "hr-attendance":
        return <AttendancePage />;
      case "hr-shifts":
        return <ShiftsPage />;
      case "hr-leave":
        return <LeaveApprovalsPage />;
      case "hr-approvals":
        return <LeaveApprovalsPage approvalsOnly />;
      case "hr-roles":
        return <RolesPermissionsPage />;
      case "hr-performance":
        return <PerformancePage />;

      // Intelligence & Automation
      case "ai":
        return <IntelligenceHubPage />;
      case "ai-providers":
        return <AIProvidersPage />;
      case "ai-automations":
        return <AutomationsHistoryPage />;
      case "ai-history":
        return <AutomationsHistoryPage historyOnly />;

      // Connections & API
      case "conn-integrations":
        return <IntegrationsPage subView="catalog" />;
      case "conn-rest":
        return <IntegrationsPage subView="rest" />;
      case "conn-webhooks":
        return <IntegrationsPage subView="webhooks" />;
      case "conn-sync":
        return <IntegrationsPage subView="sync" />;

      // Settings
      case "settings-profile":
      case "settings-workspace":
      case "settings-notifications":
      case "settings-security":
      case "settings-plan":
        return <SettingsPages section={activeSection} />;

      case "docs":
        return <RaqimoDocsPage />;

      default:
        return <ExistingSectionViews section={activeSection} />;
    }
  };

  return (
    <div
      className={`min-h-screen flex ${
        isDark ? "bg-[#050505] text-[#F0F0F0]" : "bg-[#F4F6F8] text-[#0B1220]"
      } transition-colors duration-200`}
    >
      <Sidebar
        language={language}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        activeSection={activeSection}
        invoiceCount={data.invoices.length}
        onSelectSection={(sec) => {
          setActiveSection(sec);
          setMobileMenuOpen(false);
        }}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Header
          isDark={isDark}
          onToggleTheme={onToggleTheme}
          language={language}
          onToggleLanguage={onToggleLanguage}
          onToggleMobileMenu={() => setMobileMenuOpen(true)}
          netCashAmount={netCashAmount}
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          onOpenQuickCreate={() => openQuickCreate({ mode: "task" })}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {renderSection()}
        </main>
      </div>

      <FloatingAIAssistant />
      <GlobalCommandPalette />
      <GlobalQuickCreate />
      <ToastHost />
    </div>
  );
};

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem("raqimo_theme") !== "light";
    } catch {
      return true;
    }
  });

  const [language, setLanguage] = useState<"en" | "ar">(() => {
    try {
      return (localStorage.getItem("raqimo_lang") as "en" | "ar") || "en";
    } catch {
      return "en";
    }
  });

  const [activeSection, setActiveSection] = useState<NavSectionId>("home");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    try {
      localStorage.setItem("raqimo_theme", isDark ? "dark" : "light");
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = language;
    try {
      localStorage.setItem("raqimo_lang", language);
    } catch {
      // ignore
    }
  }, [language]);

  // Attempt real live authentication on mount
  useEffect(() => {
    authenticateTestUser().catch((err) => {
      console.warn("[App] Initial auth attempt", err);
    });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <WorkspaceProvider
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        language={language}
        isDark={isDark}
      >
        <AppShell
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          language={language}
          onToggleLanguage={() => setLanguage((prev) => (prev === "en" ? "ar" : "en"))}
          activeSection={activeSection}
          setActiveSection={setActiveSection}
        />
      </WorkspaceProvider>
    </MotionConfig>
  );
}
