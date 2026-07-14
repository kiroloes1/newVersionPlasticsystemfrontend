import React, { useEffect, useState } from "react";
import { showAlert } from "../../services/alert";
import { showAlertConfirm } from "../../services/alertConfirm";
import api from "../../services/api";
import { Search, User, CreditCard, Send, History, ArrowUpRight, ArrowDownLeft, Wallet, Landmark, Banknote, Smartphone, WorkflowIcon, Mail } from "lucide-react";

const SupplierBalanceAutocomplete = () => {
  const [search, setSearch] = useState("");
  const [allSuppliers, setAllSuppliers] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [supplier, setSupplier] = useState(null);
const [selectedSupplierId, setSelectedSupplierId] = useState(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash"); // الافتراضي عمل
  const [transactionType, setTransactionType] = useState("debt");
  const [loading, setLoading] = useState(false);
   const [subLoading,setSubLoading]=useState(false);
const [date, setDate] = useState(
  new Date().toLocaleString("sv-SE", {
    timeZone: "Africa/Cairo",
  }).slice(0, 16)
);


  const fetchSuppliers = async () => {
    try {
      const res = await api.get("/suppliers/getAllSuppliersToDelivery ");
      setAllSuppliers(res.data.data);
    } catch (err) {
      showAlert({ title: "فشل في تحميل الموردين", icon: "error" });
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleInputChange = (value) => {
    setSearch(value);
    if (value.trim() === "") {
      setSuggestions([]);
    } else {
      const filtered = allSuppliers.filter((s) =>
        s.name.toLowerCase().includes(value.toLowerCase())
      );
      setSuggestions(filtered);
    }
  };

const handleSelectSupplier = async (s) => {

  try {
    
setSubLoading(true)
    setSelectedSupplierId(s._id);

    setSearch(s.name);

    setSuggestions([]);

    const res = await api.get(`/suppliers/${s._id}`);

    setSupplier(res.data.data);

  } catch (err) {

    showAlert({
      title: "فشل تحميل بيانات المورد",
      icon: "error"
    });

  }finally{
     setSubLoading(false);
  }
};

  const handleTransaction = async () => {
    if (!amount || Number(amount) <= 0) return showAlert({ title: "أدخل مبلغاً صحيحاً", icon: "error" });
    if (!supplier) return showAlert({ title: "يرجى اختيار تاجر أولاً", icon: "error" });
    if (!paymentMethod) return showAlert({ title: "يرجى اختيار طريقة الدفع", icon: "error" });

    const confirmed = await showAlertConfirm({
      title: transactionType === "debt" ? "إضافة مديونية؟" : "تسجيل دفع؟",
      text: `المبلغ: ${amount} ج.م للتاجر: ${supplier.name} عبر ${paymentMethod === 'cash' ? 'نقدي' : paymentMethod === 'wallet' ? 'محفظة' : paymentMethod === 'bank transfer' ? 'تحويل بنكي':paymentMethod=="mail"?"بريد" :"تحويل ك شغل"}`,
      icon: "question"
    });

    if (!confirmed.isConfirmed) return;

    try {
      setLoading(true);
      const endpoint = transactionType === "debt" ? "addDebt" : "paySupplier";
      
      await api.patch(`/suppliers/${endpoint}/${supplier._id}`, {
        amount: Number(amount),
        note,
        paymentMethod,
        date: new Date(date)
      });
      
      showAlert({ title: "تمت العملية بنجاح", icon: "success" });

      const updatedSupplier = await api.get(`/suppliers/${supplier._id}`);
      setSupplier(updatedSupplier.data.data);
      fetchSuppliers();

      setAmount("");
      setNote("");
      setDate(new Date().toISOString().slice(0, 16));
    } catch (err) {
      showAlert({ title: err.response?.data?.message || "خطأ", icon: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="font-['cairo'] max-w-[100vw] min-h-[85vh] bg-[#F8FAFC] p-4 lg:p-8 " dir="rtl">
      <div className=" mx-auto flex flex-col gap-8">
        
        {/* البحث */}
        <div className="relative group">
          <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400 group-focus-within:text-orange-500 transition-colors" />
          </div>
          <input
            type="text"
            placeholder="ابحث عن اسم التاجر لبدء العملية..."
            value={search}
            onChange={(e) => handleInputChange(e.target.value)}
            className="w-full pr-12 pl-4 py-5 bg-white border border-slate-200 rounded-[10px] shadow-sm outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all text-lg font-bold text-[#0F172A]"
          />
          
          {suggestions.length > 0 && (
            <div className="absolute z-20 w-full mt-2 bg-white border border-slate-100 rounded-2xl max-h-60 overflow-y-auto shadow-xl">
              {suggestions.map((s) => (
                <div
                  key={s._id}
                  onClick={() => handleSelectSupplier(s)}
                  className="flex items-center justify-between p-4 hover:bg-green  -50 cursor-pointer transition-colors border-b border-slate-50 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-dark text-light rounded-xl flex items-center justify-center font-bold">
                      {s.name[0]}
                    </div>
                    <span className="font-bold text-dark">{s.name}</span>
                  </div>
                  <span className="text-xs font-black text-orange-600 bg-green  -50 px-3 py-1 rounded-lg">
                    رصيد: {s.remainingBalance?.toLocaleString()} ج.م
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* كارت التاجر */}
          <div className="lg:col-span-4">
            {supplier && !subLoading ? (
              <div className="bg-dark rounded-[10px] p-8 text-light shadow-xl relative overflow-auto h-full">
                <div className="relative z-10">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-16 h-16 bg-green  -500 rounded-2xl flex items-center justify-center">
                      <User size={32} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black">{supplier.name}</h2>
                      <p className="text-orange-400 text-lg font-bold">حساب مورد</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                      <p className="text-xs font-bold text-slate-400 mb-2">إجمالي المديونية الحالية</p>
                      <div className="flex items-end gap-2">
                        <span className="text-4xl font-black text-orange-500">{supplier.remainingBalance?.toLocaleString()}</span>
                        <span className="text-lg opacity-60 mb-1">ج.م</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-center">
                        <p className="text-md text-slate-400 font-bold mb-1">الهاتف</p>
                        <p className="text-lg font-black">{supplier.phone || "---"}</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-center">
                        <p className="text-md text-slate-400 font-bold mb-1">العمليات</p>
                        <p className="text-lg font-black">{supplier.paymentHistory?.length || 0}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : !subLoading  ? (
              <div className="bg-white border-2 border-dashed border-slate-200 rounded-[10px] p-8 h-full flex flex-col items-center justify-center text-slate-400 min-h-[300px]">
                <Wallet size={64} className="mb-4 opacity-10" />
                <p className="font-bold text-center">اختر تاجراً لعرض التفاصيل</p>
              </div>
            ) :

             <div className="bg-white border-2 border-dashed border-slate-200 rounded-[10px] p-8 h-full flex flex-col items-center justify-center text-slate-400 min-h-[300px]">
                <Wallet size={64} className="mb-4 opacity-10" />
                <p className="font-bold text-center">جاري تحميل بيانات التاجر ...............</p>
              </div>
            
            }
          </div>

          {/* نموذج العملية */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="bg-white rounded-[10px] p-8 shadow-sm border border-slate-100">
              <h3 className="text-lg font-black text-dark mb-6 flex items-center gap-2">
                <CreditCard className="text-orange-500" /> تنفيذ معاملة مالية
              </h3>

              <div className="space-y-6">
                {/* نوع العملية */}
                <div className="flex bg-slate-50 p-1 rounded-2xl">
                  <button
                    onClick={() => setTransactionType("debt")}
                    className={`flex-1 py-3 rounded-xl font-black text-lg transition-all ${transactionType === "debt" ? "bg-dark text-white shadow-lg" : "text-slate-400"}`}
                  >
                    إضافة مديونية (+)
                  </button>
                  <button
                    onClick={() => setTransactionType("payment")}
                    className={`flex-1 py-3 rounded-xl font-black text-lg transition-all ${transactionType === "payment" ? "bg-green  -600 text-white shadow-lg" : "text-slate-400"}`}
                  >
                    تسجيل دفع (-)
                  </button>
                </div>

                {/* طريقة الدفع (إضافة جديدة لتوافق الباك إند) */}
                <div>
                  <label className="text-md font-black text-slate-400 uppercase pr-2 mb-3 block">طريقة الدفع</label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'cash', label: 'نقدي', icon: <Banknote size={18}/> },
                      { id: 'bank transfer', label: 'بنكي', icon: <Landmark size={18}/> },
                      { id: 'wallet', label: 'محفظة', icon: <Smartphone size={18}/> },
                      { id: 'work', label: 'شغل', icon: <WorkflowIcon size={18}/> },
                      { id: 'mail', label: 'بريد', icon: <Mail size={18}/> },


                    ].map((method) => (
                      <button
                        key={method.id}
                        onClick={() => setPaymentMethod(method.id)}
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${paymentMethod === method.id ? 'border-orange-500 bg-green  -50 text-orange-600' : 'border-slate-100 text-slate-400'}`}
                      >
                        {method.icon}
                        <span className="text-xs font-bold">{method.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-md font-black text-slate-400 uppercase pr-2 mb-2 block">المبلغ</label>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl focus:border-orange-500 outline-none font-black text-lg"
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <label className="text-md font-black text-slate-400 uppercase pr-2 mb-2 block">ملاحظات</label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl focus:border-orange-500 outline-none font-bold"
                      placeholder="بيان العملية..."
                    />
                  </div>

                  <div>
  <label className="text-md font-black text-slate-400 uppercase pr-2 mb-2 block">
    التاريخ والوقت
  </label>

  <input
    type="datetime-local"
    value={date}
    onChange={(e) => setDate(e.target.value)}
    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl focus:border-orange-500 outline-none font-bold"
  />
</div>
                </div>

                <button
                  disabled={loading}
                  onClick={handleTransaction}
                  className={`w-full py-5 rounded-[10px] font-black text-white transition-all flex items-center justify-center gap-3 shadow-lg ${transactionType === 'debt' ? 'bg-dark hover:bg-slate-800' : 'bg-green  -600 hover:bg-green  -700'}`}
                >
                  {loading ? "جاري المعالجة..." : (
                    <>
                      <Send size={20} />
                      <span>تأكيد وتسجيل العملية</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* سجل العمليات */}
            {supplier && (
              <div className="bg-white rounded-[10px] p-6 shadow-sm border border-slate-100">
                <h4 className="font-black text-slate-400 text-[11px] uppercase mb-4 flex items-center gap-2">
                  <History size={14} /> سجل العمليات الأخير
                </h4>
                <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                  {supplier.paymentHistory?.slice().reverse().map((t, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${t.type === "debt" ? "bg-red-50 text-red-500" : "bg-green-50 text-green-600"}`}>
                          {t.type === "debt" ? <ArrowUpRight size={16} /> : <ArrowDownLeft size={16} />}
                        </div>
                        <div>
                          <p className="text-lg font-black text-dark">{t.amount.toLocaleString()} ج.م</p>
                          <p className="text-md text-slate-400 font-bold">{t.paymentMethod =="work" ? "شغل" :t.paymentMethod =="cash" ? 'نقدي' : t.paymentMethod =="bank transfer" ?  " تحويل بنكي  " : t.paymentMethod=="mail"?"بريد":  "محفظه  "  } - {t.note || "بدون ملاحظات"}</p>
                        </div>
                      </div>
                      <div className="text-left">
                        <p className="text-md  font-bold text-slate-400">{new Date(t.date).toLocaleString('ar-EG', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit'
})}</p>
                        <p className={`text-md font-black ${t.type === 'debt' ? 'text-red-400' : 'text-green-500'}`}>
                          {t.type === "debt" ? "زيادة دين" : "سداد مبلغ"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupplierBalanceAutocomplete;