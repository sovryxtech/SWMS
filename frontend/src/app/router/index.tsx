import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AgentationLoader, RoleRoute } from "@/components/shared";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { AuthLayout } from "@/layouts/AuthLayout";
import { ConsumerPortalLayout } from "@/portals/consumer/layout/ConsumerPortalLayout";
import { MeterReaderLayout } from "@/portals/meter-reader/layout/MeterReaderLayout";
import { ADMIN_ROLES, METER_READER_ROLES, CONSUMER_ROLES } from "@/utils/roles";

import LandingPage from "@/pages/LandingPage";
import NoticesPage from "@/pages/NoticesPage";
import DownloadsPage from "@/pages/DownloadsPage";
import WaterSchedulePage from "@/pages/WaterSchedulePage";
import ForgotPasswordPage from "@/pages/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/ResetPasswordPage";
import AdminLoginPage from "@/portals/admin/pages/AdminLoginPage";
import DashboardPage from "@/modules/dashboard/pages/DashboardPage";
import ConsumersPage from "@/modules/consumers/pages/ConsumersPage";
import ConsumerVerificationPage from "@/modules/consumers/pages/ConsumerVerificationPage";
import AddConsumerPage from "@/modules/consumers/pages/AddConsumerPage";
import ItMeterAddPage from "@/modules/meter-reading/pages/MeterAddPage";
import ItMeterEditPage from "@/modules/meter-reading/pages/MeterEditPage";
import ItMeterDetailPage from "@/modules/meter-reading/pages/MeterDetailPage";
import ConsumerDetailsPage from "@/modules/consumers/pages/ConsumerDetailsPage";
import BillingPage from "@/modules/billing/pages/BillingPage";
import BillViewPage from "@/modules/billing/pages/BillViewPage";
import GenerateBillPage from "@/modules/billing/pages/GenerateBillPage";
import PaymentsPage from "@/modules/payments/pages/PaymentsPage";
import PaymentHistoryPage from "@/modules/payments/pages/PaymentHistoryPage";
import CollectPaymentPage from "@/modules/payments/pages/CollectPaymentPage";
import RecordPaymentPage from "@/modules/payments/pages/RecordPaymentPage";
import MetersPage from "@/modules/meter-reading/pages/MetersPage";
import ComplaintsPage from "@/modules/complaints/pages/ComplaintsPage";
import AddComplaintPage from "@/modules/complaints/pages/AddComplaintPage";
import StockRegisterPage from "@/modules/inventory/pages/StockRegisterPage";
import StockInPage from "@/modules/inventory/pages/StockInPage";
import StockOutPage from "@/modules/inventory/pages/StockOutPage";
import TransactionHistoryPage from "@/modules/inventory/pages/TransactionHistoryPage";
import EmployeesPage from "@/modules/employees/pages/EmployeesPage";
import EmployeeCreatePage from "@/modules/employees/pages/EmployeeCreatePage";
import EmployeeViewPage from "@/modules/employees/pages/EmployeeViewPage";
import EmployeeEditPage from "@/modules/employees/pages/EmployeeEditPage";
import RolesPage from "@/modules/roles-permissions/pages/RolesPage";
import { ReportsLayout } from "@/modules/reports/components/ReportsLayout";
import ReportsDashboardPage from "@/modules/reports/pages/ReportsDashboardPage";
import ReportGeneratorPage from "@/modules/reports/pages/ReportGeneratorPage";
import ReportHistoryPage from "@/modules/reports/pages/ReportHistoryPage";
import NotificationsPage from "@/pages/notifications/NotificationsPage";
import SettingsPage from "@/modules/settings/pages/SettingsPage";
import GisPage from "@/modules/gis/pages/GisPage";
import GISNetworkPage from "@/modules/gis/pages/GISNetworkPage";
import BillingConfigPage from "@/modules/settings/pages/BillingConfigPage";
import OrganizationWebsiteManagementPage from "@/modules/settings/pages/OrganizationWebsiteManagementPage";
import ConsumerLoginPage from "@/portals/consumer/pages/ConsumerLoginPage";
import ConsumerRegisterPage from "@/portals/consumer/pages/ConsumerRegisterPage";
import ConsumerRegisterFormPage from "@/portals/consumer/pages/ConsumerRegisterFormPage";
import AlreadyRegisteredFlow from "@/portals/consumer/pages/AlreadyRegisteredFlow";
import NewConsumerFlow from "@/portals/consumer/pages/NewConsumerFlow";
import ConsumerDashboardPage from "@/portals/consumer/pages/ConsumerDashboardPage";
import ConsumerBillsPage from "@/portals/consumer/pages/ConsumerBillsPage";
import ConsumerPaymentsPage from "@/portals/consumer/pages/ConsumerPaymentsPage";
import ConsumerComplaintsPage from "@/portals/consumer/pages/ConsumerComplaintsPage";
import ConsumerComplaintDetailPage from "@/portals/consumer/pages/ConsumerComplaintDetailPage";
import ConsumerProfilePage from "@/portals/consumer/pages/ConsumerProfilePage";
import ConsumerConnectionPage from "@/portals/consumer/pages/ConsumerConnectionPage";
import ConsumerNotificationsPage from "@/portals/consumer/pages/ConsumerNotificationsPage";
import ConsumerSettingsPage from "@/portals/consumer/pages/ConsumerSettingsPage";
import ConsumerHelpPage from "@/portals/consumer/pages/ConsumerHelpPage";
import ConsumerBillViewPage from "@/portals/consumer/pages/ConsumerBillViewPage";

import MeterReaderLoginPage from "@/portals/meter-reader/pages/MeterReaderLoginPage";
import MeterReaderHomePage from "@/portals/meter-reader/pages/MeterReaderHomePage";
import MeterReaderSearchPage from "@/portals/meter-reader/pages/MeterReaderSearchPage";
import MeterReaderConsumerPage from "@/portals/meter-reader/pages/MeterReaderConsumerPage";
import MeterReaderReadingPage from "@/portals/meter-reader/pages/MeterReaderReadingPage";
import MeterReaderSyncPage from "@/portals/meter-reader/pages/MeterReaderSyncPage";
import MeterReaderHistoryPage from "@/portals/meter-reader/pages/MeterReaderHistoryPage";
import MeterReaderTakeReadingPage from "@/portals/meter-reader/pages/MeterReaderTakeReadingPage";
import MeterReaderBillPage from "@/portals/meter-reader/pages/MeterReaderBillPage";
import MeterReaderPaymentsPage from "@/portals/meter-reader/pages/MeterReaderPaymentsPage";
import MeterReaderPaymentHistoryPage from "@/portals/meter-reader/pages/MeterReaderPaymentHistoryPage";
import MeterReaderCollectPaymentPage from "@/portals/meter-reader/pages/MeterReaderCollectPaymentPage";
import MeterReaderReceiptPage from "@/portals/meter-reader/pages/MeterReaderReceiptPage";
import MeterReaderComplaintsPage from "@/portals/meter-reader/pages/MeterReaderComplaintsPage";
import MeterReaderMorePage from "@/portals/meter-reader/pages/MeterReaderMorePage";
import MeterReaderRegisterComplaintPage from "@/portals/meter-reader/pages/MeterReaderRegisterComplaintPage";
import MeterReaderComplaintDetailPage from "@/portals/meter-reader/pages/MeterReaderComplaintDetailPage";
import MeterReaderTasksPage from "@/portals/meter-reader/pages/MeterReaderTasksPage";
import MeterReaderSettingsPage from "@/portals/meter-reader/pages/MeterReaderSettingsPage";
import MeterReaderHelpPage from "@/portals/meter-reader/pages/MeterReaderHelpPage";
import MeterReaderEditProfilePage from "@/portals/meter-reader/pages/MeterReaderEditProfilePage";

export function AppRouter() {
  return (
    <BrowserRouter>
      <AgentationLoader />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/notices" element={<NoticesPage />} />
        <Route path="/downloads" element={<DownloadsPage />} />
        <Route path="/water-schedule" element={<WaterSchedulePage />} />

        {/* Admin auth */}
        <Route element={<AuthLayout />}>
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>

        {/* Consumer auth */}
        <Route element={<AuthLayout />}>
          <Route path="/consumer/login" element={<ConsumerLoginPage />} />
          <Route path="/consumer/register" element={<ConsumerRegisterPage />} />
          <Route
            path="/consumer/register/form"
            element={<ConsumerRegisterFormPage />}
          />
        </Route>

        {/* Consumer registration flows (full-page, outside AuthLayout) */}
        <Route
          path="/consumer/register/already"
          element={<AlreadyRegisteredFlow />}
        />
        <Route path="/consumer/register/new" element={<NewConsumerFlow />} />

        {/* Meter reader auth */}
        <Route element={<AuthLayout />}>
          <Route
            path="/meter-reader/login"
            element={<MeterReaderLoginPage />}
          />
        </Route>

        {/* Legacy redirects */}
        <Route path="/login" element={<Navigate to="/admin/login" replace />} />
        <Route
          path="/register"
          element={<Navigate to="/consumer/register" replace />}
        />
        <Route
          path="/citizen-portal"
          element={<Navigate to="/consumer/login" replace />}
        />

        {/* Consumer portal */}
        <Route
          element={
            <RoleRoute
              allowedRoles={[...CONSUMER_ROLES]}
              loginPath="/consumer/login"
            >
              <ConsumerPortalLayout />
            </RoleRoute>
          }
        >
          <Route
            path="/consumer/dashboard"
            element={<ConsumerDashboardPage />}
          />
          <Route path="/consumer/bills" element={<ConsumerBillsPage />} />
          <Route
            path="/consumer/bills/:id"
            element={<ConsumerBillViewPage />}
          />
          <Route path="/consumer/payments" element={<ConsumerPaymentsPage />} />
          <Route
            path="/consumer/complaints"
            element={<ConsumerComplaintsPage />}
          />
          <Route
            path="/consumer/complaints/:id"
            element={<ConsumerComplaintDetailPage />}
          />
          <Route
            path="/consumer/connection"
            element={<ConsumerConnectionPage />}
          />
          <Route path="/consumer/profile" element={<ConsumerProfilePage />} />
          <Route
            path="/consumer/notifications"
            element={<ConsumerNotificationsPage />}
          />
          <Route path="/consumer/settings" element={<ConsumerSettingsPage />} />
          <Route path="/consumer/help" element={<ConsumerHelpPage />} />
          <Route
            path="/consumer"
            element={<Navigate to="/consumer/dashboard" replace />}
          />
        </Route>

        {/* Meter reader portal */}
        <Route
          element={
            <RoleRoute
              allowedRoles={[...METER_READER_ROLES]}
              loginPath="/meter-reader/login"
            >
              <MeterReaderLayout />
            </RoleRoute>
          }
        >
          <Route path="/meter-reader" element={<MeterReaderHomePage />} />
          <Route
            path="/meter-reader/take-reading"
            element={<MeterReaderTakeReadingPage />}
          />
          <Route
            path="/meter-reader/search"
            element={<MeterReaderSearchPage />}
          />
          <Route
            path="/meter-reader/consumer/:code"
            element={<MeterReaderConsumerPage />}
          />
          <Route
            path="/meter-reader/reading/:code"
            element={<MeterReaderReadingPage />}
          />
          <Route
            path="/meter-reader/bill/:code"
            element={<MeterReaderBillPage />}
          />
          <Route path="/meter-reader/bill" element={<MeterReaderBillPage />} />
          <Route
            path="/meter-reader/payments"
            element={<MeterReaderPaymentsPage />}
          />
          <Route
            path="/meter-reader/payment-history"
            element={<MeterReaderPaymentHistoryPage />}
          />
          <Route
            path="/meter-reader/collect-payment/:code"
            element={<MeterReaderCollectPaymentPage />}
          />
          <Route path="/meter-reader/more" element={<MeterReaderMorePage />} />
          <Route
            path="/meter-reader/receipt/:code"
            element={<MeterReaderReceiptPage />}
          />
          <Route
            path="/meter-reader/complaints"
            element={<MeterReaderComplaintsPage />}
          />
          <Route
            path="/meter-reader/register-complaint"
            element={<MeterReaderRegisterComplaintPage />}
          />
          <Route
            path="/meter-reader/complaint/:ticketNo"
            element={<MeterReaderComplaintDetailPage />}
          />
          <Route
            path="/meter-reader/tasks"
            element={<MeterReaderTasksPage />}
          />
          <Route path="/meter-reader/sync" element={<MeterReaderSyncPage />} />
          <Route
            path="/meter-reader/settings"
            element={<MeterReaderSettingsPage />}
          />
          <Route
            path="/meter-reader/edit-profile"
            element={<MeterReaderEditProfilePage />}
          />
          <Route path="/meter-reader/help" element={<MeterReaderHelpPage />} />
          <Route
            path="/meter-reader/history"
            element={<MeterReaderHistoryPage />}
          />
          <Route
            path="/meter-reader/new-reading"
            element={<Navigate to="/meter-reader/search" replace />}
          />
        </Route>

        {/* Admin portal */}
        <Route
          element={
            <RoleRoute allowedRoles={[...ADMIN_ROLES]} loginPath="/admin/login">
              <DashboardLayout />
            </RoleRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/consumers" element={<ConsumersPage />} />
          <Route path="/consumer-verification" element={<ConsumerVerificationPage />} />
          <Route path="/consumers/:id" element={<ConsumerDetailsPage />} />
          <Route path="/consumers/:id/edit" element={<AddConsumerPage />} />
          <Route path="/add-consumer" element={<AddConsumerPage />} />
          <Route path="/add-meter" element={<Navigate to="/meter-reading/add" replace />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/billing" element={<BillingPage />} />
          <Route path="/billing/generate" element={<GenerateBillPage />} />
          <Route path="/billing/:id" element={<BillViewPage />} />
          <Route path="/payments" element={<PaymentsPage />} />
          <Route path="/payments/record" element={<RecordPaymentPage />} />
          <Route path="/payments/history" element={<PaymentHistoryPage />} />
          <Route
            path="/payments/collect/:id"
            element={<CollectPaymentPage />}
          />
          <Route path="/meter-reading" element={<MetersPage />} />
          <Route path="/meter-reading/add" element={<ItMeterAddPage />} />
          <Route path="/meter-reading/:id" element={<ItMeterDetailPage />} />
          <Route path="/meter-reading/:id/edit" element={<ItMeterEditPage />} />
          <Route path="/complaints" element={<ComplaintsPage />} />
          <Route path="/add-complaint" element={<AddComplaintPage />} />
          <Route path="/inventory" element={<StockRegisterPage />} />
          <Route path="/inventory/stock-in" element={<StockInPage />} />
          <Route path="/inventory/stock-out" element={<StockOutPage />} />
          <Route path="/inventory/transactions" element={<TransactionHistoryPage />} />
          <Route path="/gis" element={<GisPage />} />
          <Route path="/gis-network" element={<GISNetworkPage />} />
          <Route path="/reports" element={<ReportsLayout />}>
            <Route index element={<ReportsDashboardPage />} />
            <Route path="generate/:category" element={<ReportGeneratorPage />} />
            <Route path="history" element={<ReportHistoryPage />} />
          </Route>
          <Route path="/employees" element={<EmployeesPage />} />
          <Route path="/employees/:id" element={<EmployeeViewPage />} />
          <Route path="/employees/:id/edit" element={<EmployeeEditPage />} />
          <Route path="/employees/new" element={<EmployeeCreatePage />} />
          <Route path="/roles-permissions" element={<RolesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/settings/billing" element={<BillingConfigPage />} />
          <Route path="/settings/organization-website" element={<OrganizationWebsiteManagementPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
