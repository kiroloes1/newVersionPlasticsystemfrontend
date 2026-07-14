import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { showAlert } from "../../services/alert";
import { 
  Cloud, 
  RefreshCcw, 
  ShieldCheck, 
  Settings, 
  Database, 
  Lock, 
  CheckCircle2, 
  Loader2,
  ExternalLink
} from "lucide-react";
import { isLastBackupValid } from '../../services/lastBackupNotification';

const BackupSettings = () => {
  const [loading, setLoading] = useState(false);
  const [lastBackup, setLastBackup] = useState(new Date().toLocaleString("ar-EG") || null);
   const [lastBackupManual, setLastBackupManual] = useState(localStorage.getItem("lastBackup") ||(new Date().toLocaleString("ar-EG")));
   const [ isLastBackup , setIsLastBackup]=useState(true)
  const [loadingMan, setLoadingMan] = useState(false);
   const [googleAccount,setGoogleAccount]=useState({
    email:"",
    name:"",
    picture:""
   });
const handleGoogleAuth = () => {
const token = localStorage.getItem("token");
  const url = `https://new-plastic-system.vercel.app/v1/auth/google?token=${token}`;
  
  const popup = window.open(
    url,
    "_blank",
    "width=500,height=600"
  );

  if (!popup) {
    alert("Allow popups to continue Google login");
  }
};


const handleManualBackup = async () => {

  setLoadingMan(true);

  try {

    const response = await api.get('/backupManual');

    if (response.data.success) {

      // تحويل الداتا لملف JSON
      const dataStr = JSON.stringify(
        response.data.data,
        null,
        2
      );

      const blob = new Blob(
        [dataStr],
        { type: "application/json" }
      );

      // إنشاء لينك تحميل
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;

      link.download = `backup-${Date.now()}.json`;

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);


      localStorage.setItem("lastBackup",new Date().toLocaleString("ar-EG"))


      setLastBackupManual(localStorage.getItem("lastBackup"));
      showAlert({
        title: "تم تنزيل النسخة الاحتياطية",
        text: "تم حفظ الملف على جهازك",
        icon: "success"
      });

    }

  } catch (error) {

    console.error(error);

    showAlert({
      title: "فشل النسخ الاحتياطي",
      text: "حدث خطأ أثناء التحميل",
      icon: "error"
    });

  } finally {

    setLoadingMan(false);

  }

};



const handleGoogleDriveBackup = async () => {
  setLoading(true); 
  
  try {
   
    const response = await api.get('/backup');

    if (response.data.success) {

      showAlert({
        title: "تم النسخ الاحتياطي!",
        text: "تم تحديث ملف البيانات بنجاح على Google Drive",
        icon: "success"
      });
      

    } else {
      throw new Error(response.data.error || "حدث خطأ غير متوقع");
    }

  } catch (err) {
    console.error("Backup Error:", err);
    

    showAlert({
      title: "فشل النسخ السحابي",
      text: err.response?.data?.error || "تأكد من ربط حساب جوجل أولاً ومن اتصال الإنترنت",
      icon: "error"
    });
  } finally {
    setLoading(false); 
  }
};

const lastUpdate=async()=>{
  try{
      const response = await api.get('/lastUpdate');

      setLastBackup(new Date(response.data.updatedAt).toLocaleString("ar-EG"))


  }catch(err){
 console.error("Backup Error:", err);
  }
}

const backupLocation=async()=>{
     try{
      const response = await api.get('/google-account');

      setGoogleAccount({
        email:response.data.email,
        name:response.data.name,
        picture:response.data.picture,

      })


  }catch(err){
 console.error("Backup Error:", err);
  }
}

const MakeSureIsLastBackup=async()=>{
  const res=  await isLastBackupValid();
  setIsLastBackup(res);

}
useEffect(()=>{
  lastUpdate();
  MakeSureIsLastBackup();
  backupLocation();

  
},[loading])

  return (
    <div className="min-h-screen p-4 md:p-8" dir="rtl">
      
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="p-4 bg-dark rounded-lg -lg text-white">
          <Settings className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-dark">إعدادات النسخ الاحتياطي</h1>
          <p className="text-gray-500 font-medium text-sm">تأمين بيانات النظام وسجلات التجار</p>
        </div>
        
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Control Card */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Status Card */}
          <div className="bg-white p-6 rounded-lg border border-gray-300 -sm">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-light rounded-lg text-green">
                  <Database size={24} />
                </div>
                <h3 className="text-xl font-black text-dark">حالة البيانات</h3>
              </div>
              <span className="flex items-center gap-1 text-green font-bold text-sm bg-[#215E6111] px-3 py-1 rounded-full">
                <ShieldCheck size={16} /> { isLastBackup ? " نظام مؤمن" : "يجب عليك ربط بالحساب"}
              </span>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-light rounded-lg border border-[#E0E7D0]">
                <span className="text-dark font-bold">آخر نسخة احتياطية ناجحة علي كلاود :  </span>
                <span className="text-dark font-black tabular-nums">{lastBackup}</span>
              </div>

               <div className="flex justify-between items-center p-4 bg-light rounded-lg border border-[#E0E7D0]">
                <span className="text-dark font-bold">آخر نسخة احتياطية ناجحة علي الجهاز المحلي :  </span>
                <span className="text-dark font-black tabular-nums">{lastBackupManual}</span>
              </div>

              
              
              <div className="flex justify-between items-center p-4 bg-light rounded-lg border border-[#E0E7D0]">
                <span className="text-dark font-bold">مكان التخزين الحالي:</span>
                <span className="flex items-center gap-2 text-green font-black">
                  {googleAccount.email + "   | " + googleAccount.name} <Cloud size={18} />
                </span>
                
              </div>


<div className="flex items-center justify-between p-4 bg-light rounded-xl border border-[#E0E7D0]">

  <div className="flex flex-col">
    <span className="text-sm text-slate-500 font-semibold">
      صورة الدرايف
    </span>

    <span className="text-lg font-black text-dark">
      Google Drive Account
    </span>
  </div>

  <img
    src={googleAccount.picture}
    alt="Google Account"
    className="w-24 h-24 rounded-full border-2 border-white shadow-md object-cover"
  />
  
</div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <button 
                onClick={handleManualBackup}
                disabled={loadingMan}
                className="flex-1 bg-green hover:opacity-90 text-white p-4 rounded-lg font-black flex items-center justify-center gap-2 transition-all -lg"
              >
                {loadingMan ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCcw className="w-5 h-5" />}
                بدء نسخ احتياطي  اليدوي الآن
              </button>

              <button 
                    onClick={handleGoogleDriveBackup}
                    disabled={loading}
                    className={`flex items-center gap-2 px-6 py-3 rounded-lg font-black transition-all ${
                        loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-green hover:opacity-90 text-white -lg'
                    }`}
                    >
                    {loading ? (
                        <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        جاري الرفع...
                        </>
                    ) : (
                        <>
                        <Cloud className="w-5 h-5" />
                        بدء النسخ السحابي
                        </>
                    )}
</button>
            </div>
          </div>

          {/* Automatic Backup Info */}

<div className="space-y-6">


  <div className="bg-dark text-white p-8 rounded-[0.5rem] -xl relative overflow-hidden group">
    <div className="relative z-10">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-orange/20 rounded-lg">
          <CheckCircle2 className="text-orange w-6 h-6" />
        </div>
        <h3 className="text-xl font-black italic">النسخ اليدوي </h3>
      </div>
      
      <p className="text-gray-300 font-medium text-sm leading-relaxed max-w-md">
        عند الضغط على "تحميل البيانات"، سيتم استخراج نسخة فورية من قاعدة البيانات بصيغة 
        <span className="text-orange font-bold mx-1">JSON</span> 
        وحفظها مباشرة على جهازك الشخصي.
      </p>
      
      <div className="mt-4 p-3 bg-white/5 rounded-xl border border-white/10 text-xs text-gray-400">
        💡 ننصح بالاحتفاظ بآخر نسخة دائماً كإجراء احترازي إضافي.
      </div>
    </div>
    <Lock className="absolute -left-6 -bottom-6 w-32 h-32 text-white/5 group-hover:text-orange/10 transition-colors" />
  </div>

  {/* (Google Drive) */}
  <div className="bg-dark text-white p-8 rounded-[0.5rem] -xl relative overflow-hidden group ">
    <div className="relative z-10">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-green/20 rounded-lg">
            <CheckCircle2 className="text-green w-6 h-6" />
          </div>
          <h3 className="text-xl font-black italic">النسخ التلقائي (Cloud Backup)</h3>
        </div>
        <span className="bg-orange text-dark font-black text-[10px] px-2 py-1 rounded-md animate-pulse">
          AUTOMATIC
        </span>
      </div>

      <p className="text-gray-300 font-medium text-sm leading-relaxed mb-4">
        النظام مؤمن برمجياً ليقوم بعمل نسخة احتياطية تلقائية يومياً في تمام الساعة:
        <span className="text-orange font-black mx-2 text-lg">06:00 المغرب</span>
      </p>

      <div className="space-y-3 bg-black/20 p-4 rounded-lg border border-white/5">
        <p className="text-xs text-gray-200 leading-normal">
          • يجب ربط النظام بـ <span className="text-green font-bold">Google Drive</span> لتفعيل الحفظ السحابي.
        </p>
        <p className="text-xs text-gray-200 leading-normal">
          • اسم الملف: <code className="bg-dark px-2 py-0.5 rounded text-orange">backupNewPlasticYassa.json</code>
        </p>
        <p className="text-xs text-gray-200 leading-normal">
          • <span className="text-orange font-bold">ميزة الذكاء:</span> لا داعي لمسح الملفات القديمة، النظام يقوم بتحديث نفس الملف تلقائياً لتوفير المساحة.
        </p>
      </div>
    </div>
    <Cloud className="absolute -left-6 -bottom-6 w-32 h-32 text-white/5 group-hover:text-green/10 transition-colors" />
  </div>

</div>
        </div>

        {/* Side Panel - Google Connection */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg border border-gray-300 -sm text-center">
            <div className="w-20 h-20 bg-light rounded-full flex items-center justify-center mx-auto mb-4">
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/1/12/Google_Drive_icon_%282020%29.svg" 
                alt="Google Drive" 
                className="w-10 h-10"
              />
            </div>
            <h3 className="text-xl font-black text-dark mb-2">ربط الحساب</h3>
            <p className="text-gray-400 text-sm font-bold mb-6">
              يجب ربط النظام بحساب جوجل لتتمكن من رفع النسخ الاحتياطية.
            </p>
            
            <button 
              onClick={handleGoogleAuth}
              className="w-full bg-white border-2 border-orange text-orange hover:bg-orange hover:text-white p-3 rounded-lg font-black flex items-center justify-center gap-2 transition-all"
            >
              <ExternalLink size={18} /> ربط Google Drive
            </button>
            
            <p className="mt-4 text-[10px] text-gray-400 font-medium">
              * سيتم حفظ token في قاعده البيانات لتسهيل الوصول المستقبلي   .
            </p>
          </div>

          {/* Tips Card */}

        <div className="bg-orange/10 p-6 rounded-lg border border-orange/20">
            <h4 className="text-orange font-black mb-2 flex items-center gap-2 italic">
               تنبيه هاااااااااااااام 
            </h4>
            <p className="text-dark text-xs font-bold leading-relaxed">
    في حالة الدخول علي هذه الصفحه ولم تجد ان تم تحديث البيانات لمده تزيد عن يوم كامل  فيجب عليك ضغط علي زر ربط  <span   onClick={handleGoogleAuth} title='انت الان سوف تجدد الوصول ' className='underline font-extrabold text-lg px-2 cursor-pointer'>google Drive</span>  لكي تجدد الوصول 
            </p>
          </div>


          <div className="bg-orange/10 p-6 rounded-lg border border-orange/20">
            <h4 className="text-orange font-black mb-2 flex items-center gap-2 italic">
               تنبيه أمان
            </h4>
            <p className="text-dark text-xs font-bold leading-relaxed">
              يرجى الاحتفاظ ببيانات الحساب المرتبط بعيداً عن الأشخاص غير المخولين. النسخة الاحتياطية تحتوي على كامل بيانات التجار، الأصناف، والماليات.
            </p>
          </div>
        </div>

      </div>

      <style>{`
        @keyframes pulse-custom {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.8; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default BackupSettings;