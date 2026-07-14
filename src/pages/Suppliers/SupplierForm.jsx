import React, { useEffect, useState } from "react";
import { showAlert } from "../../services/alert";
import api from "../../services/api";
import { User, Phone, FileText, Save, Loader2, UserPlus, Edit, Layout } from "lucide-react";

const SupplierForm = ({ supplierId, onSuccess }) => {
  const [form, setForm] = useState({ name: "", phone: "", notes: "" });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  const fetchSupplier = async () => {
    if (!supplierId) return;
    setFetching(true);
    try {
      const res = await api.get(`/suppliers/${supplierId}`);
      const { name, phone, notes } = res.data.data;
      setForm({ name, phone: phone || "", notes: notes || "" });
    } catch (err) {
      showAlert({ title: "فشل في تحميل بيانات التاجر", icon: "error" });
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchSupplier();
  }, [supplierId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    if(!form.name || !form.phone){
        showAlert({ title: "يحيب ملاء كلا من الاسم و رقم الهاتف", icon: "error" });
        setLoading(false)
        return; 
    }
    try {
      if (supplierId) {
        await api.put(`/suppliers/${supplierId}`, form);
        showAlert({ title: "تم تحديث البيانات بنجاح", icon: "success" });
      } else {
        await api.post("/suppliers", form);
        showAlert({ title: "تم إضافة التاجر بنجاح", icon: "success" });
        setForm({ name: "", phone: "", notes: "" });
      }
      if (onSuccess) onSuccess();
    } catch (err) {
      showAlert({ title: err?.message ||err?.message  || "حدث خطأ ما", icon: "error" });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return (
    <div className="flex justify-center p-20">
      <Loader2 className="w-10 h-10 animate-spin text-orange-500" />
    </div>
  );

  return (
    <div className="font-['cairo'] max-w-[100vw] px-4 lg:px-8 my-6" dir="rtl">
      <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden w-full">
        
        {/* Header - Full Width */}
        <div className="bg-[#0F172A] p-8 text-white relative overflow-hidden">
          {/* لمسة ديكورية في الخلفية */}
          <div className="absolute top-0 left-0 w-32 h-32 bg-dark /20 rounded-full -ml-16 -mt-16" />
          
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-dark -500 rounded-lg  shadow-orange-500/20">
                {supplierId ? <Edit size={24} /> : <UserPlus size={24} />}
              </div>
              <div>
                <h3 className="text-2xl font-black">{supplierId ? "تعديل بيانات التاجر" : "إضافة تاجر جديد للنظام"}</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-[2px] mt-1">
                   Supplier Management Portal
                </p>
              </div>
            </div>
            <Layout className="opacity-10 hidden md:block" size={48} />
          </div>
        </div>

        {/* Form Body - Responsive Grid */}
        <form onSubmit={handleSubmit} className="p-8 lg:p-12 space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Name Field */}
            <div className="space-y-3">
              <label className="text-sm font-black text-[#0F172A] flex items-center gap-2 mr-1">
                <User size={18} className="text-orange-500" /> اسم التاجر الكامل
              </label>
              <input
                type="text"
                placeholder="أدخل الاسم الثلاثي أو اسم الشركة..."
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full p-5 bg-slate-50 border border-slate-100 rounded-lg focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all font-bold text-lg text-[#0F172A]"
                required
              />
            </div>

            {/* Phone Field */}
            <div className="space-y-3">
              <label className="text-sm font-black text-[#0F172A] flex items-center gap-2 mr-1">
                <Phone size={18} className="text-orange-500" /> رقم التواصل الرئيسي
              </label>
              <input
                type="text"
                maxLength={11}
                placeholder="مثال: 010xxxxxxxx"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full p-5 bg-slate-50 border border-slate-100 rounded-lg focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all font-black text-lg tracking-widest text-[#0F172A]"
              />
            </div>
          </div>

          {/* Notes Field - Full Width within form */}
          <div className="space-y-3">
            <label className="text-sm font-black text-[#0F172A] flex items-center gap-2 mr-1">
              <FileText size={18} className="text-orange-500" /> ملاحظات وشروط التعامل
            </label>
            <textarea
              placeholder="اكتب هنا أي تفاصيل تتعلق بطريقة السداد أو المواعيد..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full p-5 bg-slate-50 border border-slate-100 rounded-lg focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all font-medium text-slate-600 min-h-[150px] text-lg"
            />
          </div>

          {/* Action Footer */}
          <div className="pt-6 border-t border-slate-50 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className={`min-w-[250px] py-5 rounded-lg font-black text-white transition-all flex items-center justify-center gap-3 shadow-2xl shadow-orange-200 active:scale-95 ${
                loading 
                ? "bg-slate-400 cursor-not-allowed" 
                : "bg-dark  hover:bg-dark "
              }`}
            >
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  <Save size={22} />
                  <span className="text-lg">{supplierId ? "تحديث البيانات الآن" : "إضافة التاجر للقائمة"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SupplierForm;