<<<<<<< HEAD
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AgentationLoader, RoleRoute } from '@/components/shared'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import { ConsumerPortalLayout } from '@/portals/consumer/layout/ConsumerPortalLayout'
import { MeterReaderLayout } from '@/portals/meter-reader/layout/MeterReaderLayout'
import { ADMIN_ROLES, METER_READER_ROLES, CONSUMER_ROLES } from '@/utils/roles'

import LandingPage from '@/pages/LandingPage'
import AdminLoginPage from '@/portals/admin/pages/AdminLoginPage'
import DashboardPage from '@/modules/dashboard/pages/DashboardPage'
import ConsumersPage from '@/modules/consumers/pages/ConsumersPage'
import AddConsumerPage from '@/modules/consumers/pages/AddConsumerPage'
import AddMeterPage from '@/modules/consumers/pages/AddMeterPage'
import ConsumerDetailsPage from '@/modules/consumers/pages/ConsumerDetailsPage'
import BillingPage from '@/modules/billing/pages/BillingPage'
import PaymentsPage from '@/modules/payments/pages/PaymentsPage'
import MeterReadingPage from '@/modules/meter-reading/pages/MeterReadingPage'
import ComplaintsPage from '@/modules/complaints/pages/ComplaintsPage'
import AddComplaintPage from '@/modules/complaints/pages/AddComplaintPage'
import InventoryPage from '@/modules/inventory/pages/InventoryPage'
import AddInventoryPage from '@/modules/inventory/pages/AddInventoryPage'
import StockOutPage from '@/modules/inventory/pages/StockOutPage'
import EmployeesPage from '@/modules/employees/pages/EmployeesPage'
import EmployeeCreatePage from '@/modules/employees/pages/EmployeeCreatePage'
import RolesPage from '@/modules/roles-permissions/pages/RolesPage'
import ReportsPage from '@/modules/reports/pages/ReportsPage'
import SettingsPage from '@/modules/settings/pages/SettingsPage'
import GisPage from '@/modules/gis/pages/GisPage'
=======
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { RoleRoute } from "@/components/shared";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { AuthLayout } from "@/layouts/AuthLayout";
import { ConsumerPortalLayout } from "@/portals/consumer/layout/ConsumerPortalLayout";
import { MeterReaderLayout } from "@/portals/meter-reader/layout/MeterReaderLayout";
import { ADMIN_ROLES, METER_READER_ROLES, CONSUMER_ROLES } from "@/utils/roles";

import LandingPage from "@/pages/LandingPage";
import AdminLoginPage from "@/portals/admin/pages/AdminLoginPage";
import DashboardPage from "@/modules/dashboard/pages/DashboardPage";
import ConsumersPage from "@/modules/consumers/pages/ConsumersPage";
import AddConsumerPage from "@/modules/consumers/pages/AddConsumerPage";
import BillingPage from "@/modules/billing/pages/BillingPage";
import PaymentsPage from "@/modules/payments/pages/PaymentsPage";
import MeterReadingPage from "@/modules/meter-reading/pages/MeterReadingPage";
import ComplaintsPage from "@/modules/complaints/pages/ComplaintsPage";
import InventoryPage from "@/modules/inventory/pages/InventoryPage";
import EmployeesPage from "@/modules/employees/pages/EmployeesPage";
import EmployeeCreatePage from "@/modules/employees/pages/EmployeeCreatePage";
import RolesPage from "@/modules/roles-permissions/pages/RolesPage";
import ReportsPage from "@/modules/reports/pages/ReportsPage";
import SettingsPage from "@/modules/settings/pages/SettingsPage";
import GisPage from "@/modules/gis/pages/GisPage";
>>>>>>> 5d92de1bc378f8a8d90e4952e112c12e862da95c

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

<<<<<<< HEAD
import MeterReaderLoginPage from '@/portals/meter-reader/pages/MeterReaderLoginPage'
import MeterReaderHomePage from '@/portals/meter-reader/pages/MeterReaderHomePage'
import MeterReaderSearchPage from '@/portals/meter-reader/pages/MeterReaderSearchPage'
import MeterReaderConsumerPage from '@/portals/meter-reader/pages/MeterReaderConsumerPage'
import MeterReaderReadingPage from '@/portals/meter-reader/pages/MeterReaderReadingPage'
import MeterReaderSyncPage from '@/portals/meter-reader/pages/MeterReaderSyncPage'
import MeterReaderHistoryPage from '@/portals/meter-reader/pages/MeterReaderHistoryPage'
// AgentationLoader is exported as a named export from the shared index
=======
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
import { AgentationLoader } from "@/components/shared";
>>>>>>> 5d92de1bc378f8a8d90e4952e112c12e862da95c

export function AppRouter() {
  return (
    <BrowserRouter>
      <AgentationLoader />
      <Routes>
        <Route path="/" element={<LandingPage />} />

        {/* Admin auth */}
        <Route element={<AuthLayout />}>
          <Route path="/admin/login" element={<AdminLoginPage />} />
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
          <Route
            path="/meter-reader/more"
            element={<MeterReaderMorePage />}
          />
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
          <Route path="/consumers/:id" element={<ConsumerDetailsPage />} />
          <Route path="/add-consumer" element={<AddConsumerPage />} />
          <Route path="/add-meter" element={<AddMeterPage />} />
          <Route path="/billing" element={<BillingPage />} />
          <Route path="/payments" element={<PaymentsPage />} />
          <Route path="/meter-reading" element={<MeterReadingPage />} />
          <Route path="/complaints" element={<ComplaintsPage />} />
          <Route path="/add-complaint" element={<AddComplaintPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/add-inventory" element={<AddInventoryPage />} />
          <Route path="/stock-out" element={<StockOutPage />} />
          <Route path="/gis" element={<GisPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/employees" element={<EmployeesPage />} />
          <Route path="/employees/new" element={<EmployeeCreatePage />} />
          <Route path="/roles-permissions" element={<RolesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
