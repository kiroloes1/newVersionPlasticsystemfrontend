import React, { useState, useEffect } from "react";
import { Plus, Trash2, Save, RotateCcw, Search, Package, User, FileText, X, Loader2 } from "lucide-react";
import api from "../../services/api";
import { showAlert } from "../../services/alert";
import { useNavigate, useParams } from "react-router-dom";

const UpdateReturnDelivery = () => {
  const { id } = useParams(); // الحصول على ID المرتجع من الرابط
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [suppliers, setSuppliers] = useState([]);
  const [itemsList, setItemsList] = useState([]);
  const [supSearch, setSupSearch] = useState("");
  const [showSupList, setShowSupList] = useState(false);
  const [activeItemSearch, setActiveItemSearch] = useState(null);

  const [formData, setFormData] = useState({
    supplier: "",
    notes: "",
    items: []
  });

  // 1. جلب البيانات الأساسية (التاجرين والأصناف) وبيانات المرتجع المطلوب تعديله
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [supRes, itemsRes, returnRes] = await Promise.all([
          api.get("/suppliers/getAllSuppliersToDelivery"),
          api.get("/item"),
          api.get(`/returnDelivery/${id}`) // افتراض أن هذا هو مسار جلب المرتجع الواحد
        ]);

        setSuppliers(supRes.data.data || []);
        setItemsList(itemsRes.data.categories || []);
        
        // تعبئة النموذج ببيانات المرتجع الحالي
        const currentReturn = returnRes.data.data;
        setFormData({
          supplier: currentReturn.supplier._id || currentReturn.supplier,
          notes: currentReturn.notes || "",
          items: currentReturn.items.map(item => ({
            item: item.item._id || item.item,
            itemName: item.item.name || "صنف غير معروف", // محاولة جلب الاسم إذا كان مسوّى (populated)
            pricePerKg: item.pricePerKg,
            reasonForReturn: item.reasonForReturn,
            batches: item.batches
          }))
        });

        // تعيين اسم التاجر في حفل البحث
        setSupSearch(currentReturn.supplier.name || "");
        setLoading(false);
      } catch (err) {
        console.error("Fetch error:", err);
        showAlert({ title: "خطأ في جلب البيانات", icon: "error" });
        navigate("/returns");
      }
    };
    fetchData();
  }, [id, navigate]);

  const selectedSupplier = suppliers.find(s => s._id === formData.supplier);
  const oldBalance = selectedSupplier?.remainingBalance || 0;

  const calcItem = (item) => {
    const totalWeight = item.batches.reduce((acc, b) => acc + (Number(b.weight) * Number(b.quantity)), 0);
    const totalPrice = totalWeight * Number(item.pricePerKg);
    return { totalWeight, totalPrice };
  };

  const totalAmount = formData.items.reduce((acc, i) => acc + calcItem(i).totalPrice, 0);
  // ملاحظة: الرصيد الجديد هنا هو مجرد عرض تقريبي لأن الباكيند سيتولى عملية الـ Rollback والخصم الفعلي
  const newBalance = oldBalance - totalAmount;

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { item: "", itemName: "", pricePerKg: 0, reasonForReturn: "لا يوجد سبب", batches: [{ quantity: 1, weight: 0 }] }]
    });
  };

  const removeItem = (idx) => {
    const newItems = formData.items.filter((_, i) => i !== idx);
    setFormData({ ...formData, items: newItems });
  };

  const addBatch = (itemIdx) => {
    const newItems = [...formData.items];
    newItems[itemIdx].batches.push({ quantity: 1, weight: 0 });
    setFormData({ ...formData, items: newItems });
  };

  const removeBatch = (itemIdx, bIdx) => {
    if (formData.items[itemIdx].batches.length > 1) {
      const newItems = [...formData.items];
      newItems[itemIdx].batches = newItems[itemIdx].batches.filter((_, i) => i !== bIdx);
      setFormData({ ...formData, items: newItems });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // استخدام PUT للتحديث بناءً على الـ ID
      await api.put(`/returnDelivery/${id}`, formData);
      showAlert({ title: "تم تحديث المرتجع بنجاح", icon: "success" });
      navigate("/returns");
    } catch (err) {
      showAlert({ title: "خطأ في التحديث", icon: "error" });
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <Loader2 className="animate-spin text-blue-600" size={48} />
      <p className="font-bold text-slate-600">جاري تحميل بيانات المرتجع...</p>
    </div>
  );

  return (
    <div className="mx-auto p-4 md:p-8 font-['Cairo']" dir="rtl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-black text-slate-800 flex items-center gap-3">
          <div className="bg-light0 p-2 rounded-lg text-white -lg -orange-200">
            <RotateCcw size={24} />
          </div>
          تعديل مرتجع بضاعة
        </h1>
        <div className="text-xs font-bold bg-slate-100 px-3 py-1.5 rounded-full text-slate-500 border">
          ID: {id}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* اختيار التاجر (معطل في التعديل غالباً لضمان سلامة الحسابات، ولكن نتركه متاحاً حسب منطق الكود لديك) */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 -sm relative opacity-75">
          <label className="flex items-center gap-2 text-sm font-bold text-slate-600 mb-3">
            <User size={18} className="text-blue-500" /> التاجر (لا يفضل تغييره بعد التسجيل)
          </label>
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              readOnly
              value={supSearch}
              className="w-full pr-10 pl-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold text-slate-500 cursor-not-allowed"
            />
          </div>
        </div>

        {/* قائمة الأصناف */}
<div className="space-y-6">

  {/* header */}
  <div className="flex justify-between items-center">
    <h2 className="text-lg font-black text-slate-700 flex items-center gap-2">
      <Package size={20} className="text-light0" />
      الأصناف المرتجعة
    </h2>

    <button
      type="button"
      onClick={addItem}
      className="bg-dark text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:opacity-90 transition"
    >
      <Plus size={18} /> إضافة صنف جديد
    </button>
  </div>

  {/* grid */}
  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5">

    {formData.items.map((item, idx) => {
      const stats = calcItem(item);

      return (
        <div
          key={idx}
          className="bg-white rounded-xl border border-slate-200 -sm flex flex-col justify-between hover:-md transition"
        >

          {/* header */}
          <div className="bg-slate-50 px-4 py-2 border-b flex justify-between items-center">
            <span className="text-xs font-black text-slate-500">
              بند المرتجع #{idx + 1}
            </span>

            {formData.items.length > 1 && (
              <button
                onClick={() => removeItem(idx)}
                className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>

          {/* body */}
          <div className="p-4 space-y-4">

            {/* الصنف */}
            <div className="relative">
              <label className="text-xs font-bold text-slate-500 mb-1 block">
                الصنف
              </label>

              <input
                placeholder="ابحث عن صنف..."
                value={item.itemName}
                onFocus={() => setActiveItemSearch(idx)}
                // onBlur={() => setActiveItemSearch(null)}

                onChange={(e) => {
                  const newItems = [...formData.items];
                  newItems[idx].itemName = e.target.value;
                  setFormData({ ...formData, items: newItems });
                }}
                className="w-full p-2.5 bg-slate-50 border rounded-lg focus:ring-2 focus:ring-light0 outline-none font-bold"
              />

              {activeItemSearch === idx && item.itemName && (
                <div className="absolute z-40 w-full mt-1 bg-white border rounded-lg -xl max-h-40 overflow-y-auto border-t-4 border-light0">
                  {itemsList
                    .filter(i => i.name.includes(item.itemName))
                    .map(cat => (
                      <div
                        key={cat._id}
                        className="p-2.5 hover:bg-light cursor-pointer border-b"
                        onClick={() => {
                          const newItems = [...formData.items];
                          newItems[idx].item = cat._id;
                          newItems[idx].itemName = cat.name;
                          newItems[idx].pricePerKg = cat.pricePerWeight;
                          setFormData({ ...formData, items: newItems });
                          setActiveItemSearch(null);
                        }}
                      >
                        <p className="font-bold text-slate-700">{cat.name}</p>
                        {/* <p className="text-[10px] text-orange-600 font-bold">
                          {cat.pricePerWeight} ج.م
                        </p> */}
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* السعر + السبب */}
            <div className="grid grid-cols-2 gap-3">

              <div>
                <label className="text-xs font-bold text-slate-500 mb-1 block">
                  سعر الكيلو
                </label>
                <input
                  type="number"
                  value={item.pricePerKg==0?"":item.pricePerKg}
                  onChange={(e) => {
                    const newItems = [...formData.items];
                    newItems[idx].pricePerKg =  e.target.value === "" ? "" : Number(e.target.value);
                    setFormData({ ...formData, items: newItems });
                  }}

                  
                  className="w-full p-2.5 border rounded-lg font-black text-blue-600"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 mb-1 block">
                  السبب
                </label>
                <input
                  value={item.reasonForReturn}
                  onChange={(e) => {
                    const newItems = [...formData.items];
                    newItems[idx].reasonForReturn = e.target.value;
                    setFormData({ ...formData, items: newItems });
                  }}
                  className="w-full p-2.5 border rounded-lg"
                />
              </div>

            </div>

            {/* الموازين */}
            <div className="bg-slate-50 p-3 rounded-xl border border-dashed">

              <div className="flex flex-wrap gap-2">
                {item.batches.map((b, bIdx) => (
                  <div
                    key={bIdx}
                    className="flex items-center gap-1 bg-white border rounded-lg px-2 py-1"
                  >
                    <input
                      type="number"
                      value={b.weight ==0 ?"":b.weight}
                      onChange={(e) => {
                        const newItems = [...formData.items];
                        newItems[idx].batches[bIdx].weight = Number(e.target.value);
                        setFormData({ ...formData, items: newItems });
                      }}
                      className="w-14 text-center font-bold outline-none"
                    />
                    <span className="text-[10px] text-slate-400">كجم</span>

                    {item.batches.length > 1 && (
                      <button
                        onClick={() => removeBatch(idx, bIdx)}
                        className="text-slate-300 hover:text-red-500"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => addBatch(idx)}
                  className="border-2 border-dashed p-2 rounded-lg text-slate-400 hover:text-blue-500"
                >
                  <Plus size={14} />
                </button>
              </div>

            </div>

          </div>

          {/* footer */}
          <div className="bg-dark text-white px-4 py-2 flex justify-between items-center">
            <span className="text-xs">
              الوزن:
              <b className="text-orange-400 ml-1">
                {stats.totalWeight}
              </b>
            </span>

            <span className="text-sm font-black">
              {stats.totalPrice.toLocaleString()} ج.م
            </span>
          </div>

        </div>
      );
    })}

  </div>
</div>

        {/* الملاحظات والملخص المالي */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 -sm h-full">
                <label className="flex items-center gap-2 text-sm font-bold text-slate-600 mb-3"><FileText size={18} className="text-slate-500" /> ملاحظات التعديل</label>
                <textarea rows={4} value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium" />
            </div>

            <div className="bg-dark text-white p-6 rounded-xl -xl  flex flex-col justify-between">
                <div className="space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                        <span className="text-xs text-white font-bold uppercase">إجمالي التعديل الجديد</span>
                        <span className="text-xl font-black text-orange ">{totalAmount.toLocaleString()} ج.م</span>
                    </div>
                </div>
                <div className="mt-6">
                    <p className="text-xs text-white font-bold mb-1 uppercase tracking-widest italic">سيتم إعادة احتساب رصيد التاجر تلقائياً عند الحفظ</p>
                    <div className="flex items-end gap-2">
                        <span className="text-xl font-black text-slate-500  tracking-tighter">قيد التحديث ....</span>
                    </div>
                </div>
            </div>
        </div>

        <div className="flex gap-4">
            <button type="submit" className="flex-1 bg-dark hover:bg-dark  text-white font-black py-4 rounded-xl flex items-center justify-center gap-3 -lg transition-all active:scale-[0.98]">
                <Save size={24} /> حفظ التغييرات الحالية
            </button>
            <button type="button" onClick={() => navigate("/returns")} className="px-8 bg-green text-light font-bold rounded-xl hover:bg-slate-300 transition-all">
                إلغاء
            </button>
        </div>
      </form>
    </div>
  );
};

export default UpdateReturnDelivery;