import React, { useEffect, useState } from "react";
import { 
  Users, Trash2, Edit3, Shield, 
  CheckCircle2, XCircle, Search, 
  MoreVertical, UserCheck, Loader2 
} from "lucide-react";
import api from "../../services/api";
import { showAlert } from "../../services/alert";
import {showAlertConfirm} from "../../services/alertConfirm"
import { getCurrentUser } from "../../services/getCurrentUser";

const ManageAdmins = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // جلب البيانات من السيرفر
  const fetchAdmins = async () => {
    try {
      const res = await api.get("/admins"); 
      console.log(res.data)
      setAdmins(res.data.admins || res.data.data);
    } catch (err) {
      showAlert({ title: "فشل تحميل البيانات", icon: "error" });
    } finally {
      setLoading(false);
    }
  };

  const currentUser=getCurrentUser();

  useEffect(() => { fetchAdmins(); }, []);

  // تفعيل أو تعطيل الحساب
  const handleToggleActive = async (id) => {
    try {
      await api.patch(`/admins/${id}/toggle-active`);
      fetchAdmins();
      showAlert({ title: "تم تغيير حالة الحساب", icon: "success" });
    } catch (err) {
      showAlert({ title: "فشل الإجراء", icon: "error" });
    }
  };

  // حذف الأدمن
  const handleDelete = async (id, name) => {
    const confirm = await showAlertConfirm({
      title: `حذف ${name}?`,
      text: "لا يمكن التراجع عن هذا الإجراء!",
      icon:"warning"
    });

    if (confirm.isConfirmed) {
      try {
        await api.delete(`/admins/${id}`);
        setAdmins(admins.filter(a => a._id !== id));
        showAlert({ title: "تم الحذف", icon: "success" });
      } catch (err) {
        showAlert({ title: "فشل الحذف", icon: "error" });
      }
    }
  };

  // تغيير الدور (Role)
  const handleChangeRole = async (id, newRole) => {
    try {
      await api.patch(`/admins/changeRole/${id}`, { role: newRole });
      fetchAdmins();
      showAlert({ title: "تم تحديث الصلاحية", icon: "success" });
    } catch (err) {
      showAlert({ title: "فشل التحديث", icon: "error" });
    }
  };

  const filteredAdmins = admins.filter(a => 
    a.username.toLowerCase().includes(searchTerm.toLowerCase()) || 
    a.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="font-['cairo'] h-96 flex items-center justify-center">
      <Loader2 className="animate-spin text-orange-500" size={40} />
    </div>
  );

return (
  <div className="font-['cairo'] max-w-[100vw]  min-h-screen mx-auto p-4 md:p-8 space-y-6 " dir="rtl">
    
    {/* Header & Search Area */}
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
      <div>
        <h2 className="text-2xl font-black text-dark flex items-center gap-2">
          <Shield className="text-orange" /> إدارة المشرفين
        </h2>
        <p className="text-slate-400 text-sm font-bold">التحكم في صلاحيات وحالات حسابات النظام</p>
      </div>

      <div className="relative w-full md:w-80">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          type="text"
          placeholder="بحث بالاسم أو البريد..."
          className="w-full pr-10 pl-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-green outline-none transition-all text-sm font-bold text-dark"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
    </div>

    {/* Table Container */}
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="bg-dark text-white">
              <th className="p-5 text-xs font-black uppercase tracking-wider">المشرف</th>
              <th className="p-5 text-xs font-black uppercase tracking-wider">البريد الإلكتروني</th>
              <th className="p-5 text-xs font-black uppercase tracking-wider">الصلاحية</th>
              <th className="p-5 text-xs font-black uppercase tracking-wider text-center">الحالة</th>
              <th className="p-5 text-xs font-black uppercase tracking-wider text-center">الملاخظات</th>
              <th className="p-5 text-xs font-black uppercase tracking-wider text-center">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredAdmins.map((admin) => (
              <tr key={admin._id} className="hover:bg-light/50 transition-colors group">
                {/* المشرف */}
                <td className="p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 bg-green/10 rounded-xl flex items-center justify-center font-black text-green shadow-sm border border-green/10">
                      {admin.username[0].toUpperCase()}
                    </div>
                    <span className="font-black text-dark text-sm">{admin.username}</span>
                  </div>
                </td>

                {/* البريد */}
                <td className="p-5 text-sm font-bold text-slate-500 italic">
                  {admin.email}
                </td>

                {/* الصلاحية (Role Selection) */}
                <td className="p-5">
                  <select 
                    value={admin.role}
                    onChange={(e) => handleChangeRole(admin._id, e.target.value)}
                    className="bg-light border-none text-[12px] font-black text-dark rounded-xl px-3 py-2 outline-none cursor-pointer hover:ring-2 hover:ring-orange/30 transition-all"
                  >
        
            
                    <option value="superadmin">سوبر أدمن</option>
                  </select>
                </td>

                {/* الحالة */}
                <td className="p-5 text-center">
                  <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-[11px] font-black ${admin.isVerified !== false ? 'bg-green/10 text-green' : 'bg-rose-50 text-rose-600'}`}>
                    <span className={`w-2 h-2 rounded-full ml-2 animate-pulse ${admin.isVerified !== false ? 'bg-green' : 'bg-rose-500'}`}></span>
                    {admin.isVerified !== false ? 'نشط' : 'معطل'}
                  </span>
                </td>

           <td className="p-5 text-center">
                  <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-[11px] font-black ${admin.isVerified !== false ? 'bg-green/10 text-green' : 'bg-rose-50 text-rose-600'}`}>
                    {admin.notes || "لايوجد ملاحظات"}
                  </span>
                </td>

                {/* الإجراءات */}
                <td className="p-5">
                  <div className="flex items-center justify-center gap-3">
{       currentUser.userId!=admin._id  && currentUser.role=="superadmin"  &&                 <button 
                      onClick={() => handleToggleActive(admin._id)}
                      className={`p-2.5 rounded-xl transition-all shadow-sm border ${admin.isVerified !== false ? 'bg-white border-orange text-orange hover:bg-orange hover:text-white' : 'bg-white border-green text-green hover:bg-green hover:text-white'}`}
                      title={admin.isVerified !== false ? "تعطيل الحساب" : "تفعيل الحساب"}
                    >
                      {admin.isVerified !== false ? <XCircle size={20} /> : <CheckCircle2 size={20} />}
                    </button>}
                    
{  currentUser.userId!=admin._id  && currentUser.role=="superadmin"  &&                  <button 
                      onClick={() => handleDelete(admin._id, admin.username)}
                      className="p-2.5 bg-white border border-rose-200 text-rose-500 hover:bg-rose-500 hover:text-white rounded-xl transition-all shadow-sm"
                      title="حذف نهائي"
                    >
                      <Trash2 size={20} />
                    </button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    {/* CSS الخاص بالسكرولر */}
    <style>{`
      .custom-scrollbar::-webkit-scrollbar { height: 6px; }
      .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
      .custom-scrollbar::-webkit-scrollbar-thumb { background: #215E61; border-radius: 10px; }
    `}</style>
  </div>
);
};

export default ManageAdmins;