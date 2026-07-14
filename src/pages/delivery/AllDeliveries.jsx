import React, { useState, useEffect } from 'react';
import { Search, Calendar, User, Package, Printer, Scale, Receipt, Loader2, AlertCircle, TrendingUp, Eye, Edit3, Trash2, Box, Info, TrendingDown } from 'lucide-react';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';
import { showAlert } from "../../services/alert";
import { showAlertConfirm } from "../../services/alertConfirm";

const DeliveriesPage = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // جلب القائمة المختصرة للنقلات
  const fetchDeliveries = async () => {
    try {
      setLoading(true);
      const response = await api.get('/delivery');
      const data = response.data.deliveries || [];
      setDeliveries(data);
      if (data.length > 0) {
        fetchFullDeliveryDetails(data[0]._id); // جلب تفاصيل أول نقلة
      }
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء جلب البيانات");
      setLoading(false);
    }
  };

  // جلب تفاصيل نقلة محددة كاملة من الباك إند
  const fetchFullDeliveryDetails = async (id) => {
    try {
      setDetailsLoading(true);
      const response = await api.get(`/delivery/${id}`);
      setSelectedDelivery(response.data.delivery);
      setDetailsLoading(false);
    } catch (err) {
      showAlert({ title: "خطأ", text: "تعذر جلب تفاصيل النقلة", icon: "error" });
      setDetailsLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const handleDelete = async (id) => {
    const confirm = await showAlertConfirm({
      title: "حذف النقلة",
      text: "هل أنت متأكد من حذف هذه النقلة نهائياً؟",
      icon: "warning",
      confirmButtonText: "نعم، احذف",
      cancelButtonText: "تراجع"
    });

    if (confirm.isConfirmed) {
      try {
        await api.delete(`/delivery/${id}`);
        showAlert({ title: "تم الحذف بنجاح", icon: "success" });
        setSelectedDelivery(null);
        fetchDeliveries();
      } catch (err) {
        showAlert({ title: "خطأ", text: "تعذر حذف البيانات", icon: "error" });
      }
    }
  };

  // فلترة القائمة العلوية
  const filteredDeliveries = deliveries.filter(d =>
    d.supplier?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.delveryNumber?.toString().includes(searchTerm)
  );

  return (
    <div className="max-w-[100vw] min-h-screen orange  font-['Cairo'] text-dark overflow-auto" dir="rtl">
      
      {/* 1. رأس الصفحة والبحث */}
      <div className="bg-white border-b border-green/10 static top-0 z-20 shadow-sm">
        <div className="max-w-7xl xl:max-w-[80vw] px-4 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <h2 className="text-2xl font-black text-green flex items-center gap-2">
              <TrendingUp className="text-orange" />
              سجل النقلات
            </h2>
            <div className="relative w-full md:w-96">
              <Search className="absolute right-3 top-3 text-green/40" size={18} />
              <input
                type="text"
                placeholder="بحث برقم النقلة أو اسم التاجر..."
                className="w-full orange  border-none rounded-xl p-3 pr-10 focus:ring-2 focus:ring-orange outline-none transition-all text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* القائمة الأفقية للنقلات */}
          <div className="flex flex-start max-w-[100vw]  overflow-x-auto gap-3 pb-2 no-scrollbar">
            {loading ? (
              <div className="flex gap-3">
                {[1, 2, 3, 4].map(i => <div key={i} className="w-44 h-20 bg-green/5 animate-pulse rounded-xl"></div>)}
              </div>
            ) : filteredDeliveries.map((delivery) => (
              <button
                key={delivery._id}
                onClick={() => fetchFullDeliveryDetails(delivery._id)}
                className={`flex-shrink-0 w-44 p-3 rounded-xl border transition-all text-right shadow-sm ${
                  selectedDelivery?._id === delivery._id
                    ? 'bg-green border-green text-white scale-105 z-10'
                    : 'bg-white border-green/10 hover:border-orange text-dark'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    selectedDelivery?._id === delivery._id ? 'bg-orange text-white' : 'orange  text-green'
                  }`}>
                    #{delivery.delveryNumber}
                  </span>
                  <span className="text-[10px] opacity-60">
                    {delivery.supplier?.name.split(' ')[0]}
                  </span>
                </div>
                <div className="font-black text-sm truncate">
                  {delivery.totalAmount?.toLocaleString()} <small>ج.م</small>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. منطقة عرض التفاصيل */}
      <div className=" mx-auto p-4 md:p-6 pb-20">
        {detailsLoading ? (
           <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="animate-spin text-orange mb-4" size={40} />
              <p className="text-green font-bold">جاري تحميل تفاصيل النقلة...</p>
           </div>
        ) : selectedDelivery ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* الأزرار العلوية والبيانات الأساسية */}
            <div className="bg-white p-6 rounded-2xl border border-green/5 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-orange/10 text-orange text-[10px] font-black px-2 py-1 rounded-full uppercase">بيانات حصرية</span>
                  <span className="text-dark/40 text-xs">ID: {selectedDelivery._id.slice(-6)}</span>
                </div>
                <h1 className="text-3xl font-black text-green">نقلة رقم {selectedDelivery.delveryNumber}</h1>
                <div className="flex flex-wrap items-center gap-4 mt-3">
                  <span className="flex items-center gap-1 text-xs font-bold orange  text-green px-3 py-1.5 rounded-lg">
                    <Calendar size={14} className="text-orange" /> {new Date(selectedDelivery.deliveryDate).toLocaleDateString('ar-EG')}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-bold orange  text-green px-3 py-1.5 rounded-lg">
                    <User size={14} className="text-orange" /> التاجر: {selectedDelivery.supplier?.name}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 w-full md:w-auto">
                  {/* <button onClick={() => navigate(`/deliveries/details/${selectedDelivery._id}`)} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 orange  text-green border border-green/10 hover:bg-green hover:text-white rounded-xl transition-all font-bold">
                  <Eye size={18} /> <span>تفاصيل</span>
                </button> */}
                <button onClick={() => navigate(`/deliveries/print/${selectedDelivery._id}`)} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 orange  text-green border border-green/10 hover:bg-green hover:text-white rounded-xl transition-all font-bold">
                  <Printer size={18} /> <span>طباعة</span>
                </button>
                <button onClick={() => navigate(`/deliveries/edit/${selectedDelivery._id}`)} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 bg-dark text-white hover:bg-green rounded-xl transition-all font-bold shadow-lg shadow-dark/10">
                  <Edit3 size={18} /> <span>تعديل</span>
                </button>
                <button onClick={() => handleDelete(selectedDelivery._id)} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 bg-white text-red-500 border border-red-100 hover:bg-red-500 hover:text-white rounded-xl transition-all font-bold">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>

            {/* بطاقات الحسابات المالية */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <FinanceCard label="إجمالي الفاتورة" value={selectedDelivery.totalAmount} icon={<Receipt />} color="green" />
              <FinanceCard label="المدفوع " value={selectedDelivery.paidAmount} icon={<Scale />} color="orange" />
              <FinanceCard 
                label={selectedDelivery.remainingAmount >= 0 ? "متبقي للتاجر" : "رصيد لنا"} 
                value={Math.abs(selectedDelivery.remainingAmount)} 
                icon={<TrendingUp />} 
                color={selectedDelivery.remainingAmount >= 0 ? "dark" : "green"} 
              />
              <div className="bg-white p-5 rounded-2xl border border-green/5 shadow-sm">
                <p className="text-[10px] font-bold text-green/50 mb-1">عدد الأوزان الكلي</p>
                <div className="flex items-center justify-between">
                   <p className="text-2xl font-black text-green">
                    {selectedDelivery.items.reduce((sum, item) => sum + (item.batches?.length || 0), 0)} <small className="text-xs">وزنة</small>
                   </p>
                   <Box className="text-orange" size={24} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* جدول الأصناف التفصيلي */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-green/5 shadow-sm overflow-hidden">
                <div className="p-4 bg-green/5 border-b border-green/5 flex items-center gap-2">
                  <Package className="text-orange" size={20} />
                  <h3 className="font-black text-green">تفاصيل الشحنة والأصناف</h3>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse">
                    <thead>
                      <tr className="bg-light/50 text-green/60 text-[10px] font-black uppercase tracking-wider">
                        <th className="p-4 border-b border-green/5">#</th>
                        <th className="p-4 border-b border-green/5">الصنف</th>
                        <th className="p-4 border-b border-green/5">الأوزان المسلمة</th>
                        {/* <th className="p-4 border-b border-green/5 text-center">المرتجع (جديد/قديم)</th>
                        <th className="p-4 border-b border-green/5 text-center">صافي الوزن</th> */}
                        <th className="p-4 border-b border-green/5 text-left">إجمالي الصنف</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-green/5">
                      {selectedDelivery.items.map((item, idx) => (
                        <tr key={idx} className="hover:bg-light/30 transition-colors group">
                          {/* 1. الرقم التسلسلي */}
                          <td className="p-4">
                            <span className="w-6 h-6 flex items-center justify-center bg-green/5 text-green text-[10px] font-bold rounded-lg group-hover:bg-orange group-hover:text-white transition-colors">
                              {idx + 1}
                            </span>
                          </td>

                          {/* 2. اسم الصنف */}
                          <td className="p-4">
                            <h4 className="font-black text-green text-sm">{item.item?.name}</h4>
                            <p className="text-[10px] text-orange font-bold mt-0.5">
                              {item.pricePerKg?.toLocaleString()} ج.م
                            </p>
                          </td>

                          {/* 3. الأوزان (الباتشات) */}
                          <td className="p-4">
                            <div className="flex flex-wrap gap-1 max-w-[220px]">
                              {item.batches?.map((batch, bIdx) => (
                                <div key={bIdx} className="px-2 py-0.5 bg-white border border-green/10 rounded-md text-[9px] flex flex-col items-center">
                                  <span className="text-green font-bold">{batch.weight}كجم</span>
                                </div>
                              ))}
                            </div>
                          </td>

                          {/* 4. تفاصيل المرتجع */}
                          {/* <td className="p-4 text-center">
                            <div className="flex flex-col gap-1 items-center">
                              <div className="flex gap-2">
                                <span className="text-[9px] bg-red-50 text-red-500 px-1.5 py-0.5 rounded font-bold" title="مرتجع جديد">
                                  مرتجع: {item.returnWeight || 0}
                                </span>
                                <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-bold" title="مرتجع قديم">
                                  مرتجع قديم: {item.oldReturnWeight || 0}
                                </span>
                              </div>
                              {(item.totalReturnPrice > 0) && (
                                <span className="text-[8px] text-red-600 font-bold">
                                  خصم مرتجع: -{item.totalReturnPrice?.toLocaleString()} ج.م
                                </span>
                              )}
                            </div>
                          </td> */}

                          {/* 5. صافي الوزن والخصم */}
                          {/* <td className="p-4 text-center">
                            <div className="flex flex-col items-center">
                              <span className="text-sm font-black text-dark">
                                {item.totalWeight - ((item.oldReturnWeight || 0) + (item.returnWeight || 0))} <small className="text-[10px]">كجم</small>
                              </span>
                              {item.discount > 0 && (
                                <span className="text-[9px] text-orange font-bold">خصم {item.discount}%</span>
                              )}
                            </div>
                          </td> */}

                          {/* 6. السعر النهائي */}
                          <td className="p-4 text-left">
                            <div className="flex flex-col items-start lg:items-end">
                              <span className="text-sm font-black text-green">
                                {item.totalPrice?.toLocaleString()}
                                <small className="mr-1 text-[10px]">ج.م</small>
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    
                    {/* التذييل */}
                    <tfoot className="bg-green/5 shadow-[inner_0_2px_4px_rgba(0,0,0,0.05)]">
                      <tr className="text-green font-black">
                        <td colSpan="3" className="p-4 text-xs">
                          إجمالي الأصناف: {selectedDelivery.items.length}
                        </td>
                        {/* <td className="p-4 text-center text-[10px]">
                          مرتجع كلي: {selectedDelivery.items.reduce((sum, i) => sum + (i.returnWeight + i.oldReturnWeight || 0), 0)} كجم
                        </td>
                        <td className="p-4 text-center">
                          <span className="text-xs text-orange">
                            صافي الوزن: {selectedDelivery.items.reduce((sum, i) => sum + ((i.totalWeight -(  ((i.oldReturnWeight || 0) + (i.returnWeight || 0)))) || 0), 0)} كجم
                          </span>
                        </td> */}
                        <td className="p-4 text-left text-sm">
                          {(selectedDelivery.totalAmount + selectedDelivery.teaForWorkers).toLocaleString()} ج.م
                        </td>

                      
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* المعلومات الجانبية */}
              <div className="space-y-4">
                <div className="bg-dark p-6 rounded-2xl text-white shadow-xl relative overflow-hidden">
                  <div className="relative z-10">
                    <h4 className="text-xs font-bold text-orange mb-4 flex items-center gap-2">
                       <span className="w-2 h-2 bg-orange rounded-full animate-pulse"></span>
                       تفاصيل إضافية
                    </h4>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center border-b border-white/10 pb-2">
                        <span className="text-xs opacity-70">شاي عمال:</span>
                        <span className="font-black">{selectedDelivery.teaForWorkers} ج.م</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-white/10 pb-2">
                        <span className="text-xs opacity-70">رصيد التاجر قبل النقلة:</span>
                        <span className="font-black">{selectedDelivery.oldBalance?.toLocaleString()} ج.م</span>
                      </div>

                    <div className="flex justify-between items-center border-b border-white/10 pb-2">
                        <span className="text-xs opacity-70"> المتبقي من النقلة</span>
                        <span className="font-black">{selectedDelivery.remainingAmount?.toLocaleString()} ج.م</span>
                      </div>

                      

                    <div className="flex justify-between items-center border-b border-white/10 pb-2">
                        <span className="text-xs opacity-70">رصيد التاجر بعد النقله:</span>
                        <span className="font-black">{(selectedDelivery.oldBalance+selectedDelivery.remainingAmount)?.toLocaleString()} ج.م</span>
                      </div>
                      <div>
                        <span className="text-[10px] opacity-50 block mb-1">ملاحظات:</span>
                        <p className="text-xs italic leading-relaxed text-light/80 bg-white/5 p-3 rounded-xl border border-white/5">
                          {selectedDelivery.notes || "لا يوجد ملاحظات مسجلة لهذه النقلة."}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="absolute -bottom-4 -right-4 text-white/5 rotate-12">
                    <Package size={120} />
                  </div>
                </div>

                {/* إضافة هذا القسم بجانب الملاحظات أو أسفل جدول الأصناف */}
<div className="bg-white p-6 rounded-2xl border border-green/5 shadow-sm">
  <h4 className="text-xs font-black text-green/50 mb-4 uppercase tracking-wider flex items-center gap-2">
    <Receipt size={16} className="text-orange" />
    تحليل الدفعات الصادرة
  </h4>
  
  <div className="grid grid-cols-2 gap-3">
    {selectedDelivery.payment && selectedDelivery.payment.length > 0 ? (
      selectedDelivery.payment.map((pay, pIdx) => (
        <div key={pIdx} className="bg-light/50 p-3 rounded-xl border border-green/5 flex flex-col">
          <div className="flex justify-between items-start mb-1">
            <span className="text-[10px] font-bold text-green/60">
              {pay.paymentMethod === 'cash' ? 'نقدي' : 
               pay.paymentMethod === 'bank' ? 'تحويل بنكي' : 
               pay.paymentMethod === 'instapay' ? 'إنستا باي' : 
               pay.paymentMethod === 'wallet' ? 'محفظة إلكترونية' :pay.paymentMethod === 'mail'?"بريد":pay.paymentMethod === 'work'?"شغل":  pay.paymentMethod}
            </span>
            <div className={`w-2 h-2 rounded-full ${
              pay.paymentMethod === 'cash' ? 'bg-green' : 'bg-orange'
            }`}></div>
          </div>
          <p className="font-black text-green text-sm">
            {pay.paidAmount?.toLocaleString()} <small className="text-[10px]">ج.م</small>
          </p>
        </div>
      ))
    ) : (
      <p className="col-span-2 text-center text-[10px] text-green/40 py-4 italic">
        لا توجد دفعات مسجلة
      </p>
    )}
  </div>

  {/* إجمالي المدفوع التحليلي */}
  <div className="mt-4 pt-4 border-t border-green/5 flex justify-between items-center">
    <span className="text-xs font-bold text-green">إجمالي ما تم دفعه:</span>
    <span className="text-lg font-black text-orange">
      {selectedDelivery.paidAmount?.toLocaleString()} ج.م
    </span>
  </div>
</div>

                {/* الموظف المسؤول */}
                <div className="bg-white p-4 rounded-2xl border border-green/5 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 orange  rounded-xl flex items-center justify-center text-green">
                    <User size={24} />
                  </div>
                  <div>
                    <p className="text-[10px] text-green/40 font-bold uppercase">الموظف المستلم</p>
                    <p className="text-sm font-black text-green">{selectedDelivery.receivedBy?.username || "غير محدد"}</p>
                    <p className="text-[10px] text-green/60">{selectedDelivery.receivedBy?.email}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-green/5 rounded-full flex items-center justify-center mb-4">
               <Package size={40} className="text-green/20" />
            </div>
            <p className="text-green/40 font-bold">لم يتم العثور على أي بيانات.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// مكون بطاقة مالية صغير
const FinanceCard = ({ label, value, icon, color }) => {
  const themes = {
    green: "bg-green text-white",
    orange: "bg-orange text-white",
    dark: "bg-dark text-white",
    light: "bg-white text-green border-green/10"
  };

  return (
    <div className={`p-5 rounded-2xl shadow-sm transition-transform hover:scale-[1.02] ${themes[color] || themes.light}`}>
      <div className="flex justify-between items-start mb-2">
        <p className="text-[10px] font-black opacity-80 uppercase tracking-wider">{label}</p>
        <div className="opacity-40">{icon}</div>
      </div>
      <p className="text-2xl font-black">{value?.toLocaleString()} <small className="text-xs">ج.م</small></p>
    </div>
  );
};

export default DeliveriesPage;