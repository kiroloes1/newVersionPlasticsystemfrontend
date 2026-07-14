import React, { useState, useEffect } from 'react';
import { 
  BarChart3, Coffee, Truck, Package, 
  Loader2, AlertCircle, TrendingUp, Filter, Shield, Search, X
} from 'lucide-react';
import api from '../../services/api';

const DeliveryReportsPage = () => {
  const [activeTab, setActiveTab] = useState('financial');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // إعدادات الفلترة الزمنية
  const [filterType, setFilterType] = useState('custom'); 
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // إعدادات بحث التاجر (خاص بتبويب أصناف التاجر)
  const [suppliers, setSuppliers] = useState([]); 
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);

  const tabs = [
    { id: 'financial', label: 'التقرير المالي', icon: BarChart3, color: 'blue' },
    { id: 'suppliers', label: 'التاجرين', icon: Truck, color: 'amber' },
    { id: 'supplierItems', label: 'أصناف التاجر', icon: Shield, color: 'emerald' },
    { id: 'items', label: 'الأصناف', icon: Package, color: 'orange' },
    { id: 'advanced', label: 'تحليل متقدم', icon: TrendingUp, color: 'purple' },
  ];

  // جلب قائمة التجار للبحث لمرة واحدة عند تحميل الصفحة
  useEffect(() => {
    const fetchAllSuppliers = async () => {
      try {
        const response = await api.get('/suppliers'); // تأكد من المسار الصحيح لجلب التجار
        setSuppliers(response.data.data || []);
      } catch (err) {
        console.error("خطأ في جلب قائمة التجار", err);
      }
    };
    fetchAllSuppliers();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    
    let params = {};
    if (filterType === 'daily' && selectedDay) {
      params = { startDate: selectedDay, endDate: selectedDay };
    } else if (filterType === 'monthly' && selectedMonth) {
      const [year, month] = selectedMonth.split('-');
      const lastDay = new Date(year, month, 0).getDate();
      params = { startDate: `${year}-${month}-01`, endDate: `${year}-${month}-${lastDay}` };
    } else if (filterType === 'yearly' && selectedYear) {
      params = { startDate: `${selectedYear}-01-01`, endDate: `${selectedYear}-12-31` };
    } else {
      params = { startDate, endDate };
    }

    try {
      let endpoint = `/deliveryReports/${activeTab}`;
      
      // منطق خاص بتبويب أصناف التاجر
      if (activeTab === 'supplierItems') {
        if (!selectedSupplier) {
          setError("يرجى اختيار تاجر من قائمة البحث أولاً");
          setLoading(false);
          return;
        }
        endpoint = `/deliveryReports/supplier-items/${selectedSupplier._id}`;
      }

      const response = await api.get(endpoint, { params });
      setData(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "فشل في جلب بيانات التقرير");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // إعادة تصفير البيانات عند تغيير التبويب لتجنب تداخل النتائج
    if (activeTab !== 'supplierItems') {
        fetchData();
    } else {
        setData(null); // اطلب من المستخدم اختيار تاجر أولاً في هذا التبويب
    }
  }, [activeTab]);

  return (
    <div className="p-6 space-y-8 font-['Cairo'] max-w-[100vw] bg-[#F8FAFC] min-h-screen" dir="rtl">
      
      {/* 1. لوحة التحكم والفلترة */}
      <div className="flex flex-col gap-6 bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">مركز التقارير التحليلية</h1>
            <p className="text-sm text-slate-400 font-bold italic">إحصائيات دقيقة لكل حركة التوريدات والنقلات</p>
          </div>
          
          <div className="flex bg-slate-100 p-1.5 rounded-2xl gap-1">
            {['daily', 'monthly', 'yearly', 'custom'].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                  filterType === type ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {type === 'daily' && 'يومي'}
                {type === 'monthly' && 'شهري'}
                {type === 'yearly' && 'سنوي'}
                {type === 'custom' && 'مخصص'}
              </button>
            ))}
          </div>
        </div>

        <div className="h-[1px] bg-slate-50 w-full" />

        <div className="flex flex-wrap items-center gap-4">
          {/* قسم البحث عن تاجر (يظهر فقط في تبويب أصناف التاجر) */}
          {activeTab === 'supplierItems' && (
            <div className="relative flex-1 min-w-[300px]">
              <div className="flex items-center bg-slate-100 rounded-2xl px-4 py-1 ring-emerald-400/20 focus-within:ring-4 transition-all">
                <Search size={18} className="text-slate-400" />
                <input 
                  type="text" 
                  placeholder="ابحث عن تاجر بالاسم..." 
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setShowDropdown(true);
                  }}
                  onFocus={() => setShowDropdown(true)}
                  className="bg-transparent border-none w-full px-3 py-3 text-sm font-black outline-none"
                />
                {searchTerm && (
                    <X size={16} className="text-slate-300 cursor-pointer hover:text-slate-600" onClick={() => {setSearchTerm(''); setSelectedSupplier(null);}} />
                )}
              </div>
              
              {showDropdown && searchTerm && (
                <div className="absolute top-full right-0 left-0 bg-white mt-2 rounded-2xl shadow-2xl border border-slate-100 z-[100] max-h-60 overflow-y-auto p-2 animate-in fade-in zoom-in-95 duration-200">
                  {suppliers.filter(s => s.name.includes(searchTerm)).length > 0 ? (
                      suppliers
                      .filter(s => s.name.includes(searchTerm))
                      .map(s => (
                        <div 
                          key={s._id}
                          onClick={() => {
                            setSelectedSupplier(s);
                            setSearchTerm(s.name);
                            setShowDropdown(false);
                          }}
                          className="p-4 hover:bg-emerald-50 hover:text-emerald-700 rounded-xl cursor-pointer font-black text-slate-700 transition-colors mb-1 last:mb-0"
                        >
                          {s.name}
                        </div>
                      ))
                  ) : (
                      <div className="p-4 text-center text-slate-400 font-bold text-sm">لا يوجد تجار بهذا الاسم</div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* فلاتر التاريخ المعتادة */}
          <div className="flex flex-wrap items-center gap-3">
            {filterType === 'daily' && (
                <input type="date" value={selectedDay} onChange={(e) => setSelectedDay(e.target.value)} className="bg-slate-50 border-none rounded-2xl px-5 py-3 text-sm font-black outline-none ring-blue-100 focus:ring-2" />
            )}
            {filterType === 'monthly' && (
                <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="bg-slate-50 border-none rounded-2xl px-5 py-3 text-sm font-black outline-none ring-amber-100 focus:ring-2" />
            )}
            {filterType === 'yearly' && (
                <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} className="bg-slate-50 border-none rounded-2xl px-8 py-3 text-sm font-black outline-none ring-purple-100 focus:ring-2">
                {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
                </select>
            )}
            {filterType === 'custom' && (
                <div className="flex items-center gap-3 bg-slate-50 p-1 px-4 rounded-2xl border border-slate-100">
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-transparent border-none py-3 text-xs font-bold outline-none" />
                <span className="text-slate-300 font-black px-2">إلى</span>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="bg-transparent border-none py-3 text-xs font-bold outline-none" />
                </div>
            )}

            <button onClick={fetchData} className="bg-slate-900 text-white px-8 py-3 rounded-2xl hover:bg-blue-600 transition-all active:scale-95 flex items-center gap-3 shadow-lg">
                <Filter size={18} />
                <span className="text-sm font-black">تحديث البيانات</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. التبويبات */}
      <div className="flex overflow-x-auto pb-4 gap-4 snap-x no-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-4 px-10 py-5 rounded-[30px] transition-all min-w-fit snap-start border ${
              activeTab === tab.id 
              ? `bg-slate-900 border-slate-900 text-white shadow-xl -translate-y-1` 
              : `bg-white border-slate-100 text-slate-400 hover:bg-slate-50`
            }`}
          >
            <tab.icon size={22} className={activeTab === tab.id ? 'text-white' : `text-${tab.color}-500`} />
            <span className="font-black text-base">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* 3. عرض المحتوى */}
      <div className="min-h-[500px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-80 gap-4">
            <Loader2 className="animate-spin text-slate-900" size={48} />
            <p className="font-black text-slate-500 animate-pulse">جاري سحب التقارير وتجميع البيانات...</p>
          </div>
        ) : error ? (
          <div className="bg-rose-50 p-12 rounded-[50px] border border-rose-100 text-center max-w-2xl mx-auto shadow-sm">
            <AlertCircle className="mx-auto text-rose-500 mb-4" size={48} />
            <p className="font-black text-rose-600 text-lg">{error}</p>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
            {activeTab === 'financial' && <FinancialView data={data?.report?.[0]} />}
            {activeTab === 'suppliers' && <SuppliersView data={data} />}
            {activeTab === 'items' && <ItemsView data={data?.report} />}
            {activeTab === 'advanced' && <AdvancedView data={data?.report} />}
            {activeTab === 'supplierItems' && (
                <div className="space-y-6">
                    {data ? (
                        <>
                            <div className="bg-emerald-900 text-white p-8 rounded-[40px] flex justify-between items-center shadow-xl relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-32 h-32 bg-white/5 rounded-full -translate-x-10 -translate-y-10" />
                                <div className="relative z-10">
                                    <p className="text-emerald-300 text-xs font-black mb-2 uppercase tracking-widest">عرض تقرير الأصناف للتاجر:</p>
                                    <h3 className="text-3xl font-black">{selectedSupplier?.name}</h3>
                                </div>
                                <div className="bg-emerald-800/50 backdrop-blur-md px-6 py-4 rounded-3xl border border-emerald-700 text-center min-w-[150px]">
                                    <p className="text-[10px] text-emerald-300 font-bold mb-1">عدد النقل</p>
                                    <span className="text-2xl font-black">{data?.noOfDelivery || 0}</span>
                                </div>
                            </div>
                            <ItemsView data={data?.report} />
                        </>
                    ) : (
                        <div className="text-center p-20 bg-white rounded-[50px] border border-dashed border-slate-200">
                             <Truck className="mx-auto text-slate-200 mb-4" size={64} />
                             <p className="text-slate-400 font-black text-xl">يرجى اختيار تاجر للبدء في عرض أصنافه</p>
                        </div>
                    )}
                </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// --- المكونات الفرعية (Sub-views) ---

const FinancialView = ({ data }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
    <StatCard label="شاي العمال" value={data?.totalTea} icon={Coffee} color="amber" />
    <StatCard label="نولون السيارات" value={data?.totalCarPayment} icon={Truck} color="blue" />
    <StatCard label="الصافي التشغيلي" value={data?.totalNet} icon={TrendingUp} color="emerald" isDark />
  </div>
);

const SuppliersView = ({ data }) => (
  <div className="bg-white rounded-[40px] border border-slate-100 overflow-hidden shadow-sm overflow-x-auto">
    <table className="w-full text-right min-w-[800px]">
      <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
        <tr>
          <th className="p-8">اسم التاجر</th>
          <th className="p-8 text-center">عدد النقلات</th>
          <th className="p-8 text-center">إجمالي المدفوع</th>
          <th className="p-8 text-left">الرصيد المتبقي</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-50">
        {data?.reportOfTransaction?.map((s, i) => (
          <tr key={i} className="hover:bg-slate-50/80 transition-colors group">
            <td className="p-8">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-[10px] font-black text-slate-400">{i + 1}</span>
                <span className="font-black text-slate-700">{s.name}</span>
              </div>
            </td>
            <td className="p-8 text-center font-black text-slate-500">{s.totalTransactions} نقلة</td>
            <td className="p-8 text-center text-emerald-600 font-black text-lg">{s.totalPaid?.toLocaleString()} ج.م</td>
            <td className="p-8 text-left text-rose-600 font-black text-lg">{s.totalRemaining?.toLocaleString()} ج.م</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const ItemsView = ({ data }) => {
  // التأكد من أن data مصفوفة قبل البدء في الـ map
  if (!Array.isArray(data) || data.length === 0) {
    return (
      <div className="text-center p-10 bg-white rounded-[40px] border border-slate-100">
        <p className="font-black text-slate-400">لا توجد بيانات متاحة لهذا القسم</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {data.map((item, i) => (
        <div key={i} className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden group hover:border-blue-200 transition-all animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="bg-slate-50/50 p-6 border-b border-slate-50 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white rounded-2xl shadow-sm text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-all">
                <Package size={24} />
              </div>
              <h4 className="font-black text-slate-800 text-xl">{item?.itemName || "صنف غير معروف"}</h4>
            </div>
            <span className="text-[10px] font-black bg-blue-100 text-blue-600 px-3 py-1 rounded-full">تحليل دقيق</span>
          </div>

          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* قسم الأوزان - مع حماية البيانات */}
            <div className="space-y-4">
              <p className="text-[10px] font-black text-slate-400 border-r-2 border-blue-500 pr-2 uppercase">تحليل الأوزان (كجم)</p>
              <div className="space-y-3">
                <div className="flex justify-between text-sm bg-slate-50 p-3 rounded-xl">
                  <span className="text-slate-500 font-bold">الإجمالي</span>
                  {/* هنا قمنا بإضافة ?. و || 0 لمنع الخطأ */}
                  <span className="font-black text-slate-700">{item?.weights?.total?.toLocaleString() || 0}</span>
                </div>
                <div className="flex justify-between text-sm bg-rose-50/50 p-3 rounded-xl text-rose-500">
                  <span className="font-bold">الراجع</span>
                  <span className="font-black">-{item?.weights?.return?.toLocaleString() || 0}</span>
                </div>
                <div className="flex justify-between text-base bg-blue-50 p-3 rounded-xl border border-blue-100 shadow-sm">
                  <span className="text-blue-600 font-black">الصافي</span>
                  <span className="font-black text-blue-800">{item?.weights?.net?.toLocaleString() || 0}</span>
                </div>
              </div>
            </div>

            {/* قسم المبالغ - مع حماية البيانات */}
            <div className="space-y-4">
              <p className="text-[10px] font-black text-slate-400 border-r-2 border-emerald-500 pr-2 uppercase">تحليل المبالغ (ج.م)</p>
              <div className="space-y-3">
                <div className="flex justify-between text-sm bg-slate-50 p-3 rounded-xl">
                  <span className="text-slate-500 font-bold">إجمالي السعر</span>
                  <span className="font-black text-slate-700">{item?.finances?.total?.toLocaleString() || 0}</span>
                </div>
                <div className="flex justify-between text-sm bg-rose-50/50 p-3 rounded-xl text-rose-500">
                  <span className="font-bold">سعر الراجع</span>
                  <span className="font-black">-{item?.finances?.return?.toLocaleString() || 0}</span>
                </div>
                <div className="flex justify-between text-base bg-emerald-50 p-3 rounded-xl border border-emerald-100 shadow-sm">
                  <span className="text-emerald-600 font-black">صافي المالي</span>
                  <span className="font-black text-emerald-800">{item?.finances?.net?.toLocaleString() || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const AdvancedView = ({ data }) => (
  <div className="bg-white rounded-[45px] border border-slate-100 shadow-sm p-10">
    <div className="flex items-center gap-5 mb-10">
      <div className="p-4 bg-purple-50 text-purple-600 rounded-2xl"><Shield size={32} /></div>
      <div>
        <h3 className="font-black text-slate-800 text-2xl">تحليل جودة التاجرين</h3>
        <p className="text-sm text-slate-400 font-bold">مرتبة حسب الأقل مرتجعاً (الأكثر كفاءة)</p>
      </div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {data?.map((sup, i) => (
        <div key={i} className="flex items-center justify-between p-6 border border-slate-50 rounded-3xl hover:bg-slate-50 transition-all">
          <div className="flex items-center gap-4">
            <span className="w-8 h-8 flex items-center justify-center bg-slate-900 text-white rounded-xl text-xs font-black italic">#{i+1}</span>
            <p className="font-black text-slate-800">{sup.supplierName}</p>
          </div>
          <span className="text-xl font-black text-rose-500">{sup.totalReturn?.toLocaleString()} ج.م</span>
        </div>
      ))}
    </div>
  </div>
);

const StatCard = ({ label, value, icon: Icon, color, isDark }) => (
  <div className={`${isDark ? 'bg-slate-900 text-white shadow-emerald-900/20' : 'bg-white border-slate-100'} p-10 rounded-[45px] border shadow-xl transition-all hover:translate-y-[-5px] group relative overflow-hidden`}>
    {!isDark && <div className={`absolute top-0 right-0 w-24 h-24 bg-${color}-500/5 rounded-full translate-x-10 -translate-y-10 group-hover:scale-150 transition-transform duration-700`} />}
    <div className={`w-14 h-14 rounded-2xl mb-6 flex items-center justify-center relative z-10 ${isDark ? 'bg-emerald-500 text-white' : `bg-${color}-50 text-${color}-600`}`}>
      <Icon size={28} />
    </div>
    <p className="text-slate-400 text-xs font-black uppercase mb-2 tracking-widest relative z-10">{label}</p>
    <h3 className="text-4xl font-black tabular-nums tracking-tighter relative z-10">
      {value?.toLocaleString() || 0} <small className="text-sm font-medium opacity-40 mr-1">ج.م</small>
    </h3>
  </div>
);

export default DeliveryReportsPage;