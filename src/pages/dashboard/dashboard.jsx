import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { showAlert } from "../../services/alert";
import { 
  Users, 
  Truck, 
  RotateCcw, 
  UsersRound, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Calendar,
  RefreshCw,
  Loader2,
  Cloud,
  CheckCircle,
  CloudLightning,
  Settings
} from "lucide-react";
import { isLastBackupValid } from '../../services/lastBackupNotification';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    filter: 'daily',
    from: '',
    to: ''
  });

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const { filter, from, to } = filters;
      let url = `/reports/dashboard?filter=${filter}`;
      if (filter === 'custom' && from && to) {
        url += `&from=${from}&to=${to}`;
      }
      const response = await api.get(url);
      if (response.data.success) {
        setData(response.data.data);
      }
    } catch (error) {
      showAlert({ title: "خطأ في تحميل بيانات لوحة التحكم", icon: "error" });
    } finally {
      setLoading(false);
    }
  };

 const [ isLastBackup , setIsLastBackup]=useState(true)
  
     const MakeSureIsLastBackup=async()=>{
       const res=  await isLastBackupValid();
       setIsLastBackup(res);
     
     }
  useEffect(()=>{

    MakeSureIsLastBackup()
  
    
  },[])

  useEffect(() => {
    if (filters.filter !== 'custom') fetchDashboardData();
  }, [filters.filter]);

  if (!data) return (
    <div className="min-h-screen bg-[#F5FBE6] flex items-center justify-center">
      <Loader2 className="w-12 h-12 animate-spin text-green" />
    </div>
  );




  return (
    <div className="min-h-screen  p-4 md:p-8" dir="rtl">
      
      {/* Header & Filters */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-dark">لوحة التحكم</h1>
          <p className="text-gray-500 font-bold">نظرة عامة على أداء النظام والماليات</p>
        </div>

        <div className="flex flex-wrap gap-3 bg-white p-3 rounded-xl -sm border border-[#E0E7D0] w-full lg:w-auto">
          <div className="flex items-center gap-2 bg-light px-3 rounded-xl border border-gray-300">
            <Calendar className="w-4 h-4 text-orange" />
            <select 
              className="bg-transparent p-2 font-bold text-dark outline-none cursor-pointer"
              value={filters.filter}
              onChange={(e) => setFilters({...filters, filter: e.target.value})}
            >
              <option value="daily">اليوم</option>
              <option value="monthly">هذا الشهر</option>
              <option value="yearly">هذه السنة</option>
              <option value="custom">فترة مخصصة</option>
            </select>
          </div>

          {filters.filter === 'custom' && (
            <div className="flex gap-2">
              <input type="date" className="p-2 bg-light rounded-xl border-none font-bold text-xs" onChange={(e)=>setFilters({...filters, from: e.target.value})} />
              <input type="date" className="p-2 bg-light rounded-xl border-none font-bold text-xs" onChange={(e)=>setFilters({...filters, to: e.target.value})} />
              <button onClick={fetchDashboardData} className="bg-green text-white px-3 rounded-xl"><RefreshCw size={18}/></button>
            </div>
          )}
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 mb-8">
        <StatCard 
          title="إجمالي التجار" 
          value={data.suppliers.totalSuppliers} 
          icon={<UsersRound className="text-white"/>} 
          bgColor="bg-dark" 
        />
        <StatCard 
          title="النقلات" 
          value={data.system.totalDeliveries} 
          icon={<Truck className="text-white"/>} 
          bgColor="bg-green" 
          subtitle="خلال الفترة المختارة"
        />
        <StatCard 
          title="المرتجعات" 
          value={data.system.totalReturns} 
          icon={<RotateCcw className="text-white"/>} 
          bgColor="bg-orange" 
          subtitle="خلال الفترة المختارة"
        />
        <StatCard 
          title="مستخدمي النظام" 
          value={data.system.totalUsers} 
          icon={<Users className="text-white"/>} 
          bgColor="bg-slate-400" 
        />
      </div>

      {/* Financial Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Money For Us Card */}
        <div className="bg-white p-8 rounded-[0.5rem] -sm border border-gray-300 relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-[#215E6122] rounded-xl text-green">
                <TrendingUp size={32} />
              </div>
              <div>
                <h3 className="text-xl font-black text-dark">مستحقاتنا لدى التجار</h3>
                <p className="text-gray-400 font-bold text-sm">مبالغ مسجلة لصالحنا</p>
              </div>
            </div>
            <h2 className="text-5xl font-black text-green mb-6">
              {data.suppliers.totalMoneyForUs.toLocaleString()} <small className="text-lg">ج.م</small>
            </h2>
            <div className="flex items-center gap-2 text-dark font-bold bg-light p-4 rounded-xl">
              <Users size={20} className="text-orange" />
              عدد التجار الي عليهم فلوس: {data.suppliers.suppliersOweUs} مورد
            </div>
          </div>
          <Wallet className="absolute -left-10 -bottom-10 w-48 h-48 text-light opacity-50" />
        </div>

        {/* Money On Us Card */}
        <div className="bg-white p-8 rounded-[0.5rem] -sm border border-gray-300 relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-[#DE802B22] rounded-xl text-orange">
                <TrendingDown size={32} />
              </div>
              <div>
                <h3 className="text-xl font-black text-dark"> فلوس للتجار</h3>
                <p className="text-gray-400 font-bold text-sm">مبالغ يجب دفعها للتجار</p>
              </div>
            </div>
            <h2 className="text-5xl font-black text-orange mb-6">
              {data.suppliers.totalMoneyOnUs.toLocaleString()} <small className="text-lg">ج.م</small>
            </h2>
            <div className="flex items-center gap-2 text-dark font-bold bg-light p-4 rounded-xl">
              <Users size={20} className="text-green" />
              عدد التجار الي ليهم فلوس: {data.suppliers.weOweSuppliers} مورد
            </div>
          </div>
          <Wallet className="absolute -left-10 -bottom-10 w-48 h-48 text-light opacity-50" />
        </div>

      </div>


<div className='mt-10'>
  <div className="bg-white p-8 rounded-[1.5rem] border border-gray-200 shadow-sm relative overflow-hidden">
    <div className="relative z-10">

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={`p-3 ${isLastBackup ? 'bg-green-50' : 'bg-orange-50'} rounded-2xl`}>
            <Cloud size={32} className={isLastBackup ? 'text-green-600' : 'text-orange-500'} />
          </div>
          <div>
            <h3 className="text-xl font-black text-dark">النسخ الاحتياطي السحابي</h3>
            <p className="text-gray-400 font-bold text-sm">تأمين بيانات النظام على Cloud</p>
          </div>
        </div>
        
        <span className={`px-4 py-1 rounded-full text-xs font-black ${isLastBackup ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
          {isLastBackup ? 'متصل وآمن' : 'غير متصل'}
        </span>
      </div>

   
      {isLastBackup ? (
        <div className="space-y-4">
          <h2 className="text-4xl font-black text-dark mb-2">
            البيانات محمية <span className="text-green-600">بنجاح</span>
          </h2>
          <div className="flex items-center gap-2 text-gray-500 font-bold bg-gray-50 p-4 rounded-2xl border border-dashed border-gray-200">
            <CheckCircle size={20} className="text-green-600" />
            يتم رفع النسخ التلقائية يومياً دون تدخل منك.
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <h2 className="text-4xl font-black text-red-600 mb-2">
            تنبيه: حماية <span className="text-dark">معطلة</span>
          </h2>
          <p className="text-gray-500 font-bold text-sm leading-relaxed">
            النظام لا يقوم بالنسخ الاحتياطي حالياً. يرجى ربط حسابك لتجنب فقدان البيانات في حالة الطوارئ.
          </p>
          <a 
            href="/setting" 
            className="inline-flex items-center gap-2 bg-dark text-white px-6 py-3 rounded-xl font-black hover:bg-opacity-90 transition-all active:scale-95 shadow-lg shadow-gray-200"
          >
            <Settings size={18} />
            ربط الحساب من الإعدادات
          </a>
        </div>
      )}
    </div>


    <CloudLightning 
      className={`absolute -left-10 -bottom-10 w-48 h-48 opacity-5 ${isLastBackup ? 'text-green-600' : 'text-red-600'}`} 
    />
  </div>
</div>

      {/* Custom Style for Glassmorphism effect */}
      <style>{`
        .stat-card- { box-: 0 10px 25px -5px rgba(35, 61, 79, 0.1); }
      `}</style>
    </div>
  );
};

// Sub-component for Stats
const StatCard = ({ title, value, icon, bgColor, subtitle }) => (
  <div className="bg-white p-6 rounded-xl -sm border border-gray-300 flex items-center gap-5 hover:translate-y-[-5px] transition-all duration-300">
    <div className={`p-4 ${bgColor} rounded-xl -lg`}>
      {React.cloneElement(icon, { size: 28 })}
    </div>
    <div className="text-right">
      <p className="text-gray-400 font-bold text-xs mb-1">{title}</p>
      <h3 className="text-2xl font-black text-dark">{value?.toLocaleString() || 0}</h3>
      {subtitle && <p className="text-[10px] text-orange font-bold mt-1">{subtitle}</p>}
    </div>
  </div>
);

export default Dashboard;