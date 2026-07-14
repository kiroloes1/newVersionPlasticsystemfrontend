import { useState, useEffect, useMemo } from "react";
import api from "../../services/api";
import { 
  BarChart3, PieChart, CalendarDays, Search,
  ArrowDownCircle, Wallet, Layers, 
  ArrowUpRight, Info, Scale
} from "lucide-react";

export default function ExpensesReports() {
  const [reportType, setReportType] = useState("daily");
  const [filters, setFilters] = useState({
    date: new Date().toISOString().split('T')[0],
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear()
  });
  const [data, setData] = useState(null);
  const [searchTerm, setSearchTerm] = useState(""); 
  const [loading, setLoading] = useState(false);

  // جلب البيانات من الـ API
  const fetchReport = async () => {
    setLoading(true);
    try {
      let url = "";
      if (reportType === "daily") url = `/expenses/reports/daily?date=${filters.date}`;
      else if (reportType === "monthly") url = `/expenses/reports/monthly?year=${filters.year}&month=${filters.month}`;
      else url = `/expenses/reports/yearly?year=${filters.year}`;

      const res = await api.get(url);
      setData(res.data);
    } catch (err) {
      console.error("خطأ في جلب التقرير:", err);
      setData(null);
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { 
    fetchReport(); 
  }, [reportType, filters]);

  // منطق معالجة البنود: يعتمد على data.data.items من الـ API
  const itemsList = useMemo(() => {
    // الوصول للمصفوفة حسب هيكل الـ JSON المرسل
    const items = data?.data?.items || [];
    
    if (items.length === 0) return [];

    // تجميع المبالغ إذا تكرر نفس الاسم في نفس اليوم (اختياري)
    const aggregatedMap = new Map();
    items.forEach((item) => {
      const name = (item.title || "بند غير مسمى").trim();
      const amount = Number(item.amount) || 0;
      aggregatedMap.set(name, (aggregatedMap.get(name) || 0) + amount);
    });

    // التصفية حسب البحث والترتيب
    return Array.from(aggregatedMap.entries())
      .filter(([name]) => name.toLowerCase().includes(searchTerm.trim().toLowerCase()))
      .sort(([, a], [, b]) => b - a);
  }, [data, searchTerm]);

  // استخراج القيم المالية من الـ API
  const startAmount = data?.data?.startAmount || 0; // العهدة
  const extraBalance = data?.data?.extraBalance || 0; // إضافي
  const totalExpenses = data?.summary?.totalExpenses || 0; // إجمالي المصاريف
  const finalTotal = data?.summary?.finalTotal || 0; // الصافي النهائي

  const totalAvailable = startAmount + extraBalance;
  const expenseRatio = totalAvailable > 0 ? (totalExpenses / totalAvailable) * 100 : 0;

  return (
    <div className="font-['cairo'] max-w-[100vw] min-h-screen bg-[#F8FAFC] p-6 lg:p-10 text-right" dir="rtl">
      <div className="mx-auto max-w-7xl">
        
        {/* العناوين */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-10 gap-6">
          <div>
            <h1 className="text-4xl font-black text-[#0F172A]">التقرير المالي اليومي</h1>
            <p className="text-slate-400 font-bold mt-2 flex items-center gap-2">
              <Info size={16} /> عرض البنود المسجلة لهذا اليوم فقط
            </p>
          </div>

          <div className="flex bg-white p-2 rounded-3xl shadow-sm border border-slate-100">
            {["daily", "monthly", "yearly"].map((type) => (
              <button 
                key={type} 
                onClick={() => setReportType(type)} 
                className={`px-8 py-3 rounded-2xl font-black transition-all ${reportType === type ? 'bg-orange-500 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}
              >
                {type === "daily" ? "يومي" : type === "monthly" ? "شهري" : "سنوي"}
              </button>
            ))}
          </div>
        </div>

        {/* الفلاتر */}
        <div className="bg-white p-6 rounded-[35px] border border-slate-100 shadow-sm mb-8 flex flex-wrap gap-6 items-center">
          <div className="flex items-center gap-3">
             <div className="p-3 bg-orange-50 rounded-2xl text-orange-600"><CalendarDays size={20}/></div>
             <span className="font-black text-slate-700">تاريخ اليوم:</span>
          </div>
          <input 
            type="date" 
            value={filters.date} 
            onChange={(e) => setFilters({...filters, date: e.target.value})} 
            className="p-3 bg-slate-50 rounded-xl outline-none font-black border-2 border-transparent focus:border-orange-500" 
          />
        </div>

        {loading ? (
          <div className="h-96 flex flex-col items-center justify-center gap-4">
             <div className="w-14 h-14 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
             <p className="font-black text-slate-400">جاري تحديث البيانات...</p>
          </div>
        ) : data ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* ملخص الأرقام */}
            <div className="lg:col-span-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-6 rounded-[30px] border border-slate-100 shadow-sm">
                  <div className="flex justify-between items-start mb-3">
                    <div className="p-2 bg-slate-50 rounded-xl text-slate-400"><Wallet size={20}/></div>
                    <ArrowUpRight size={16} className="text-slate-200" />
                  </div>
                  <p className="text-slate-400 font-black text-xs mb-1">العهدة المستلمة</p>
                  <h3 className="text-2xl font-black text-slate-900">{startAmount.toLocaleString()} ج.م</h3>
                </div>

                <div className="bg-white p-6 rounded-[30px] border border-slate-100 shadow-sm">
                  <div className="flex justify-between items-start mb-3">
                    <div className="p-2 bg-rose-50 rounded-xl text-rose-500"><ArrowDownCircle size={20}/></div>
                    <span className="text-[10px] font-black text-rose-400">-{expenseRatio.toFixed(1)}%</span>
                  </div>
                  <p className="text-slate-400 font-black text-xs mb-1">إجمالي المنصرف</p>
                  <h3 className="text-2xl font-black text-rose-600">{totalExpenses.toLocaleString()} ج.م</h3>
                </div>
              </div>

              {/* بطاقة الصافي النهائي */}
              <div className={`p-10 rounded-[45px] shadow-2xl relative overflow-hidden text-white transition-all 
                ${finalTotal < 0 ? 'bg-rose-600' : 'bg-[#0F172A]'}`}>
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-4">
                    <Scale size={24} className="text-orange-400" />
                    <p className="text-white/60 font-black text-xs uppercase">الصافي المتبقي</p>
                  </div>
                  <h2 className="text-7xl font-black mb-4 tracking-tighter">
                    {finalTotal.toLocaleString()} <span className="text-2xl opacity-40">ج.م</span>
                  </h2>
                  <div className="w-full max-w-xs bg-white/10 h-2 rounded-full mt-6 overflow-hidden">
                    <div className="bg-orange-400 h-full" style={{ width: `${Math.min(expenseRatio, 100)}%` }}></div>
                  </div>
                </div>
                <BarChart3 className="absolute -bottom-10 -right-10 w-60 h-60 text-white/5 -rotate-12" />
              </div>
            </div>

            {/* قائمة البنود */}
            <div className="lg:col-span-4">
              <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm h-full flex flex-col">
                <div className="mb-8">
                  <h3 className="font-black text-[#0F172A] flex items-center gap-2 text-xl">
                    <Layers className="text-orange-500" /> بنود الصرف
                  </h3>
                  <p className="text-slate-400 text-xs font-bold">كل ما تم صرفه خلال اليوم</p>
                </div>

                <div className="relative mb-6">
                  <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input 
                    type="text" 
                    placeholder="ابحث في البنود..." 
                    value={searchTerm} 
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pr-12 pl-4 py-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm focus:border-orange-500 border-2 border-transparent transition-all" 
                  />
                </div>
                
                <div className="flex-1 space-y-6 overflow-y-auto max-h-[400px] custom-scrollbar">
                  {itemsList.length > 0 ? (
                    itemsList.map(([name, value]) => (
                        <div key={name} className="group">
                          <div className="flex justify-between items-center mb-2">
                            <span className="font-black text-slate-700">{name}</span>
                            <span className="font-black text-rose-500 text-sm">{value.toLocaleString()} ج.م</span>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className="bg-orange-500 h-full rounded-full" 
                              style={{ width: `${Math.min((value / (totalExpenses || 1)) * 100, 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      ))
                  ) : (
                    <div className="text-center py-20 opacity-20">
                      <Search size={40} className="mx-auto mb-2" />
                      <p className="font-black">لا توجد بنود مسجلة لهذا اليوم</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        ) : (
          <div className="bg-white rounded-[60px] p-20 text-center border-4 border-dashed border-slate-100">
            <h3 className="text-2xl font-black text-slate-300">لا توجد بيانات متاحة لهذا التاريخ</h3>
          </div>
        )}
      </div>
    </div>
  );
}