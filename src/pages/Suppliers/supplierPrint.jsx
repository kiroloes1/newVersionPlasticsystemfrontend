import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { useParams } from "react-router-dom";

const SupplierPrintManager = () => {
  const { id: supplierId } = useParams();
  const [supplierData, setSupplierData] = useState(null);
  const [printMode, setPrintMode] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchSupplier = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/suppliers/${supplierId}`);
        setSupplierData(res.data.data || res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSupplier();
  }, [supplierId]);

  const allOperations = supplierData
  ? [
      ...supplierData.paymentHistory.map(item => ({
        type: item.type,
        amount: item.amount,
        paymentMethod:item.paymentMethod,
        date: item.date,
        note: item.note,
        source: "payment"
      })),
      ...supplierData.transactions.map(item => ({
        type: item.type,
        amount: item.totalAmount,
        paid: item.paid,
        date: item.date,
        note: item.note,
        remainingBalance:item.totalAmount-item.paid,
        source: "transaction"
      }))
    ].sort((a, b) => new Date(a.date) - new Date(b.date))
  : [];

  let balance = 0;

const operationsWithBalance = allOperations.map(op => {
  if (op.type === "debt" ) {
    balance += op.amount;
  } else if (op.type === "payment"  || op.type === "return") {
    balance -= op.amount;
  } else if( op.type === "delivery"){
    balance+=op.remainingBalance
  }

  return {
    ...op,
    balance
  };
});

  const handlePrint = () => {
    window.print();
  };

  if (loading)
    return (
      <div className="p-10 text-center font-bold text-gray-600 italic">
        جاري جلب البيانات المالية...
      </div>
    );

  return (
    <div className="p-6 max-w-5xl mx-auto text-right mb-10 font-['Tahoma']" dir="rtl">
      
      {/* 🔧 لوحة التحكم (تختفي في الطباعة) */}
      <div className="no-print bg-white p-8 rounded-lg shadow-sm border border-gray-200 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800 border-r-4 border-black pr-3">
            لوحة طباعة التقارير | <span className="font-normal text-gray-600">{supplierData?.name}</span>
          </h2>
        </div>
        
        <div className="flex gap-4">
          <button
            onClick={() => setPrintMode("full")}
            className={`px-6 py-2 rounded border-2 font-bold transition-all ${
              printMode === "full" ? "bg-black text-white border-black" : "bg-white text-black border-gray-300 hover:border-black"
            }`}
          >
            كشف حساب تفصيلي
          </button>
          <button
            onClick={() => setPrintMode("balance")}
            className={`px-6 py-2 rounded border-2 font-bold transition-all ${
              printMode === "balance" ? "bg-black text-white border-black" : "bg-white text-black border-gray-300 hover:border-black"
            }`}
          >
            بيان رصيد نهائي
          </button>
          <button
            onClick={handlePrint}
            disabled={!printMode}
            className="bg-gray-800 text-white px-8 py-2 rounded font-bold disabled:bg-gray-200 disabled:text-gray-400 shadow-sm mr-auto"
          >
            🖨️ طباعة التقرير
          </button>
        </div>
      </div>

      {/* 📄 التقرير (أبيض وأسود جاد) */}
      {printMode && (
        <div className="bg-white p-12 border-2 border-gray-100 print:border-0 print:p-0">
          
          {/* Header */}
          <div className="flex justify-between items-start border-b-2 border-black pb-8 mb-10">
            <div className="space-y-2">
              <h1 className="text-4xl font-black tracking-tighter"> مصنع عزوز عطية</h1>

            </div>

          </div>

          <div className="border-r-8 border-black pr-6 mb-12">
            <p className="text-gray-500 text-sm mb-1 font-bold"> اسم التاجر:</p>
            <p className="text-3xl font-black">{supplierData?.name}</p>
              <p className="text-sm font-semibold">الهاتف: <span className="">{supplierData?.phone}</span></p>
              <p className="text-sm font-bold italic block">تاريخ الإصدار: {new Date().toLocaleDateString("ar-EG")}</p>

          </div>

          {/* 🟦 الجداول (أبيض وأسود بالكامل) */}
          {printMode === "full" && (
<div className="mb-12">
  <h3 className="text-lg font-black mb-3 border-b border-gray-300 inline-block pb-1">
    كشف حساب تفصيلي
  </h3>

  <table className="w-full border-collapse border border-black">
    <thead>
      <tr className="bg-gray-100 border-b border-black">
        <th className="border border-black p-3 text-center">التاريخ</th>
        <th className="border border-black p-3 text-center">البيان</th>
        <th className="border border-black p-3 text-center">مديونيه/نقله</th>
        <th className="border border-black p-3 text-center">دفع للتاجر</th>
        <th className="border border-black p-3 text-center">الرصيد</th>
        <th className="border border-black p-3 text-right">ملاحظات</th>
      </tr>
    </thead>

    <tbody>
      {operationsWithBalance.map((op, i) => (
        <tr key={i} className="border-b border-gray-300">

          {/* التاريخ */}
          <td className="border border-black p-3 text-center ">
            {new Date(op.date).toLocaleDateString("ar-EG")}
          </td>

          {/* البيان */}
          <td className="border border-black p-3 text-center font-bold">
            {op.type === "debt" && "مديونية"}
            {op.type === "payment" && "سداد"}
            {op.type === "delivery" && "نقلة بضاعة"}
            {op.type === "return" && " مرتجع قديم"}

          </td>

<td className="border border-black p-3 text-center align-top">
  {(op.type === "debt" || op.type === "delivery" || op.type === "return") ? (


    op.type === "delivery" ? (
      <div className="flex flex-col items-center gap-1 leading-tight">

        {/* الإجمالي */}
        <span className="font-bold">
           اجمالي: {op.amount.toLocaleString()} ج.م
        </span>

        {/* المدفوع */}
        <span className="text-[11px] text-gray-600">
          مدفوع: {op.paid.toLocaleString()}
        </span>

        {/* المتبقي */}
        <span className="text-[11px] font-semibold">
          متبقي: {(op.amount - op.paid).toLocaleString()}
        </span>

      </div>
    ) :op.type !== "delivery" || op.type !== "return"  ? (

         <div className="flex flex-col">
         <span className="font-bold">
        {op.amount.toLocaleString()} ج.م
      </span>
            <span className="font-bold">
                    {op.paymentMethod?.toLocaleString()=="cash" ? "نقدي" :op.paymentMethod?.toLocaleString()=="wallet"? "محفظه":op.paymentMethod?.toLocaleString()=="work"?"شغل":op.paymentMethod?.toLocaleString()=="mail" ? "بريد" :"تحويل بنكي" }
      </span>
         </div>

      


    )
    : "-"

  ) : "-"}
</td>

          {/* دفع للتاجر */}
          <td className="border border-black p-3 text-center">
            {op.type === "payment" 
              ? op.amount.toLocaleString() 
              : "-"}
          </td>

          {/* الرصيد */}
          <td className="border border-black p-3 text-center font-black">
            {op.balance.toLocaleString()}
          </td>

          {/* ملاحظات */}
          <td className="border border-black p-3 text-right text-xs">
            {op.note =="Updated delivery"? "تحديث نقله" :op.note =="New delivery" ? "نقله جديده" : op.note =="Return delivery" ?"راجع" : op.note|| "---"}
          </td>

        </tr>
      ))}
    </tbody>
  </table>
</div>
          )}

          {/* 💰 الخلاصة النهائية */}
          <div className="flex justify-end pt-6 border-t-2 border-black border-dashed">
            <div className="text-left">
              <p className="text-sm font-black mb-1 italic">إجمالي الرصيد المستحق للتاجر:</p>
              <div className="text-5xl font-black tracking-tighter">
                {supplierData?.remainingBalance?.toLocaleString()} <span className="text-xl font-normal">ج.م</span>
              </div>
            </div>
          </div>



        </div>
      )}

      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          @page { margin: 2cm; }
        }
      `}</style>
    </div>
  );
};

export default SupplierPrintManager;