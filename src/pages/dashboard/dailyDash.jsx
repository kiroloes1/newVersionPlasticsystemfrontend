import React, { useState, useEffect } from 'react';
import { 
  Users, UserCog, Truck, HardHat, Package, 
  Wallet, TrendingDown, Receipt, AlertCircle, Loader2,
  CheckCircle2, XCircle, Calendar,
  ShieldCheckIcon,
  FolderOpenDot
} from 'lucide-react';
import api from '../../services/api';
import { BiFoodTag } from 'react-icons/bi';
import { FaBowlFood } from 'react-icons/fa6';

const Dashboardtoday = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await api.get('/reports/main-stats/today'); // المسار اللي ضفناه
        setStats(response.data.data);
      } catch (err) {
        setError("تعذر تحميل إحصائيات النظام حالياً");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-slate-50 gap-4">
      <Loader2 className="animate-spin text-blue-600" size={48} />
      <p className="font-black text-slate-600 animate-pulse">جاري تجميع تقارير المصنع...</p>
    </div>
  );

  if (error) return (
    <div className="m-6 p-8 bg-rose-50 border border-rose-100 rounded-[30px] text-center">
      <AlertCircle className="mx-auto text-rose-500 mb-4" size={40} />
      <h2 className="text-xl font-black text-rose-800">{error}</h2>
    </div>
  );

  return (
    <div className="p-6 space-y-10 bg-slate-50/50 min-h-screen font-['Cairo'] text-right" dir="rtl">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900">لوحة التحكم اليومي</h1>
          <p className="text-slate-500 font-bold mt-1">نظرة عامة على أداء المصنع والعمال والتوريدات</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-3">
          <Calendar className="text-blue-500" size={20} />
          <span className="font-black text-slate-700">{new Date().toLocaleDateString('ar-EG', { dateStyle: 'full' })}</span>
        </div>
      </div>

      {/* 1. قسم الإدارة والموردين (Admins & Suppliers) */}
      <section className="space-y-4">
        <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
          <ShieldCheck className="text-blue-600" size={20} /> الإدارة والموردين
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title="إجمالي الأدمن" 
            value={stats.admins.totalAdmins} 
            // subValue={`${stats.admins.roleCounts.superadmin} مدير نظام`}
            icon={UserCog} 
            color="blue" 
          />
          {/* <StatCard 
            title="حالة الحسابات" 
            value={stats.admins.verifiedAdmins} 
            subValue={`${stats.admins.unverifiedAdmins} غير موثق`}
            icon={CheckCircle2} 
            color="emerald" 
          /> */}
          <StatCard 
            title="عدد الموردين" 
            value={stats.suppliers.totalSuppliers} 
            icon={Truck} 
            color="amber" 
          />
          <StatCard 
            title="ديون الموردين" 
            value={stats.suppliers.totalDebtToSuppliers} 
            unit="ج.م" 
            icon={Wallet} 
            color="rose" 
          />
        </div>
      </section>

      {/* 2. قسم العمال (Workers Stats) */}
      <section className="space-y-4">
        <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
          <HardHat className="text-orange-600" size={20} /> القوى العاملة
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <MiniCard title="العمال" value={stats.workers.totalWorkers} icon={Users} color="slate" />
          <MiniCard title="إجمالي الرواتب" value={stats.workers.totalBaseSalaries} unit="ج.م" icon={Wallet} color="blue" />
          <MiniCard title="السلف" value={stats.workers.totalAdvances} unit="ج.م" icon={TrendingDown} color="orange" />
          <MiniCard title="الاكل" value={stats.workers.totalFood} unit="ج.م" icon={FaBowlFood} color="blue" />

          <MiniCard title="الخصومات" value={stats.workers.totalDeductions} unit="ج.م" icon={XCircle} color="rose" />
          <MiniCard title="أيام الغياب" value={stats.workers.totalAbsences} unit="يوم" icon={Calendar} color="amber" />
        </div>
      </section>

      {/* 3. قسم النقلات والمصاريف (Deliveries & Expenses) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* النقلات */}
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-black text-xl flex items-center gap-2"><Package className="text-blue-600" /> ملخص النقلات</h3>
            <span className="bg-blue-50 text-blue-600 px-4 py-1 rounded-full font-black text-xs">{stats.deliveries.count} نقلة</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <DataRow label="إجمالي المبالغ" value={stats.deliveries.totalAmount} unit="ج.م" />
            <DataRow label="إجمالي المدفوع" value={stats.deliveries.totalPaid} unit="ج.م" color="text-emerald-600" />

            <DataRow label="شاي العمال" value={stats.deliveries.totalTea} unit="ج.م" color="text-amber-600" />
            <DataRow label=" النولون" value={stats.deliveries.carPayment} unit="ج.م" color="text-amber-600" />

          </div>
        </div>

        {/* المصاريف */}
        <div className="bg-slate-900 p-8 rounded-[40px] shadow-xl text-white relative overflow-hidden">
          <Receipt className="absolute -left-4 -bottom-4 text-white/5" size={150} />
          <h3 className="font-black text-xl flex items-center gap-2 mb-8"><Receipt className="text-emerald-400" /> المصاريف النثرية</h3>
          <div className="space-y-6">
            <p className="text-white/60 font-bold">إجمالي المصاريف (أكل، سكاكين، عيش، إلخ):</p>
            <h2 className="text-5xl font-black italic tracking-tighter tabular-nums">
              {stats.expenses.totalExpenses?.toLocaleString()} <small className="text-sm font-normal">ج.م</small>
            </h2>
            <div className="pt-6 border-t border-white/10 flex justify-between items-center">
              <span className="text-white/40 text-xs font-black uppercase tracking-widest">عدد مستندات الصرف</span>
              <span className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-lg font-black">{stats.expenses.count}</span>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

// مكونات صغيرة مساعدة (Helpers)
const StatCard = ({ title, value, subValue, icon: Icon, color, unit = "" }) => {
  const colors = {
    blue: "bg-blue-50 text-blue-600 shadow-blue-100",
    emerald: "bg-emerald-50 text-emerald-600 shadow-emerald-100",
    amber: "bg-amber-50 text-amber-600 shadow-amber-100",
    rose: "bg-rose-50 text-rose-600 shadow-rose-100"
  };
  return (
    <div className="bg-white p-6 rounded-[35px] border border-slate-100 shadow-sm transition-all hover:shadow-md">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 shadow-lg ${colors[color]}`}>
        <Icon size={24} />
      </div>
      <p className="text-slate-400 text-[11px] font-black uppercase mb-1">{title}</p>
      <h4 className="text-2xl font-black text-slate-800 tabular-nums">
        {value?.toLocaleString()} <small className="text-xs">{unit}</small>
      </h4>
      {subValue && <p className="text-[10px] font-bold text-slate-400 mt-2 italic">{subValue}</p>}
    </div>
  );
};

const MiniCard = ({ title, value, icon: Icon, color, unit = "" }) => (
  <div className="bg-white p-4 rounded-3xl border border-slate-100 flex items-center gap-3 shadow-sm">
    <div className={`p-2 rounded-xl bg-${color}-50 text-${color}-600`}>
      <Icon size={18} />
    </div>
    <div>
      <p className="text-[10px] font-black text-slate-400">{title}</p>
      <p className="text-sm font-black text-slate-800 tracking-tight">{value?.toLocaleString()} {unit}</p>
    </div>
  </div>
);

const DataRow = ({ label, value, unit, color = "text-slate-700" }) => (
  <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-50">
    <p className="text-slate-400 text-[10px] font-black mb-1">{label}</p>
    <p className={`text-lg font-black ${color} tabular-nums`}>{value?.toLocaleString()} <small className="text-[10px] opacity-60 font-normal">{unit}</small></p>
  </div>
);

const ShieldCheck = (props) => <ShieldCheckIcon {...props} />; // تأكد من استيراد الأيقونة الصحيحة

export default Dashboardtoday;