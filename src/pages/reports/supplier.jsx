import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { showAlert } from "../../services/alert";
import { Phone, FileText, Loader2, Layout, Printer, RefreshCw, Search, Calendar, Scale, Package, CornerUpLeft } from "lucide-react";
import html2pdf from "html2pdf.js";
import { Share2 } from "lucide-react";
const SupplierFinanceReport = () => {
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    filter: 'monthly', // daily, monthly, yearly, custom
    startDate: '',
    endDate: ''
  });
  const [sharing, setSharing] = useState(false);

  const fetchReport = async () => {
    // التحقق من التواريخ في حالة الفلتر المخصص
    if (filters.filter === 'custom' && (!filters.startDate || !filters.endDate)) {
      showAlert({ title: "يرجى اختيار الفترة الزمنية كاملة", icon: "warning" });
      return;
    }

    setLoading(true);
    try {
      const { filter, startDate, endDate } = filters;
      // تعديل المسار والـ Query Params ليتوافق مع الـ Controller الجديد
      let url = `/reports/getSupplierTransportReport?filter=${filter}`;
      
      if (filter === 'custom' && startDate && endDate) {
        url += `&startDate=${startDate}&endDate=${endDate}`;
      }
      
      const response = await api.get(url);
      if (response.data.success) {
        // التجار والبيانات تعود في مصفوفة باسم report
        setReportData(response.data.report || []);
        if (filters.filter === 'custom') {
          showAlert({ title: "تم تحديث أوزان وحركات التجار بنجاح", icon: "success" });
        }
      }
    } catch (error) {
      console.error("Error fetching report:", error);
      showAlert({ title: "حدث خطأ أثناء تحميل بيانات النقلات والأوزان", icon: "error" });
    } finally {
      setLoading(false);
    }
  };

  // جلب البيانات تلقائياً عند تغيير الفلتر (ما عدا المخصص)
  useEffect(() => {
    if (filters.filter !== 'custom') {
      fetchReport();
    }
  }, [filters.filter]);

  // استخدام حقل التصفية الصحيح القادم من السيرفر: supplierName
  const filteredReport = reportData.filter(item =>
    item.supplierName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getFilterLabel = () => {
    const months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
    const now = new Date();

    if (filters.filter === "daily") {
      return `تقرير تجار يومي - ${now.toLocaleDateString("ar-EG")}`;
    }
    if (filters.filter === "monthly") {
      return `تقرير تجار شهر ${months[now.getMonth()]} ${now.getFullYear()}`;
    }
    if (filters.filter === "yearly") {
      return `تقرير تجار سنوي ${now.getFullYear()}`;
    }
    if (filters.filter === "custom") {
      const start = new Date(filters.startDate);
      const end = new Date(filters.endDate);
      return `من ${start.toLocaleDateString("ar-EG")} إلى ${end.toLocaleDateString("ar-EG")}`;
    }
    return "";
  };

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
      orientation: "landscape"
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
        title: "تقرير نقلات وأوزان التجار",
        text: "مرفق تقرير نقلات وأوزان التجار"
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
    <div className="max-w-[100vw] font-['Tahoma'] min-h-screen bg-gray-50 text-slate-800 p-2 md:p-8 dir-rtl" dir="rtl">
      
      {/* --- ترويسة الطباعة الرسمية للمصنع والأوزان --- */}
      <div className="hidden print:flex flex-col items-center mb-8 border-b-4 border-double border-black pb-4 text-black text-center">
        <h1 className="text-2xl font-black mb-1 tracking-tight">     مصنع أولاد موسى فلتس لتكسير وتخريز المواد البلاستيكية</h1>
        <p className="text-base font-bold text-gray-700">تقرير أوزان وحركات ونقلات التجار الإجمالي</p>
        <div className="flex gap-10 text-xs font-bold mt-2 ">
          <p>تاريخ استخراج البيان: {new Date().toLocaleDateString('ar-EG')}</p>
          <p>النطاق الزمني للفحص: {getFilterLabel()}</p>
        </div>
      </div>

      {/* Header - No Print */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 no-print gap-4 px-2">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#215E61] rounded-2xl -lg -teal-900/10">
            <Layout className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-[#215E61]">تقرير نقلات وأوزان التجار</h1>
            <p className="text-sm text-gray-500 font-medium">متابعة عدد الشحنات المستلمة، عدد الاصناف ، الأوزان الإجمالية، </p>
          </div>
        </div>
        
<div className="flex gap-3">
  <button
    onClick={handleSharePDF}
    disabled={sharing}
    className="bg-green text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2"
  >
    <Share2 className="w-5 h-5" />
    {sharing ? "جارٍ المشاركة..." : "مشاركة PDF"}
  </button>

  <button
    onClick={() => window.print()}
    className="bg-[#215E61] text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2"
  >
    <Printer className="w-5 h-5" />
    طباعة بيان الأوزان
  </button>
</div>
      </div>

      {/* Filters Section - No Print */}
      <div className="bg-white p-6 rounded-xl -sm mb-8 no-print border">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
          
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-600">
              <Search className="w-4 h-4 text-[#DE802B]" /> بحث عن مورد
            </label>
            <input 
              type="text"
              placeholder="اكتب اسم المورد للبحث..."
              value={searchTerm}
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#215E61] outline-none transition-all text-xs font-bold"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-600">
              <Calendar className="w-4 h-4 text-[#DE802B]" /> الفترة الزمنية للتقرير
            </label>
            <select 
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl cursor-pointer font-bold text-[#215E61] text-xs"
              value={filters.filter}
              onChange={(e) => setFilters({...filters, filter: e.target.value})}
            >
              <option value="daily">حركات اليوم الحالية</option>
              <option value="monthly">الشهر الحالي</option>
              <option value="yearly">إجمالي حركات السنة</option>
              <option value="custom">تاريخ وفترة مخصصة...</option>
            </select>
          </div>

          {filters.filter === 'custom' && (
            <div className="lg:col-span-1 flex gap-3 animate-in fade-in slide-in-from-top-2">
              <div className="flex-1">
                <input type="date" value={filters.startDate} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold" onChange={(e) => setFilters({...filters, startDate: e.target.value})} />
              </div>
              <div className="flex-1">
                <input type="date" value={filters.endDate} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold" onChange={(e) => setFilters({...filters, endDate: e.target.value})} />
              </div>
            </div>
          )}

          <button 
            onClick={fetchReport}
            disabled={loading}
            className="w-full bg-[#DE802B] hover:bg-[#c66e21] text-white p-3.5 rounded-2xl font-black -lg -orange-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50 text-xs"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
            تحديث ومعالجة النقلات
          </button>
        </div>
      </div>

      {/* Table Section */}
      <div  id="invoice-capture" dir='rtl' className="bg-white rounded-xl -2xl overflow-x-auto border border-gray-100 print:border-black print:rounded-none">
                          <h3 className="font-black  px-5 py-4 text-dark text-lg">{getFilterLabel()}</h3>
        <table className="w-full text-center border-collapse min-w-[1000px] print:min-w-full">
          <thead>
            <tr className="bg-[#215E61] text-white print:bg-gray-100 print:text-black font-bold">
              <th className="p-4 border-b border-white/10 print:border-black text-right">اسم المورد</th>
              <th className="p-4 border-b border-white/10 print:border-black text-center text-xs opacity-90">عدد النقلات / الشحنات</th>
              <th className="p-4 border-b border-white/10 print:border-black text-center text-xs opacity-90">إجمالي الاصناف</th>
              <th className="p-4 border-b border-white/10 print:border-black font-bold bg-teal-900/20">
                <span className="flex items-center justify-center gap-1"><Scale className="w-4 h-4 text-teal-300 print:text-black" /> الوزن الإجمالي المستلم</span>
              </th>
              {/* <th className="p-4 border-b border-white/10 print:border-black text-red-300 print:text-black font-bold">
                <span className="flex items-center justify-center gap-1"><CornerUpLeft className="w-4 h-4" /> إجمالي وزن المرتجع</span>
              </th>
              <th className="p-4 bg-[#DE802B] text-white print:bg-gray-200 print:text-black font-black text-base border-b border-orange-400 print:border-black">
                صافي الوزن النهائي الحقيقي
              </th> */}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-slate-700 font-bold">
            {loading ? (
              <tr>
                <td colSpan="6" className="p-24">
                  <Loader2 className="w-12 h-12 animate-spin mx-auto text-[#215E61] opacity-40" />
                </td>
              </tr>
            ) : filteredReport.map((item, idx) => (
              <tr key={item._id || idx} className="hover:bg-teal-50/30 transition-colors group print:border-black">
                {/* اسم المورد ورقم الهاتف */}
                <td className="p-4 text-right border-l border-gray-50 print:border-black">
                  <div className="flex items-center gap-2">

                    <div>
                      <div className="font-black text-slate-800">{item.supplierName || "مورد غير مسمى"}</div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1 no-print ">
                      {item.phone || "بلا رقم"}
                      </div>
                    </div>
                  </div>
                </td>

                {/* عدد النقلات (numberOfTransport) */}
                <td className="p-4 font-sans text-slate-700 text-sm">
                  {item.numberOfTransport?.toLocaleString()} نقلة
                </td>

                {/* إجمالي الكمية (totalQuantity) */}
                <td className="p-4 font-sans text-slate-600 text-sm">
                  {item.totalQuantity?.toLocaleString()}
                </td>

                {/* الوزن الإجمالي (totalWeight) */}
                <td className="p-4 bg-teal-50/10 font-sans text-[#215E61] text-sm font-black">
                  {item.totalWeight?.toLocaleString()} كجم
                </td>

                {/* إجمالي وزن المرتجع (totalReturnWeight) */}
                {/* <td className="p-4 text-red-500 font-sans text-sm font-black">
                  {item.totalReturnWeight?.toLocaleString()} كجم
                </td> */}

                {/* صافي الوزن المتبقي (netWeight) */}
                {/* <td className="p-4 font-black text-[#DE802B] text-base bg-orange-50/30 print:bg-transparent font-sans">
                  {item.netWeight?.toLocaleString()} كجم
                </td> */}
              </tr>
            ))}
          </tbody>
        </table>
        
        {filteredReport.length === 0 && !loading && (
          <div className="p-20 text-center flex flex-col items-center gap-3">
             <FileText className="w-16 h-16 text-gray-200" />
             <p className="text-gray-400 font-bold text-lg">عفواً، لا توجد نقلات أو أوزان مسجلة للموردين خلال هذه الفترة الزمنية</p>
          </div>
        )}
      </div>

      {/* التوقيعات الرسمية المعتمدة للمصنع عند الطباعة */}
      <div className="hidden print:grid grid-cols-3 gap-6 pt-16 text-center text-xs font-black text-slate-800">
        <div>
          <p className="mb-10 border-b border-gray-300 pb-2">أمين المخزن المختص</p>
          <p className="text-[10px] text-gray-400 font-normal">التوقيع: ........................</p>
        </div>
        <div>
          <p className="mb-10 border-b border-gray-300 pb-2">مسؤول اللوجستيات والميزان</p>
          <p className="text-[10px] text-gray-400 font-normal">التوقيع: ........................</p>
        </div>
        <div>
          <p className="mb-10 border-b border-gray-300 pb-2">اعتماد إدارة المصنع</p>
          <div className="w-12 h-12 border-2 border-dashed border-slate-300 rounded-full mx-auto flex items-center justify-center text-[9px] text-gray-300 font-normal">
            الختم الرسمي
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          @page { size: A4 landscape; margin: 8mm 5mm 8mm 5mm; }
          .no-print { display: none !important; }
          body { background-color: white !important; padding: 0 !important; }
          table { width: 100% !important; border: 2px solid black !important; }
          th, td { border: 1px solid black !important; padding: 6px 4px !important; font-size: 10pt !important; color: black !important; }
          .bg-teal-50\/10, .bg-orange-50\/30 { background-color: transparent !important; }
        }
      `}</style>
    </div>
  );
};

export default SupplierFinanceReport;