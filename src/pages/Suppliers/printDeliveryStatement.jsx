import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import api from "../../services/api";
import html2pdf from 'html2pdf.js'
const DeliveryStatement = () => {
  const { supplierId } = useParams();
  const [supplierData, setSupplierData] = useState(null);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        //  supplier
        const supplierRes = await api.get(`/suppliers/${supplierId}`);
        setSupplierData(supplierRes.data.data || supplierRes.data);

        // deliveries
        const deliveryRes = await api.get(`/delivery/getDeliveryBySupplier/${supplierId}`);
        setDeliveries(deliveryRes.data.deliveries || []);
      } catch (err) {
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    };
    if (supplierId) fetchData();
  }, [supplierId]);

  // merge
  const combinedLog = () => {
    if (!supplierData) return [];

    const logs = [
      // 1 payment and debt
      ...(supplierData.paymentHistory || []).map((p) => ({
        date: p.date,
        type: p.type, // payment or debt
        label: p.type === "payment" ? "سداد نقدي للتاجر" : "مديونية سابقة / أخرى",
        amount: p.amount,
        paymentMethod: p.paymentMethod,
        note: p.note,
        details: null,
      })),
      // 
      ...(supplierData.transactions || []).map((t) => {
        const deliveryDetail = deliveries.find((d) => d._id === t.deliveryId);
        return {
          date: t.date,
          type: t.type,
          label: t.type === "return" ? ` مرتجع قديم رقم (${deliveryDetail?.delveryNumber || "---"})` : `نقلة بضاعة رقم (${deliveryDetail?.delveryNumber || "---"})`,
          amount: t.totalAmount,
          paid: t.paid,
          remaining: t.totalAmount - t.paid,
          note: t.note,
          details: deliveryDetail,
        };
      }),
    ];
    console.log(logs)


    return logs.sort((a, b) => new Date(a.date) - new Date(b.date));

  };

  const payment = (paymentMethod) => {
    if (paymentMethod == "cash") {
      return "نقدي";
    }
    else if (paymentMethod == "bank" || paymentMethod == "bank transfer") {
      return "تحويل بنكي";
    }
    else if (paymentMethod == "wallet") {
      return " محفظة";
    }
    else if (paymentMethod == "work") {
      return " شغل";
    }
    else if (paymentMethod == "instapay") {
      return "انستا";
    }
    else if (paymentMethod == "mail") {
      return "بريد";
    }
  };

  const filteredLog = combinedLog().filter((item) => {
    if (!fromDate && !toDate) return true;
    const itemDate = new Date(item.date);
    if (fromDate && itemDate < new Date(fromDate)) return false;
    if (toDate) {
      const end = new Date(toDate);
      end.setHours(23, 59, 59, 999);
      if (itemDate > end) return false;
    }
    return true;
  });

  // --- [معالجة الحساب التتابعي وإعادة رد الشاي للإجمالي] ---
  let runningBalance = 0;
  const sequentialLedger = filteredLog.map((op) => {
    const isDelivery = op.type === "delivery";
    const isReturn = op.type === "return";

    // جلب قيمة الشاي والعمالة
    const tea = op.details?.teaForWorkers || op.teaForWorkers || 0;
    const carPay = op.details?.carPayment || op.carPayment || 0;

    // ترحيل الرصيد التراكمي السابق (المديونية القديمة)
    const previousBalance = runningBalance;

    // حساب قيمة البضاعة الإجمالية (إعادة رد الشاي المخصوم)
    let grossAmount = op.amount || 0;
    if (isDelivery && tea > 0) {
      grossAmount = (op.amount || 0) + tea; // رد الشاي للإجمالي ليظهر الحساب الأصلي
    }

    // المديونية المضافة في هذا السطر (هي القيمة الإجمالية للبضاعة)
    let debtAdded = 0;
    if (isDelivery || op.type === "debt") {
      debtAdded = grossAmount;
    }

    // السداد (المدفوع + الشاي المخصوم عشان يوازن كفة الحساب)
    let paymentReceived = 0;
    if (isDelivery) {
      paymentReceived = (op.paid || 0) + tea; 
    } else if (op.type === "payment" || isReturn) {
      paymentReceived = op.amount || 0;
    }

    // تحديث الرصيد الحالي المتسلسل
    runningBalance = previousBalance + debtAdded - paymentReceived;

    return {
      ...op,
      previousBalance,
      grossAmount, // القيمة قبل الخصم
      debtAdded,
      paymentReceived,
      balance: runningBalance, 
      tea,
      carPay
    };
  });

  const totalDeliveries = sequentialLedger.reduce(
    (sum, op) => sum + (op.type === "delivery" ? op.amount : 0),
    0
  );

  const totalPaid = sequentialLedger.reduce((sum, op) => {
    if (op.type === "payment") return sum + op.amount;
    if (op.type === "delivery") return sum + (op.paid || 0);
    return sum;
  }, 0);


  // إضافة الـ state في الأعلى مع الـ states الأخرى
  const [sharing, setSharing] = useState(false);

  // دالة توليد ومشاركة الـ PDF لكشف الحساب الموحد
  const handleSharePDF = async () => {
    const element = document.getElementById('invoice-capture');
    const arabicFileName = `${supplierData?.name || 'التاجر'}.pdf`;
    
const options = {
  margin: 10,
  filename: arabicFileName,
  image: { type: 'jpeg', quality: 1 },
  html2canvas: {
    scale: 2,
    useCORS: true,
    letterRendering: true,
    scrollX: 0,
    scrollY: 0
  },
  jsPDF: {
    unit: 'mm',
    format: [350, 500], // صفحة أكبر من A3
    orientation: 'landscape'
  }
};

    try {
      setSharing(true);
      const pdfBlob = await html2pdf().set(options).from(element).output('blob');
      
      // تجهيز كائن الملف بشكل يدعم الحروف العربية على الواتساب والموبايل بدون تشويه
      const file = new File([pdfBlob], arabicFileName, { type: 'application/pdf' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${supplierData?.name}`,
          text: `مرفق كشف الحساب التفصيلي الموحد للسيد التاجر: ${supplierData?.name}`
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

  if (loading) return <div className="p-10 text-center  font-['Tahoma'] font-bold">جاري التحميل...</div>;

  return (
    <div className="p-4  mx-auto text-right font-['Tahoma']" dir="rtl">
      {/* هيدر التقرير */}
{/* هيدر التقرير المطور */}
      <div className="text-md no-print mb-6 flex flex-col md:flex-row justify-between items-center bg-gray-100 p-4 rounded gap-4">
        <h2 className="font-bold">كشف حساب موحد: {supplierData?.name}</h2>
        
        {/* أزرار التحكم والطباعة والمشاركة */}
        <div className="flex gap-2 w-full md:w-auto">
          <button 
            onClick={() => window.print()} 
            className="bg-black text-white px-5 py-2 rounded font-bold hover:bg-gray-800 transition-all text-sm flex-1 md:flex-none"
          >
            طباعة الكشف
          </button>
          <button 
            onClick={handleSharePDF}
            disabled={sharing}
            className="bg-green 700 text-white px-5 py-2 rounded font-bold hover:bg-green 800 transition-all text-sm flex-1 md:flex-none disabled:opacity-50"
          >
            {sharing ? "جاري التجهيز..." : "مشاركة كـ PDF"}
          </button>
        </div>

        {/* أدوات تصفية التاريخ */}
        <div className="no-print flex gap-3 items-center w-full md:w-auto justify-end">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border p-2 rounded text-sm"
          />
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border p-2 rounded text-sm"
          />
          <button
            onClick={() => {
              setFromDate("");
              setToDate("");
            }}
            className="bg-gray-500 text-white px-4 py-2 rounded text-sm whitespace-nowrap"
          >
            إلغاء التصفية
          </button>
        </div>
      </div>

<div id="invoice-capture"   style={{
    fontFamily: "Tahoma",
    fontWeight: "normal"
  }} className="bg-white p-8 border-2 border-black print:border-0 print:p-0" dir="rtl">
        <div className="flex justify-between items-start border-b-4 border-black pb-4 mb-8">
          <div className="text-right">
            <h1 className="text-3xl font-black">
              مصنع أولاد موسى فلتس لتكسير وتخريز المواد البلاستيكية
            </h1>
            <p className="font-bold mt-1">
              كشف حساب تفصيلي وحركة الأوزان وحساب الخدمات
            </p>
          </div>

          <div className="text-left text-sm font-bold">
            <p>تاريخ الاستخراج:</p>
            <p>
              {new Date().toLocaleString("ar-EG", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>

        <div className="mb-8 border-r-4 border-black pr-4">
          <p className="text-2xl font-black">اسم التاجر : {supplierData?.name}</p>
          <p className="text-lg text-slate-800"> رقم التلفون : {supplierData?.phone}</p>
        </div>

        {/* الجدول الموحد الكبير */}
        <table className="w-full border-collapse border-2 border-black text-right text-xs">
          <thead>
            <tr className="bg-gray-200 text-black font-bold text-center border-b-2 border-black">
              <th className="border border-black p-2 w-32">التاريخ والوقت</th>
              <th className="border border-black p-2 w-28">المديونية السابقة</th>
              <th className="border border-black p-2">بيان الحركة وتفاصيل الأصناف والخدمات</th>
              <th className="border border-black p-2 w-36">إضافة مديونية</th>
              <th className="border border-black p-2 w-24">سداد </th>
              <th className="border border-black p-2 w-28 font-bold bg-slate-100 text-black"> المرحل</th>
              <th className="border border-black p-2 w-28 font-black bg-gray-300 text-black">الرصيد الجاري</th>
            </tr>
          </thead>
          <tbody>
            {sequentialLedger.map((op, i) => {
              const isDelivery = op.type === "delivery";
              const isReturn = op.type === "return";
              
              // حساب المتبقي من النقلة الحالية لهذه المعاملة
              // const currentDeliveryRemaining = isDelivery ? ((op.debtAdded || 0) - (op.paymentReceived || 0)) : 0;
               const currentDeliveryRemaining =  (op.debtAdded || 0) 


              return (
                <React.Fragment key={i}>
                  <tr className={`border-t border-black align-top ${isDelivery ? 'bg-white' : 'bg-gray-50'}`}>

                    {/* 1. التاريخ والوقت */}
                    <td className="border border-black p-2 text-center  font-bold text-black leading-relaxed">
                      {new Date(op.date).toLocaleString("ar-EG", {
                        weekday: "short",
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true
                      })}
                    </td>

                    {/* 2. المديونية القديمة المُرَحَّلة */}
                    <td className="border border-black p-2 text-center  font-bold text-black bg-gray-50/50">
                      {op.previousBalance?.toLocaleString()} ج.م
                    </td>

                    {/* 3. بيان الحركة وجداول التفاصيل والخدمات */}
                    <td className="border border-black p-2">
                      <div className="font-black text-sm text-slate-900 mb-1">{op.label}</div>

                      {(isDelivery || isReturn) && op.details?.items && (
                        <div className="mt-1 w-full">
                          <table className="w-full text-right text-[15px] border border-gray-300 border-collapse">
                            <thead>
                              <tr className="bg-gray-50 text-black font-bold border-b border-gray-300 text-center">
                                <th className="p-1 border-l border-gray-300 text-right">الصنف</th>
                                <th className="p-1 border-l border-gray-300 text-center">الأوزان والكمية</th>
                                <th className="p-1 border-l border-gray-300 text-center">السعر</th>
                                <th className="p-1 text-left pl-2">الإجمالي</th>
                              </tr>
                            </thead>
                            <tbody>
                              {op.details.items.map((item, idx) => (
                                <tr key={idx} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/30">
                                  <td className="p-1 font-bold text-black border-l border-gray-200">{item.item?.name}</td>
                                  <td className="p-1 text-center  border-l border-gray-200 text-black">
                                    {item.batches?.map(b => b.weight).join(" + ")} = <b>{isDelivery ? item.totalWeight : item.totalReturnWeight} كجم</b>
                                  </td>
                                  <td className="p-1 text-center  border-l border-gray-200">{item.pricePerKg}</td>
                                  <td className="p-1 text-left  font-bold pl-2 text-black">
                                    {(isDelivery ? item.totalPrice : item.totalReturnPrice)?.toLocaleString()}
                                  </td>
                                </tr>
                              ))}
                            </tbody>

                            <tfoot>
  <tr className=" font-black border-t-2 border-gray-400">

        <td colSpan="1" className="p-2 text-center">
     
    </td>
    <td className="p-2 text-center ">
 {op.details.items.reduce((sum, item) => sum + (isDelivery ? (item.totalWeight || 0) : (item.totalReturnWeight || 0)), 0)?.toLocaleString()} كجم
    </td>

 <td colSpan="1" className="p-2 text-center"></td>

        <td className="p-2 text-center ">
      {op.details.items
        .reduce(
          (sum, item) =>
            sum +
            (isDelivery
              ? (item.totalPrice || 0)
              : (item.totalReturnPrice || 0)),
          0
        )
        .toLocaleString()} ج.م
    </td>
  </tr>
</tfoot>
                          </table>

                          {/* التعديل هنا: شريط التوتال الداخلي منظم عمودياً (الأوزان فوق وتحتها الفلوس بالضبط) */}
                          <div className="mt-1 flex flex-col bg-gray-100/80 p-2 border border-gray-300 rounded-sm font-bold text-[15px] gap-1.5">
                            {/* الصف الأول: إجمالي الأوزان */}
                            {/* <div className="flex justify-between items-center text-slate-900 border-b border-gray-200/60 pb-1">
                              <span>إجمالي الأوزان:</span>
                              <span className=" text-xs bg-white px-2 py-0.5 border border-gray-300 rounded">
                                {op.details.items.reduce((sum, item) => sum + (isDelivery ? (item.totalWeight || 0) : (item.totalReturnWeight || 0)), 0)?.toLocaleString()} كجم
                              </span>
                            </div> */}
                            
                            {/* الصف الثاني: إجمالي البضاعة */}
                            <div className="flex justify-between items-center text-black">
                              <span>إجمالي البضاعة (قبل أي خصم):</span>
                              <span className=" text-slate-900 text-xs">{(op.grossAmount || 0).toLocaleString()} ج.م</span>
                            </div>

                            {/* الصف الثالث: صافي السعر بعد خصم الشاي (يظهر فقط لو فيه شاي) */}
                            {isDelivery && op.tea >= 0 && (
                              <div className="text-slate-900 border-t border-dashed border-gray-300 pt-1.5 flex flex-col gap-1 text-[13px]">
                                <div className="flex justify-between">
                                  <span>شاي العمال</span>
                                  <span className="">{op.tea?.toLocaleString()} ج.م</span>
                                </div>
                                <div className="flex justify-between font-black text-[15px]  p-1 rounded border ">
                                  <span>صافي السعر:</span>
                                  <span className="">{(op.amount || 0).toLocaleString()} ج.م</span>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* عرض النولون لو منفصل */}
                          {/* {op.carPay > 0 && (
                            <div className="mt-1 p-1 bg-gray-100/80 border text-slate-900 border-slate-200 text-[13px] font-bold rounded-sm">
                              🚚 مصاريف سيارة (نولون): {op.carPay.toLocaleString()} ج.م
                            </div>
                          )} */}
                        </div>
                      )}
                    </td>

                    {/* 4. إضافة مديونية (تم تحديثها لإظهار التفاصيل المطلوبة عند وجود نقلة بضاعة) */}
                    <td className="border border-black p-2 text-right  text-xs bg-green-50/5 pt-3">
                      {op.debtAdded > 0 ? (
                        isDelivery ? (
                          <div className="space-y-1 text-right">
                            {/* <div className="font-black text-green-700 text-sm border-b pb-1 text-center">
                              {op.debtAdded.toLocaleString()} ج.م
                            </div> */}
                            <div className="text-[13px] font-semibold   text-black">
                              <b>المديونية السابقة:</b> {op.previousBalance?.toLocaleString()} ج.م
                            </div>
                            <div className="text-[13px] font-semibold  text-black">
                              <b>المديونية الحالية:</b> {currentDeliveryRemaining?.toLocaleString()} ج.م
                            </div>
                            <div className="text-[13px] font-semibold text-black border-t pt-1">
                              <b>الإجمالي النهائي :</b> {(op.previousBalance + currentDeliveryRemaining)?.toLocaleString()} ج.م
                            </div>
                          </div>
                        ) : (
                          <div className="font-black text-green-700 text-sm text-center">
                            {op.debtAdded.toLocaleString()} ج.م
                            <div>
                              {payment(op?.paymentMethod)}
                            </div>
                          </div>
                        )
                      ) : "-"}
                    </td>

                    {/* 5. سداد / مرتجع */}
                    <td className="border border-black p-2 text-center  font-black font-semibold text-slate-700 text-sm bg-slate-50/5 pt-3">
                      {op.paymentReceived > 0 ? (
                        <div className="flex flex-col items-center">
                          <span>{op.paymentReceived.toLocaleString()}</span>

                          {op.details?.payment?.map((p, idx) => (
                            <span key={idx} className="text-[11px] text-black  font- block border-t border-gray-100 mt-0.5 pt-0.5 w-full">
                              {payment(p.paymentMethod)}: {p.paidAmount?.toLocaleString()}
                            </span>
                          ))}
                          {op.type === "payment" && op.paymentMethod && (
                            <span className="text-[11px] text-black  font-normal block mt-0.5">({payment(op.paymentMethod)})</span>
                          )}
                          {isReturn && <span className="text-[11px] text-amber-700  font-normal block mt-0.5">(قيمة مرتجع)</span>}

                          {/* إظهار بيانات الخدمات للتذكرة أسفل السداد في نفس السطر بشكل باهت */}
                          {(op.carPay > 0 || op.tea > 0) && (
                            <div className="text-[11px] text-black  font-normal block border-t border-gray-100 mt-1 pt-1 w-full text-right leading-normal">
                              {/* {op.carPay > 0 && <div className="opacity-75">🚚 نولون: {op.carPay.toLocaleString()} ج.م</div>} */}
                              {op.tea > 0 && <div className="opacity-75">شاي: {op.tea.toLocaleString()} ج.م</div>}
                            </div>
                          )}
                        </div>
                      ) : "-"}
                    </td>

                    {/* 5.5 فرق الحركة */}
                    <td className="border border-black p-2 text-left  font-bold bg-slate-50 text-sm pl-2 pt-3">
                      {(() => {
                        const diff = (op.debtAdded || 0) - (op.paymentReceived || 0);
                        if (diff > 0) return <span className="text-green-700">{diff.toLocaleString()}</span>;
                        if (diff < 0) return <span className="text-slate-700">{diff.toLocaleString()}</span>;
                        return <span className="text-black">0</span>;
                      })()} ج.م
                    </td>

                    {/* 6. الرصيد التراكمي الجاري الفعلي */}
                    <td className="border border-black p-2 text-left  font-black bg-gray-200 text-sm pl-2 text-black pt-3">
                      {op.balance?.toLocaleString()} ج.م
                    </td>

                  </tr>
                </React.Fragment>
              );
            })}
          </tbody>
        </table>

        {/* ملخص كشف الحساب النهائي */}
        <div className="mt-10 flex justify-end">
          <div className="border-4 border-black min-w-[400px]">
            <div className="bg-black text-white p-3 text-center font-black">
              ملخص كشف الحساب
            </div>
            <div className="p-4 space-y-3">
              <div className="flex justify-between border-b pb-2">
                <span className="font-bold">إجمالي قيمة النقلات</span>
                <span className="font-black">
                  {totalDeliveries.toLocaleString()} ج.م
                </span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="font-bold">إجمالي ما تم دفعه للتاجر</span>
                <span className="font-black">
                  {totalPaid.toLocaleString()} ج.م
                </span>
              </div>
              <div className="flex justify-between text-xl pt-2">
                <span className="font-black">الرصيد النهائي المستحق للتاجر</span>
                <span className="font-black">
                  {(supplierData?.remainingBalance || 0).toLocaleString()} ج.م
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
        }
      `}</style>
    </div>
  );
};

export default DeliveryStatement;