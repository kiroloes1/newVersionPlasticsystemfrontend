import React, { useState, useEffect } from "react";
import { Plus, Trash2, Save, RotateCcw, Search, Package, User, Calculator, FileText } from "lucide-react";
import api from "../../services/api";
import { showAlert } from "../../services/alert";
import { useNavigate } from "react-router-dom";

const ReturnDeliveryForm = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [itemsList, setItemsList] = useState([]); // قائمة الأصناف من الـ API
  const [supSearch, setSupSearch] = useState("");
  const [showSupList, setShowSupList] = useState(false);
  const [activeItemSearch, setActiveItemSearch] = useState(null); // لتحديد أي صف صنف يتم البحث فيه الآن

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    supplier: "",
    notes: "",
    items: [
      {
        item: "", 
        itemName: "",
        pricePerKg: 0,
        reasonForReturn: "لا يوجد اسباب",
        batches: [{ quantity: 1, weight: 0 }]
      }
    ]
  });

  useEffect(() => {
    const fetch = async () => {
      try {
        const [sup, items] = await Promise.all([
          api.get("/suppliers/getAllSuppliersToDelivery"),
          api.get("/item")
        ]);
        setSuppliers(sup.data.data || []);
        setItemsList(items.data.categories || []); 
      } catch (err) {
        console.error("Fetch error:", err);
      }
    };
    fetch();
  }, []);

  const selectedSupplier = suppliers.find(s => s._id === formData.supplier);
  const oldBalance = selectedSupplier?.remainingBalance || 0;

  const calcItem = (item) => {
    const totalWeight = item.batches.reduce((acc, b) => acc + (Number(b.weight) * Number(b.quantity)), 0);
    const totalPrice = totalWeight * Number(item.pricePerKg);
    return { totalWeight, totalPrice };
  };

  const totalAmount = formData.items.reduce((acc, i) => acc + calcItem(i).totalPrice, 0);
  const newBalance = oldBalance - totalAmount;

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { item: "", itemName: "", pricePerKg: 0, reasonForReturn: "لا يوجد اسباب مذكورة", batches: [{ quantity: 1, weight: 0 }] }]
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.supplier) return showAlert({ title: "برجاء اختيار تاجر", icon: "warning" });

    const selectedDate = new Date(formData.returnDate);
const now = new Date();

selectedDate.setHours(
  now.getHours(),
  now.getMinutes(),
  now.getSeconds(),
  now.getMilliseconds()
);


    try {
    await api.post("/returnDelivery", {
  ...formData,
  deliveryDate: selectedDate
});
      showAlert({ title: "تم تسجيل المرتجع بنجاح", icon: "success" });
      navigate("/returns");
    } catch (err) {
      showAlert({ title: "خطأ في الحفظ", icon: "error" });
    }
  };

  return (
    <div className=" mx-auto p-4 md:p-8 font-['Cairo']" dir="rtl">
      <h1 className="text-2xl font-black text-slate-800 flex items-center gap-3 mb-8">
        <div className="bg--600 p-2 rounded-lg text-white"><RotateCcw size={24} /></div>
        تسجيل مرتجع  جديد
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* اختيار التاجر */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm relative">
          <label className="flex items-center gap-2 text-sm font-bold text-slate-600 mb-3"><User size={18} className="text-blue-500" /> اختيار التاجر</label>
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              placeholder="ابحث باسم التاجر..."
              value={supSearch}
              onFocus={() => setShowSupList(true)}
              onChange={(e) => setSupSearch(e.target.value)}
              className="w-full pr-10 pl-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
            />
          </div>
          {showSupList && (
            <div className="absolute z-50 left-6 right-6 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-48 overflow-y-auto">
              {suppliers.filter(s => s.name.includes(supSearch)).map(s => (
                <div key={s._id} className="p-3 hover:bg-blue-50 cursor-pointer font-bold border-b last:border-0"
                  onClick={() => { setFormData({ ...formData, supplier: s._id }); setSupSearch(s.name); setShowSupList(false); }}>
                  {s.name}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* قائمة الأصناف */}
<div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">

  {/* قائمة الأصناف */}
  <div className="space-y-4 col-span-full">
    
    {/* الهيدر */}
    <div className="flex justify-between items-center">
      <h2 className="text-lg font-black text-slate-700 flex items-center gap-2">
        <Package size={20} className="text-light0" />
        الأصناف المرتجعة
      </h2>

      <button
        type="button"
        onClick={addItem}
        className="bg-blue-50 text-blue-600 px-4 py-2 rounded-lg font-bold flex items-center gap-2 border border-blue-100 hover:bg-blue-100 transition-all"
      >
        <Plus size={18} /> صنف جديد
      </button>
    </div>

    {/* الكروت */}
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">

      {formData.items.map((item, idx) => {
        const stats = calcItem(item);

        return (
          <div
            key={idx}
            className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition"
          >

            {/* header */}
            <div className="bg-slate-50 px-4 py-2 border-b flex justify-between items-center">
              <span className="text-xs font-black text-slate-500">
                صنف #{idx + 1}
              </span>

              {formData.items.length > 1 && (
                <button
                  onClick={() => removeItem(idx)}
                  className="text-red-400 hover:bg-red-50 p-1 rounded-md"
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>

            {/* body */}
            <div className="p-4 space-y-4">

              {/* اختيار الصنف */}
              <div 
             
              className="relative">
                <label className="text-xs font-bold text-slate-500 mb-1 block">
                  اسم الصنف
                </label>

                <input
                  placeholder="ابحث..."
                  value={item.itemName}
                  // onBlur={()=>setActiveItemSearch(null)}
                  
                  onFocus={() => setActiveItemSearch(idx)}
                  onChange={(e) => {
                    const newItems = [...formData.items];
                    newItems[idx].itemName = e.target.value;
                    setFormData({ ...formData, items: newItems });
                    setActiveItemSearch(idx);
                  }}
                  className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-light0 outline-none font-bold"
                />

                {activeItemSearch === idx && item.itemName && (
                  <div 
                  
                  className="absolute z-40 w-full mt-1 bg-white border rounded-lg shadow-xl max-h-40 overflow-y-auto">
                    {itemsList
                      .filter(cat => cat.name.includes(item.itemName))
                      .map(cat => (
                        <div
                          key={cat._id}
                     
                          className="p-2 hover:bg-light cursor-pointer border-b"
                          onClick={() => {
                            const newItems = [...formData.items];
                            newItems[idx].item = cat._id;
                            newItems[idx].itemName = cat.name;
                            newItems[idx].pricePerKg = cat.pricePerWeight;
                            setFormData({ ...formData, items: newItems });
                            setActiveItemSearch(null);
                          }}
                        >
                          <p className="font-bold">{cat.name}</p>
                          {/* <p className="text-[10px] text-slate-400">
                            {cat.pricePerWeight} ج.م
                          </p> */}
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* السعر */}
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

              {/* الموازين */}
              <div className="bg-slate-50 p-3 rounded-xl border border-dashed space-y-2">

                <div className="flex flex-wrap gap-2">
                  {item.batches.map((b, bIdx) => (
                    <div
                      key={bIdx}
                      className="flex items-center gap-1 bg-white border rounded-lg px-2 py-1"
                    >
                      <input
                        type="number"
                        value={b.weight ==0 ?"" :b.weight }
                        onChange={(e) => {
                          const newItems = [...formData.items];
                          newItems[idx].batches[bIdx].weight = Number(e.target.value);
                          setFormData({ ...formData, items: newItems });
                        }}
                        className="w-16 text-center font-bold outline-none"
                      />
                      <span className="text-[10px] text-slate-400">كجم</span>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => addBatch(idx)}
                    className="border-2 border-dashed p-2 rounded-lg text-slate-400 hover:text-blue-500"
                  >
                    <Plus size={16} />
                  </button>
                </div>

              </div>

            </div>

            {/* footer */}
            <div className="bg-slate-900 text-white px-4 py-2 flex justify-between items-center rounded-b-xl">
              <span className="text-xs">
                الوزن: <b className="text-orange-400">{stats.totalWeight}</b>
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

</div>

        {/* الملاحظات */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
          <label className="flex items-center gap-2 text-sm font-bold text-slate-600 mb-3"><FileText size={18} className="text-slate-500" /> ملاحظات</label>
          <textarea placeholder="اكتب ملاحظاتك..." rows={2} value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
        </div>

        {/* الملخص المالي */}
        <div className="bg-dark -900 text-white p-6 rounded-lg shadow-xl border-t-4 border--600">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center md:text-right">
              <p className="text-xs text-slate-300 font-bold mb-1 uppercase">حساب التاجر القديم</p>
              <p className="text-2xl font-black">{oldBalance.toLocaleString()} ج.م</p>
            </div>
            <div className="text-center border-y md:border-y-0 md:border-x border-slate-400 py-4 md:py-0">
              <p className="text-xs text--400 font-bold mb-1 uppercase">إجمالي المخصوم (المرتجع)</p>
              <p className="text-3xl font-black text--500">-{totalAmount.toLocaleString()} ج.م</p>
            </div>
            <div className="text-center md:text-left bg-white/5 p-3 rounded-xl">
              <p className="text-xs text-orange font-bold mb-1 uppercase">الرصيد النهائي للتاجر</p>
              <p className="text-3xl font-black text-orange   tracking-tighter">{newBalance.toLocaleString()} ج.م</p>
            </div>
          </div>
        </div>

        <button type="submit" className="w-full bg-dark hover:bg-slate-700 text-white font-black py-4 rounded-lg flex items-center justify-center gap-3 shadow-lg transition-all active:scale-95">
          <Save size={24} /> حفظ وإعتماد المرتجع
        </button>
      </form>
    </div>
  );
};

export default ReturnDeliveryForm;