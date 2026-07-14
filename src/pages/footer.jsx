import React from 'react';
import { 
  FaFacebook, 
  FaInstagram, 
  FaWhatsapp,
  FaEnvelope, 
  FaPhone, 
  FaMapMarkerAlt,
  FaShieldAlt,
  FaUserAlt 
} from "react-icons/fa";

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="no-print mt-auto w-full bg-dark text-light py-10 sm:py-14 border-t border-green/20 relative overflow-hidden" dir="rtl">
      
      {/* الخط العلوي المميز - باستخدام لون orange من الثيم */}
      <div className="absolute top-0 left-0 w-full h-1 bg-orange"></div>

      {/* لمسات ديكورية تعتمد على شفافية ألوانك */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-orange/1 rounded-full blur-3xl"></div>
      <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-green/1 rounded-full blur-3xl"></div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6 w-full text-right">
          <div className="flex items-center gap-4">

            <div className="hidden md:block h-10 w-[1px] bg-green/2 mx-2"></div>
            <div className="flex flex-col">
              <h3 className="text-light font-bold text-sm sm:text-base tracking-wide">  مصنع أولاد موسى فلتس لتكسير وتخريز المواد البلاستيكية</h3>
              <p className="text-light/60 text-[10px] sm:text-xs">للصناعات البلاستيكية</p>
            </div>
          </div>

          <div className="flex items-center gap-3 px-5 py-2.5 bg-green/20 rounded-2xl border border-green/30 backdrop-blur-sm">
            <div className="w-2 h-2 bg-orange rounded-full animate-pulse"></div>
            <p className="text-light text-xs sm:text-sm font-bold">
              نظام الإدارة الذكي v2.0
            </p>
          </div>
        </div>

        {/* Contact Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-12">
          
          {/* Card: المدير العام */}
          <div className="group bg-green/10 p-5 rounded-lg border border-green/20 hover:border-orange/50 transition-all duration-300">
            <div className="flex items-center gap-4">
              <div className="bg-orange/10 p-3 rounded-xl">
                <FaUserAlt className="text-orange" size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-black text-light/40 uppercase mb-1">المدير العام</p>
                <span className="text-light text-sm font-black block truncate">عزوز عطية</span>
              </div>
            </div>
          </div>

          {/* Card: رقم التواصل */}
          <div className="group bg-green/10 p-5 rounded-lg border border-green/20 hover:border-orange/50 transition-all duration-300">
            <div className="flex items-center gap-4">
              <div className="bg-orange p-3 rounded-xl">
                <FaPhone className="text-dark" size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-black text-light/40 uppercase mb-1">رقم التواصل</p>
                <a href="tel:01221906548" className="text-light text-sm font-black block tracking-wider">01221906548</a>
              </div>
            </div>
          </div>

          {/* Card: الموقع */}
          <div className="group bg-green/10 p-5 rounded-lg border border-green/20 hover:border-orange/50 transition-all duration-300">
            <div className="flex items-center gap-4">
              <div className="bg-green/40 p-3 rounded-xl">
                <FaMapMarkerAlt className="text-orange" size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-black text-light/40 uppercase mb-1">الموقع</p>
                <span className="text-light text-sm font-bold block">أسيوط المدينه الصناعيه</span>
              </div>
            </div>
          </div>

          {/* Card: أمن البيانات */}
          <div className="group bg-green/10 p-5 rounded-lg border border-green/20 hover:border-orange/50 transition-all duration-300">
            <div className="flex items-center gap-4">
              <div className="bg-green/40 p-3 rounded-xl">
                <FaShieldAlt className="text-orange" size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-black text-light/40 uppercase mb-1">أمن النظام</p>
                <span className="text-light text-[11px] font-bold block leading-tight">اتصال مشفر وآمن</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row items-center justify-between border-t border-green/20 pt-8 gap-6">
          <div className="flex gap-5 text-light/40">
             <FaFacebook className="hover:text-orange cursor-pointer transition-colors" size={20} />
             <a href="https://wa.me/201221906548" target="_blank" rel="noreferrer">
                <FaWhatsapp className="hover:text-orange cursor-pointer transition-colors" size={20} />
             </a>
             <FaInstagram className="hover:text-orange cursor-pointer transition-colors" size={20} />
          </div>
          
          <p className="text-light/50 text-xs sm:text-sm font-medium order-first md:order-none text-center">
            © {currentYear} جميع الحقوق محفوظة لـ <span className="text-orange font-bold">مصنع أولاد موسى فلتس لتكسير وتخريز المواد البلاستيكية</span>
          </p>

          <div className="flex flex-col items-center md:items-end">
            <div className="text-[10px] text-light/30 font-bold tracking-[1.5px] uppercase">
              Developed by <span className="text-orange/80">Kiroloes Reda</span>
            </div>
            <div className="text-[9px] text-light/20">01270857659</div>
          </div>
        </div>

      </div>
    </footer>
  );
}

export default Footer;