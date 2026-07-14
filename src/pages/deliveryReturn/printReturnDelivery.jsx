import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Printer, ArrowRight, Share2 } from 'lucide-react';
import api from '../../services/api';
import html2pdf from 'html2pdf.js';

const ReturnPrintPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get(`/ReturnDelivery/${id}`);
        setData(response.data.data);
        setLoading(false);
      } catch (err) {
        console.error("خطأ في جلب بيانات الطباعة", err);
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <div className="p-10 text-center ">جاري تجهيز الفاتورة...</div>;
  if (!data) return <div className="p-10 text-center ">لم يتم العثور على البيانات</div>;

  const handlePrint = () => {
    window.print();
  };

  const handleSharePDF = async () => {
    const element = document.getElementById('invoice-capture');
    const arabicFileName = `${data.delveryNumber}.pdf`;
    
    const options = {
      margin: 10,
      filename: arabicFileName, 
      image: { type: 'jpeg', quality: 1.0 },
      html2canvas: { 
        scale: 1,             
        useCORS: true,        
        letterRendering: true,
        logging: false
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    try {
      setSharing(true);
      const pdfBlob = await html2pdf().set(options).from(element).output('blob');
      

      const file = new File([pdfBlob], arabicFileName, { type: 'application/pdf' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `  #${data.delveryNumber}`,
          text: `مرفق فاتوره مرتجع السيد التاجر: ${data.supplier?.name || "تاجر عام"}`
        });
      } else {
        html2pdf().set(options).from(element).save();
      }
    } catch (error) {
      console.error("Error sharing PDF:", error);
      alert("حدث خطأ أثناء محاولة مشاركة الملف.");
    } finally {
      setSharing(false);
    }
  };

  const oldBalance = data.oldBalance || 0;
  const returnAmount = data.totalAmount || 0;
  const newBalance = oldBalance - returnAmount;
  const currentBalance = data.supplier?.remainingBalance || 0;

  return (
    <div className="min-h-screen bg-white p-0 md:p-6 text-right font-['Tahoma']"  dir="rtl" >
      
      {/* هيدر التحكم - يختفي عند الطباعة */}
      <div className="max-w-4xl mx-auto mb-4 print:hidden flex justify-between items-center bg-gray-100 p-3 rounded-xl border border-gray-300 gap-3">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-700 hover:text-black font-bold transition-colors text-sm"
        >
          <ArrowRight size={18} />
          <span>العودة للوراء</span>
        </button>
        
        <div className="flex gap-2">
          <button 
            onClick={handlePrint}
            className="bg-black text-white px-5 py-2 rounded-lg font-bold hover:bg-gray-800 transition-all text-sm flex items-center gap-2"
          >
            <Printer size={16} />
            <span>اضغط للطباعة</span>
          </button>
          <button 
            onClick={handleSharePDF}
            disabled={sharing}
            className="bg-green        -700 text-white px-5 py-2 rounded-lg font-bold hover:bg-green        -800 transition-all text-sm flex items-center gap-2 disabled:opacity-50"
          >
            <Share2 size={16} />
            <span>{sharing ? "جاري التجهيز..." : "مشاركة كـ PDF"}</span>
          </button>
        </div>
      </div>

      {/* جسم المستند الرئيسي الثابت */}
      <div id="invoice-capture"   style={{
    fontFamily: "Tahoma",
    fontWeight: "normal"
  }}className="max-w-4xl mx-auto bg-white p-6 border-2 border-black print:border-none print:m-0 print:p-0" dir="rtl">
        
        {/* الهيدر العلوي */}
        <div className="border-b-4 border-black pb-4 mb-4">
          <table className="w-full text-right" style={{ borderCollapse: 'collapse', border: 'none' }}>
            <tbody>
              <tr>
                <td className="align-top">
                  <h1 className="text-2xl font-black text-black m-0 p-0">مصنع أولاد موسى فلتس لتكسير وتخريز المواد البلاستيكية</h1>
                  <div className="text-sm font-bold text-gray-800 mt-2 space-y-1">
                    <p className="m-0">السيد التاجر: <span className="font-black text-black">{data.supplier?.name || "تاجر عام"}</span></p>
                    <p className="m-0">تليفون: <span className="text-gray-600">{data.supplier?.phone || "لا يوجد"}</span></p>
                    <p className="m-0">الرصيد الحالي: <span className="font-black text-black">{Math.abs(currentBalance).toLocaleString()} ج.م {currentBalance >= 0 ? "(له)" : "(عليه)"}</span></p>
                  </div>
                </td>
                <td className="text-left align-top min-w-[150px]">
                  <p className="font-black text-sm m-0" dir="rtl">إيصال مرتجع: #{data.delveryNumber}</p>
                  <p className="text-gray-600 text-[11px] m-0 mt-1">
                    {new Date(data.deliveryDate).toLocaleString("ar-EG", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* جدول الأصناف */}
        <div className="mb-4">
          <table className="w-full text-right border-collapse border-2 border-black">
            <thead>
              <tr className="bg-gray-100 text-black text-xs border-b-2 border-black">
                <th className="p-2 border border-black font-black text-center w-12">#</th>
                <th className="p-2 border border-black font-black">الصنف والبيان</th>
                <th className="p-2 border border-black font-black text-center">تفاصيل الأوزان</th>
                <th className="p-2 border border-black font-black text-center">إجمالي الوزن</th>
                <th className="p-2 border border-black font-black text-center">سعر الكيلو</th>
                <th className="p-2 border border-black font-black text-left">الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              {data.items?.map((item, index) => (
                <tr key={index} className="border-b border-black text-xs">
                  <td className="p-2 border border-black text-center font-bold">{index + 1}</td>
                  <td className="p-2 border border-black font-black text-right">{item.item?.name}</td>
                  <td className="p-2 border border-black text-center font-bold text-gray-700">
                    {item.batches?.map(b => `${b.weight} كجم`).join(' ، ')}
                  </td>
                  <td className="p-2 border border-black text-center font-black">{item.totalReturnWeight} كجم</td>
                  <td className="p-2 border border-black text-center font-bold">{item.pricePerKg} ج.م</td>
                  <td className="p-2 border border-black text-left font-black">{item.totalReturnPrice?.toLocaleString()} ج.م</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* الحسابات والملاحظات باستخدام جداول صريحة تمنع العكس تماماً */}
        <div className="mt-4">
          <table className="w-full" style={{ borderCollapse: 'collapse', border: 'none' }}>
            <tbody>
              <tr>
                {/* تفاصيل الحساب المالي (اليمين) */}
                <td className="align-top w-1/2 padding-left-4" style={{ paddingLeft: '10px' }}>
                  <div className="border-2 border-black overflow-hidden">
                    <div className="bg-gray-100 text-black p-2 text-center font-black text-xs border-b border-black">تفاصيل الحساب المالي للمرتجع</div>
                    
                    <div className="p-3 space-y-2 text-xs">
                      <table className="w-full text-right text-xs">
                        <tbody>
                          <tr>
                            <td className="text-gray-600 font-bold py-1">الحساب قبل المرتجع:</td>
                            <td className="font-black text-black text-left py-1">{oldBalance.toLocaleString()} ج.م</td>
                          </tr>
                          <tr className="text-red-600 border-t border-gray-200">
                            <td className="font-bold py-1">قيمة البضاعة المرتجعة:</td>
                            <td className="font-black text-left py-1">- {returnAmount.toLocaleString()} ج.م</td>
                          </tr>
                          <tr className="text-orange-600 border-t border-gray-200">
                            <td className="font-bold py-1">الرصيد بعد حركة المرتجع:</td>
                            <td className="font-black text-left py-1">{newBalance.toLocaleString()} ج.م</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="bg-gray-100 p-3 text-black border-t-2 border-black">
                      <table className="w-full text-right text-xs">
                        <tbody>
                          <tr>
                            <td className="font-black underline">إجمالي رصيد التاجر الحالي بالسيستم:</td>
                            <td className="text-xl font-black text-green        -800 text-left">{currentBalance.toLocaleString()} ج.م</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </td>

                {/* الملاحظات والمستلم (اليسار) */}
                <td className="align-top w-1/2" style={{ paddingRight: '10px' }}>
                  <div className="border border-black p-3 bg-gray-50 h-full text-right">
                    <table className="w-full text-right text-xs">
                      {/* <tbody>
                        <tr>
                          <td className="text-gray-600 font-bold pb-1 border-b border-gray-300">المستلم المسؤول:</td>
                          <td className="text-black font-black text-left pb-1 border-b border-gray-300">{data.receivedBy?.username || "غير محدد"}</td>
                        </tr>
                      </tbody> */}
                    </table>
                    <p className="text-[10px] font-black text-black mb-1 m-0">ملاحظات المستند:</p>
                    <p className="text-[11px] font-bold text-gray-800 leading-relaxed m-0">{data.notes || "لا توجد ملاحظات إضافية لهذا المرتجع."}</p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

      </div>

      <style>{`
        @media print {
          .print\\:hidden { display: none !important; }
          body { background-color: white !important; margin: 0; padding: 0; color: black !important; }
          .max-w-4xl { max-width: 100% !important; width: 100% !important; margin: 0 !important; border: none !important; }
          @page { size: A4; margin: 10mm; }
          .bg-gray-100 { background-color: #f3f4f6 !important; -webkit-print-color-adjust: exact; }
          .bg-gray-50 { background-color: #f9fafb !important; -webkit-print-color-adjust: exact; }
          table, th, td, div { border-color: #000000 !important; }
        }
      `}</style>

          <style>{`
      @media print {
        .no-print { display: none !important; }
        body { background-color: white !important; margin: 0; padding: 0; color: black !important; }
        .max-w-4xl { max-width: 100% !important; width: 100% !important; margin: 0 !important; border: none !important; }
        @page { size: A4; margin: 10mm; }
        .bg-gray-100 { background-color: #f3f4f6 !important; -webkit-print-color-adjust: exact; }
        .bg-gray-50 { background-color: #f9fafb !important; -webkit-print-color-adjust: exact; }
        table, th, td, div { border-color: #000000 !important; }
      }
    `}</style>
    </div>
  );
};

export default ReturnPrintPage;