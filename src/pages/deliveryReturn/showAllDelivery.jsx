import React, { useState, useEffect } from 'react';
import { 
  Search, Calendar, User, Package, Printer, 
  Receipt, Loader2, Edit3, Trash2, Box, 
  RotateCcw, History, AlertCircle, TrendingDown, Info
} from 'lucide-react';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';
import { showAlert } from "../../services/alert";
import { showAlertConfirm } from "../../services/alertConfirm";

const ReturnDeliveriesPage = () => {
  const [returns, setReturns] = useState([]);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const navigate = useNavigate();

  // 1. جلب قائمة المرتجعات المختصرة
  const fetchReturns = async () => {
    try {
      setLoading(true);
      const response = await api.get('/ReturnDelivery/getAllReturnDeliveriesALL'); 
      const data = response.data.data || [];
      setReturns(data);
      if (data.length > 0) {
        fetchFullReturnDetails(data[0]._id);
      }
      setLoading(false);
    } catch (err) {
      showAlert({ title: "خطأ", text: "تعذر جلب بيانات المرتجعات", icon: "error" });
      setLoading(false);
    }
  };

  // 2. جلب تفاصيل مرتجع محدد بالـ ID
  const fetchFullReturnDetails = async (id) => {
    try {
      setDetailsLoading(true);
      const response = await api.get(`/ReturnDelivery/${id}`);
      setSelectedReturn(response.data.data);
      setDetailsLoading(false);
    } catch (err) {
      showAlert({ title: "خطأ", text: "تعذر جلب تفاصيل المرتجع", icon: "error" });
      setDetailsLoading(false);
    }
  };

  useEffect(() => {
    fetchReturns();
  }, []);

  // 3. حذف المرتجع
  const handleDelete = async (id) => {
    const confirm = await showAlertConfirm({
      title: "حذف المرتجع",
      text: "سيتم حذف المرتجع وإعادة رصيد التاجر كما كان، هل أنت متأكد؟",
      icon: "warning",
      confirmButtonText: "نعم، احذف",
      cancelButtonText: "تراجع"
    });

    if (confirm.isConfirmed) {
      try {
        await api.delete(`/ReturnDelivery/${id}`);
        showAlert({ title: "تم الحذف بنجاح", icon: "success" });
        setSelectedReturn(null);
        fetchReturns();
      } catch (err) {
        showAlert({ title: "خطأ", text: err.response?.data?.message || "تعذر الحذف", icon: "error" });
      }
    }
  };

  // فلترة القائمة العلوية
  const filteredReturns = returns.filter(r =>
    r.supplier?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r._id.slice(-6).includes(searchTerm)
  );

  return (
    <div className="max-w-[100vw] min-h-screen bg-[#fcfcfc] font-['Cairo'] text-dark" dir="rtl">
      
      {/* رأس الصفحة والبحث */}
      <div className="bg-white border-b border-red-100 static top-0 z-20 shadow-sm">
        <div className="mx-auto px-4 py-4 max-w-7xl xl:max-w-[80vw] ">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <h2 className="text-2xl font-black text-red-600 flex items-center gap-2">
              <RotateCcw className="text-orange" />
              سجل المرتجعات 
            </h2>
            <div className="relative w-full md:w-96">
              <Search className="absolute right-3 top-3 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="بحث باسم التاجر  ..."
                className="w-full bg-gray-50 border-none rounded-xl p-3 pr-10 focus:ring-2 focus:ring-orange outline-none transition-all text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* القائمة الأفقية للمرتجعات */}
          <div className="flex overflow-x-auto gap-3 pb-2 no-scrollbar">
            {loading ? (
              <div className="flex gap-3">
                {[1, 2, 3, 4].map(i => <div key={i} className="w-44 h-20 bg-gray-100 animate-pulse rounded-xl"></div>)}
              </div>
            ) : filteredReturns.map((item) => (
              <button
                key={item._id}
                onClick={() => fetchFullReturnDetails(item._id)}
                className={`flex-shrink-0 w-44 p-3 rounded-xl border transition-all text-right shadow-sm ${
                  selectedReturn?._id === item._id
                    ? 'bg-dark -600 border-dark -600 text-white scale-105 z-10'
                    : 'bg-white border-gray-100 hover:border-red-400 text-dark'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    selectedReturn?._id === item._id ? 'bg-orange text-white' : 'bg-red-50 text-red-600'
                  }`}>
                                    <div className="font-black flex justify-between text-sm truncate">
                    <span>رقم المرتجع</span>
                </div>
                    #{item?.delveryNumber}
                  </span>
                  <span className="text-[10px] opacity-60 truncate">
                                                        <div className="font-black flex justify-between text-sm truncate">
                    <span>  التاجر</span>
                </div>
                    {item.supplier?.name.split(' ')[0]}
                  </span>
                </div>
                {/* <div className="font-black flex justify-between text-sm truncate">
                    <span>قيمه المرتجع</span>
                 <span> {item.totalAmount?.toLocaleString()} <small>ج.م</small></span>
                </div> */}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* منطقة عرض التفاصيل */}
      <div className="mx-auto p-4 md:p-6 pb-20">
        {detailsLoading ? (
           <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="animate-spin text-orange mb-4" size={40} />
              <p className="text-gray-500 font-bold">جاري تحميل بيانات المرتجع...</p>
           </div>
        ) : selectedReturn ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* الأزرار والبيانات الأساسية */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-red-100 text-red-600 text-[10px] font-black px-2 py-1 rounded-full uppercase"> مرتجع</span>
                  <span className="text-gray-400 text-xs">تاريخ الإنشاء: {new Date(selectedReturn.createdAt).toLocaleDateString('ar-EG')}</span>
                </div>
                <h1 className="text-3xl font-black text-dark">مرتجع التاجر: {selectedReturn.supplier?.name}</h1>
                <div className="flex flex-wrap items-center gap-4 mt-3">
                  <span className="flex items-center gap-1 text-xs font-bold bg-gray-50 text-gray-600 px-3 py-1.5 rounded-lg">
                    <Calendar size={14} className="text-orange" /> {new Date(selectedReturn.deliveryDate).toLocaleDateString('ar-EG')}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-bold bg-gray-50 text-gray-600 px-3 py-1.5 rounded-lg">
                    <User size={14} className="text-orange" /> المستلم: {selectedReturn.receivedBy?.username}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 w-full md:w-auto">
                <button 
                  onClick={() => navigate(`/return/print/${selectedReturn._id}`)} 
                  className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 rounded-xl transition-all font-bold"
                >
                  <Printer size={18} /> <span>طباعة</span>
                </button>
                <button 
                  onClick={() => navigate(`/return/edit/${selectedReturn._id}`)} 
                  className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 bg-dark text-white hover:bg-gray-800 rounded-xl transition-all font-bold shadow-lg shadow-dark/10"
                >
                  <Edit3 size={18} /> <span>تعديل</span>
                </button>
                <button 
                  onClick={() => handleDelete(selectedReturn._id)} 
                  className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 bg-white text-red-500 border border-red-100 hover:bg-red-500 hover:text-white rounded-xl transition-all font-bold"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>

            {/* بطاقات مالية سريعة */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <FinanceCard label="إجمالي قيمة المرتجع" value={selectedReturn.totalAmount} icon={<Receipt />} color="dark" />
              <FinanceCard 
                label="إجمالي وزن المرتجع" 
                value={selectedReturn.items.reduce((sum, item) => sum + (item.totalReturnWeight || 0), 0)} 
                icon={<ScaleIcon />} 
                color="dark" 
                unit="كجم"
              />
              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                <p className="text-[10px] font-bold text-gray-400 mb-1">عدد الأصناف المرتجعة</p>
                <div className="flex items-center justify-between">
                   <p className="text-2xl font-black text-dark">
                    {selectedReturn.items.length} <small className="text-xs">صنف</small>
                   </p>
                   <Box className="text-red-400" size={24} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* جدول الأصناف المرتجعة */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-4 bg-red-50/50 border-b border-red-100 flex items-center gap-2">
                  <Package className="text-red-600" size={20} />
                  <h3 className="font-black text-dark">تفاصيل الأصناف المرتجعة</h3>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse">
                    <thead>
                      <tr className="bg-gray-50 text-gray-500 text-[10px] font-black uppercase tracking-wider">
                        <th className="p-4 border-b border-gray-100 text-center">#</th>
                        <th className="p-4 border-b border-gray-100">الصنف  </th>
                        <th className="p-4 border-b border-gray-100">الأوزان</th>
                        <th className="p-4 border-b border-gray-100 text-left">الإجمالي</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {selectedReturn.items.map((item, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/50 transition-colors group">
                          <td className="p-4 text-center">
                            <span className="w-6 h-6 inline-flex items-center justify-center bg-gray-100 text-gray-500 text-[10px] font-bold rounded-lg group-hover:bg-red-500 group-hover:text-white transition-colors">
                              {idx + 1}
                            </span>
                          </td>
                          <td className="p-4">
                            <h4 className="font-black text-dark text-sm">{item.item?.name}</h4>
                            {/* <p className="text-[10px] text-red-500 font-bold mt-0.5 flex items-center gap-1">
                              <Info size={10}/> سبب المرتجع: {item.reasonForReturn}
                            </p> */}
                          </td>
                          <td className="p-4">
                            <div className="flex flex-wrap gap-1 max-w-[200px]">
                              {item.batches?.map((batch, bIdx) => (
                                <div key={bIdx} className="px-2 py-0.5 bg-white border border-gray-200 rounded-md text-[9px] flex flex-col items-center">
                                  <span className="text-dark font-bold">{batch.weight} كجم</span>

                                </div>
                              ))}
                            </div>
                            <div className="mt-2 text-[10px] font-bold text-gray-400">
                               إجمالي الوزن: {item.totalReturnWeight} كجم
                            </div>
                          </td>
                          <td className="p-4 text-left">
                            <div className="flex flex-col items-start lg:items-end">
                              <span className="text-sm font-black text-red-600">
                                {item.totalReturnPrice?.toLocaleString()}
                                <small className="mr-1 text-[10px]">ج.م</small>
                              </span>
                              <span className="text-[9px] text-gray-400 font-bold">
                                سعر الكيلو: {item.pricePerKg}
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50/80">
                      <tr className="text-dark font-black">
                        <td colSpan="2" className="p-4 text-xs">الإجمالي الكلي للمرتجع</td>
                        <td className="p-4 text-center text-xs">
                          {selectedReturn.items.reduce((sum, i) => sum + (i.totalReturnWeight || 0), 0)} كجم
                        </td>
                        <td className="p-4 text-left text-sm text-red-600">
                          {selectedReturn.totalAmount?.toLocaleString()} ج.م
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
                       <History size={16} /> ملاحظات ال
                    </h4>
                    <p className="text-xs italic leading-relaxed text-gray-300 bg-white/5 p-4 rounded-xl border border-white/10">
                      {selectedReturn.notes || "لا توجد ملاحظات إضافية لهذا المرتجع."}
                    </p>
                    
                    <div className="mt-6 pt-6 border-t border-white/10">
                        {/* <div className="flex justify-between items-center mb-2">
                            <span className="text-xs opacity-60">رقم المرجع:</span>
                            <span className="text-xs ">{selectedReturn._id}</span>
                        </div> */}
                        <div className="flex justify-between items-center">
                            <span className="text-xs opacity-60">تاريخ المرتجع:</span>
                            <span className="text-xs">{new Date(selectedReturn.createdAt).toLocaleString('ar-EG')}</span>
                        </div>
                    </div>
                  </div>
                  <div className="absolute -bottom-4 -right-4 text-white/5 rotate-12">
                    <RotateCcw size={120} />
                  </div>
                </div>

                {/* بطاقة التاجر */}
                <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 bg-dark 50 rounded-xl flex items-center justify-center text-white">
                    <User size={24} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase">التاجر المعني</p>
                    <p className="text-sm font-black text-dark">{selectedReturn.supplier?.name || "غير محدد"}</p>
                    <p className="text-[10px] text-orange font-bold">تم تعديل رصيد التاجر تلقائياً</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
               <RotateCcw size={40} className="text-gray-200" />
            </div>
            <p className="text-gray-400 font-bold">يرجى اختيار مرتجع من القائمة بالأعلى لعرض تفاصيله.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// مكون بطاقة مالية
const FinanceCard = ({ label, value, icon, color, unit = "ج.م" }) => {
  const themes = {
    red: "bg-red-600 text-white",
    orange: "bg-orange text-white",
    dark: "bg-dark text-white",
  };

  return (
    <div className={`p-5 rounded-2xl shadow-sm transition-transform hover:scale-[1.02] ${themes[color]}`}>
      <div className="flex justify-between items-start mb-2">
        <p className="text-[10px] font-black opacity-80 uppercase tracking-wider">{label}</p>
        <div className="opacity-40">{icon}</div>
      </div>
      <p className="text-2xl font-black">{value?.toLocaleString()} <small className="text-xs">{unit}</small></p>
    </div>
  );
};

const ScaleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h18"/></svg>
);

export default ReturnDeliveriesPage;