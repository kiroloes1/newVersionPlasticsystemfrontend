import React, { useState, useEffect } from "react";
import { Plus, Trash2, Save, Truck, Search, Notebook, CreditCard, Wallet } from "lucide-react";
import api from "../../services/api"; 
import { showAlert } from "../../services/alert";
import { useNavigate } from "react-router-dom";

const DeliveryForm = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [availableItems, setAvailableItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [supSearch, setSupSearch] = useState("");
  const [showSupList, setShowSupList] = useState(false);
  const [activeItemSearchIdx, setActiveItemSearchIdx] = useState(null);
  const [avilableMethod,setAvilableMethod]=useState(["cash", "wallet", "instapay", "bank","mail","work"])
  const [formData, setFormData] = useState({
    supplier: "",
    deliveryDate: new Date().toISOString().split("T")[0],
    teaForWorkers: 0,
    carPayment: 0,
    notes: "",
    note: "", 
    payment: [
      { paidAmount: 0, paymentMethod: "cash" } 
    ],
    items: [
      {
        item: "", 
        itemName: "",
        pricePerKg: 0,
        returnWeight: 0,
        discount: 0,
        oldReturnWeight:0,
        batches: [{ quantity: 1, weight: 0 }],
      },
    ],
  });

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [supRes, itemRes] = await Promise.all([
          api.get("/suppliers/getAllSuppliersToDelivery"),
          api.get("/item"),
        ]);
        setSuppliers(supRes.data.data || []);
        setAvailableItems(itemRes.data.categories || []);
      } catch (err) {
        console.error("Error fetching data", err);
      }
    };
    fetchData();
  }, []);


  const calculateItemStats = (item) => {
    const totalWeight = item.batches.reduce((acc, b) => acc + (Number(b.weight) * Number(b.quantity)), 0);
    const netWeight = (totalWeight -(( Number(item.returnWeight)|| 0 )+( Number(item.oldReturnWeight) || 0)));
    const priceBeforeDiscount = netWeight * Number(item.pricePerKg);
    const discountVal = priceBeforeDiscount * (Number(item.discount) / 100);
    const finalPrice = priceBeforeDiscount - discountVal;
    const returnCashValue =( Number(item.returnWeight)+ Number(item.oldReturnWeight)) * Number(item.pricePerKg);

    return { totalWeight, netWeight, finalPrice, returnCashValue };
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


  const addPaymentField = () => {
        if(formData.payment.length>=4){
        showAlert({ title: "لا يوجد الا اربع طرق للدفع", icon: "error" });
        return;
    }
                 
const allMethod = ["cash", "wallet", "instapay", "bank","mail","work"];

const result = allMethod.filter(method => {
  return !formData.payment.some(m => m.paymentMethod === method);
});

console.log(result)

    setFormData({
      ...formData,
      payment: [...formData.payment, { paidAmount: 0, paymentMethod: result[0] }]
    });
  };

  const removePaymentField = (idx) => {
    if (formData.payment.length > 1) {
      const newPayments = formData.payment.filter((_, i) => i !== idx);
      setFormData({ ...formData, payment: newPayments });
    }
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

  // البحث عن دفع الشغل
  const workPayment = newPayments.find(
    (p) => p.paymentMethod === "work" && Number(p.paidAmount) > 0
  );

  // حذف الملاحظة القديمة لو موجودة
  let notes = formData.notes.replace(
    /تم خصم .* جنيه مقابل مرتجع قديم\.?\n?/g,
    ""
  ).trim();

  // إضافة الملاحظة الجديدة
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.supplier) return showAlert({ title: "برجاء اختيار تاجر أولاً", icon: "warning" });
    if (formData.items.some(i => !i.item)) return showAlert({ title: "تأكد من اختيار الأصناف بشكل صحيح", icon: "warning" });

    setLoading(true);
    try {

      const selectedDate = new Date(formData.deliveryDate);
const now = new Date();

selectedDate.setHours(
  now.getHours(),
  now.getMinutes(),
  now.getSeconds(),
  now.getMilliseconds()
);
    
     await api.post("/delivery", {
  ...formData,
  deliveryDate: selectedDate
});
      showAlert({ title: "تم تسجيل النقلة بنجاح", icon: "success" });
      navigate("/deliveries");
    } catch (err) {
      showAlert({ title: err.response?.data?.message || "خطأ في الحفظ", icon: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full mx-auto p-4 lg:p-8 font-[cairo]" dir="rtl">
      <form onSubmit={handleSubmit} className="space-y-6 h-[100vh] overflow-auto pb-20">
        

        <div className="bg-white p-6 rounded-lg -sm border border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
          <div className="space-y-2 relative text-right">
            <label className="block font-bold text-slate-700">التاجر</label>
            <div className="relative">
              <Search className="absolute right-3 top-3 text-slate-400" size={18} />
              <input
                type="text"
                className="w-full p-3 pr-10 bg-slate-50 rounded-lg border border-slate-200 outline-none"
                placeholder="ابحث عن تاجر..."
                value={supSearch}
                onFocus={() => setShowSupList(true)}
                onChange={(e) => setSupSearch(e.target.value)}
              />
            </div>
            {showSupList && supSearch.length > 0 && (
              <div className="absolute z-50 w-full mt-2 bg-slate-900 rounded-lg -2xl overflow-hidden">
                {suppliers.filter(s => s.name.includes(supSearch)).map(s => (
                  <div 
                    key={s._id} 
                    className="p-4 hover:bg-slate-800 cursor-pointer flex justify-between border-b border-slate-800 text-white"
                    onClick={() => {
                      setFormData({...formData, supplier: s._id});
                      setSupSearch(s.name);
                      setShowSupList(false);
                    }}
                  >
                    <span>{s.name}</span>
                    <span className="text-blue-400">{s.remainingBalance.toLocaleString()} EGP</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2 text-right">
            <label className="block font-bold text-slate-700">تاريخ النقلة</label>
            <input
              type="date"
              className="w-full p-3 bg-slate-50 rounded-lg border border-slate-200"
              value={formData.deliveryDate}
              onChange={(e) => setFormData({ ...formData, deliveryDate: e.target.value })}
            />
          </div>
        </div>



  
        <div className="space-y-4">
          <div className="sticky top-0 z-30 flex justify-between items-center">
            <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
              <Truck size={24} className="text-dark" /> أصناف النقلة
            </h3>
            <button className="bg-dark" type="button" onClick={() => setFormData({...formData, items: [...formData.items, { item: "", itemName: "", pricePerKg: 0, returnWeight: 0, discount: 0, batches: [{ quantity: 1, weight: 0 }] }]})} className="bg-dark text-white px-4 py-2 rounded-lg flex items-center gap-2">
              <Plus size={18} /> إضافة صنف
            </button>
          </div>

            <div className="grid  grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 3xl:grid-cols-4 gap-3 my-auto">
                   {formData.items.map((item, idx) => {
            const stats = calculateItemStats(item);
            return (
              <div key={idx} className="bg-white p-6 rounded-lg border border-slate-100 -sm relative space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             
                  <div className="relative text-right">
                    <label className="text-sm font-bold">اسم الصنف</label>
                    <input
                      type="text"
                      className="w-full p-3 mt-1 bg-slate-50 rounded-lg border"
                      placeholder="ابحث..."
                      value={item.itemName}
                      onBlur={()=>setActiveItemSearchIdx(null)}
                      onFocus={() => setActiveItemSearchIdx(idx)}
                      onChange={(e) => handleItemChange(idx, "itemName", e.target.value)}
                    />
                    {activeItemSearchIdx === idx && item.itemName.length > 0 && (
                      <div className="absolute z-10 w-full bg-white border rounded-lg -xl max-h-40 overflow-auto">
                        {availableItems.filter(i => i.name.includes(item.itemName)).map(ai => (
                     <div
  key={ai._id}
  className="p-3 hover:bg-light-50 cursor-pointer border-b last:border-none"
  onMouseDown={() => {
    handleItemChange(idx, "item", ai._id);
    handleItemChange(idx, "itemName", ai.name);
    handleItemChange(idx, "pricePerKg", ai.pricePerWeight || 0);
    setActiveItemSearchIdx(null);
  }}
>
  {ai.name}
</div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="text-right">
                    <label className="text-sm font-bold">سعر الكيلو</label>
                    <input
                      type="number"
                      className="w-full p-3 mt-1 bg-slate-50 rounded-lg border font-bold text-blue-600"
                      value={item.pricePerKg == 0 ? "" :item.pricePerKg}
                      onChange={(e) => handleItemChange(idx, "pricePerKg", Number(e.target.value))}
                    />
                  </div>
                </div>

                {/* الموازين */}
                <div className="bg-slate-50 p-4 rounded-lg">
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
                         <input
                           type="number"
                           className="w-20 text-center outline-none font-bold"
                           value={batch.weight || ""}
                           onChange={(e) => handleBatchChange(idx, bIdx, "weight", e.target.value)}
                         />
                         <button type="button" onClick={() => {
                            const newItems = [...formData.items];
                            newItems[idx].batches = newItems[idx].batches.filter((_, i) => i !== bIdx);
                            setFormData({...formData, items: newItems});
                         }} className="text-red-400"><Trash2 size={14}/></button>
                       </div>
                     ))}
                   </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                   {/* <div className="p-2 bg-red-50 rounded-lg">
                      <p className="text-[10px] text-red-500">وزن المرتجع</p>
                      <input type="number" className="w-full bg-transparent text-center font-bold text-red-600 outline-none" value={item.returnWeight || ""} onChange={(e)=>handleItemChange(idx, "returnWeight", Number(e.target.value))} />
                   </div>

                 <div className="p-2 bg-red-50 rounded-lg">
                      <p className="text-[10px] text-red-500">وزن المرتجع القديم</p>
                      <input type="number" className="w-full bg-transparent text-center font-bold text-red-600 outline-none" value={item.oldReturnWeight || ""} onChange={(e)=>handleItemChange(idx, "oldReturnWeight", Number(e.target.value))} />
                   </div> */}

                   <div className="p-2 bg-slate-100 rounded-lg">
                      <p className="text-[10px]">إجمالي الوزن</p>
                      <p className="font-bold">{stats.totalWeight}</p>
                   </div>
                   {/* <div className="p-2 bg-slate-100 rounded-lg">
                      <p className="text-[10px]">الصافي</p>
                      <p className="font-bold">{stats.netWeight}</p>
                   </div> */}
                   <div className="p-2 bg-emerald-50 rounded-lg">
                      <p className="text-[10px] text-emerald-600">اجمالي السعر</p>
                      <p className="font-bold text-emerald-700">{stats.finalPrice.toLocaleString()}</p>
                   </div>
                </div>

                <button type="button" onClick={() => {
                   const newItems = formData.items.filter((_, i) => i !== idx);
                   setFormData({...formData, items: newItems});
                }} className="absolute top-2 left-2 text-slate-300 hover:text-red-500"><Trash2 size={18}/></button>
              </div>
            );
          })}
            </div>
        </div>

        
        <div className="bg-white p-6 rounded-lg border border-slate-200 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="font-black text-slate-700">طرق الدفع (متعدد)</label>
                <button type="button" onClick={addPaymentField} className="text-blue-600 text-sm font-bold flex items-center gap-1">
                  <Plus size={16}/> إضافة وسيلة دفع
                </button>
              </div>
              
              {formData.payment.map((pay, pIdx) => (
                <div key={pIdx} className="flex gap-2 items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <select 
                    className="bg-white p-2 rounded-lg border text-sm outline-none"
                    value={pay.paymentMethod}
                    onChange={(e) => handlePaymentChange(pIdx, "paymentMethod", e.target.value)}
                  >
                    <option value="cash">نقدي</option>
                    <option value="bank">تحويل بنكي</option>
                    <option value="instapay">إنستا باي</option>
                    <option value="wallet">محفظة الكترونية</option>
                    <option value="mail">بريد </option>
                    <option value="work">شغل </option>


                  </select>
                  <input
                    // min={0}
                    type="number"
                    placeholder="المبلغ"
                    className="flex-1 p-2 rounded-lg border text-center font-bold"
                    value={pay.paidAmount || ""}
                    onChange={(e) => handlePaymentChange(pIdx, "paidAmount", e.target.value)}
                  />
                  <button type="button" onClick={() => removePaymentField(pIdx)} className="text-red-400">
                    <Trash2 size={18}/>
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 text-right">
                <label className="text-xs font-bold text-slate-500">شاي عمال </label>
                <input type="number" className="w-full p-3 bg-slate-50 rounded-lg border" value={formData.teaForWorkers || ""} onChange={(e)=>setFormData({...formData, teaForWorkers: Number(e.target.value)})} />
              </div>
              <div className="space-y-2 text-right">
                <label className="text-xs font-bold text-slate-500">نولون (للخزنه فقط)</label>
                <input type="number" className="w-full p-3 bg-slate-50 rounded-lg border" value={formData.carPayment || ""} onChange={(e)=>setFormData({...formData, carPayment: Number(e.target.value)})} />
              </div>
              <div className="col-span-2 space-y-2 text-right">
                <label className="text-xs font-bold text-slate-500">ملاحظة لدفتر الخزنة</label>
                <input type="text" className="w-full p-3 bg-slate-50 rounded-lg border" placeholder="ستظهر في حركات الخزنة..." value={formData.note} onChange={(e)=>setFormData({...formData, note: e.target.value})} />
              </div>
            </div>
          </div>



      
<div className="bg-white border-2 border-slate-200 rounded-xl overflow-hidden ">
  

  <div className="bg-slate-50 border-b border-slate-200 p-4 flex justify-between items-center">
    <h4 className="font-bold text-slate-700 flex items-center gap-2">
      <Notebook size={18} /> ملخص الحساب المالي
    </h4>
    <span className="text-xs text-slate-500">تاريخ الإصدار: {formData.deliveryDate}</span>
  </div>

  <div className="p-6 space-y-4 font-bold text-[13px]">
    {/* جدول الحسابات */}
    <div className="space-y-3">
      <div className="flex  justify-between items-center text-slate-600">
        <span>إجمالي قيمة الأصناف:</span>
        <span className="font-bold">{(grandTotal + formData.teaForWorkers).toLocaleString()} EGP</span>
      </div>

      <div className="flex justify-between items-center text-red-500 text-sm">
        <span>خصم (شاي عمال):</span>
        <span className="font-bold">-{formData.teaForWorkers.toLocaleString()} EGP</span>
      </div>

      <div className="h-px bg-slate-100 my-2"></div>

      <div className="flex justify-between items-center text-slate-800">
        <span className="font-bold">صافي قيمة النقلة:</span>
        <span className="font-bold text-lg">{grandTotal.toLocaleString()} EGP</span>
      </div>

      <div className="flex justify-between items-center text-emerald-600 bg-emerald-50 p-2 rounded">
        <span className="text-sm font-medium">إجمالي المبلغ المدفوع:</span>
        <span className="font-bold">-{totalPaidAmount.toLocaleString()} EGP</span>
      </div>
    </div>

    {/* المديونية المتبقية من النقلة */}
    <div className="bg-slate-50 p-4 rounded-lg border border-dashed border-slate-300">
      <div className="flex justify-between items-center">
        <span className="text-slate-700 font-bold">المتبقي (يُضاف للمديونية):</span>
        <span className="text-xl font-black text-blue-700">{netDue.toLocaleString()} EGP</span>
      </div>
    </div>

    {/* قسم كشف حساب المورد */}
    <div className="pt-4 border-t border-slate-200">
      <div className="grid grid-cols-2 gap-4">
        <div className="text-right">
          <p className="text-xs text-slate-500">رصيد التاجر السابق</p>
          <p className="text-base font-bold text-slate-700">{oldBalance.toLocaleString()} EGP</p>
        </div>
        <div className="text-left border-r pr-4 border-slate-200">
          <p className="text-xs text-slate-500">الرصيد الإجمالي الجديد</p>
          <p className="text-xl font-black text-orange-600">{newBalance.toLocaleString()} EGP</p>
        </div>
      </div>
    </div>
  </div>

  {/* تذييل الفاتورة */}
  <div className="bg-slate-800 p-3 text-center">
    <p className="text-white text-xs opacity-80">
      يرجى مراجعة الأصناف والمبالغ قبل تأكيد الحفظ
    </p>
  </div>
</div>
        </div>


        <div className="space-y-4">
          <textarea
            className="w-full p-4 bg-white rounded-lg border border-slate-200 outline-none text-right"
            placeholder="ملاحظات عامة على النقلة..."
            rows="2"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-dark text-white p-5 rounded-lg font-black text-xl flex items-center justify-center gap-3 -xl hover:bg-dark -700 transition-all"
          >
            {loading ? "جاري الحفظ..." : <><Save size={24}/> انشاء الناقله وحفظ الحسابات</>}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DeliveryForm;