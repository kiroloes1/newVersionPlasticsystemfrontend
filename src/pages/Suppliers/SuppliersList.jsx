import React, { useEffect, useState } from "react";
import { showAlert } from "../../services/alert";

import api from "../../services/api";
import { 
  Search, User, Phone, Wallet, 
  History, Plus, ArrowUpRight, 
  ArrowDownLeft, Trash2, Info, Calendar, 
  Printer,
  Edit,
  ArrowUpLeft,
  Eye,
  
  TrendingUp,
  FileSpreadsheet
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { showAlertConfirm } from "../../services/alertConfirm";

import * as XLSX from "xlsx";
const SuppliersList = () => {
  const [operations, setOperations] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [filteredSuppliers, setFilteredSuppliers] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [subLoading,setSubLoading]=useState(false);
  const navigate=useNavigate();
  const [showEditModal, setShowEditModal] = useState(false);

  const [editLoading, setEditLoading] = useState(false);

const [editData, setEditData] = useState({
  id: "",
  type: "payment",
  paymentMethod: "cash",
  amount: "",
  note: "",
  date: ""
});
const formatDateForInput = (date) => {
  const d = new Date(date);

  const offset = d.getTimezoneOffset();

  const localDate = new Date(d.getTime() - offset * 60000);

  return localDate.toISOString().slice(0, 16);
};
const editPaymentHistory = (payment) => {

setEditData({
  id: payment.id,
  type: payment.type,
  paymentMethod: payment.paymentMethod,
  amount: payment.amount,
  note: payment.note || "",
  date: formatDateForInput(payment.date)
});

  setShowEditModal(true);

};
const updatePaymentHistory = async () => {
    if (editLoading) return;
  try {
     

        setEditLoading(true);

    const res = await api.patch(

      `/suppliers/editPaymentHistory/${editData.id}/${selectedSupplier._id}`,

      {
        amount: Number(editData.amount),
        paymentMethod: editData.paymentMethod,
        type: editData.type,
        note: editData.note,
        date: new Date(editData.date).toISOString()
      }

    );

    showAlert({
      title: "تم التعديل بنجاح",
      icon: "success"
    });

    setShowEditModal(false);

    await toSelectedSupplier(selectedSupplier._id);

  } catch (err) {

    showAlert({

      title: err.response?.data?.message || "حدث خطأ",

      icon: "error"

    });

  }finally {
    setEditLoading(false);
  }

};

  const fetchSuppliers = async () => {
    try {
      const res = await api.get("/suppliers/getAllSuppliersToDelivery");
      setSuppliers(res.data.data);
      setFilteredSuppliers(res.data.data);

    
      // if (res.data.data.length > 0 && !selectedSupplier) {
      //   setSelectedSupplier(res.data.data[0]);

      // }
    } catch (err) {
      showAlert({ title: "فشل في تحميل التاجرين", icon: "error" });
    } finally {
      setLoading(false);

    }
  };

  useEffect(() => {
  if (!selectedSupplier) return;

const allOperations = [
  ...selectedSupplier.paymentHistory.map(item => ({
     id:item._id,
    type: item.type,
    paymentMethod:item.paymentMethod,
    amount: item.amount,
    date: item.date,
    note: item.note,
    source: "payment"
  })),
  ...selectedSupplier.transactions.map(item => ({
   
    type: item.type,
    amount: item.totalAmount,
    paid: item.paid,
    date: item.date,
    note: item.note,
    deliveryId:item.deliveryId,
    source: "transaction"
  }))
];

  allOperations.sort((a, b) => new Date(a.date) - new Date(b.date));

  setOperations(allOperations);
  console.log(allOperations)

}, [selectedSupplier]);

  const handleDelete = async (id, name) => {
      const confirm = await showAlertConfirm({
        title: " حذف التاجر " + name ,
        text: " هل أنت متأكد من حذف هذا التاجر  نهائياً؟ لا يمكن التراجع عن هذا الإجراء.",
        icon: "warning",
        confirmButtonText: "نعم، احذف",
        cancelButtonText: "تراجع",
       
      });
    
  if (!confirm.isConfirmed) return;

  try {
    await api.delete(`/suppliers/${id}`);
    showAlert({ title: "تم الحذف بنجاح", icon: "success" });

    if (selectedSupplier?._id === id) {
      setSelectedSupplier(null);
    }

    fetchSuppliers();
  } catch (err) {
    showAlert({ title: "فشل الحذف", icon: "error" });
  }
};

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const toSelectedSupplier=async(id)=>{



    
  try {
    setSubLoading(true)
     const res=  await api.get(`/suppliers/${id}`);




      setSelectedSupplier(res.data.data);
  

    fetchSuppliers();
  } catch (err) {
    showAlert({ title: "فشل الحذف", icon: "error" });
  }finally{
    setSubLoading(false)
  }
  
  }


const deletePaymentHistory = async (supplierId, paymentId) => {

  const confirm = await showAlertConfirm({
    title: "حذف العملية",
    text: "هل أنت متأكد من حذف العملية ؟",
    icon: "warning",
    confirmButtonText: "نعم",
    cancelButtonText: "إلغاء"
  });

  if (!confirm.isConfirmed) return;

  try {

    const res = await api.delete(
      `/suppliers/deletePaymentHistory/${paymentId}/${supplierId}`
    );

    showAlert({
      title: "تم الحذف بنجاح",
      icon: "success"
    });

    // update selected supplier
    setSelectedSupplier(prev => {

      if (!prev) return prev;

      return {
        ...prev,

        remainingBalance: res.data.remainingBalance,

        paymentHistory: prev.paymentHistory.filter(
          item => item._id !== paymentId
        )
      };
    });

    // update operations table
    setOperations(prev =>
      prev.filter(op => op.id !== paymentId)
    );

    // update suppliers list balance
    setSuppliers(prev =>
      prev.map(s =>
        s._id === supplierId
          ? {
              ...s,
              remainingBalance: res.data.remainingBalance
            }
          : s
      )
    );

    setFilteredSuppliers(prev =>
      prev.map(s =>
        s._id === supplierId
          ? {
              ...s,
              remainingBalance: res.data.remainingBalance
            }
          : s
      )
    );

  } catch (err) {

    showAlert({
      title: err.response?.data?.message || "حدث خطأ",
      icon: "error"
    });

  }
};
  useEffect(() => {
    const results = suppliers.filter(s =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.phone?.includes(searchTerm)
    );
    setFilteredSuppliers(results);
  }, [searchTerm, suppliers]);


  const exportSupplierToExcel = () => {
    if (!selectedSupplier || operations.length === 0) {
      showAlert({ title: "لا توجد بيانات لتصديرها", icon: "warning" });
      return;
    }

    // تجهيز البيانات وتنسيقها للـ Excel
    const excelData = operations.map((op, idx) => {
      let typeText = "";
      if (op.type === "payment") typeText = "دفعة مسددة";
      else if (op.type === "debt") typeText = "مديونية";
      else if (op.type === "delivery") typeText = "نقلة بضاعة";
      else if (op.type === "return") typeText = "مرتجع قديم";

      let methodText = "---";
      if (op.source === "payment") {
        const methods = { cash: "نقدي", wallet: "محفظة", work: "شغل", mail: "بريد", bank: "تحويل بنكي" };
        methodText = methods[op.paymentMethod] || op.paymentMethod || "نقدي";
      }

      return {
        "م": idx + 1,
        "نوع العملية": typeText,
        "المبلغ (ج.م)": op.amount || 0,
        "المدفوع (ج.م)": op.paid !== undefined ? op.paid : "---",
        "طريقة الدفع": methodText,
        "التاريخ": new Date(op.date).toLocaleString("ar-EG"),
        "ملاحظات": op.note === "Updated delivery" ? "تحديث نقلة" : op.note === "New delivery" ? "نقلة جديدة" : op.note === "Return delivery" ? "راجع" : (op.note || "---")
      };
    });

    // إنشاء ورقة العمل والمصنف
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    
    // ضبط اتجاه الشيت من اليمين إلى اليسار (RTL)
    if (!worksheet["!views"]) worksheet["!views"] = [];
    worksheet["!views"].push({ RTL: true });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "كشف الحساب");

    // تحميل الملف
    const fileName = `كشف_حساب_${selectedSupplier.name.replace(/\s+/g, "_")}_${new Date().toISOString().slice(0, 10)}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-light ">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange"></div>
    </div>
  );

  return (
    <div className=" font-['cairo'] max-w-[100vw] flex flex-col justify-between md:flex-row  max-w-[100vw] h-[100vh)] bg-[#F8FAFC] gap-6 p-4  overflow-y-auto" dir="rtl">
      
      {/* Right Side: Suppliers List & Search */}
      <div className="md:w-1/3 w-full flex flex-col  bg-white rounded-[24px] -sm border border-slate-100 overflow-auto">
        <div className="p-6 border-b border-slate-50">
          <h2 className="text-xl font-black text-dark mb-4 flex items-center gap-2">
            <User className="text-orange-500" /> قائمة التاجرين
          </h2>
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="ابحث باسم التاجر أو رقم الهاتف..."
              className="w-full pr-10 pl-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:border-orange-500 outline-none transition-all text-lg"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>


 <div className="أسيوط المدينه الصناعيه overflow-y-auto p-4 space-y-2 custom-scrollbar">
          {filteredSuppliers.map((s,i) => (
            <div
              key={s._id}
              onClick={() => toSelectedSupplier(s._id)}
              className={`p-4 rounded-lg cursor-pointer transition-all border flex items-center justify-between group ${
                selectedSupplier?._id === s._id 
                ? "bg-light   border-dark" 
                : "bg-white border-transparent hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                  selectedSupplier?._id === s._id ? "bg-orange text-white" : "bg-slate-100 text-slate-500"
                }`}>
                  {i+1}
                </div>
                <div>
                  <h4 className="font-bold text-dark text-lg">{s.name}</h4>
                  {/* <p className="text-[10px] text-slate-400 font-medium">{s.phone || "بدون هاتف"}</p> */}
                </div>
              </div>
              <div className="text-left">
                <p className={`text-lg font-black ${s.remainingBalance > 0 ? "text-red-500" : "text-emerald-500"}`}>
                  {s.remainingBalance.toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Left Side: Supplier Details */}
      <div className="   flex flex-col flex-1 justify-center  gap-6 overflow-y-auto h-[100vh] custom-scrollbar">
        {selectedSupplier &&   !subLoading     ? (
          <>
{/* Header Info Card */}
<div className="bg-white p-6 md:p-8 rounded-[24px] -sm border border-slate-100 relative overflow-hidden">

  <div className="absolute top-0 left-0 w-40 h-40 bg-orange/5 rounded-full -ml-20 -mt-20" />

  <div className="relative flex flex-col md:flex-row justify-between items-start gap-6">
  
    <div className="flex items-center gap-6">
      {/* <div className="w-20 h-20 bg-dark rounded-[24px] flex items-center justify-center text-3xl text-white font-black -xl -slate-200">
        {selectedSupplier.name[0]}
      </div> */}
      <div>
        <h2 className="text-3xl font-black text-dark">{selectedSupplier.name}</h2>
        <div className="flex flex-wrap gap-x-6 gap-y-2 mt-3">
          <span className="flex items-center gap-2 text-slate-500 font-bold text-sm">
            <Phone size={16} className="text-orange" /> {selectedSupplier.phone || "---"}
          </span>
          <span className="flex items-center gap-2 text-slate-500 font-bold text-sm">
            <Calendar size={16} className="text-orange" /> انضم {new Date(selectedSupplier.createdAt).toLocaleDateString('ar-EG')}
          </span>
          {selectedSupplier.notes && (
            <span className="flex items-center gap-2 text-slate-500 font-bold text-sm">
              <span className="text-orange">●</span> ملاحظات: {selectedSupplier.notes}
            </span>
          )}
        </div>
      </div>
    </div>

    {/* أزرار التحكم والعمليات */}
    <div className="flex flex-wrap gap-2 w-full md:w-auto justify-end">
     <button
                    onClick={exportSupplierToExcel}
                    className="flex items-center gap-2 px-4 py-3 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all font-bold text-sm border border-emerald-200"
                    title="تصدير إلى إكسيل"
                  >
                    <FileSpreadsheet size={18} /> تصدير Excel
                  </button>
     
      <button
        onClick={() => navigate(`/supplier/printSupplierDetails/${selectedSupplier?._id}`)}
        className="flex items-center gap-2 px-4 py-3 bg-green/10 text-green rounded-xl hover:bg-green hover:text-white transition-all font-bold text-sm"
      >
        <Printer size={18} /> كشف حساب
      </button>

      <button
        onClick={() => navigate(`/supplier/${selectedSupplier?._id}/print`)}
        className="p-3 bg-light text-dark rounded-xl hover:bg-dark hover:text-white transition-all border border-slate-100"
        title="طباعة سريعة"
      >
        <Printer size={20} />
      </button>

      <button
        onClick={() => navigate(`/supplier/edit/${selectedSupplier._id}`)}
        className="p-3 bg-orange/10 text-orange rounded-xl hover:bg-orange hover:text-white transition-all"
        title="تعديل البيانات"
      >
        <Edit size={20} />
      </button>

      <button
        onClick={() => handleDelete(selectedSupplier._id, selectedSupplier.name)}
        className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all"
        title="حذف المورد"
      >
        <Trash2 size={20} />
      </button>
    </div>
  </div>

  {/* Balance & Statistics Section */}
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-10">
    {/* كارت الرصيد */}
    <div className={`p-6 rounded-lg border transition-all ${
      selectedSupplier.remainingBalance >= 0 
      ? "bg-red-50/50 border-red-100 hover:border-red-200" 
      : "bg-green/5 border-green/10 hover:border-green/20"
    }`}>
      <p className="text-[11px] font-black uppercase tracking-widest mb-2 flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full animate-pulse ${
          selectedSupplier.remainingBalance >= 0 ? "bg-red-500" : "bg-green"
        }`} />
        <span className={selectedSupplier.remainingBalance >= 0 ? "text-red-600" : "text-green"}>
          {selectedSupplier.remainingBalance >= 0 ? "الرصيد المتبقي للتاجر (علينا)" : "رصيد مستحق (لنا)"}
        </span>
      </p>

      <h3 className={`text-3xl font-black flex items-baseline gap-2 ${
        selectedSupplier.remainingBalance >= 0 ? "text-red-600" : "text-green"
      }`}>
        {Math.abs(selectedSupplier.remainingBalance).toLocaleString()}
        <span className="text-sm font-bold opacity-60">ج.م</span>
      </h3>
    </div>

    {/* كارت العمليات */}
    <div className="bg-dark p-6 rounded-lg -lg -slate-200 text-white relative overflow-hidden group">
      <div className="relative z-10">
        <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">إجمالي سجل العمليات</p>
        <h3 className="text-3xl font-black flex items-baseline gap-2">
          {operations?.length || 0}
          <span className="text-sm font-bold opacity-40 uppercase">عملية مسجلة</span>
        </h3>
      </div>
      <div className="absolute right-[-10%] bottom-[-20%] opacity-10 group-hover:scale-110 transition-transform">
        <TrendingUp size={120} />
      </div>
    </div>
  </div>
</div>


          {/* merge */}
            <div className=" overflow-y-auto custom-scrollbar bg-white flex-1  rounded-[15px] -sm border border-slate-100 أسيوط المدينه الصناعيه overflow-auto flex flex-col">
  
              <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                <h3 className="font-black text-dark flex items-center gap-2 text-lg uppercase tracking-wide">
                   <History className="text-orange-500" size={18} /> سجل المعاملات 
                </h3>
              </div>
  {operations?.length > 0 ? (
    <table className="w-full text-right border-collapse">
      <thead className="sticky top-0 bg-white -sm z-10">
        <tr className="text-[10px] font-black text-slate-400 uppercase bg-white">
          <th className="p-5">النوع</th>
          <th className="p-5">المبلغ</th>
          <th className="p-5">التاريخ</th>
          <th className="p-5">ملاحظات</th>
          <th className="p-5">الاجراءات</th>

        </tr>
      </thead>

      <tbody className="divide-y divide-slate-50">
        {operations
          .slice()
          
          .reverse()
          .map((t, idx) => (
            <tr key={idx} className="hover:bg-slate-50 transition-colors">

              {/* النوع */}
              <td className="p-5">
                <span className={`flex items-center gap-1 w-fit px-3 py-1 rounded-full text-[10px] font-black uppercase 
                  
                  ${
                    t.type === "payment"
                      ? "bg-emerald-50 text-emerald-600"
                      : t.type === "debt"
                      ? "bg-red-50 text-red-600"
                      : "bg-blue-50 text-blue-600"
                  }
                `}>

                  {t.type === "payment" && <ArrowDownLeft size={10} />}
                  {t.type === "debt" && <ArrowUpRight size={10} />}
                  {t.type === "delivery" && <ArrowUpRight size={10} />}
                  {t.type === "return" && <ArrowUpLeft size={10} />}



                  {t.type === "payment" && "دفعة مسددة"}
                  {t.type === "debt" && "مديونية"}
                  {t.type === "delivery" && "نقلة بضاعة"}
                  {t.type === "return" && "مرتجع قديم"}


                </span>
              </td>

              {/* المبلغ */}
              <td className="p-5 font-black text-dark">
                {t.amount?.toLocaleString()} ج.م
                {t.source === "transaction" && (
                  <div className="text-[10px] text-slate-400">
                    مدفوع: {t.paid?.toLocaleString()}
                  </div>
                )}
                              {t.source == "payment" && (
                  <div className="text-[10px] text-slate-400">
                     {t.paymentMethod?.toLocaleString()=="cash" ? "نقدي" :t.paymentMethod?.toLocaleString()=="wallet"? "محفظه":t.paymentMethod?.toLocaleString()=="work"?"شغل":t.paymentMethod?.toLocaleString()=="mail"? "بريد": "تحويل بنكي" }
                  </div>
                )}

                
              </td>

              {/* التاريخ */}
              <td className="p-5 text-lg text-slate-400 font-medium">
                {new Date(t.date).toLocaleString('ar-EG', {
                  dateStyle: 'short',
                  timeStyle: 'short'
                })}
              </td>

              {/* ملاحظات */}
              <td className="p-5 text-md text-slate-500 italic">
                {t.note =="Updated delivery"? "تحديث نقله" :t.note =="New delivery" ? "نقله جديده" : t.note =="Return delivery" ?"راجع" : t.note|| "---"}
              </td>

<td className="p-5">
  <div className="flex items-center gap-3">

    {t.source === "transaction" && t.type !== "return" && (
      <Eye
        size={20}
        onClick={() => navigate(`/deliveries/print/${t.deliveryId}`)}
        className="text-green cursor-pointer hover:text-orange"
      />
    )}

    {t.source === "transaction" && t.type === "return" && (
      <Eye
        size={20}
        onClick={() => navigate(`/return/details/${t.deliveryId}`)}
        className="text-green cursor-pointer hover:text-orange"
      />
    )}

    {t.source !== "transaction" && (
      <>
        <Edit
          size={20}
          className="text-blue-600 cursor-pointer hover:text-blue-400"
          onClick={() => editPaymentHistory(t)}
        />

        <Trash2
          size={20}
          className="text-red-700 cursor-pointer hover:text-red-500"
          onClick={() =>
            deletePaymentHistory(selectedSupplier._id, t.id)
          }
        />
      </>
    )}

  </div>
</td>



            </tr>
        ))}
      </tbody>
    </table>
  ) : (
    <div className="flex flex-col items-center justify-center h-full text-slate-300 py-20">
      <Info size={48} className="mb-2 opacity-20" />
      <p className="font-bold">لا توجد معاملات مسجلة بعد</p>
    </div>
  )}
          </div>

            {/* payment History */}
            {/* <div className="custom-scrollbar bg-white   rounded-[15px] -sm border border-slate-100 أسيوط المدينه الصناعيه overflow-auto flex flex-col">
              <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                <h3 className="font-black text-dark flex items-center gap-2 text-lg uppercase tracking-wide">
                   <History className="text-orange-500" size={18} /> سجل المعاملات المالية
                </h3>
              </div>
              <div className=" overflow-y-auto">
                {selectedSupplier.paymentHistory?.length > 0 ? (
                  <table className="w-full text-right border-collapse">
                    <thead className="sticky top-0 bg-white -sm z-10">
                      <tr className="text-[10px] font-black text-slate-400 uppercase bg-white">
                        <th className="p-5">النوع</th>
                        <th className="p-5">المبلغ</th>
                        <th className="p-5">التاريخ</th>
                        <th className="p-5">ملاحظات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {selectedSupplier.paymentHistory.slice().reverse().map((t, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition-colors">
                          <td className="p-5">
                            <span className={`flex items-center gap-1 w-fit px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                              t.type === "payment" ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                            }`}>
                              {t.type === "payment" ? <ArrowDownLeft size={10} /> : <ArrowUpRight size={10} />}
                              {t.type === "payment" ? "دفعة مسددة" : "مديونية جديدة"}
                            </span>
                          </td>
                          <td className="p-5 font-black text-dark">{t.amount.toLocaleString()} ج.م</td>
                          <td className="p-5 text-lg text-slate-400 font-medium">
                            {new Date(t.date).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' })}
                          </td>
                          <td className="p-5 text-lg text-slate-500 italic">{t.note || "---"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-slate-300 py-20">
                    <Info size={48} className="mb-2 opacity-20" />
                    <p className="font-bold">لا توجد معاملات مسجلة بعد</p>
                  </div>
                )}
              </div>
            </div> */}

                 {/* Transactions History */}
            {/* <div className="custom-scrollbar bg-white rounded-[15px]   -sm border border-slate-100 أسيوط المدينه الصناعيه overflow-auto flex flex-col">
              <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                <h3 className="font-black text-dark flex items-center gap-2 text-lg uppercase tracking-wide">
                   <History className="text-orange-500" size={18} /> سجل الناقلات 
                </h3>
              </div>
              <div className="أسيوط المدينه الصناعيه overflow-y-auto">
                {selectedSupplier.transactions?.length > 0 ? (
                  <table className="w-full text-right border-collapse">
                    <thead className="sticky top-0 bg-white -sm z-10">
                      <tr className="text-[10px] font-black text-slate-400 uppercase bg-white">
                        <th className="p-5">النوع</th>
                        <th className="p-5"> المبلغ الاجمالي </th>
                        <th className="p-5"> المبلغ المدفوع </th>
                        <th className="p-5"> المبلغ المتبقي </th>
                        <th className="p-5">التاريخ</th>
                        <th className="p-5">ملاحظات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {selectedSupplier.transactions.slice().reverse().map((t, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition-colors">
                          <td className="p-5">
                            <span className="flex items-center gap-1 w-fit px-3 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-50 text-emerald-600" >
                             {t.type}
                            </span>
                          </td>
                          <td className="p-5 font-black text-dark">{t.totalAmount.toLocaleString()} ج.م</td>
                          <td className="p-5 font-black text-dark">{t.paid.toLocaleString()} ج.م</td>
                          <td className="p-5 font-black text-dark">{(t.totalAmount-t.paid).toLocaleString()} ج.م</td>

            
                          <td className="p-5 text-lg text-slate-400 font-medium">
                            {new Date(t.date).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' })}
                          </td>
                          <td className="p-5 text-lg text-slate-500 italic">{t.note || "---"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-slate-300 py-20">
                    <Info size={48} className="mb-2 opacity-20" />
                    <p className="font-bold">لا توجد معاملات مسجلة بعد</p>
                  </div>
                )}
              </div>
            </div> */}

            
          </>
        ) : (
 
 
       <div>
           <div className="flex items-center bg-green/30 rounded-3xl p-3 justify-center font-extrabold text-3xl text-light ">
             {subLoading && <div > جاري تحميل التاجر ...........</div>}
          </div>

         <div>
          {   !subLoading &&       <div className="flex flex-col items-center justify-center h-full bg-white rounded-[15px] border border-dashed border-slate-200 text-slate-400">
            <User size={64} className="mb-4 opacity-10" />
            <p className="text-lg font-bold">اختر تاجر من القائمة لعرض التفاصيل</p>
          </div>}
         </div>
       </div>
        )}
      </div>

      {
showEditModal && (

<div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">

<div className="bg-white rounded-xl w-[500px] p-6">

<h2 className="text-xl font-bold mb-6">
تعديل العملية
</h2>

<div className="space-y-4">

<div>

<label>النوع</label>

<select

className="w-full border rounded-lg p-2"

value={editData.type}

onChange={(e)=>

setEditData({
...editData,
type:e.target.value
})

}

>

<option value="payment">دفعه مسدده</option>

<option value="debt">مديونية</option>

</select>

</div>

<div>

<label>المبلغ</label>

<input

type="number"

className="w-full border rounded-lg p-2"

value={editData.amount}

onChange={(e)=>

setEditData({
...editData,
amount:e.target.value
})

}

/>

</div>

<div>

<label>طريقة الدفع</label>

<select

className="w-full border rounded-lg p-2"

value={editData.paymentMethod}

onChange={(e)=>

setEditData({
...editData,
paymentMethod:e.target.value
})

}

>

<option value="cash">نقدى</option>
<option value="wallet">محفظة</option>
<option value="bank transfer">تحويل بنكى</option>
<option value="work">شغل</option>
<option value="mail">بريد</option>

</select>

</div>

<div>

<label>التاريخ</label>

<input

type="datetime-local"

className="w-full border rounded-lg p-2"

value={editData.date}

onChange={(e)=>

setEditData({
...editData,
date:e.target.value
})

}

/>

</div>

<div>

<label>ملاحظات</label>

<textarea

className="w-full border rounded-lg p-2"

rows={3}

value={editData.note}

onChange={(e)=>

setEditData({
...editData,
note:e.target.value
})

}

/>

</div>

<div className="flex justify-end gap-3 mt-6">

<button

onClick={()=>setShowEditModal(false)}

className="px-5 py-2 rounded-lg bg-gray-200"

>

إلغاء

</button>

<button
  onClick={updatePaymentHistory}
  disabled={editLoading}
  className="px-5 py-2 rounded-lg bg-orange text-white disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[100px]"
>
  {editLoading ? (
    <>
      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
      جاري الحفظ...
    </>
  ) : (
    "حفظ"
  )}
</button>

</div>

</div>

</div>

</div>

)
}
    </div>
  );
};

export default SuppliersList;
