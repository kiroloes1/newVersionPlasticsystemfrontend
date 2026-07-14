import React, { useEffect, useState } from "react";
import { 
  Package, Search, Plus, Edit2, 
  Trash2, Loader2, FileText, X, 
  CirclePoundSterling
} from "lucide-react";
import api from "../../services/api";
import { showAlert } from "../../services/alert";
import {showAlertConfirm} from "../../services/alertConfirm"

const ManageItems = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  // حالات الـ Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({ name: "", pricePerWeight: "" });
  const [btnLoading, setBtnLoading] = useState(false);

  const fetchItems = async () => {
    try {
      const res = await api.get("/item");
      setItems(res.data.categories || []);
    } catch (err) {
      showAlert({ title: "فشل تحميل الأصناف", icon: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchItems(); }, []);


  const openModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({ name: item.name, pricePerWeight: item.pricePerWeight || "" });
    } else {
      setEditingItem(null);
      setFormData({ name: "", pricePerWeight: "" });
    }
    setIsModalOpen(true);
  };

  // حفظ البيانات (إضافة أو تحديث)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setBtnLoading(true);
    try {
      if (editingItem) {
        await api.put(`/item/${editingItem._id}`, formData);
        showAlert({ title: "تم التحديث بنجاح", icon: "success" });
      } else {
        await api.post("/item", formData);
        showAlert({ title: "تم إضافة الصنف", icon: "success" });
      }
      setIsModalOpen(false);
      fetchItems();
    } catch (err) {
      showAlert({ 
        title: "فشل الإجراء", 
        text: err.response?.data?.message || "حدث خطأ ما", 
        icon: "error" 
      });
    } finally {
      setBtnLoading(false);
    }
  };

  // حذف صنف
  const handleDelete = async (id, name) => {
    const confirm = await showAlertConfirm({
      title: `حذف صنف ${name}؟`,
      text: "تنبيه: قد يؤثر هذا على الناقلات المرتبطة بهذا الصنف.",
      icon:"warning"
    });

    if (confirm.isConfirmed) {
      try {
        await api.delete(`/item/${id}`);
        setItems(items.filter(i => i._id !== id));
        showAlert({ title: "تم الحذف بنجاح", icon: "success" });
      } catch (err) {
        showAlert({ title: "فشل الحذف", icon: "error" });
      }
    }
  };

  const filteredItems = items.filter(i => 
    i.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className=" p-6 space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-2xl font-black text-dark flex items-center gap-2">
            <Package className="text-dark" /> إدارة أصناف النقل
          </h2>
          <p className="text-slate-400 text-sm font-bold">تعريف أنواع البضائع التي يتعامل معها المصنع</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-full md:w-64">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="بحث عن صنف..."
              className="w-full pr-10 pl-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:border-green outline-none transition-all text-sm font-bold"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => openModal()}
            className="bg-green text-white px-5 py-2.5 rounded-xl font-black text-sm flex items-center gap-2 hover:bg-green/50 transition-all shadow-lg shadow-slate-200"
          >
            <Plus size={18} /> إضافة صنف
          </button>
        </div>
      </div>

      {/* Items Table */}
      <div className="bg-white rounded-[24px] min-h-screen  border border-slate-100 shadow-sm overflow-auto">
        {loading ? (
          <div className="p-20 flex justify-center"><Loader2 className="animate-spin text-green" size={40} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="p-5 text-xs font-black text-slate-500 uppercase tracking-widest">اسم الصنف</th>
                  {/* <th className="p-5 text-xs font-black text-slate-500 uppercase tracking-widest">سعر الكيلو</th> */}
                  <th className="p-5 text-xs font-black text-slate-500 uppercase tracking-widest text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredItems.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/30 transition-colors">
                    <td className="p-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-light -50 rounded-xl flex items-center justify-center text-dark font-black">
                          {item.name[0]}
                        </div>
                        <span className="font-black text-slate-700 text-sm">{item.name}</span>
                      </div>
                    </td>
                    {/* <td className="p-5">
                      <span className="text-[14px] font-bold text-slate-900 italic">
                        {item.pricePerWeight!=null ?item.pricePerWeight  +  "  " + "  ج.م " : "لم يتم كتبايه السعر الافتراضي"}
                      </span>
                    </td> */}
                    <td className="p-5">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => openModal(item)}
                          className="p-2 bg-blue-50 text-blue-500 hover:bg-blue-500 hover:text-white rounded-xl transition-all"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(item._id, item.name)}
                          className="p-2 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal - الإضافة والتعديل */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-white w-full max-w-md rounded-[32px] shadow-2xl p-8 animate-in fade-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-green">
                {editingItem ? "تعديل صنف" : "إضافة صنف جديد"}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-500 mr-2 uppercase">اسم الصنف</label>
                <div className="relative">
                  <Package className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input
                    type="text"
                    required
                    className="w-full pr-10 pl-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:border-green outline-none font-bold text-sm"
                    placeholder="مثلاً:  عجين"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
              </div>

              {/* <div className="space-y-2">
                <label className="text-xs font-black text-slate-500 mr-2 uppercase">سعر الكيلو</label>
                <div className="relative">
                  <CirclePoundSterling className="absolute right-3 top-3 text-slate-300" size={18} />
                  <input
                  
                    className="w-full pr-10 pl-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:border-green outline-none font-bold text-sm"
                    placeholder=" سعر الكيلو"
                    value={formData.pricePerWeight}
                    onChange={(e) => setFormData({...formData, pricePerWeight: e.target.value})}
                  />
                </div>
              </div> */}

              <button
                type="submit"
                disabled={btnLoading}
                className="w-full py-4 bg-green text-white rounded-2xl font-black shadow-lg hover:bg-green/50 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {btnLoading ? <Loader2 className="animate-spin" size={20} /> : "حفظ البيانات"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageItems;