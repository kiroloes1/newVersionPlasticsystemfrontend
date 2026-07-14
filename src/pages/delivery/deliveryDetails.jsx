import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, Package, ArrowRight, Printer, Edit3, Truck, CreditCard, Scale, Receipt, Info, User } from 'lucide-react';
import api from '../../services/api'; 

const DeliveryDetailsPage = () => {
  const { id } = useParams(); 
  const navigate = useNavigate();
  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDeliveryDetails = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/delivery/${id}`);
        setDelivery(response.data.delivery); 
      } catch (error) {
        console.error("Error fetching delivery:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchDeliveryDetails();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-light">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange"></div>
    </div>
  );

  if (!delivery) return <div className="text-center p-20 font-bold text-dark font-['Cairo']">لم يتم العثور على بيانات النقلة.</div>;

  return (
    <div className="min-h-screen  font-['Cairo'] pb-10 text-right" dir="rtl">
      
      {/* Top Navigation */}
      <div className="bg-white border-b border-dark/10 sticky top-0 z-10 p-4">
        <div className=" mx-auto flex justify-between items-center">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-dark/60 hover:text-dark transition-colors font-bold text-sm">
            <ArrowRight size={20} /> رجوع للسجل
          </button>
          <div className="flex gap-2">
            <button onClick={()=> navigate(`/deliveries/print/${id}`)} className="p-2 text-dark/40 hover:bg-light rounded-lg transition-all"><Printer size={20} /></button>
            <button onClick={() => navigate(`/deliveries/edit/${id}`)} className="p-2 text-green hover:bg-green/10 rounded-lg transition-all"><Edit3 size={20} /></button>
          </div>
        </div>
      </div>

      <main className=" mx-auto p-4 md:p-8">
        
        {/* Header Section */}
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-dark/5 shadow-sm mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-green/10 text-green text-[10px] font-black rounded-full uppercase tracking-widest flex items-center gap-1">
                <Truck size={12} /> تفاصيل الناقلة
              </span>
              <span className="px-3 py-1 bg-orange/10 text-orange text-[10px] font-black rounded-full uppercase tracking-widest">
                {delivery.supplier.name}
              </span>
              <span className="text-dark/40 text-xs font-bold">#{delivery.delveryNumber}</span>
            </div>
            <h1 className="text-3xl font-black text-dark mb-2">بيان نقلة للأصناف</h1>
            <div className="flex items-center gap-1 text-dark/60 text-sm font-bold">
              <Calendar size={16} className="text-green"/> تاريخ النقلة: {new Date(delivery.deliveryDate).toLocaleDateString('ar-EG')}
            </div>
          </div>
          
          <div className="bg-dark p-6 rounded-2xl w-full md:w-auto text-center min-w-[240px] shadow-xl shadow-dark/20">
            <p className="text-[10px] opacity-70 font-black mb-1 uppercase tracking-wider text-light">صافي قيمة الناقلة</p>
            <div className="flex items-center justify-center gap-1">
              <p className="text-3xl font-black text-orange">{delivery.totalAmount?.toLocaleString()}</p>
              <small className="text-xs text-light/50 font-bold self-end mb-1 mr-1">ج.م</small>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Table Area (2/3) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl border border-dark/5 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-light font-black text-dark flex items-center gap-2 italic /30">
                <Package className="text-orange" size={18} /> تفاصيل الأصناف والأوزان
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="/50 text-dark/40 text-[10px] font-black uppercase tracking-wider">
                      <th className="p-4">الصنف</th>
                      <th className="p-4">الأوزان المسلمة</th>
                      <th className="p-4 text-center">المرتجع (جديد/قديم)</th>
                      <th className="p-4 text-center">صافي الوزن</th>
                      <th className="p-4 text-left">الإجمالي</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light">
                    {delivery.items?.map((item, idx) => (
                      <tr key={idx} className="hover:bg-light/20 transition-colors align-top group">
                        <td className="p-4">
                          <div className="font-black text-dark text-sm">{item.item?.name}</div>
                          <div className="text-[10px] text-orange font-bold mt-1">{item.pricePerKg} ج.م / كجم</div>
                        </td>
                        <td className="p-4">
                          <div className="flex flex-wrap gap-1 max-w-[180px]">
                            {item.batches?.map((batch, bIdx) => (
                              <span key={bIdx} className="px-2 py-0.5 bg-white border border-dark/10 rounded text-[10px] font-bold text-dark/70">
                                {batch.weight}ك
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex flex-col gap-1 items-center">
                            <div className="flex gap-1">
                              <span className="text-[9px] bg-orange/5 text-orange px-1.5 rounded font-bold" title="جديد">ج: {item.returnWeight || 0}</span>
                              <span className="text-[9px] bg-dark/5 text-dark/60 px-1.5 rounded font-bold" title="قديم">ق: {item.oldReturnWeight || 0}</span>
                            </div>
                            {item.totalReturnPrice > 0 && (
                              <span className="text-[9px] text-orange font-bold">-{item.totalReturnPrice} ج.م</span>
                            )}
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <span className="text-sm font-black text-dark">{item.totalWeight} <small className="text-[10px] opacity-50">كجم</small></span>
                          {item.discount > 0 && <div className="text-[9px] text-green font-bold">خصم {item.discount}%</div>}
                        </td>
                        <td className="p-4 text-left">
                          <span className="text-sm font-black text-dark">{item.totalPrice?.toLocaleString()} <small className="text-[10px]">ج.م</small></span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-light/50 font-black text-dark/70">
                    <tr>
                      <td colSpan="2" className="p-4 text-xs italic opacity-60">إجمالي كميات النقلة</td>
                      <td className="p-4 text-center text-[10px] text-orange">
                        {delivery.items.reduce((sum, i) => sum + (i.returnWeight + i.oldReturnWeight || 0), 0)} كجم مرتجع
                      </td>
                      <td className="p-4 text-center text-xs text-green">
                        {delivery.items.reduce((sum, i) => sum + (i.totalWeight || 0), 0)} كجم صافي
                      </td>
                      <td className="p-4 text-left text-sm text-dark font-black">
                                  {(delivery.totalAmount + delivery.teaForWorkers).toLocaleString()} ج.م
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* تفاصيل الملاحظات */}
            <div className="bg-white p-6 rounded-3xl border border-dark/5 shadow-sm flex items-start gap-4">
               <div className="w-10 h-10 bg-light rounded-2xl flex items-center justify-center text-dark/40 shrink-0">
                  <Info size={20} />
               </div>
               <div>
                  <h4 className="text-xs font-black text-dark/40 uppercase mb-1">ملاحظات البيان</h4>
                  <p className="text-sm font-bold text-dark/70 leading-relaxed">{delivery.notes || "لا توجد ملاحظات إضافية لهذه النقلة"}</p>
               </div>
            </div>
          </div>

          {/* Side Info (1/3) */}
          <div className="space-y-6">
            
            {/* الدفع والحساب المالي */}
            <div className="bg-white p-6 rounded-3xl border border-dark/5 shadow-sm space-y-5">
              <h3 className="text-xs font-black text-dark/40 uppercase tracking-widest border-b border-light pb-3 flex items-center gap-2">
                <Receipt size={16} className="text-orange" /> الحساب المالي
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm font-bold">
                  <span className="text-dark/40">إجمالي البضاعة</span>
                  <span className="text-dark">                                  {(delivery.totalAmount + delivery.teaForWorkers).toLocaleString()} ج.م</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-green">
                  <span>المبلغ المسدد (كلي)</span>
                  <span>{delivery.paidAmount?.toLocaleString()} ج.م</span>
                </div>
                {delivery.carPayment > 0 && (
                  <div className="flex justify-between text-[11px] font-bold text-dark/50 italic">
                    {/* <span>نولون السيارة</span>
                    <span>{delivery.carPayment} ج.م</span> */}
                  </div>
                )}
                 {delivery.teaForWorkers > 0 && (
                  <div className="flex justify-between text-[11px] font-bold text-dark/50 italic">
                    <span>شاي عمال</span>
                    <span>{delivery.teaForWorkers} ج.م</span>
                  </div>
                )}
              </div>

              {/* حالة المتبقي */}
              <div className={`p-4 rounded-2xl border ${delivery.remainingAmount > 0 ? 'bg-orange/5 border-orange/10' : 'bg-green/5 border-green/10'}`}>
                <div className="flex justify-between items-center">
                  <span className={`text-[11px] font-black uppercase ${delivery.remainingAmount > 0 ? 'text-orange' : 'text-green'}`}>
                    {delivery.remainingAmount > 0 ? 'المتبقي للنقلة' : 'صافي الحساب'}
                  </span>
                  <span className={`text-xl font-black ${delivery.remainingAmount > 0 ? 'text-orange' : 'text-green'}`}>
                    {delivery.remainingAmount?.toLocaleString()} ج.م
                  </span>
                </div>
              </div>
            </div>

            {/* تحليل طرق الدفع */}
            <div className="bg-white p-6 rounded-3xl border border-dark/5 shadow-sm">
              <h3 className="text-xs font-black text-dark/40 uppercase mb-4 flex items-center gap-2">
                <CreditCard size={16} className="text-green" /> طرق الدفع المسجلة
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {delivery.payment?.map((pay, pIdx) => (
                  <div key={pIdx} className="flex justify-between items-center bg-light/40 p-3 rounded-xl border border-dark/5 transition-hover hover:border-green/30">
                    <span className="text-[10px] font-black text-dark/60 uppercase">
                       {pay.paymentMethod === 'cash' ? 'نقدي ' : 
                        pay.paymentMethod === 'bank' ? 'بنكي ' : 
                        pay.paymentMethod === 'instapay' ? 'إنستا باي ' : 
                        pay.paymentMethod === 'wallet' ? 'محفظة ' : pay.paymentMethod}
                    </span>
                    <span className="text-sm font-black text-dark">{pay.paidAmount} ج.م</span>
                  </div>
                ))}
              </div>
            </div>

            {/* الموظف المسؤول */}
            <div className="bg-dark p-5 rounded-3xl flex justify-between items-center text-light shadow-lg shadow-dark/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
                  <User size={18} className="text-orange" />
                </div>
                <div>
                  <p className="text-[10px] font-black opacity-50 uppercase leading-none mb-1">الموظف المستلم</p>
                  <p className="text-sm font-bold">{delivery.receivedBy?.username || "غير محدد"}</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default DeliveryDetailsPage;