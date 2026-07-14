import { BrowserRouter, Route, Routes } from "react-router-dom";
import SuperAdminLayout from "./Layout/SuperAdmin";
import NotFound from "./pages/404Page";
import ScrollToTop from "./services/scrollToTop";
import ProtectedRoute from "./services/protectRoutes";
import ProtectedAccess from "./services/protectAccess";
import ManagerLayout from "./Layout/ManagerAdmin";
import Login from "./pages/auth/login";
import Footer from "./pages/footer";

import ForgetPassword from "./pages/auth/forgetPassword";
import ResetPassword from "./pages/auth/resetPassword";
import Expenses from "./pages/expenses/expenses";
import SuppliersList from "./pages/Suppliers/SuppliersList";
import SupplierForm from "./pages/Suppliers/SupplierForm";
import SupplierBalance from "./pages/Suppliers/SupplierBalance";

import { FaAngleUp } from "react-icons/fa";
import DeliveryForm from "./pages/delivery/DeliveryForm";
import DeliveriesPage from "./pages/delivery/AllDeliveries";
import EditDeliveryForm from "./pages/delivery/editDelivery";
import DeliveryDetailsPage from "./pages/delivery/deliveryDetails";
import PrintDeliveryPage from "./pages/delivery/printDelivery";
import AddAdmin from "./pages/admins/addAdmin";
import ManageAdmins from "./pages/admins/Adminsmanagment";
import ManageItems from "./pages/delivery/addItems";
import ExpensesReports from "./pages/expenses/expensesReports";
import DeliveryReport from "./pages/delivery/deliveryReports";
import DeliveryReportsPage from "./pages/delivery/deliveryReports";
import Dashboard from "./pages/dashboard/dashboard";
import AccessDenied from "./pages/dashboard/manaegerDashboard";
import BackupButton from "./pages/backup/backup";
import Profile from "./pages/admins/profile";
import Dashboardtoday from "./pages/dashboard/dailyDash";
import SupplierPrintManager from "./pages/Suppliers/supplierPrint";
import DeliveryStatement from "./pages/Suppliers/printDeliveryStatement";
import EditSupplier from "./pages/Suppliers/editForm";
import ReturnDeliveryForm from "./pages/deliveryReturn/ReturnDeliveryForm";
import ReturnDeliveriesPage from "./pages/deliveryReturn/showAllDelivery";
import UpdateReturnDelivery from "./pages/deliveryReturn/returnDeliveryEdit";
import ReturnPrintPage from "./pages/deliveryReturn/printReturnDelivery";
import MoneyBoxPage from "./pages/moneyBox/moneyBox";
import CashBoxAudit from "./pages/moneyBox/invertory";
import CashBoxAuditPrint from "./pages/moneyBox/invertoryPrint";
import AnalyticsDashboard from "./pages/reports/supplier";
import SupplierFinanceReport from "./pages/reports/supplier";
import ExpenseReport from "./pages/reports/expenses";
import ReturnReport from "./pages/reports/returnDelivery";
import DeliveriesReport from "./pages/reports/delivery";
import ItemsReport from "./pages/reports/items";
import BackupSettings from "./pages/backup/setting";
import DeleteBrokenDeliveries from "./services/deliveryLess";


function App() {
   const upToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

return (
  <div className="font-['Cairo']">


    <BrowserRouter>
      <ScrollToTop />

      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/forget-Password" element={<ForgetPassword />} />
        <Route path="/reset-Password" element={<ResetPassword />} />

        {/* Super Admin */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <ProtectedAccess role="superadmin">
                <SuperAdminLayout />
              </ProtectedAccess>
            </ProtectedRoute>
          }
        >

                    <Route path="less" element={<DeleteBrokenDeliveries/>} ></Route>

          {/* dashboard */}
          <Route index element={<Dashboard />} />
          <Route path="dashboardtoday" element={<Dashboardtoday />} />



          
        
          {/* expenses */}
          <Route path="expenses" element={<Expenses />} />
          <Route path="ExpensesReports" element={<ExpensesReports />} />


          {/* suppliers */}
          <Route  path="suppliers" element={<SuppliersList/>}  />
           <Route  path="suppliers/add" element={<SupplierForm/>} />
            <Route  path="suppliers/payments" element={<SupplierBalance />} />
            <Route  path="supplier/:id/print" element={<SupplierPrintManager />} />
            <Route  path="supplier/printSupplierDetails/:supplierId/" element={<DeliveryStatement />} />
            <Route path="supplier/edit/:id" element={<EditSupplier />} />


          {/* delivery */}
          <Route path="deliveries/add" element={<DeliveryForm/>} />
          <Route path="deliveries" element={<DeliveriesPage/>} />
          <Route path="deliveries/edit/:id" element={<EditDeliveryForm/>} ></Route>
          <Route path="deliveries/details/:id" element={<DeliveryDetailsPage/>} ></Route>
          <Route path="deliveries/print/:id" element={<PrintDeliveryPage/>} ></Route>
          <Route path="deliveries/ManageItems" element={<ManageItems/>} ></Route>



          {/* report */}
          <Route path="reports/suppliers" element={<SupplierFinanceReport/>} ></Route>
          <Route path="expenseReports" element={<ExpenseReport/>} ></Route>
          <Route path="returnReports" element={<ReturnReport/>} ></Route>
          <Route path="reports/deliveries" element={<DeliveriesReport/>} ></Route>
          <Route path="itemsReports" element={<ItemsReport/>} ></Route>




            {/* delivey return */}
           <Route path="returns/" element={<ReturnDeliveriesPage/>} ></Route>
          <Route path="returns/add" element={<ReturnDeliveryForm/>} ></Route>
          <Route path="return/edit/:id" element={<UpdateReturnDelivery/>} ></Route>
          <Route path="return/print/:id" element={<ReturnPrintPage/>} ></Route>
          <Route path="return/details/:id" element={<ReturnPrintPage/>} ></Route>



          {/*money Box  */}
          <Route path="treasury" element={<MoneyBoxPage/>} ></Route>
          {/* 
           */}
          <Route path="treasury/inventory" element={<CashBoxAuditPrint/>} ></Route>








          {/* admins */}
          <Route path="admin/add" element={<AddAdmin/>} />
          <Route path="admin/users" element={<ManageAdmins/>} />






          {/* prifile */}

          <Route path="Profile" element={<Profile/>} />



         {/* backup */}
          <Route path="setting" element={<BackupSettings/>} />

         
            
          

          
        </Route>



        {/* Not Found */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      {/* UI Elements - Scroll To Top */}
      <div
        onClick={upToTop}
        className="no-print fixed bottom-8 left-8 z-50 
                  bg-green text-white 
                  p-4 rounded-[20px] 
                  shadow-2xl
                  hover:bg-dark hover:-translate-y-2 
                  active:scale-90 
                  transition-all duration-300 cursor-pointer 
                  group flex items-center justify-center"
        title="العودة للأعلى"
      >
        {/* تأثير الموجة خلف الأيقونة */}
        <span className="absolute inset-0 rounded-[20px] bg-orange-500 animate-ping opacity-20 group-hover:hidden"></span>
        
        <FaAngleUp className="text-2xl font-black relative z-10" />
      </div>
      <Footer />
    </BrowserRouter>
  </div>
);
}

export default App
