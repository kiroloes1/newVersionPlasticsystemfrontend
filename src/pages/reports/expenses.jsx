import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { showAlert } from "../../services/alert";
import { 
  TrendingDown, 
  Calendar, 
  Search, 
  Printer, 
  RefreshCw, 
  Loader2, 
  DollarSign, 
  ClipboardList 
} from "lucide-react";
import html2pdf from "html2pdf.js";
import { Share2 } from "lucide-react";

const ExpenseReport = () => {
  const [reportData, setReportData] = useState({ totalMoney: 0, totalExpenses: 0, items: [] });
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    filter: 'monthly',
    startDate: '',
    endDate: ''
  });
  const [sharing, setSharing] = useState(false);

  const getFilterLabel = () => {
  const months = [
    "يناير","فبراير","مارس","أبريل","مايو","يونيو",
    "يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"
  ];

  const now = new Date();

  if (filters.filter === "daily") {
    return `تقرير مصروفات يومي - ${now.toLocaleDateString("ar-EG")}`;
  }

  if (filters.filter === "monthly") {
    return `تقرير مصروفات شهر ${months[now.getMonth()]} ${now.getFullYear()}`;
  }

  if (filters.filter === "yearly") {
    return `تقرير مصروفات سنوي ${now.getFullYear()}`;
  }

  if (filters.filter === "custom") {
    const start = new Date(filters.startDate);
    const end = new Date(filters.endDate);

    return `تقرير مصروفات من ${start.toLocaleDateString("ar-EG")} إلى ${end.toLocaleDateString("ar-EG")}`;
  }

  return "تقرير المصروفات";
};

  const fetchReport = async () => {
    if (filters.filter === 'custom' && (!filters.startDate || !filters.endDate)) {
      showAlert({ title: "يرجى اختيار الفترة الزمنية", icon: "warning" });
      return;
    }

    setLoading(true);
    try {
      const { filter, startDate, endDate } = filters;
      let url = `/reports/expenses?filter=${filter}`; // عدل المسار حسب الـ Route عندك
      if (filter === 'custom') url += `&startDate=${startDate}&endDate=${endDate}`;

      const response = await api.get(url);
      if (response.data.success) {
        setReportData(response.data.report || { totalMoney: 0, totalExpenses: 0, items: [] });
        if (filters.filter === 'custom') {
          showAlert({ title: "تم تحديث التقرير", icon: "success" });
        }
      }
    } catch (error) {
      console.error("Error:", error);
      showAlert({ title: "خطأ في جلب البيانات", icon: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (filters.filter !== 'custom') fetchReport();
  }, [filters.filter]);

const allItems = (reportData.items?.flat() || []).filter(item =>
  item.title?.toLowerCase().includes(searchTerm.toLowerCase())
);


const filteredItems = (reportData.items?.flat() || []).filter(item =>
  item.title?.toLowerCase().includes(searchTerm.toLowerCase())
);

const totalMoney = filteredItems.reduce((sum, item) => {
  return sum + (Number(item.amount) || 0);
}, 0);

const totalExpenses = filteredItems.length;

const handleSharePDF = async () => {
  const element = document.getElementById("invoice-capture");

  if (!element) {
    showAlert({ title: "لم يتم العثور على التقرير", icon: "error" });
    return;
  }

  const fileName = "report.pdf";

  const options = {
    margin: 10,
    filename: fileName,
    image: { type: "jpeg", quality: 1 },
    html2canvas: {
      scale: 2,
      useCORS: true
    },
    jsPDF: {
      unit: "mm",
      format: "a4",
      orientation: "portrait"
    }
  };

  try {
    setSharing(true);

    const pdfBlob = await html2pdf()
      .set(options)
      .from(element)
      .output("blob");

    const file = new File([pdfBlob], fileName, {
      type: "application/pdf"
    });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: "تقرير المصروفات",
        text: "مرفق تقرير المصروفات"
      });
    } else {
      html2pdf().set(options).from(element).save();
    }
  } catch (error) {
    console.error(error);
    showAlert({ title: "حدث خطأ أثناء مشاركة التقرير", icon: "error" });
  } finally {
    setSharing(false);
  }
};
  return (
    <div className="min-h-screen font-['Tahoma'] bg-gray-50 p-4 md:p-8 dir-rtl" dir="rtl">
      
      {/* Header - No Print */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 no-print gap-4">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-green rounded-2xl -lg -red-100">
            <TrendingDown className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-800">تقرير المصروفات</h1>
            <p className="text-gray-500 font-medium text-sm">متابعة بنود الصرف والتدفقات الخارجة</p>
          </div>
        </div>
        
<div className="flex gap-3">
  <button
    onClick={handleSharePDF}
    disabled={sharing}
    className="flex items-center gap-2 bg-green text-white px-6 py-3 rounded-2xl font-bold"
  >
    <Share2 className="w-5 h-5" />
    {sharing ? "جارٍ المشاركة..." : "مشاركة PDF"}
  </button>

  <button
    onClick={() => window.print()}
    className="flex items-center gap-2 bg-slate-800 text-white px-6 py-3 rounded-2xl font-bold"
  >
    <Printer className="w-5 h-5" />
    طباعة التقرير
  </button>
</div>
      </div>

      <div className="hidden print:flex flex-col items-center mb-10 border-b-4 border-double border-black pb-4 text-black text-center">
  
  <h1 className="text-3xl font-black mb-2">
    {getFilterLabel()}
  </h1>

  <div className="flex gap-10 text-lg font-bold mt-2">
    <p>
      تاريخ الطباعة: {new Date().toLocaleDateString("ar-EG")}
    </p>


  </div>

  

</div>

        <div className="space-y-2 my-5">
        <label className="flex items-center gap-2 text-sm font-bold text-gray-600">
            <Search className="w-4 h-4 text-orange" /> بحث باسم البند
        </label>

        <input
            type="text"
            placeholder="اكتب اسم المصروف..."
            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
        />
        </div>

      {/* Stats Cards - No Print */}
      <div  dir='rtl' className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 no-print text-right">
        <div className="bg-white p-6 rounded-lg border border-gray-100 -sm flex items-center justify-between overflow-hidden relative">
          <div className="relative z-10">
            <p className="text-gray-500 font-bold mb-1">إجمالي ما تم صرفه</p>
            <h2 className="text-3xl font-black text-orange ">{totalMoney?.toLocaleString()} <small className="text-sm">ج.م</small></h2>
          </div>
          <DollarSign className="w-20 h-20 absolute -left-4 text-gray-50 opacity-10" />
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-100 -sm flex items-center justify-between overflow-hidden relative">
          <div className="relative z-10">
            <p className="text-gray-500 font-bold mb-1">عدد عمليات الصرف</p>
            <h2 className="text-3xl font-black text-slate-700">{totalExpenses  || 0} <small className="text-sm">عملية</small></h2>
          </div>
          <ClipboardList className="w-20 h-20 absolute -left-4 text-gray-50 opacity-10" />
        </div>
      </div>

      {/* Filters Section */}
      <div className="bg-white p-6 rounded-xl -sm mb-8 no-print ">
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-4 items-end">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-600">
              <Calendar className="w-4 h-4 text-orange " /> فلترة حسب الفترة
            </label>
            <select 
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl cursor-pointer font-bold outline-none"
              value={filters.filter}
              onChange={(e) => setFilters({...filters, filter: e.target.value})}
            >
              <option value="daily">مصاريف اليوم</option>
              <option value="monthly">الشهر الحالي</option>
              <option value="yearly">مصاريف السنة</option>
              <option value="custom">تاريخ مخصص...</option>
            </select>
          </div>

          {filters.filter === 'custom' && (
            <div className="flex gap-2 sm:col-span-2">
              <div className="flex-1">
                <input type="date" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl" onChange={(e) => setFilters({...filters, startDate: e.target.value})} />
              </div>
              <div className="flex-1">
                <input type="date" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl" onChange={(e) => setFilters({...filters, endDate: e.target.value})} />
              </div>
            </div>
          )}

          <button 
            onClick={fetchReport}
            className="w-full bg-green hover:bg-red-700 text-white p-3.5 rounded-2xl font-black -lg -red-50 flex items-center justify-center gap-2 transition-all"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
            تحديث البيانات
          </button>
        </div>
      </div>

      {/* Table Section */}
      <div   id="invoice-capture" dir='rtl' className="bg-white rounded-[0.5rem] -xl border border-gray-100 overflow-hidden print:border-black print:rounded-none">
        <table className="w-full text-center border-collapse">
          <thead>
            <tr className="bg-slate-800 text-white print:bg-gray-100 print:text-black">
              <th className="p-4 border-b border-white/10 print:border-black font-bold">بند المصروف</th>
              <th className="p-4 border-b border-white/10 print:border-black font-bold">القيمة</th>
              <th className="p-4 border-b border-white/10 print:border-black font-bold">ملاحظات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="3" className="p-20"><Loader2 className="w-12 h-12 animate-spin mx-auto text-orange  opacity-20" /></td></tr>
            ) : allItems.length > 0 ? (
              allItems.map((item, index) => (
                <tr key={index} className="hover:bg-red-50/30 transition-colors">
                  <td className="p-4 font-bold text-slate-700 text-right pr-12">{item.title}</td>
                  <td className="p-4 font-black text-orange ">{item.amount?.toLocaleString()} ج.م</td>
                  <td className="p-4 text-gray-400 text-sm italic">{item.note || "لا يوجد ملاحظات"}</td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="3" className="p-20 text-gray-400 font-bold">لا توجد مصاريف مسجلة لهذه الفترة</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <style>{`
        @media print {
          @page { size: A4; margin: 10mm; }
          .no-print { display: none !important; }
          body { background: white; }
          table { width: 100% !important; border: 1px solid black !important; }
          th, td { border: 1px solid black !important; padding: 8px !important; color: black !important; }
        }
      `}</style>
    </div>
  );
};

export default ExpenseReport;