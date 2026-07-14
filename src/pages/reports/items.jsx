import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { showAlert } from "../../services/alert";
import { 
  Package, 
  Search, 
  Printer, 
  RefreshCw, 
  Loader2, 
  Scale, 
  Layers,
  Calendar
} from "lucide-react";
import html2pdf from "html2pdf.js";
import { Share2 } from "lucide-react";

const ItemsReport = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    filter: 'monthly',
    startDate: '',
    endDate: ''
  });
  const [sharing, setSharing] = useState(false);

  const getFilterLabel = () => {
    const months = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
    const now = new Date();
    if (filters.filter === "daily") return `حركة الأصناف اليوم - ${now.toLocaleDateString("ar-EG")}`;
    if (filters.filter === "monthly") return `حركة الأصناف شهر ${months[now.getMonth()]} ${now.getFullYear()}`;
    if (filters.filter === "yearly") return `حركة الأصناف سنة ${now.getFullYear()}`;
    if (filters.filter === "custom") return `حركة الأصناف من ${filters.startDate} إلى ${filters.endDate}`;
    return "تقرير حركة الأصناف";
  };

  const fetchItemsReport = async () => {
    if (filters.filter === 'custom' && (!filters.startDate || !filters.endDate)) {
      showAlert({ title: "يرجى اختيار الفترة الزمنية", icon: "warning" });
      return;
    }

    setLoading(true);
    try {
      const { filter, startDate, endDate } = filters;
      let url = `/reports/items?filter=${filter}`;
      if (filter === 'custom') url += `&startDate=${startDate}&endDate=${endDate}`;

      const response = await api.get(url);
      if (response.data.success) {
        setItems(response.data.data || []);
      }
    } catch (error) {
      console.error("Error:", error);
      showAlert({ title: "خطأ في جلب البيانات", icon: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (filters.filter !== 'custom') fetchItemsReport();
  }, [filters.filter]);

  const filteredItems = items.filter(item =>
    item.itemName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalWeightAll = filteredItems.reduce((acc, curr) => acc + (curr.totalWeight || 0), 0);
  const totalQtyAll = filteredItems.reduce((acc, curr) => acc + (curr.totalQuantity || 0), 0);


  
    const getFilterLabel2 = () => {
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

const handleSharePDF = async () => {
  const element = document.getElementById("invoice-capture");

  if (!element) {
    showAlert({
      title: "لم يتم العثور على التقرير",
      icon: "error",
    });
    return;
  }

  const fileName = "report.pdf";

  const options = {
    margin: 10,
    filename: fileName,
    image: {
      type: "jpeg",
      quality: 1,
    },
    html2canvas: {
      scale: 2,
      useCORS: true,
    },
    jsPDF: {
      unit: "mm",
      format: "a4",
      orientation: "portrait",
    },
  };

  try {
    setSharing(true);

    const pdfBlob = await html2pdf()
      .set(options)
      .from(element)
      .output("blob");

    const file = new File([pdfBlob], fileName, {
      type: "application/pdf",
    });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: "تقرير الأصناف",
        text: "مرفق تقرير حركة الأصناف",
      });
    } else {
      html2pdf().set(options).from(element).save();
    }
  } catch (error) {
    console.error(error);

    showAlert({
      title: "حدث خطأ أثناء مشاركة التقرير",
      icon: "error",
    });
  } finally {
    setSharing(false);
  }
};


  return (
    <div className="min-h-screen  font-['Tahoma'] p-4 md:p-8" dir="rtl">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 no-print gap-4">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-green rounded-xl -lg">
            <Package className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-dark">تقرير أوزان الأصناف</h1>
            <p className="text-gray-500 font-medium text-sm">تحليل الأوزان</p>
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
          className="flex items-center gap-2 bg-dark text-white px-6 py-3 rounded-xl font-bold hover:opacity-90 transition-all"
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

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-1 gap-6 mb-8 text-right">
        <div className="bg-white p-6 rounded-xl border flex items-center justify-between">
          <div>
            <p className="text-gray-400 font-bold text-sm mb-1">إجمالي اوزان النقل </p>
            <h2 className="text-3xl font-black text-dark">{totalWeightAll.toLocaleString()} <small className="text-sm">كجم</small></h2>
          </div>
          <Scale className="w-12 h-12 text-orange opacity-20" />
        </div>

        {/* <div className="bg-white p-6 rounded-xl border  -sm flex items-center justify-between">
          <div>
            <p className="text-gray-400 font-bold text-sm mb-1">إجمالي عدد  اوزان الاصناف </p>
            <h2 className="text-3xl font-black text-dark">{totalQtyAll.toLocaleString()} <small className="text-sm">قطعة</small></h2>
          </div>
          <Layers className="w-12 h-12 text-green opacity-20" />
        </div> */}
      </div>

      {/* Filters Section */}
      <div className="bg-white p-6 rounded-xl -sm mb-8 no-print border border-[#E0E7D0]">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-end">
          
          <div className="space-y-2 lg:col-span-1">
            <label className="flex items-center gap-2 text-sm font-bold text-dark">
              <Calendar className="w-4 h-4 text-orange" /> فلترة بالوقت
            </label>
            <select 
              className="w-full p-3 bg-light border border-gray-100 rounded-xl font-bold text-dark outline-none focus:ring-2 focus:ring-green"
              value={filters.filter}
              onChange={(e) => setFilters({...filters, filter: e.target.value})}
            >
              <option value="daily">اليوم</option>
              <option value="monthly">الشهر الحالي</option>
              <option value="yearly">السنة الحالية</option>
              <option value="custom">تاريخ مخصص...</option>
            </select>
          </div>

          {filters.filter === 'custom' && (
            <div className="flex gap-2 lg:col-span-1">
              <input type="date" className="w-full p-3 bg-light border-none rounded-xl font-bold" onChange={(e) => setFilters({...filters, startDate: e.target.value})} />
              <input type="date" className="w-full p-3 bg-light border-none rounded-xl font-bold" onChange={(e) => setFilters({...filters, endDate: e.target.value})} />
            </div>
          )}

          <div className="space-y-2 lg:col-span-1">
            <label className="flex items-center gap-2 text-sm font-bold text-dark">
              <Search className="w-4 h-4 text-green" /> بحث عن صنف
            </label>
            <input 
              type="text" 
              placeholder="اسم الصنف..."
              className="w-full p-3 bg-light border-none rounded-xl font-bold outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <button 
            onClick={fetchItemsReport}
            className="w-full bg-green text-white p-3.5 rounded-xl font-black flex items-center justify-center gap-2 hover:opacity-90 transition-all -md"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
            تحديث البيانات
          </button>
        </div>
      </div>

      {/* Results Table */}
      <div  id="invoice-capture" dir='rtl' className="bg-white  overflow-hidden print:-none print:border print:border-dark">
        <div className="p-6 border-b border-gray-50 flex justify-between items-center print:hidden">
          <h3 className="font-black text-dark text-lg">{getFilterLabel()}</h3>
          <span className="bg-light text-green px-4 py-1 rounded-full text-sm font-bold">
            عدد الأصناف: {filteredItems.length}
          </span>
        </div>

        <table className="w-full text-center border-collapse">
          <thead>
            <tr className="bg-dark text-white">
              <th className="p-4 font-bold border-b border-dark/10">اسم الصنف</th>
              <th className="p-4 font-bold border-b border-dark/10 text-white">الوزن الكلي (كجم)</th>
              {/* <th className="p-4 font-bold border-b border-dark/10 text-white">الكمية الكلية (عدد)</th> */}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan="3" className="p-20"><Loader2 className="w-10 h-10 animate-spin mx-auto text-orange" /></td></tr>
            ) : filteredItems.length > 0 ? (
              filteredItems.map((item, index) => (
                <tr key={index} className="hover:bg-light/50 transition-colors">
                  <td className="p-4 text-right pr-10 font-bold text-dark">{item.itemName}</td>
                  <td className="p-4 font-black text-dark">{item.totalWeight?.toLocaleString()}</td>
                  {/* <td className="p-4 font-black text-green">{item.totalQuantity?.toLocaleString()}</td> */}
                </tr>
              ))
            ) : (
              <tr><td colSpan="3" className="p-20 text-gray-400 font-bold italic">لا توجد بيانات للفترة المحددة</td></tr>
            )}
          </tbody>
          {/* Table Footer for Totals */}
          {filteredItems.length > 0 && (
            <tfoot className="bg-light/30 border-t-2 border-gray-50 ">
                <tr className="font-black text-dark">
                    <td className="p-4 text-right pr-10">الإجماليات</td>
                    <td className="p-4 text-orange">{totalWeightAll.toLocaleString()}</td>
                    {/* <td className="p-4 text-green">{totalQtyAll.toLocaleString()}</td> */}
                </tr>
            </tfoot>
          )}
        </table>
      </div>

      <style>{`
        @media print {
          @page { size: A4; margin: 10mm; }
          .no-print { display: none !important; }
          body { background: white; }
          table { width: 100% !important; border: 1px solid #233D4F !important; }
          th, td { border: 1px solid #233D4F !important; padding: 12px !important; color: black !important; font-size: 11pt; }
          tfoot td { background-color: #f9f9f9 !important; }
        }
      `}</style>
    </div>
  );
};

export default ItemsReport;