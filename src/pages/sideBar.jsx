import { useState } from "react";
import { 
  LayoutDashboard, Package, Users, BarChart3, 
  HardHat, Wallet, CalendarCheck, Settings, 
  ChevronDown, Menu, X, 
  LogOut,
  RotateCcw,
  Box,
  Truck,
  User,
  LockIcon,
  Vault,
  User2Icon,
  UsersIcon,
  Settings2,
  Factory,
  FactoryIcon
} from "lucide-react";
import { Link } from "react-router-dom";
import { showAlert } from "../services/alert";
import api from "../services/api";
import { FaPeopleArrows } from "react-icons/fa";
import { Profiler } from "react";

const Sidebar = ({ role }) => {
  const [open, setOpen] = useState(null);
  const [isOpenMobile, setIsOpenMobile] = useState(false); // حالة القائمة في الموبايل

  const toggle = (menu) => {
    setOpen(open === menu ? null : menu);
  };

  const getDashboardPath = () => {
    switch(role) {
      case 'superadmin': return '/';
      case 'admin': return '/admin-dashboard';
      case 'manager': return '/manager_dashboard';
      default: return '/';
    }
  };

  const getPath = (id) => {
    const paths = {
      dashboard: getDashboardPath(),
      dashboardtoday:"/dashboardtoday",
      addDelivery: "/deliveries/add",
      allDeliveries: "/deliveries",
      ManageItems:"/deliveries/ManageItems",
      allSuppliers: "/suppliers",
      addSupplier: "/suppliers/add",
      payments: "/suppliers/payments",
      deliveryReports: "/reports/deliveries",
      supplierReports: "/reports/suppliers",
      returns: "/reports/returns",
      addExpense: "/expenses",
      ExpensesReports: "/ExpensesReports",
      manageUsers: "/admin/users",
      addManager: "/admin/add",
      systemSettings: "/admin/settings",
      profile:"/profile",
      EditWorkerBalance:"/workers/EditWorkerBalance",
  
    addReturn: "/returns/add",
    allReturns: "/returns",

    treasury: "/treasury",
    treasuryInventory:"/treasury/inventory"
  
    };
    return paths[id] || `/${id}`;
  };

  const menus = [
    { id: "dashboard", label: "لوحة التحكم", icon: <LayoutDashboard size={20} />, roles: ["admin", "manager", "superadmin"], path: getDashboardPath() },
    // { id: "dashboardtoday", label: "  لوحة التحكم اليومي ", icon: <LayoutDashboard size={20} />, roles: ["admin", "manager", "superadmin"], path: "dashboardtoday" },

     { id: "suppliers", label: "التجار", icon: <Users size={20} />, roles: ["admin", "manager", "superadmin"], sub: [ { id: "addSupplier", label: "إضافة تاجر", roles: ["admin", "manager", "superadmin"] },{ id: "allSuppliers", label: "جميع التجار", roles: ["admin", "manager", "superadmin"] }, { id: "payments", label: "المدفوعات", roles: ["admin", "superadmin", "manager"] } ] },
    { id: "deliveries", label: "النقل", icon: <Truck size={20} />, roles: ["admin", "manager", "superadmin"], sub: [{ id: "ManageItems", label: "اداره الاصناف", roles: ["admin", "manager", "superadmin"] }, { id: "addDelivery", label: "إضافة ناقله", roles: ["admin", "manager", "superadmin"] }, { id: "allDeliveries", label: "جميع الناقلات", roles: ["admin", "manager", "superadmin"] } ] },
    {
  id: "returnsSection",
  label: "الراجع القديمة",
  icon: <RotateCcw size={20} />, // ممكن تغير الأيقونة
  roles: ["admin", "manager", "superadmin"],
  sub: [
    { id: "addReturn", label: "إنشاء راجع", roles: ["admin", "manager", "superadmin"] },
    { id: "allReturns", label: "عرض كل الرواجع", roles: ["admin", "manager", "superadmin"] }
  ]
},

    { id: "expenses", label: "المصروفات", icon: <Wallet size={20} />, roles: ["admin", "manager", "superadmin"], sub: [{ id: "addExpense", label: "إداره المصاريف", roles: ["admin", "manager", "superadmin"] }] },
   {
  id: "treasury",
  label: "الخزنة",
  icon: <Vault size={20} />,
  roles: ["admin", "manager", "superadmin"],
    sub: [
    { id: "treasury", label: " حركه الخزنه", roles: ["admin", "manager", "superadmin"] },
{ id: "treasuryInventory", label: "جرد الخزنه", roles: ["admin", "manager", "superadmin"] }
  ]
 
},
{
  id: "reports",
  label: "التقارير",
  icon: <BarChart3 size={20} />,
  roles: ["admin", "manager", "superadmin"],
  sub: [
    {
      id: "deliveryReports",
      label: "تقارير النقلات",
      roles: ["admin", "manager", "superadmin"]
    },
    {
      id: "returnReports",
      label: "تقارير المرتجعات",
      roles: ["admin", "manager", "superadmin"]
    },
    {
      id: "itemsReports",
      label: "تقارير الاصناف",
      roles: ["admin", "manager", "superadmin"]
    },
    {
      id: "expenseReports",
      label: "تقارير المصروفات",
      roles: ["admin", "manager", "superadmin"]
    },
    {
      id: "supplierReports",
      label: "تقارير التجار",
      roles: ["admin", "manager", "superadmin"]
    }
  ]
},
    { id: "admin", label: "المشرفين", icon: <UsersIcon size={20} />, roles: ["superadmin"], sub: [{ id: "manageUsers", label: "إدارة المستخدمين", roles: ["superadmin"] }, { id: "addManager", label: "اضافه مشرف", roles: ["superadmin"] }] },
    { id: "profile", label: "الصفحه الشحصيه", icon: <User2Icon size={20} />, roles: ["superadmin","manager"], sub: [{ id: "profile", label: "إدارة الصفحه الشخصيه", roles: ["superadmin","manager"] }] },
    { id: "settings", label: " الأعدادات", icon: <Settings2 size={20} />, roles: ["superadmin","manager"], sub: [{ id: "setting", label: "  اعدادات النسخ الاحتياطي", roles: ["superadmin","manager"] }] },

  ];

  const handleLogout = async () => {
    try {



      localStorage.removeItem('token'); 
   


      if (typeof showAlert === 'function') {
        showAlert({icon:"success",title:"تم تسجيل الخروج بنجاح"});
      }

      setTimeout(() => {
        window.location.href = '/login'; 
      }, 500);

      await api.post('/users/logout'); 


    } catch (err) {
      console.error("Logout Error:", err);
      

      localStorage.clear();
      window.location.href = '/login';
    }
  };
  const hasAccess = (roles) => roles.includes(role);

  return (
    <div className="no-print ">
      {/* زر الموبايل - يظهر فقط في الشاشات الصغيرة */}
      <button 
        onClick={() => setIsOpenMobile(!isOpenMobile)}
        className="xl:hidden fixed top-4 left-4 z-50 p-2 bg-dark text-white rounded-md border border-slate-700 shadow-xl"
      >
        {isOpenMobile ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Overlay للموبايل - يغلق القائمة عند النقر في الخلفية */}
      {isOpenMobile && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 xl:hidden transition-opacity"
          onClick={() => setIsOpenMobile(false)}
        />
      )}

      {/* الـ Sidebar الرئيسي */}
      <div className={`
        fixed xl:static inset-y-0 right-0 z-40
        w-72 h-screen bg-dark text-slate-300 p-4 flex flex-col border-l border-slate-800
        transition-transform duration-300 ease-in-out transform
        ${isOpenMobile ? "translate-x-0" : "translate-x-full xl:translate-x-0"}
      `} dir="rtl">
        
        <div className="flex items-center gap-3 px-2 mb-8 mt-2">   
          <div className="w-8 h-8 text-white  rounded-xl flex items-center justify-center bg-orange-500 font-bold shrink-0"><FactoryIcon/></div>
          <h2 className="text-xl font-bold text-white tracking-wide truncate">مصنع أولاد موسى فلتس لتكسير وتخريز المواد البلاستيكية</h2>
        </div>
        
        <nav className="flex-1  overflow-y-auto custom-scrollbar pr-1">
          {menus.map(menu => hasAccess(menu.roles) && (
            <div key={menu.id} className="mb-1">
              <Link to={menu.path || '#'} onClick={() => !menu.sub && setIsOpenMobile(false)}>
                <div 
                  onClick={(e) => {
                    if (menu.sub) {
                      e.preventDefault();
                      toggle(menu.id);
                    }
                  }} 
                  className={`
                    group flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200
                    ${open === menu.id ? 'bg-slate-800 text-white' : 'hover:bg-slate-800/50 hover:text-white'}
                  `}
                >
                  <div className="flex items-center gap-3">
                    <span className={`${open === menu.id ? 'text-blue-400' : 'text-slate-400 group-hover:text-blue-400'}`}>
                      {menu.icon}
                    </span>
                    <span className="font-medium text-[15px]">{menu.label}</span>
                  </div>
                  
                  {menu.sub && (
                    <ChevronDown 
                      size={16} 
                      className={`transition-transform duration-300 ${open === menu.id ? "rotate-180" : ""}`} 
                    />
                  )}
                </div>
              </Link>

              <div className={`
                overflow-hidden transition-all duration-300 ease-in-out
                ${open === menu.id ? "max-h-60 opacity-100 mt-1" : "max-h-0 opacity-0"}
              `}>
                <div className="mr-9 border-r border-slate-700 space-y-1">
                  {menu.sub?.filter(sub => hasAccess(sub.roles)).map(sub => (
                    <Link 
                      key={sub.id} 
                      to={getPath(sub.id)}
                      onClick={() => setIsOpenMobile(false)} // إغلاق القائمة عند اختيار عنصر في الموبايل
                      className="block"
                    >
                      <div className="cursor-pointer py-2 px-4 text-sm text-slate-400 hover:text-blue-400 hover:bg-slate-800/30 rounded-l-xl transition-colors">
                        {sub.label}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </nav>
<div className="mt-auto pt-6 shrink-0 bg-dark/5 p-4 rounded-3xl">
    {/* زر تسجيل الخروج - تصميمه أنيق وبدون حدود */}
    <button 
        onClick={handleLogout}
        className="flex w-full mb-4 items-center gap-3 text-rose-500 hover:bg-rose-50 px-4 py-3 rounded-2xl transition-all duration-300 font-black group"
    >
        <div className="bg-rose-100 p-2 rounded-xl group-hover:bg-rose-200 transition-colors">
            <LogOut size={18} />
        </div>
        <span className="text-sm">تسجيل الخروج</span>
    </button>

    {/* قسم المستخدم - هوية المستخدم */}
    <div className="flex items-center gap-4 bg-white p-3 rounded-2xl shadow-sm">
        {/* الصورة الشخصية أو أول حرف من الدور */}
        <div className="w-10 h-10 rounded-xl bg-dark flex items-center justify-center text-sm font-black text-light shadow-md">
            {role ? role[0].toUpperCase() : 'U'}
        </div>
        
        <div className="flex flex-col overflow-hidden">
            {/* عرض الدور أو الاسم بشكل جذاب */}
            <span className="text-[10px] font-black text-orange uppercase tracking-wider mb-0.5">
                مرحباً بك
            </span>
            <span className="text-sm font-black text-dark truncate capitalize">
                {(role=="superadmin"?"مدير عام" : "مدير" )|| 'مستخدم'}
            </span>
        </div>

        {/* أيقونة صغيرة للزينة تدل على حالة الاتصال */}
        <div className="mr-auto w-2 h-2 rounded-full bg-green animate-pulse"></div>
    </div>
</div>
      </div>
    </div>
  );
};

export default Sidebar;