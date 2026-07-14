import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Plus, Trash2, Save, Truck, Search, Loader2, ArrowLeft, Calendar, CreditCard } from "lucide-react";
import api from "../../services/api"; 
import { showAlert } from "../../services/alert";

const EditDeliveryForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [suppliers, setSuppliers] = useState([]);
  const [availableItems, setAvailableItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
const [originalDateTime, setOriginalDateTime] = useState("");
  // Search states
  const [supSearch, setSupSearch] = useState("");
  const [activeItemSearchIdx, setActiveItemSearchIdx] = useState(null);

  const [formData, setFormData] = useState({
    supplier: "",
    deliveryDate: "",
    teaForWorkers: 0,
    carPayment: 0,
    notes: "",
    note: "", 
    payment: [{ paidAmount: 0, paymentMethod: "cash" }],
    items: [],
  });

  // 1. جلب البيانات الأساسية وبيانات النقلة
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setFetching(true);
        const [supRes, itemRes, deliveryRes] = await Promise.all([
          api.get("/suppliers/getAllSuppliersToDelivery"),
          api.get("/item"),
          api.get(`/delivery/${id}`), 
        ]);

        setSuppliers(supRes.data.data || []);
        
        setAvailableItems(itemRes.data.categories || []);

        const d = deliveryRes.data.delivery;

        setOriginalDateTime(d.deliveryDate);
        
        // تسكين البيانات مع دعم الهيكل الجديد
        setFormData({
          supplier: d.supplier._id,
          deliveryDate: new Date(d.deliveryDate).toISOString().split("T")[0],
          teaForWorkers: d.teaForWorkers || 0,
          carPayment: d.carPayment || 0,
          notes: d.notes || "",
          note: d.note || "",
          // تحويل الدفع القديم (إذا كان رقماً واحداً) إلى مصفوفة أو استخدام المصفوفة الموجودة
          payment: d.payment && d.payment.length > 0 
                   ? d.payment 
                   : [{ paidAmount: d.paidAmount || 0, paymentMethod: "cash" }],
          items: d.items.map(item => ({
            item: item.item._id,
            itemName: item.item.name,
            pricePerKg: item.pricePerKg,
            returnWeight: item.returnWeight || 0,
            oldReturnWeight: item.oldReturnWeight || 0,
            discount: item.discount || 0,
            batches: item.batches.map(b => ({ quantity: b.quantity, weight: b.weight }))
          })),
        });
        setSupSearch(d.supplier.name);
        setFetching(false);
      } catch (err) {
        showAlert({ title: "خطأ في تحميل البيانات", icon: "error" });
        setFetching(false);
      }
    };
    fetchInitialData();
  }, [id]);

  // الحسابات
  const calculateItemStats = (item) => {
    const totalWeight = item.batches.reduce((acc, b) => acc + (Number(b.weight) * Number(b.quantity)), 0);
    const netWeight = totalWeight - (Number(item.returnWeight) + Number(item.oldReturnWeight));
    const priceBeforeDiscount = netWeight * Number(item.pricePerKg);
    const discountVal = priceBeforeDiscount * (Number(item.discount) / 100);
    const finalPrice = priceBeforeDiscount - discountVal;
    return { totalWeight, netWeight, finalPrice };
  };

  const selectedSupplier = suppliers.find(s => s._id === formData.supplier);
  const oldBalance = selectedSupplier ? selectedSupplier.remainingBalance : 0;

  const totalPaidAmount = formData.payment.reduce((acc, p) => acc + Number(p.paidAmount || 0), 0);

  const calculateGrandTotal = () => {
    const itemsTotal = formData.items.reduce((acc, item) => acc + calculateItemStats(item).finalPrice, 0);
    return itemsTotal - Number(formData.teaForWorkers);
  };

  const grandTotal = calculateGrandTotal();
  const netDue = grandTotal - totalPaidAmount;
  const newBalance = oldBalance + netDue;

  // الدوال المساعدة
  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    setFormData({ ...formData, items: newItems });
  };

  const handleBatchChange = (itemIdx, batchIdx, field, value) => {
    const newItems = [...formData.items];
    newItems[itemIdx].batches[batchIdx][field] = Math.max(0, Number(value));
    setFormData({ ...formData, items: newItems });
  };

const handlePaymentChange = (idx, field, value) => {
  const newPayments = [...formData.payment];

  if (field === "paymentMethod") {
    const result = formData.payment.some(
      (m, i) => i !== idx && m.paymentMethod === value
    );

    if (result) {
      showAlert({
        title: "لا يمكن تكرار طريقه الدفع",
        icon: "error",
      });
      return;
    }
  }

  newPayments[idx][field] =
    field === "paidAmount" ? Number(value) : value;

 
  let notes = (formData.notes || "").replace(
    /تم خصم .* جنيه مقابل مرتجع قديم\.?\n?/g,
    ""
  ).trim();


  const workPayment = newPayments.find(
    (p) => p.paymentMethod === "work" && Number(p.paidAmount) > 0
  );

 
  if (workPayment) {
    const autoNote = `تم خصم ${workPayment.paidAmount.toLocaleString()} جنيه مقابل مرتجع قديم.`;
    notes = notes ? `${notes}\n${autoNote}` : autoNote;
  }

  setFormData({
    ...formData,
    payment: newPayments,
    notes,
  });
};

  const addPaymentField = () => {
            if(formData.payment.length>=4){
            showAlert({ title: "لا يوجد الا اربع طرق للدفع", icon: "error" });
            return;
        }

const allMethod = ["cash", "wallet", "instapay", "bank","mail","work"];

const result = allMethod.filter(method => {
  return !formData.payment.some(m => m.paymentMethod === method);
});
    setFormData({ ...formData, payment: [...formData.payment, { paidAmount: 0, paymentMethod:result[0] }] });
  };

  const removePaymentField = (idx) => {
    if (formData.payment.length > 1) {
      setFormData({ ...formData, payment: formData.payment.filter((_, i) => i !== idx) });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);


    try {
    const oldDate = new Date(originalDateTime);
const newDate = new Date(formData.deliveryDate);

newDate.setHours(
  oldDate.getHours(),
  oldDate.getMinutes(),
  oldDate.getSeconds(),
  oldDate.getMilliseconds()
);

await api.put(`/delivery/${id}`, {
  ...formData,
  deliveryDate: newDate
});

      showAlert({ title: "تم تعديل النقلة بنجاح", icon: "success" });
      navigate("/deliveries"); 
    } catch (err) {
      showAlert({ title: err.response?.data?.message || "خطأ في التعديل", icon: "error" });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return (
    <div className="h-screen flex items-center justify-center">
      <Loader2 className="animate-spin text-blue-600" size={40} />
    </div>
  );

  return (
    <div className="w-full mx-auto p-4 lg:p-8 font-[cairo]" dir="rtl">
      {/* Header */}
      <div className="w-full flex justify-end">
        <button onClick={() => navigate(-1)} className="mb-6 flex items-center gap-2 text-slate-500 hover:text-blue-600 font-bold transition-colors">
          العودة للخلف <ArrowLeft size={20} />
        </button>
      </div>

      <div className="mb-10 pb-6 border-b border-slate-100 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <span className="px-3 py-1 bg-amber-100 text-amber-600 text-[10px] font-black rounded-full uppercase">تعديل نقلة قائمة</span>
          <h1 className="text-4xl font-black text-slate-800 tracking-tight">فواتورة / {supSearch}</h1>
          <div className="flex items-center gap-2 text-slate-400">
            <Calendar size={14} />
            <span className="text-xs font-bold">{new Date(formData.deliveryDate).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          </div>
        </div>
        <div className="text-left bg-dark p-4 rounded-2xl text-white">
          <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">إجمالي النقلة</p>
          <p className="text-2xl font-black text-white  -400">{grandTotal.toLocaleString()} EGP</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 h-[100vh] overflow-auto pb-20">
        {/* المورد والتاريخ */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
          <div className="space-y-2 relative text-right">
            <label className="block font-bold text-slate-700">التاجر (لا يمكن تغييره)</label>
            <input type="text" disabled className="w-full p-3 bg-slate-100 rounded-xl border border-slate-200 opacity-70 cursor-not-allowed" value={supSearch} />
          </div>
          <div className="space-y-2 text-right">
            <label className="block font-bold text-slate-700">تاريخ النقلة</label>
            <input type="date" className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200" value={formData.deliveryDate} onChange={(e) => setFormData({ ...formData, deliveryDate: e.target.value })} />
          </div>
        </div>



        {/* الأصناف */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
              <Truck size={24} className="text-blue-600" /> أصناف النقلة
            </h3>
            <button type="button" onClick={() => setFormData({...formData, items: [...formData.items, { item: "", itemName: "", pricePerKg: 0, returnWeight: 0, oldReturnWeight: 0, discount: 0, batches: [{ quantity: 1, weight: 0 }] }]})} className="bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center gap-2">
              <Plus size={18} /> إضافة صنف جديد
            </button>
          </div>
            <div className="grid  grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 3xl:grid-cols-4 gap-3 my-auto">
          {formData.items.map((item, idx) => {
            const stats = calculateItemStats(item);
            return (
              <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative text-right">
                    <label className="text-sm font-bold">اسم الصنف</label>
                    <input
                      type="text"
                      // onBlur={()=>setActiveItemSearchIdx(null)}
                      className="w-full p-3 mt-1 bg-slate-50 rounded-xl border"
                      value={item.itemName}
                      onFocus={() => setActiveItemSearchIdx(idx)}
                      onChange={(e) => handleItemChange(idx, "itemName", e.target.value)}
                    />
                    {activeItemSearchIdx === idx && (
                      <div className="absolute z-10 w-full bg-white border rounded-xl shadow-xl max-h-40 overflow-auto">
                        {availableItems.filter(i => i.name.includes(item.itemName)).map(ai => (
                          <div key={ai._id} className="p-3 hover:bg-blue-50 cursor-pointer border-b last:border-none" 
                               onClick={() => {
                                 handleItemChange(idx, "item", ai._id);
                                 handleItemChange(idx, "itemName", ai.name);
                                 handleItemChange(idx, "pricePerKg", ai.pricePerWeight || 0);
                                 setActiveItemSearchIdx(null);
                               }}>
                            {ai.name}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <label className="text-sm font-bold">سعر الكيلو</label>
                    <input type="number" className="w-full p-3 mt-1 bg-slate-50 rounded-xl border font-bold text-blue-600" value={item.pricePerKg==0?"":item.pricePerKg}onChange={(e) => handleItemChange(idx, "pricePerKg", Number(e.target.value))} />
                  </div>
                </div>

                {/* الموازين */}
                <div className="bg-slate-50 p-4 rounded-2xl">
                   <div className="flex justify-between mb-2">
                      <span className="text-xs font-bold text-slate-500">موازين البسكول</span>
                      <button type="button" onClick={() => {
                         const newItems = [...formData.items];
                         newItems[idx].batches.push({ quantity: 1, weight: 0 });
                         setFormData({...formData, items: newItems});
                      }} className="text-blue-600 text-xs font-bold">+ إضافة وزن</button>
                   </div>
                   <div className="flex flex-wrap gap-2">
                     {item.batches.map((batch, bIdx) => (
                       <div key={bIdx} className="flex items-center gap-1 bg-white p-2 rounded-lg border">
                         <input type="number" className="w-20 text-center outline-none font-bold" value={batch.weight || ""} onChange={(e) => handleBatchChange(idx, bIdx, "weight", e.target.value)} />
                         <button type="button" onClick={() => {
                            const newItems = [...formData.items];
                            newItems[idx].batches = newItems[idx].batches.filter((_, i) => i !== bIdx);
                            setFormData({...formData, items: newItems});
                         }} className="text-red-400"><Trash2 size={14}/></button>
                       </div>
                     ))}
                   </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
                   {/* <div className="p-2 bg-red-50 rounded-xl">
                      <p className="text-[10px] text-red-500">مرتجع حالي</p>
                      <input type="number" className="w-full bg-transparent text-center font-bold text-red-600 outline-none" value={item.returnWeight || ""} onChange={(e)=>handleItemChange(idx, "returnWeight", Number(e.target.value))} />
                   </div>
                   <div className="p-2 bg-red-50 rounded-xl">
                      <p className="text-[10px] text-red-500">مرتجع قديم</p>
                      <input type="number" className="w-full bg-transparent text-center font-bold text-red-600 outline-none" value={item.oldReturnWeight || ""} onChange={(e)=>handleItemChange(idx, "oldReturnWeight", Number(e.target.value))} />
                   </div> */}
                   <div className="p-2 bg-slate-100 rounded-xl">
                      <p className="text-[10px]">إجمالي الوزن</p>
                      <p className="font-bold">{stats.totalWeight}</p>
                   </div>
                   <div className="p-2 bg-slate-100 rounded-xl">
                      <p className="text-[10px]">الصافي</p>
                      <p className="font-bold">{stats.netWeight}</p>
                   </div>
                   <div className="p-2 bg-emerald-50 rounded-xl">
                      <p className="text-[10px] text-emerald-600">صافي السعر</p>
                      <p className="font-bold text-emerald-700">{stats.finalPrice.toLocaleString()}</p>
                   </div>
                </div>

                <button type="button" onClick={() => setFormData({...formData, items: formData.items.filter((_, i) => i !== idx)})} className="absolute top-2 left-2 text-slate-300 hover:text-red-500"><Trash2 size={18}/></button>
              </div>
            );
          })}
          </div>
        </div>

        {/* الدفع المتعدد والمصاريف */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="font-black text-slate-700">طرق الدفع (متعدد)</label>
                <button type="button" onClick={addPaymentField} className="text-blue-600 text-sm font-bold flex items-center gap-1">
                  <Plus size={16}/> إضافة وسيلة دفع
                </button>
              </div>
              
              {formData.payment.map((pay, pIdx) => (
                <div key={pIdx} className="flex gap-2 items-center bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <select className="bg-white p-2 rounded-xl border text-sm outline-none" value={pay.paymentMethod} onChange={(e) => handlePaymentChange(pIdx, "paymentMethod", e.target.value)}>
                    <option value="cash">نقدي</option>
                    <option value="bank">تحويل بنكي</option>
                    <option value="instapay">إنستا باي</option>
                    <option value="wallet">محفظة الكترونية</option>
                    <option value="mail">بريد</option>
                    <option value="work">شغل</option>


                  </select>
                  <input type="number" placeholder="المبلغ" className="flex-1 p-2 rounded-xl border text-center font-bold" value={pay.paidAmount || ""} onChange={(e) => handlePaymentChange(pIdx, "paidAmount", e.target.value)} />
                  <button type="button" onClick={() => removePaymentField(pIdx)} className="text-red-400"><Trash2 size={18}/></button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 text-right">
                <label className="text-xs font-bold text-slate-500">شاي عمال (يخصم)</label>
                <input type="number" className="w-full p-3 bg-slate-50 rounded-xl border" value={formData.teaForWorkers || ""} onChange={(e)=>setFormData({...formData, teaForWorkers: Number(e.target.value)})} />
              </div>
              <div className="space-y-2 text-right">
                <label className="text-xs font-bold text-slate-500">نولون (للعلم)</label>
                <input type="number" className="w-full p-3 bg-slate-50 rounded-xl border" value={formData.carPayment || ""} onChange={(e)=>setFormData({...formData, carPayment: Number(e.target.value)})} />
              </div>
              <div className="col-span-2 space-y-2 text-right">
                <label className="text-xs font-bold text-slate-500">ملاحظة الخزنة</label>
                <input type="text" className="w-full p-3 bg-slate-50 rounded-xl border" value={formData.note} onChange={(e)=>setFormData({...formData, note: e.target.value})} />
              </div>
            </div>
          </div>


{/* ملخص الحساب بتصميم الفاتورة الورقية - نسخة التعديل */}
<div className="bg-white border-2 border-slate-200 rounded-2xl overflow-hidden shadow-sm font-[cairo]">
  
  {/* رأس ملخص الفاتورة */}
  <div className="bg-slate-50 border-b border-slate-200 p-4 flex justify-between items-center">
    <div className="flex items-center gap-2 text-slate-700">
      <div className="bg-blue-600 p-1.5 rounded-lg">
        <CreditCard size={18} className="text-white" />
      </div>
      <h4 className="font-bold">كشف حساب النقلة</h4>
    </div>
    <span className="text-[10px] font-black px-2 py-1 bg-amber-100 text-amber-700 rounded-md">
      وضع التعديل
    </span>
  </div>

  <div className="p-6 space-y-5">
    {/* جدول تفصيل المبالغ */}
    <div className="space-y-3">
      <div className="flex justify-between items-center text-slate-600 border-b border-slate-50 pb-2">
        <span className="text-sm">إجمالي قيمة الأصناف المباعة:</span>
        <span className="font-bold">{(grandTotal + formData.teaForWorkers).toLocaleString()} EGP</span>
      </div>

      <div className="flex justify-between items-center text-red-500 text-sm border-b border-slate-50 pb-2">
        <span className="flex items-center gap-1 italic underline decoration-dotted">
          <Trash2 size={12} /> خصم مصاريف (شاي عمال):
        </span>
        <span className="font-bold">-{formData.teaForWorkers.toLocaleString()} EGP</span>
      </div>

      <div className="flex justify-between items-center text-slate-800 pt-1">
        <span className="font-black text-base">صافي قيمة النقلة المطلوبة:</span>
        <span className="font-black text-xl text-blue-800">{grandTotal.toLocaleString()} EGP</span>
      </div>

      <div className="flex justify-between items-center text-emerald-600 bg-emerald-50/50 p-3 rounded-xl border border-emerald-100">
        <div className="flex flex-col">
          <span className="text-xs font-bold uppercase">إجمالي المبالغ المدفوعة</span>
          <span className="text-[10px] opacity-70">عبر {formData.payment.length} وسيلة دفع</span>
        </div>
        <span className="font-black text-xl">-{totalPaidAmount.toLocaleString()} EGP</span>
      </div>
    </div>

    {/* المتبقي المستحق من هذه الفاتورة */}
    <div className="bg-slate-900 p-4 rounded-xl text-white relative overflow-hidden">
      <div className="absolute left-[-10px] top-[-10px] w-20 h-20 bg-white/5 rounded-full"></div>
      <div className="flex justify-between items-center relative z-10">
        <span className="text-slate-400 font-bold">المتبقي للتأجيل (آجل):</span>
        <span className="text-2xl font-black text-orange-400">{netDue.toLocaleString()} EGP</span>
      </div>
    </div>

    {/* كشف الحساب الكلي للمورد */}
    <div className="pt-4 border-t-2 border-slate-100 border-dashed">
      <div className="grid grid-cols-2 gap-0 divide-x-2 divide-x-reverse divide-slate-100">
        <div className="pr-4 text-right">
          <p className="text-[10px] text-slate-400 font-bold mb-1 uppercase">رصيد التاجر السابق</p>
          <p className="text-lg font-bold text-slate-700">{oldBalance.toLocaleString()} EGP</p>
        </div>
        <div className="pl-4 text-left">
          <p className="text-[10px] text-slate-400 font-bold mb-1 uppercase">الرصيد الإجمالي بعد التعديل</p>
          <p className="text-2xl font-black text-blue-900 leading-none">
            {newBalance.toLocaleString()} <span className="text-[10px]">EGP</span>
          </p>
        </div>
      </div>
    </div>
  </div>

  {/* شريط الأمان السفلي */}
  <div className="bg-slate-50 p-3 text-center border-t border-slate-100">
    <p className="text-slate-400 text-[10px] font-bold">
      تنبيه: أي تعديل هنا سيؤثر فوراً على كشف حساب التاجر وسجل الخزينة
    </p>
  </div>
</div>


        </div>

        <div className="space-y-4">
          <textarea className="w-full p-4 bg-white rounded-3xl border border-slate-200 text-right outline-none" placeholder="ملاحظات عامة..." rows="2" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
          <button type="submit" disabled={loading} className="w-full bg-dark -600 text-white p-5 rounded-3xl font-black text-xl flex items-center justify-center gap-3 shadow-xl hover:bg-blue-950 transition-all">
            {loading ? "جاري الحفظ..." : <><Save size={24}/> تحديث البيانات وحفظ الحسابات</>}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditDeliveryForm;