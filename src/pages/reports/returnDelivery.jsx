import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { showAlert } from "../../services/alert";
import { 
  RotateCcw, Calendar, Printer, RefreshCw, 
  Loader2, Scale, Package, Banknote, History, Search 
} from "lucide-react";
import html2pdf from "html2pdf.js";
import { Share2 } from "lucide-react";

const ReturnReport = () => {
  // الحالة الابتدائية تعتمد كلياً على هيكل بيانات الباك اند
  const [reportData, setReportData] = useState({
    totalReturns: 0,
    totalReturnAmount: 0,
    totalReturnWeight: 0,
    totalItems: 0,
    items: [] 
  });

  const [sharing, setSharing] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState(""); // حالة البحث
  const [filters, setFilters] = useState({
    filter: 'monthly',
    startDate: '',
    endDate: ''
  });

  const fetchReport = async () => {
    if (filters.filter === 'custom' && (!filters.startDate || !filters.endDate)) {
      showAlert({ title: "يرجى تحديد التاريخ", icon: "warning" });
      return;
    }

    setLoading(true);
    try {
      const { filter, startDate, endDate } = filters;
      let url = `/reports/returnDelivery?filter=${filter}`;
      if (filter === 'custom') url += `&startDate=${startDate}&endDate=${endDate}`;

      const response = await api.get(url);
      if (response.data.success) {
        // نضع البيانات القادمة من الباك كما هي
        setReportData(response.data.report);
      }
    } catch (error) {
      console.error("Error:", error);
      showAlert({ title: "فشل في جلب البيانات", icon: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (filters.filter !== 'custom') fetchReport();
  }, [filters.filter]);


    const getFilterLabel = () => {
  const months = [
    "يناير","فبراير","مارس","أبريل","مايو","يونيو",
    "يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"
  ];

  const now = new Date();

  if (filters.filter === "daily") {
    return `تقرير مرتجعات يومي - ${now.toLocaleDateString("ar-EG")}`;
  }

  if (filters.filter === "monthly") {
    return `تقرير مرتجعات شهر ${months[now.getMonth()]} ${now.getFullYear()}`;
  }

  if (filters.filter === "yearly") {
    return `تقرير مرتجعات سنوي ${now.getFullYear()}`;
  }

  if (filters.filter === "custom") {
    const start = new Date(filters.startDate);
    const end = new Date(filters.endDate);

    return `تقرير مرتجعات من ${start.toLocaleDateString("ar-EG")} إلى ${end.toLocaleDateString("ar-EG")}`;
  }

  return "تقرير المرتجعات";
};

const allProducts = reportData.items || [];

const filteredProducts = allProducts.filter(p =>
  (p.name || "")
    .toLowerCase()
    .includes(searchTerm.toLowerCase())
);

 console.log(filteredProducts)

 const totalWeight=filteredProducts?.reduce((acc,curr)=>acc + curr.weight ,0);
 const totalReturn=filteredProducts?.length
 const totalReturnPrice=filteredProducts?.reduce((acc,curr)=>acc + curr.totalReturnPrice ,0);


 const handleSharePDF = async () => {
  const element = document.getElementById("invoice-capture");

  if (!element) {
    showAlert({
      title: "لم يتم العثور على التقرير",
      icon: "error"
    });
    return;
  }

  const fileName = "report.pdf";

  const options = {
    margin: 10,
    filename: fileName,
    image: {
      type: "jpeg",
      quality: 1
    },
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
        title: "تقرير المرتجعات",
        text: "مرفق تقرير المرتجعات"
      });
    } else {
      html2pdf().set(options).from(element).save();
    }
  } catch (error) {
    console.error(error);

    showAlert({
      title: "حدث خطأ أثناء مشاركة التقرير",
      icon: "error"
    });
  } finally {
    setSharing(false);
  }
};
 
  return (
    <div className="min-h-screen font-['Tahoma'] p-4 md:p-8 dir-rtl" dir="rtl">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 no-print gap-4">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-green rounded-xl">
            <RotateCcw className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-800">تقارير المرتجعات</h1>
            <p className="text-gray-500 font-medium text-sm">بيانات ديناميكية محدثة من النظام</p>
          </div>
        </div>
        
<div className="flex gap-3">
  <button
    onClick={handleSharePDF}
    disabled={sharing}
    className="flex items-center gap-2 bg-green text-white px-6 py-3 rounded-xl font-bold"
  >
    <Share2 className="w-5 h-5" />
    {sharing ? "جارٍ المشاركة..." : "مشاركة PDF"}
  </button>

  <button
    onClick={() => window.print()}
    className="flex items-center gap-2 bg-dark text-white px-6 py-3 rounded-xl font-bold"
  >
    <Printer className="w-5 h-5" />
    طباعة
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

      {/* Stats Grid - تعتمد كلياً على reportData */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 text-right">
        <StatCard title="إجمالي قيم المرتجع" value={totalReturnPrice} unit="ج.م"   />
        <StatCard title="إجمالي الوزن المرتجع" value={totalWeight} unit="كجم"      />
        <StatCard title=" عدد الأصناف المرتجعة " value={totalReturn} unit="صنف"    />
        {/* <StatCard title="إجمالي الإيصالات" value={reportData.totalReturns} unit="عملية" icon={<History className="text-slate-600" />} bgColor="bg-green -100" /> */}
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-6 rounded-xl -sm mb-8 no-print border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          
          {/* Search Field */}
          <div className="space-y-2 lg:col-span-2">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-600">
              <Search className="w-4 h-4 text-slate-400" /> بحث في الأصناف
            </label>
            <input 
              type="text"
              placeholder="اكتب اسم المنتج للبحث..."
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-400 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-600">الفترة</label>
            <select 
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold outline-none"
              value={filters.filter}
              onChange={(e) => setFilters({...filters, filter: e.target.value})}
            >
              <option value="daily">اليوم</option>
              <option value="monthly">الشهر الحالي</option>
              <option value="yearly">السنة</option>
              <option value="custom">مخصص</option>
            </select>
          </div>

          {filters.filter === 'custom' && (
            <div className="flex gap-2 lg:col-span-1">
              <input type="date" className="w-full p-2 bg-gray-50 border rounded-lg text-xs" onChange={(e) => setFilters({...filters, startDate: e.target.value})} />
              <input type="date" className="w-full p-2 bg-gray-50 border rounded-lg text-xs" onChange={(e) => setFilters({...filters, endDate: e.target.value})} />
            </div>
          )}

          <button 
            onClick={fetchReport}
            className="w-full bg-green -800 text-white p-3.5 rounded-xl font-black flex items-center justify-center gap-2 hover:bg-green transition-all"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
            تحديث
          </button>
        </div>
      </div>

      {/* Table Section */}
      <div   id="invoice-capture" dir="rtl" className="bg-white  border border-gray-100 overflow-hidden -sm">
                  <h3 className="font-black  px-5 py-4 text-dark text-lg">{getFilterLabel()}</h3>
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-600">
              <th className="p-4 font-bold border-b">اسم الصنف (المرتجع)</th>
              <th className="p-4 font-bold border-b">الوزن الكلي</th>

            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="3" className="p-10 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-slate-400" /></td></tr>
            ) : filteredProducts.length > 0 ? (
            filteredProducts.map((product, idx) => (
            <tr key={idx}>
                <td className="p-4 font-bold">{product.name}</td>

                <td className="p-4 text-orange-600 font-black">
                {product.weight?.toLocaleString()} كجم
                </td>


            </tr>
            ))
            ) : (
              <tr>
                <td colSpan="3" className="p-20 text-center text-gray-400 font-medium">
                  {searchTerm ? "لا توجد نتائج تطابق بحثك" : "لا توجد بيانات مرتجعات لهذه الفترة"}
                </td>
              </tr>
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

const StatCard = ({ title, value, unit, icon, bgColor }) => (
  <div className={`bg-white p-6 rounded-xl border border-gray-100 -sm flex items-center gap-4`}>
    <div className={`w-12 h-12 ${bgColor} rounded-lg flex items-center justify-center text-xl`}>
      {icon}
    </div>
    <div>
      <p className="text-gray-500 text-[10px] font-bold uppercase tracking-wider">{title}</p>
      <h3 className="text-xl font-black text-slate-800">
        {value?.toLocaleString() || 0} <span className="text-xs font-normal text-gray-400">{unit}</span>
      </h3>
    </div>
  </div>
);

export default ReturnReport;