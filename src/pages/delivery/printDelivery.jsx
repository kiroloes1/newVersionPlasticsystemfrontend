import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../services/api';
import html2pdf from 'html2pdf.js';

const PrintDeliveryPage = () => {
  const { id } = useParams();
  const [delivery, setDelivery] = useState(null);
  const [supplier, setSupplier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const deliveryRes = await api.get(`/delivery/${id}`);
        const deliveryData = deliveryRes.data.delivery;
        setDelivery(deliveryData);

        if (deliveryData.supplier?._id || deliveryData.supplier) {
          const supplierId = deliveryData.supplier?._id || deliveryData.supplier;
          const supplierRes = await api.get(`/suppliers/${supplierId}`);
          setSupplier(supplierRes.data.data);
        }
      } catch (error) {
        console.error("Error fetching print data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
   
  }, [id]);

  // حسابات الأوزان
  const totalWeight = delivery?.items?.reduce((sum, item) => sum + item.totalWeight, 0) || 0;
  const totalReturnWeight = delivery?.items?.reduce((sum, item) => sum + (item.returnWeight || 0) + (item.oldReturnWeight || 0), 0) || 0;

  // حسابات مالية تفصيلية
  const itemsTotalRaw = delivery?.totalAmount || 0; 
  const extraExpenses = (delivery?.teaForWorkers || 0) ;
  const totalDeliveryInvoice = itemsTotalRaw + extraExpenses; 
  
  if (loading) return <div className="p-10 text-center ">جاري تجهيز الفاتورة للطباعة...</div>;
  if (!delivery) return <div className="p-10 text-center ">خطأ في تحميل البيانات</div>;

  const handlePrint = () => {
    window.print();
  };

  // دالة توليد ومشاركة الـ PDF باسم عربي سليم واتجاه مضبوط
  const handleSharePDF = async () => {
    const element = document.getElementById('invoice-capture');
    const arabicFileName = `${delivery.delveryNumber}.pdf`;
    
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
      
      // حل مشكلة الترميز وتشويه الحروف العربية لاسم الملف على الموبايل والواتساب
      const file = new File([pdfBlob], arabicFileName, { type: 'application/pdf' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: ` #${delivery.delveryNumber}`,
          text: `مرفق فاتورة نقلة السيد التاجر: ${supplier?.name || "تاجر عام"}`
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

return (
  <div className="min-h-screen bg-white p-0 md:p-6 text-right font-['Tahoma']" dir="rtl" >
    
    {/* هيدر المعاينة والتحكم - يختفي عند الطباعة */}
    <div className="max-w-4xl mx-auto mb-4 no-print flex flex-col sm:flex-row justify-between items-center bg-gray-100 p-3 rounded-xl border border-gray-300 gap-3">
      <p className="text-sm font-bold text-gray-700">مراجعة تفاصيل الحساب قبل الطباعة أو المشاركة</p>
      <div className="flex gap-2 w-full sm:w-auto">
        <button 
          onClick={handlePrint}
          className="bg-black text-white px-6 py-2 rounded-lg font-bold hover:bg-gray-800 transition-all text-sm flex-1 sm:flex-none"
        >
          اضغط للطباعة الآن
        </button>
        <button 
          onClick={handleSharePDF}
          disabled={sharing}
          className="bg-green -700 text-white px-6 py-2 rounded-lg font-bold hover:bg-green   -800 transition-all text-sm flex-1 sm:flex-none disabled:opacity-50"
        >
          {sharing ? "جاري التجهيز..." : "مشاركة كـ PDF"}
        </button>
      </div>
    </div>

    {/* جسم الفاتورة الرئيسي الثابت ضد العكس والترحيل */}
    <div id="invoice-capture"   style={{
    fontFamily: "Tahoma",
    fontWeight: "normal"
  }}className="max-w-4xl mx-auto bg-white p-6 border-2 border-black print:border-none print:m-0 print:p-0" dir="rtl">
      
      {/* الهيدر العلوي المدمج بالـ Tables لمنع العكس */}
      <div className="border-b-4 border-black pb-4 mb-4">
        <table className="w-full text-right" style={{ borderCollapse: 'collapse', border: 'none' }}>
          <tbody>
            <tr>
              <td className="align-top">
                <h1 className="text-2xl font-black text-black m-0 p-0">مصنع أولاد موسى فلتس لتكسير وتخريز المواد البلاستيكية</h1>
                <div className="text-sm font-bold text-gray-800 mt-2 space-y-1">
                  <p className="m-0">السيد التاجر: <span className="font-black text-black">{supplier?.name || "تاجر عام"}</span></p>
                  <p className="m-0">تليفون: <span className="text-gray-600">{supplier?.phone || "لا يوجد"}</span></p>
                  <p className="m-0">الرصيد الحالي: <span className="font-black text-black">{(supplier?.remainingBalance || 0).toLocaleString()} ج.م </span></p>
                </div>
              </td>
              <td className="text-left align-top min-w-[150px]">
                <p className="font-black text-sm m-0" dir="rtl">نقلة: #{delivery.delveryNumber}</p>
                <p className="text-gray-900 text-[14px]  font-semibold m-0 mt-1">
{new Date(delivery.deliveryDate).toLocaleString("ar-EG", {
  timeZone: "Africa/Cairo",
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

      {/* جدول الأصناف الرئيسي */}
      <div className="mb-4">
        <table className="w-full text-right border-collapse border-2 border-black">
          <thead>
            <tr className="bg-gray-100 text-black text-xs border-b-2 border-black">
              <th className="p-2 border border-black font-black uppercase">الصنف والبيان</th>
              {totalReturnWeight !== 0 && <th className="p-2 border border-black font-black text-center uppercase">الوزن القائم</th>}
              {totalReturnWeight !== 0 && <th className="p-2 border border-black font-black text-center uppercase">الراجع</th>}
              {totalReturnWeight !== 0 && <th className="p-2 border border-black font-black text-center uppercase">الراجع القديم</th>}
              {totalReturnWeight !== 0 && <th className="p-2 border border-black font-black text-center uppercase">اجمالي الراجع</th>}
              <th className="p-2 border border-black font-black text-center uppercase">الصافي</th>
              <th className="p-2 border border-black font-black text-center uppercase">سعر الكيلو</th>
              <th className="p-2 border border-black font-black text-left uppercase">إجمالي الصنف</th>
            </tr>
          </thead>
          <tbody>
            {delivery.items?.map((item, idx) => (
              <tr key={idx} className="border-b border-black text-xs">
                <td className="p-2 border border-black font-black text-right">{item.item?.name}</td>
                {totalReturnWeight !== 0 && <td className="p-2 border border-black text-center font-bold">{item.totalWeight} كجم</td>}
                {totalReturnWeight !== 0 && <td className="p-2 border border-black text-center font-bold">{item.returnWeight > 0 ? `-${item.returnWeight}` : '0'}</td>}
                {totalReturnWeight !== 0 && <td className="p-2 border border-black text-center font-bold">{item.oldReturnWeight > 0 ? `-${item.oldReturnWeight}` : '0'}</td>}
                {totalReturnWeight !== 0 && <td className="p-2 border border-black text-center font-bold">{item.returnWeight + item.oldReturnWeight > 0 ? `-${item.returnWeight + item.oldReturnWeight}` : '0'}</td>}
                <td className="p-2 border border-black text-center font-bold">
                  {(item.totalWeight) - (item.returnWeight + item.oldReturnWeight)}
                </td>
                <td className="p-2 border border-black text-center font-bold">{item.pricePerKg} ج.م</td>
                <td className="p-2 border border-black text-left font-black">{(item.totalPrice).toLocaleString()} ج.م</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-gray-50 font-black text-xs border-t-2 border-black">
              <td colSpan={totalReturnWeight !== 0 ? 5 : 1} className="p-2 text-right border-l border-black">
                إجمالي الوزن:
              </td>
              <td className="p-2 text-center border-l border-black text-sm">
                {totalWeight.toLocaleString()} كجم
              </td>
              <td className="p-2 border-l border-black">
                 إجمالي  الاصناف:
              </td>
              <td className="p-2 text-left font-black text-sm">
                {totalDeliveryInvoice?.toLocaleString()} ج.م
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* القسم المالي والتفاصيل مبني بالكامل على جداول ثابتة لمنع الانعكاس والترقيع الهيكلي */}
      <div className="mt-4">
        <table className="w-full" style={{ borderCollapse: 'collapse', border: 'none' }}>
          <tbody>
            <tr>
              {/* تفاصيل الفاتورة المالية (اليمين) */}
              <td className="align-top w-1/2" style={{ paddingLeft: '10px' }}>
                <div className="border-2 border-black overflow-hidden">
                  <div className="bg-gray-100 text-black p-2 text-center font-black text-xs border-b border-black">تفاصيل الحساب المالي للنقلة</div>
                  
                  <div className="p-3">
                    <table className="w-full text-right text-xs">
                      <tbody>
                        <tr>
                          <td className="text-gray-600 font-bold py-1">إجمالي النقله الحاليه:</td>
                          <td className="font-black text-black text-left py-1">{totalDeliveryInvoice?.toLocaleString()} ج.م</td>
                        </tr>
                        <tr>
                          <td className="text-gray-600 font-bold py-1">حساب التاجر قبل الناقله:</td>
                          <td className="font-black text-black text-left py-1">{delivery.oldBalance.toLocaleString()} ج.م</td>
                          
                        </tr>

                      <tr>
                          <td className="text-gray-600 font-bold py-1">   اجمالي القديم والجديد:</td>
                          <td className="font-black text-black text-left py-1">   {(delivery.oldBalance + itemsTotalRaw +delivery.teaForWorkers  || 0).toLocaleString()} ج.م</td>
                          
                        </tr>


                        <tr className="border-t border-gray-300">
                          <td className="font-bold text-gray-700 py-1">شاي عمال:</td>
                          <td className="font-black text-black text-left py-1">-{delivery.teaForWorkers?.toLocaleString()} ج.م</td>
                        </tr>
{/* 
                                                <tr className="">
                          <td className="font-bold text-gray-700 py-1"> المدفوع:</td>
                          <td className="font-black text-black text-left py-1">-{(delivery.paidAmount-delivery.teaForWorkers)?.toLocaleString()} ج.م</td>
                        </tr> */}
                        <tr className='border-t border-gray-300'>
                          <td className="font-bold text-gray-700 py-1 ">اجمالي المدفوع:</td>
                          <td className="font-black text-black text-left py-1">-{delivery.paidAmount?.toLocaleString()} ج.م</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="bg-gray-100 p-3 text-black border-t-2 border-black">
                    <table className="w-full text-right text-xs">
                      <tbody>
                        <tr>
                          <td className="font-black underline">الاجمالي الحالي </td>
                          <td className="text-xl font-black text-left">
                            {(delivery.oldBalance + itemsTotalRaw - delivery.paidAmount || 0).toLocaleString()} ج.م
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </td>

              {/* الملاحظات وطرق الدفع (اليسار) */}
              <td className="align-top w-1/2" style={{ paddingRight: '10px' }}>
                <div className="space-y-3">
                  <div className="border border-black p-3 bg-white text-right">
                    <h4 className="text-[10px] font-black text-black mb-1.5 border-b border-black pb-1 m-0">تفاصيل الدفع النقدي في هذه النقلة:</h4>
                    <table className="w-full text-right text-[11px] font-bold">
                      <tbody>
                        {delivery.payment?.map((p, i) => (
                          <tr key={i}>
                            <td className="text-gray-700 py-0.5">
                              {p.paymentMethod === 'cash' ? 'نقدي' : 
                               p.paymentMethod === 'bank' ? 'تحويل بنكي' : 
                               p.paymentMethod === 'instapay' ? 'إنستا باي' :p.paymentMethod === 'mail'?"بريد":p.paymentMethod === 'work'?  "شغل": p.paymentMethod } :
                            </td>
                            <td className="text-black text-left py-0.5">{p.paidAmount.toLocaleString()} ج.م</td>
                          </tr>
                        ))}
                        <tr className="border-t border-black font-black">
                          <td className="pt-1">إجمالي المدفوع الآن:</td>
                          <td className="text-black text-left pt-1">{delivery.paidAmount?.toLocaleString()} ج.م</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="border border-black p-2 bg-gray-50 text-right">
                    <p className="text-[10px] font-black text-black mb-0.5 m-0">ملاحظات إضافية:</p>
                    <p className="text-[11px] font-bold text-gray-800 leading-relaxed m-0">{delivery.notes || "لا توجد ملاحظات"}</p>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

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

export default PrintDeliveryPage;