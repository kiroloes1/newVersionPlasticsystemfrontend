import React from 'react';
import { ShieldAlert, ArrowRight, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AccessDenied = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6 font-['Cairo']" dir="rtl">
      <div className="max-w-md w-full bg-white rounded-[40px] shadow-xl border border-slate-100 p-10 text-center space-y-6 relative overflow-hidden">
        {/* خلفية جمالية خفيفة */}
        <div className="absolute top-0 right-0 p-4 opacity-[0.03]">
          <Lock size={120} />
        </div>

        <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-3xl flex items-center justify-center mx-auto shadow-lg shadow-rose-100">
          <ShieldAlert size={40} />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-black text-slate-800">دخول غير مصرح به</h1>
          <p className="text-slate-500 font-bold leading-relaxed">
            عذراً، هذه الصفحة مخصصة لمدير النظام (Superadmin) فقط. حسابك الحالي لا يمتلك الصلاحيات الكافية للوصول.
          </p>
        </div>

        <button 
          onClick={() => navigate(-1)} // العودة للصفحة السابقة
          className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-lg"
        >
          <ArrowRight size={20} />
          العودة للخلف
        </button>

        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
          إذا كنت تعتقد أن هذا خطأ، يرجى التواصل مع الدعم الفني
        </p>
      </div>
    </div>
  );
};

export default AccessDenied;