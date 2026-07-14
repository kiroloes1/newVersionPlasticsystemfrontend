import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { showAlert } from "../../services/alert";
import { 
  Truck, 
  Calendar, 
  Printer, 
  RefreshCw, 
  Loader2, 
  DollarSign, 
  Weight,
  History
} from "lucide-react";

import html2pdf from 'html2pdf.js';

const DeliveriesReport = () => {
  const [reportData, setReportData] = useState({});
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    filter: 'monthly',
    startDate: '',
    endDate: ''
  });
  const [sharing, setSharing] = useState(false);
    // دالة توليد ومشاركة الـ PDF لكشف الحساب الموحد
const handleSharePDF = async () => {
  const element = document.getElementById("invoice-capture");

  if (!element) {
    showAlert({ title: "لم يتم العثور على التقرير", icon: "error" });
    return;
  }

  const fileName = `report.pdf`;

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
        title: "تقرير النقلات",
        text: "مرفق تقرير النقلات"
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

  const getFilterLabel = () => {
    const months = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
    const now = new Date();
    if (filters.filter === "daily") return `تقرير نقلات يومي - ${now.toLocaleDateString("ar-EG")}`;
    if (filters.filter === "monthly") return `تقرير نقلات شهر ${months[now.getMonth()]} ${now.getFullYear()}`;
    if (filters.filter === "yearly") return `تقرير نقلات سنوي ${now.getFullYear()}`;
    if (filters.filter === "custom") return `من ${filters.startDate} إلى ${filters.endDate}`;
    return "تقرير النقلات";
  };

  const fetchReport = async () => {
    if (filters.filter === 'custom' && (!filters.startDate || !filters.endDate)) {
      showAlert({ title: "يرجى اختيار الفترة الزمنية", icon: "warning" });
      return;
    }
    setLoading(true);
    try {
      const { filter, startDate, endDate } = filters;
      let url = `/reports/delivey?filter=${filter}`;
      if (filter === 'custom') url += `&startDate=${startDate}&endDate=${endDate}`;
      const response = await api.get(url);
      if (response.data.success) {
        setReportData(response.data.report || {});
      }
    } catch (error) {
      showAlert({ title: "خطأ في جلب البيانات", icon: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (filters.filter !== 'custom') fetchReport();
  }, [filters.filter]);

  return (
    <div className="min-h-screen    p-4 md:p-8" dir="rtl">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-around items-center mb-8 no-print gap-4">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-green rounded-lg -lg">
            <Truck className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-dark">تقرير النقلات</h1>
            <p className="text-gray-500 font-medium text-sm">متابعة حركة النقل، الموازين، والتحصيل</p>
          </div>
        </div>
        
      <div className='flex gap-3'>
          <button 
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-dark text-white px-6 py-3 rounded-lg font-bold hover:opacity-90 transition-all -lg"
        >
          <Printer className="w-5 h-5" /> طباعة التقرير
        </button>

        <button
  onClick={handleSharePDF}
  disabled={sharing}
  className="flex items-center gap-2 bg-green text-white px-8 py-4 rounded-lg font-bold"
>
  {sharing ? "جارى المشاركة..." : "مشاركة PDF"}
</button>
      </div>
      </div>

      
      <div  className="hidden font-['Tahoma'] print:flex flex-col items-center mb-10 border-b-4 border-double border-black pb-4 text-black text-center">
  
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 text-right">
        <StatCard title="إجمالي النقلات" value={reportData.totalTrips} unit="نقلة" icon={<History className="text-green"/>} />
        <StatCard title="الوزن الإجمالي" value={reportData.totalWeight} unit="كجم" icon={<Weight className="text-green"/>} />
        <StatCard title="إجمالي  المدفوع" value={reportData.totalPaid} unit="ج.م" icon={<DollarSign className="text-orange"/>} color="text-orange" />
        {/* <StatCard title="مبالغ متبقية" value={reportData.totalRemaining} unit="ج.م" icon={<DollarSign className="text-dark"/>} color="text-dark" /> */}
      </div>

      {/* Payment Breakdown */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 no-print">
        <PaymentMethodCard label="كاش" amount={reportData.cash} />
        <PaymentMethodCard label="محافظ" amount={reportData.wallet} />
        <PaymentMethodCard label="Instapay" amount={reportData.instapay} />
        <PaymentMethodCard label="تحويل بنكي" amount={reportData.bank} />
      </div>

      {/* Filters Section */}
      <div className="bg-white p-6 rounded-lg -sm mb-8 no-print border border-[#E0E7D0]">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-2 md:col-span-1">
            <label className="flex items-center gap-2 text-sm font-bold text-dark">
              <Calendar className="w-4 h-4 text-orange" /> فترة التقرير
            </label>
            <select 
              className="w-full p-3 bg-light border border-gray-200 rounded-lg font-bold outline-none text-dark"
              value={filters.filter}
              onChange={(e) => setFilters({...filters, filter: e.target.value})}
            >
              <option value="daily">نقلات اليوم</option>
              <option value="monthly">الشهر الحالي</option>
              <option value="yearly">السنة الحالية</option>
              <option value="custom">تاريخ مخصص...</option>
            </select>
          </div>

          {filters.filter === 'custom' && (
            <div className="flex gap-2 md:col-span-2">
              <input type="date" className="w-full p-3 bg-light border border-gray-200 rounded-lg" onChange={(e) => setFilters({...filters, startDate: e.target.value})} />
              <input type="date" className="w-full p-3 bg-light border border-gray-200 rounded-lg" onChange={(e) => setFilters({...filters, endDate: e.target.value})} />
            </div>
          )}

          <button 
            onClick={fetchReport}
            className="w-full bg-green hover:opacity-90 text-white p-3.5 rounded-lg font-black flex items-center justify-center gap-2 transition-all -md"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
            تحديث البيانات
          </button>
        </div>
      </div>

      {/* Summary Table */}
      <div  id="invoice-capture" dir='rtl' className="bg-white rounded-lg -xl border border-gray-100 overflow-hidden print:border-dark print:rounded-none">
        <table className="w-full text-center border-collapse">
          <thead>
            <tr className="bg-dark text-white print:bg-gray-100 print:text-dark">
              <th className="p-4 font-bold border-b border-dark/10">البيان</th>
              <th className="p-4 font-bold border-b border-dark/10">القيمة الإجمالية</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
                <tr><td colSpan="2" className="p-10"><Loader2 className="w-8 h-8 animate-spin mx-auto text-orange" /></td></tr>
            ) : (
              <>
                <TableRow label="عدد النقلات الإجمالي" value={`${reportData.totalTrips || 0} نقلة`} />
                <TableRow label="إجمالي الاوزان" value={`${reportData.totalWeight?.toLocaleString() || 0} كجم`} />
                <TableRow label="إجمالي عدد الاصناف" value={`${reportData.totalItems || 0} صنف`} />
                <TableRow label="إجمالي التحصيل المالي" value={`${reportData.totalPaid?.toLocaleString() || 0} ج.م`} color="text-green font-black" />
                {/* <TableRow label="إجمالي المتبقي " value={`${reportData.totalRemaining?.toLocaleString() || 0} ج.م`} color="text-orange font-black" /> */}
                <TableRow label="إجمالي شاي العمال" value={`${reportData.totalTea?.toLocaleString() || 0} ج.م`} />
                <TableRow label="إجمالي النولون" value={`${reportData.totalCarPayment?.toLocaleString() || 0} ج.م`} />
              </>
            )}
          </tbody>
        </table>
      </div>

      <style>{`
        @media print {
          @page { size: A4; margin: 10mm; }
          .no-print { display: none !important; }
          body { background: white; }
          table { width: 100% !important; border: 1px solid #233D4F !important; }
          th, td { border: 1px solid #233D4F !important; padding: 10px !important; color: black !important; }
        }
      `}</style>
    </div>
  );
};

// Sub-components
const StatCard = ({ title, value, unit, icon, color = "text-dark" }) => (
  <div className="bg-white p-5 rounded-lg border border-gray-100 -sm flex items-center justify-between relative overflow-hidden">
    <div className="relative z-10 text-right">
      <p className="text-gray-500 font-bold text-xs mb-1">{title}</p>
      <h2 className={`text-2xl font-black ${color}`}>{value?.toLocaleString() || 0} <small className="text-xs font-medium">{unit}</small></h2>
    </div>
    <div className="p-3 bg-light rounded-lg">
      {React.cloneElement(icon, { size: 24 })}
    </div>
  </div>
);

const PaymentMethodCard = ({ label, amount }) => (
  <div className="p-3 rounded-lg text-center border border-green bg-white -sm">
    <p className="text-xs font-bold mb-1 text-green">{label}</p>
    <p className="font-black text-dark">{amount?.toLocaleString() || 0}</p>
  </div>
);

const TableRow = ({ label, value, color = "text-dark" }) => (
  <tr className="hover:bg-light transition-colors">
    <td className="p-4 text-right pr-8 font-bold text-gray-600 italic">{label}</td>
    <td className={`p-4 font-bold ${color}`}>{value}</td>
  </tr>
);

export default DeliveriesReport;