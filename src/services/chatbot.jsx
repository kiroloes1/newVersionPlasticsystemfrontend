import React, { useState, useRef, useEffect } from 'react';
import api from './api';
import { getCurrentUser } from './getCurrentUser';
// استيراد الأيقونات الاحترافية من حزمة lucide-react الشهيرة بمظهرها المودرن النظيف
import { 
  MessageSquare, 
  X, 
  Trash2, 
  Sparkles, 
  Wallet, 
  Truck, 
  CreditCard, 
  RefreshCw, 
  Users, 
  Layers, 
  Send,
  Loader2,
  User,
  ExternalLink,
  FileText
} from 'lucide-react';

const DevSphereChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('general');
  const [suppliersList, setSuppliersList] = useState([]); // لتخزين أسماء التاجرين الـ IDs من السيرفر

  const [messages, setMessages] = useState(() => {
    const savedMessages = localStorage.getItem('devsphere_chat_messages');
    if (savedMessages) {
      try {
        return JSON.parse(savedMessages);
      } catch (e) {
        console.error("Error parsing saved messages", e);
      }
    }
    return [
      { 
        id: 1, 
        type: 'text',
        text: "أهلاً بك، أنا مساعد الباشمهندس كيرلس المالي والإداري! 📊✨\n\nأنا مربوط الآن بكافة تقارير السيستم الحية. يمكنك سؤالي مباشرة (مساعدك) أو تحديد قسم مخصص من القائمة بالأسفل لنتائج دقيقة تماماً!", 
        sender: 'bot' 
      }
    ];
  });

  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

useEffect(() => {
  const fetchSuppliersNames = async () => {
    try {
      const response = await api.get('/suppliers/getAllSupplierName');
      // التعديل هنا: الداتا جوه response.data.data بناءً على الـ JSON بتاعك
      if (response.data && response.data.data) {
        setSuppliersList(response.data.data);
      }
    } catch (error) {
      console.error("فشل جلب أسماء التاجرين لبوت المساعد الذكي:", error);
    }
  };

  fetchSuppliersNames();
}, []);

  useEffect(() => {
    localStorage.setItem('devsphere_chat_messages', JSON.stringify(messages));
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleClearChat = () => {
    localStorage.removeItem('devsphere_chat_messages');
    setMessages([
      { 
        id: Date.now(), 
        type: 'text',
        text: "تم مسح السجل بنجاح. أهلاً بك من جديد في مساعد الباشمهندس كيرلس المالي!", 
        sender: 'bot' 
      }
    ]);
  };

  // دالة ذكية للبحث عن اسم التاجر داخل الجملة التي كتبها المستخدم
// دالة متطورة لتنظيف النصوص ومقارنتها ذكياً (تقبل الأسماء المجتزأة والعامية)
  const findMatchingSupplier = (text) => {
    if (suppliersList.length === 0) return null;
    
    // دالة داخلية لتنظيف الحروف العربية الشائعة لتوحيد المقارنة
    const normalizeArabic = (str) => {
      return str
        .toLowerCase()
        .replace(/[أإآأ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي')
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()؟?]/g, '') // إزالة علامات الترقيم
        .trim();
    };

    const cleanInput = normalizeArabic(text);
    
    // كلمات تصفية نبيح تجاهلها عشان نوصل للاسم الصافي
    const wordsToIgnore = ['كشف', 'حساب', 'عايز', 'تاجر ', 'هات', 'تقرير', 'التاجر', 'تاجر', 'التاجر'];
    
    // تقسيم النص المدخل لكلمات تصفية بعد حذف كلمات النية
    const inputWords = cleanInput.split(/\s+/).filter(word => !wordsToIgnore.includes(word) && word.length > 1);

    if (inputWords.length === 0) return null;

    // البحث في قائمة التاجرين
    return suppliersList.find(sup => {
      const normalizedSupName = normalizeArabic(sup.name);
      
      // 1. المطابقة المباشرة (لو الاسم مكتوب شبه كامل)
      if (normalizedSupName.includes(cleanInput) || cleanInput.includes(normalizedSupName)) {
        return true;
      }
      

      return inputWords.some(word => normalizedSupName.includes(word));
    }) || null;
  };

  const analyzeIntent = (text) => {
    const cleanText = text.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()؟?]/g, "").toLowerCase();
    
    let filter = 'monthly'; 
    if (cleanText.includes('اليوم') || cleanText.includes('النهارده') || cleanText.includes('النهاردة') || cleanText.includes('يومي')) filter = 'daily';
    else if (cleanText.includes('السنه') || cleanText.includes('سنة') || cleanText.includes('عام') || cleanText.includes('سنوي')) filter = 'yearly';
    else if (cleanText.includes('الشهر') || cleanText.includes('شهري')) filter = 'monthly';

    let category = selectedCategory;

    // فحص نية طلب كشف حساب تاجر  محدد أولاً
    if (cleanText.includes('كشف حساب') || cleanText.includes('حساب تاجر')|| cleanText.includes('حساب') || cleanText.includes('التاجر')   || cleanText.includes('تاجر') || cleanText.includes('تقرير التاجر')) {
      return { filter, category: 'supplier_statement_search', rawText: text };
    }

    if (category === 'general') {
      if (cleanText.includes('لوحة التحكم') || cleanText.includes('السيستم') || cleanText.includes('عام') || cleanText.includes('الداشبورد') || cleanText.includes('المستخدمين') || cleanText.includes('dashboard')) {
        category = 'dashboard';
      } else if (cleanText.includes('خزنه') || cleanText.includes('خزينة') || cleanText.includes('الخزنة') || cleanText.includes('جرد') || cleanText.includes('رصيد') || cleanText.includes('فلوس الخزنه')) {
        category = 'money_box'; 
      } else if (cleanText.includes('مبيعات') || cleanText.includes('نقلات') || cleanText.includes('delivey') || cleanText.includes('دفع') || cleanText.includes('كاش') || cleanText.includes('انستا')) {
        category = 'delivery';
      } else if (cleanText.includes('مصاريف') || cleanText.includes('صرفنا') || cleanText.includes('فواتير') || cleanText.includes('expenses')) {
        category = 'expenses';
      } else if (cleanText.includes('اصناف') || cleanText.includes('الوزن') || cleanText.includes('البضاعة') || cleanText.includes('أوزان') || cleanText.includes('items')) {
        category = 'items';
      } else if (cleanText.includes('مرتجع') || cleanText.includes('المرتجعات') || cleanText.includes('return')) {
        category = 'returns';
      } else if (cleanText.includes('التجار') || cleanText.includes('تاجر ') || cleanText.includes('ديون') || cleanText.includes('suppliers')) {
        if (cleanText.includes('نقلات') || cleanText.includes('وزن')) {
          category = 'supplier_transport';
        } else {
          category = 'suppliers_report';
        }
      }
    }

    return { filter, category };
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue;
    setMessages(prev => [...prev, { id: Date.now(), type: 'text', text: userText, sender: 'user' }]);
    setInputValue('');
    setLoading(true);

    const { filter, category, rawText } = analyzeIntent(userText);
    let botMessagePayload = {};
    const filterAr = filter === 'daily' ? 'اليوم' : filter === 'yearly' ? 'العام' : 'الشهر';

    try {
      // التعامل مع حالة البحث المباشر عن كشف حساب تاجر 
      if (category === 'supplier_statement_search') {
        const matchedSupplier = findMatchingSupplier(rawText || userText);
        
        if (matchedSupplier) {
          botMessagePayload = {
            id: Date.now() + 1,
            sender: 'bot',
            type: 'supplier_link_card',
            title: `تم العثور على التاجر: ${matchedSupplier.name}`,
            data: {
              name: matchedSupplier.name,
              id: matchedSupplier._id, // أو المعرف الفريد للتاجر  حسب الـ API الخاص بك sup.id أو sup._id
              url: `/supplier/printSupplierDetails/${matchedSupplier._id || matchedSupplier.id}`
            }
          };
        } else {
          botMessagePayload = {
            id: Date.now() + 1,
            sender: 'bot',
            type: 'text',
            text: "🔍 لم أتمكن من العثور على تاجر  بهذا الاسم في قائمة التاجرين المسجلة لدي. يرجى التحقق من الاسم أو كتابته بشكل أدق."
          };
        }
        
        setMessages(prev => [...prev, botMessagePayload]);
        setLoading(false);
        return;
      }

      switch (category) {
        case 'money_box': {
          const response = await api.get('/box/transaction/All?type=&from=&to=');
          if (response.data && response.data.transactions) {
            const txs = response.data.transactions;
            let totalIncome = 0;
            let totalExpense = 0;
            txs.forEach(t => {
              if (t.type === 'income') totalIncome += t.totalAmount || 0;
              if (t.type === 'expense') totalExpense += t.totalAmount || 0;
            });
            const currentBalance = totalIncome - totalExpense;

            botMessagePayload = {
              id: Date.now() + 1,
              sender: 'bot',
              type: 'money_box_card',
              title: 'تقرير وجرد الخزنة الحالي',
              data: { totalTransactions: response.data.count || txs.length, income: totalIncome, expense: totalExpense, balance: currentBalance }
            };
          } else {
            botMessagePayload = { id: Date.now() + 1, sender: 'bot', type: 'text', text: '⚠️ لم يتم العثور على أي حركات ماليّة بالخزنة الآن.' };
          }
          break;
        }

        case 'dashboard': {
          const response = await api.get(`/reports/dashboard?filter=${filter}`);
          if (response.data.success) {
            botMessagePayload = {
              id: Date.now() + 1,
              sender: 'bot',
              type: 'dashboard_card',
              title: `نظرة عامة على السيستم (${filterAr})`,
              data: response.data.data
            };
          }
          break;
        }

        case 'delivery': {
          const response = await api.get(`/reports/delivey?filter=${filter}`);
          if (response.data.success && response.data.report) {
            botMessagePayload = {
              id: Date.now() + 1,
              sender: 'bot',
              type: 'delivery_card',
              title: `حركة النقلات  (${filterAr})`,
              data: response.data.report
            };
          } else {
            botMessagePayload = { id: Date.now() + 1, sender: 'bot', type: 'text', text: `⚠️ لا توجد نقلات مسجلة حالياً لفترة: ${filterAr}.` };
          }
          break;
        }

        case 'expenses': {
          const response = await api.get(`/reports/expenses?filter=${filter}`);
          if (response.data.success && response.data.report) {
            botMessagePayload = {
              id: Date.now() + 1,
              sender: 'bot',
              type: 'expenses_card',
              title: `تقرير  المصاريف (${filterAr})`,
              data: response.data.report
            };
          } else {
            botMessagePayload = { id: Date.now() + 1, sender: 'bot', type: 'text', text: `لا توجد مصاريف مسجلة خلال ${filterAr}.` };
          }
          break;
        }

        case 'items': {
          const response = await api.get(`/reports/items?filter=${filter}`);
          if (response.data.success && response.data.data && response.data.data.length > 0) {
            botMessagePayload = {
              id: Date.now() + 1,
              sender: 'bot',
              type: 'items_card',
              title: `أوزان وحركة البضاعة المشحونة (${filterAr})`,
              data: response.data.data
            };
          } else {
            botMessagePayload = { id: Date.now() + 1, sender: 'bot', type: 'text', text: "لم يتم رصد شحن أي أصناف في هذه الفترة." };
          }
          break;
        }

        case 'returns': {
          const response = await api.get(`/reports/returnDelivery?filter=${filter}`);
          if (response.data.success && response.data.report) {
            botMessagePayload = {
              id: Date.now() + 1,
              sender: 'bot',
              type: 'returns_card',
              title: `إحصائيات المرتجعات الدقيقة (${filterAr})`,
              data: response.data.report
            };
          } else {
            botMessagePayload = { id: Date.now() + 1, sender: 'bot', type: 'text', text: "لا توجد مرتجعات مسجلة في هذه الفترة." };
          }
          break;
        }

        case 'suppliers_report': {
          const response = await api.get(`/reports/suppliers?filter=${filter}`);
          if (response.data.success ||  response.data.count>0 || response.data.report) {
            botMessagePayload = {
              id: Date.now() + 1,
              sender: 'bot',
              type: 'suppliers_report_card',
              title: `كشف حساب وديون التجار (${filterAr})`,
              data: response.data.report
            };
          }
          break;
        }

        case 'supplier_transport': {
          const response = await api.get(`/reports/getSupplierTransportReport?filter=${filter}`);
          if (response.data.success ||  response.data.count>0  || response.data.report) {
            botMessagePayload = {
              id: Date.now() + 1,
              sender: 'bot',
              type: 'supplier_transport_card',
              title: `نقلات وصافي أوزان التاجرين (${filterAr})`,
              data: response.data.report
            };
          }
          break;
        }

        default:
          botMessagePayload = {
            id: Date.now() + 1,
            sender: 'bot',
            type: 'text',
            text: "عذراً يا باشمهندس، لم يتم التعرف على القسم المحدد أو لم يسجل حركات بعد. حاول توجيه السؤال بشكل أوضح أو اختر تصنيفاً مباشراً."
          };
      }
    } catch (error) {
      console.error(error);
      botMessagePayload = { id: Date.now() + 1, sender: 'bot', type: 'text', text: "❌ فشل الاتصال بالسيستم وقاعدة البيانات، يرجى التحقق من الخادم الحالي لديك." };
    }

    setMessages(prev => [...prev, botMessagePayload]);
    setLoading(false);
  };

  const renderMessageContent = (msg) => {
    if (msg.type === 'text') return <div style={{ whiteSpace: 'pre-line' }}>{msg.text}</div>;

    const cardHeaderStyle = { fontSize: '13.5px', fontWeight: 'bold', marginBottom: '10px', color: '#233D4F', borderBottom: '2px solid #DE802B', paddingBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' };
    const gridStyle = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '6px' };
    const dataBoxStyle = { background: '#F5FBE6', padding: '10px', borderRadius: '8px', border: '1px solid #215E61', display: 'flex', flexDirection: 'column' };
    const labelStyle = { fontSize: '11px', color: '#233D4F', opacity: 0.8, display: 'block', marginBottom: '2px' };
    const valueStyle = { fontSize: '13px', fontWeight: 'bold', color: '#233D4F' };

    // ==========================================
    // الكارت الجديد: عرض لينك تفاصيل حساب التاجر المطابق
    // ==========================================
    if (msg.type === 'supplier_link_card') {
      const { name, url } = msg.data;
      return (
        <div  className='no-print  ' style={{ width: '100%' }}>
          <div style={cardHeaderStyle}>
            <FileText size={16} color="#DE802B" /> {msg.title}
          </div>
          <p style={{ fontSize: '12.5px', color: '#233D4F', marginBottom: '10px' }}>
            يمكنك الآن استعراض أو طباعة كشف الحساب التفصيلي للتاجر  <b>{name}</b> مباشرة بالضغط على الرابط التالي:
          </p>
          <a 
            href={url} 
            target="_blank" 
            rel="noopener noreferrer"
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              gap: '8px', 
              background: "#DE802B", 
              color: '#F5FBE6', 
              textDecoration: 'none', 
              padding: '10px', 
              borderRadius: '8px', 
              fontWeight: 'bold', 
              fontSize: '12.5px',
              textAlign: 'center',
              boxShadow: '0 2px 8px rgba(222, 128, 43, 0.2)',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = '0.95'}
            onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
          >
            عرض كشف الحساب <ExternalLink size={14} />
          </a>
        </div>
      );
    }

    // 1. كارت جرد الخزنة
    if (msg.type === 'money_box_card') {
      const { income, expense, balance, totalTransactions } = msg.data;
      return (
        <div className='no-print  ' style={{ width: '100%' }}>
          <div style={cardHeaderStyle}><Wallet size={16} color="#DE802B" /> {msg.title}</div>
          <div style={{ ...dataBoxStyle, background: '#215E61', color: '#F5FBE6', textAlign: 'center', marginBottom: '8px', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', display: 'block', color: '#F5FBE6', opacity: 0.9 }}>صافي الرصيد الحالي المتوفر</span>
            <span style={{ fontSize: '18px', fontWeight: 'bold', marginTop: '2px' }}>{balance.toLocaleString()} ج.م</span>
          </div>
          <div style={gridStyle}>
            <div style={{ ...dataBoxStyle, borderColor: '#215E61' }}><span style={labelStyle}>إجمالي الداخل</span><span style={{ ...valueStyle, color: '#215E61' }}>{income.toLocaleString()} ج.م</span></div>
            <div style={{ ...dataBoxStyle, borderColor: '#DE802B' }}><span style={labelStyle}>إجمالي الخارج</span><span style={{ ...valueStyle, color: '#DE802B' }}>{expense.toLocaleString()} ج.م</span></div>
          </div>
          <div style={{ fontSize: '11px', color: '#233D4F', marginTop: '8px', opacity: 0.8 }}>عدد العمليات: <b>{totalTransactions} حركات</b></div>
        </div>
      );
    }

    // 2. كارت الـ Dashboard العام
    if (msg.type === 'dashboard_card') {
      const { suppliers, system } = msg.data;
      return (
        <div style={{ width: '100%' }}>
          <div style={cardHeaderStyle}><Layers size={16} color="#DE802B" /> {msg.title}</div>
          <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#215E61', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}><Users size={13} /> موقف حسابات وعلاقات التجار:</div>
          <div style={gridStyle}>
            <div style={dataBoxStyle}><span style={labelStyle}>المقيدين</span><span style={valueStyle}>{suppliers.totalSuppliers} تاجر</span></div>
            <div style={dataBoxStyle}><span style={labelStyle}>فلوس علينا</span><span style={{ ...valueStyle, color: '#DE802B' }}>{suppliers.totalMoneyOnUs} ج.م</span></div>
            <div style={dataBoxStyle}><span style={labelStyle}>فلوس لينا</span><span style={{ ...valueStyle, color: '#215E61' }}>{suppliers.totalMoneyForUs} ج.م</span></div>
            <div style={dataBoxStyle}><span style={labelStyle}>الحساب الإجمالي</span><span style={{ fontSize: '11px', fontWeight: 'bold' }}>🔺 {suppliers.weOweSuppliers} | 🔻 {suppliers.suppliersOweUs}</span></div>
          </div>
          <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#215E61', marginTop: '10px', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}><Truck size={13} /> حركة النقل والتشغيل:</div>
          <div style={gridStyle}>
            <div style={dataBoxStyle}><span style={labelStyle}>إجمالي النقلات</span><span style={valueStyle}>{system.totalDeliveries}</span></div>
            <div style={dataBoxStyle}><span style={labelStyle}>إجمالي المرتجعات</span><span style={valueStyle}>{system.totalReturns} رجوع</span></div>
          </div>
        </div>
      );
    }

    // 3. كارت تفاصيل النقلات والتسليم
    if (msg.type === 'delivery_card') {
      const r = msg.data;
      return (
        <div className='no-print  ' style={{ width: '100%' }}>
          <div style={cardHeaderStyle}><Truck size={16} color="#DE802B" /> {msg.title}</div>
          <div style={gridStyle}>
            <div style={dataBoxStyle}><span style={labelStyle}>إجمالي النقلات</span><span style={valueStyle}>{r.totalTrips || 0} نقلة</span></div>
            <div style={dataBoxStyle}><span style={labelStyle}>شاي العمال</span><span style={valueStyle}>{r.totalTea || 0} ج.م</span></div>
            <div style={dataBoxStyle}><span style={labelStyle}>نولون </span><span style={valueStyle}>{r.totalCarPayment || 0} ج.م</span></div>
            <div style={dataBoxStyle}><span style={labelStyle}>إجمالي الأوزان</span><span style={{ ...valueStyle, color: '#215E61' }}>{r.totalWeight || 0} كجم</span></div>
          </div>
          <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#233D4F', marginTop: '10px', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}><CreditCard size={13} /> تفاصيل المحصل التراكمي:</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '11px' }}>
            <div style={{ background: '#F5FBE6', padding: '6px', borderRadius: '4px', border: '1px solid #215E61' }}>كاش: {r.cash || 0} ج.م</div>
            <div style={{ background: '#F5FBE6', padding: '6px', borderRadius: '4px', border: '1px solid #215E61' }}>إنستا باي: {r.instapay || 0}</div>
            <div style={{ background: '#F5FBE6', padding: '6px', borderRadius: '4px', border: '1px solid #215E61' }}>محفظة: {r.wallet || 0}</div>
            <div style={{ background: '#F5FBE6', padding: '6px', borderRadius: '4px', border: '1px solid #215E61' }}>بنك: {r.bank || 0}</div>
          </div>
        </div>
      );
    }

    // 4. كارت المصاريف
    if (msg.type === 'expenses_card') {
      const r = msg.data;
      return (
        <div className='no-print  ' style={{ width: '100%' }}>
          <div style={{ ...cardHeaderStyle, borderBottomColor: '#DE802B' }}><CreditCard size={16} color="#DE802B" /> {msg.title}</div>
          <div style={gridStyle}>
            <div style={dataBoxStyle}><span style={labelStyle}>عدد المصاريف</span><span style={valueStyle}>{r.totalExpenses || 0} </span></div>
            <div style={{ ...dataBoxStyle, background: '#F5FBE6', borderColor: '#DE802B' }}><span style={labelStyle}>المبلغ المستهلك</span><span style={{ ...valueStyle, color: '#DE802B', fontSize: '14px' }}>{r.totalMoney || 0} ج.م</span></div>
          </div>
        </div>
      );
    }

    // 5. كارت أوزان البضائع
    if (msg.type === 'items_card') {
      return (
        <div className='no-print  ' style={{ width: '100%' }}>
          <div style={cardHeaderStyle}><Layers size={16} color="#DE802B" /> {msg.title}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', maxHeight: '150px', overflowY: 'auto' }}>
            {msg.data.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', background: '#F5FBE6', padding: '6px 10px', borderRadius: '6px', fontSize: '12px', borderRight: '4px solid #215E61' }}>
                <span style={{ fontWeight: '600', color: '#233D4F' }}>{item.itemName}</span>
                <span style={{ color: '#215E61' }}><b>{item.totalWeight}</b> كجم ({item.totalQuantity} ق)</span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // 6. كارت المرتجعات الدقيق
    if (msg.type === 'returns_card') {
      const r = msg.data;
      return (
        <div  className='no-print  ' style={{ width: '100%' }}>
          <div style={{ ...cardHeaderStyle, borderBottomColor: '#DE802B' }}><RefreshCw size={16} color="#DE802B" /> {msg.title}</div>
          <div style={gridStyle}>
            <div style={dataBoxStyle}><span style={labelStyle}>إجمالي المرتجع</span><span style={valueStyle}>{r.totalReturns || 0} أصناف</span></div>
            <div style={dataBoxStyle}><span style={labelStyle}>إجمالي عدد المرتجع</span><span style={valueStyle}>{r.totalItems || 0} </span></div>
          </div>
          <div style={{ ...dataBoxStyle, marginTop: '6px', background: '#F5FBE6', borderColor: '#DE802B', textAlign: 'center', alignItems: 'center' }}>
            <span style={labelStyle}>الوزن الكلي للمرتجعات</span>
            <span style={{ ...valueStyle, color: '#DE802B', fontSize: '14px' }}>{r.totalWeight || 0} كجم</span>
          </div>

          {r.items && r.items.length > 0 && (
            <div style={{ marginTop: '8px' }}>
              <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#233D4F', display: 'block', marginBottom: '4px' }}>الجرد التفصيلي للأصناف المرتجعة:</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '120px', overflowY: 'auto' }}>
                {r.items.map((item, idx) => (
                  <div key={idx} style={{ background: '#fff', border: '1px solid #215E61', padding: '6px', borderRadius: '6px', fontSize: '11.5px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', color: '#233D4F' }}>
                      <span>الصنف: {item.name}</span>
                      <span style={{ color: '#DE802B' }}>{item.totalReturnPrice} ج.م</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#215E61', fontSize: '10.5px', marginTop: '2px' }}>
                      <span>الوزن: {item.weight} كجم</span>
                      <span>الكمية: {item.quantity} </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    // 7. كارت كشف حساب وديون التجار
    if (msg.type === 'suppliers_report_card') {
      const reportList = msg.data.report || msg.data || [];
      const totalCurrentDebt = reportList.reduce((acc, curr) => acc + (curr.currentDebt || 0), 0);

      return (
        <div className='no-print  ' style={{ width: '100%' }}>
          <div style={cardHeaderStyle}>
            <User size={16} color="#DE802B" /> {msg.title}
          </div>
          
          <div style={{ ...dataBoxStyle, background: '#233D4F', color: '#F5FBE6', textAlign: 'center', marginBottom: '10px', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', display: 'block', color: '#F5FBE6', opacity: 0.8 }}>
              {totalCurrentDebt > 0 ? 'إجمالي ديون علينا للتجار 🔺' : totalCurrentDebt < 0 ? 'إجمالي مستحقات لينا بره 🔻' : 'الحسابات متقفلة تماماً'}
            </span>
            <span style={{ fontSize: '16px', fontWeight: 'bold', marginTop: '2px', color: totalCurrentDebt > 0 ? '#DE802B' : '#F5FBE6' }}>
              {Math.abs(totalCurrentDebt).toLocaleString()} ج.م
            </span>
          </div>

          {reportList.length > 0 ? (
            <div style={{ marginTop: '8px' }}>
              <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#215E61', display: 'block', marginBottom: '6px' }}>
                تفاصيل مديونيات ومشتريات كل تاجر:
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '180px', overflowY: 'auto', paddingLeft: '2px' }}>
                {reportList.map((sup, idx) => {
                  const debt = sup.currentDebt || 0;
                  let debtStatusText = '0';
                  let debtColor = '#215E61';

                  if (debt > 0) {
                    debtStatusText = ' فلوس للتاجر ';
                    debtColor = '#DE802B';
                  } else if (debt < 0) {
                    debtStatusText = ' فلوس علي التاجر ';
                    debtColor = '#215E61';
                  }

                  return (
                    <div  className='no-print  '
                      key={sup._id || idx} 
                      style={{ 
                        background: '#fff', 
                        border: '1px solid #215E61', 
                        padding: '8px 10px', 
                        borderRadius: '6px', 
                        boxShadow: '0 1px 3px rgba(35, 61, 79, 0.04)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 'bold', fontSize: '12px' }}>
                        <span style={{ color: '#233D4F', display: 'flex', alignItems: 'center', gap: '4px' }}><User size={14}/> {sup.name}</span>
                        <span style={{ color: debtColor, fontSize: '11.5px' }}>
                          {debt !== 0 ? `${Math.abs(debt).toLocaleString()} ج.م (${debtStatusText})` : debtStatusText}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div style={{ fontSize: '11px', color: '#666', textAlign: 'center', padding: '10px' }}>⚠️ لا توجد بيانات تجار مسجلة حالياً.</div>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div className='no-print  ' style={{ position: 'fixed', bottom: '160px', left: '30px', zIndex: 1000, title:"مساعدك الذكي", fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', direction: 'rtl' }}>
      
      {/* زر العائم الدائري */}
      {!isOpen && (
        <button 
        className='no-print  '
          onClick={() => setIsOpen(true)} 
          style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'linear-gradient(135deg, #233D4F, #215E61)', color: '#F5FBE6', border: 'none', cursor: 'pointer', boxShadow: '0 4px 15px rgba(35, 61, 79, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.08) rotate(5deg)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1) rotate(0deg)'}
        >
          <MessageSquare size={26} color="#F5FBE6" />
        </button>
      )}

      {/* نافذة المحادثة */}
      {isOpen && (
        <div style={{ width: '390px', height: '580px', background: '#fff', borderRadius: '16px', boxShadow: '0 8px 30px rgba(35, 61, 79, 0.2)', display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1px solid #215E61' }}>
          
          {/* هيدر الشات بوت */}
          <div style={{ background: 'linear-gradient(135deg, #233D4F, #215E61)', color: '#F5FBE6', padding: '12px 15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ background: 'rgba(245, 251, 230, 0.15)', padding: '6px', borderRadius: '10px' }}>
                <Sparkles size={18} color="#DE802B" />
              </div>
              <div>
                <div style={{ fontWeight: 'bold', fontSize: '13.5px' }}>مساعدك في مصنعك</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button onClick={handleClearChat} title="مسح السجل بالكامل" style={{ background: 'rgba(222, 128, 43, 0.15)', border: '1px solid #DE802B', color: '#DE802B', fontSize: '11px', padding: '4px 8px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', transition: 'all 0.2s' }}>
                <Trash2 size={12} /> مسح
              </button>
              <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: '#F5FBE6', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}>
                <X size={20} />
              </button>
            </div>
          </div>

          {/* شريط الكاتيجوري السريع العلوي */}
          <div style={{ display: 'flex', gap: '6px', padding: '8px', background: '#233D4F', overflowX: 'auto', whiteSpace: 'nowrap', borderBottom: '1px solid #215E61' }}>
            <button onClick={() => setSelectedCategory('general')} style={{ padding: '5px 10px', borderRadius: '6px', fontSize: '11px', cursor: 'pointer', border: 'none', background: selectedCategory === 'general' ? '#DE802B' : '#215E61', color: '#F5FBE6', transition: 'all 0.2s' }}>مساعدك</button>
            <button onClick={() => setSelectedCategory('money_box')} style={{ padding: '5px 10px', borderRadius: '6px', fontSize: '11px', cursor: 'pointer', border: 'none', background: selectedCategory === 'money_box' ? '#DE802B' : '#215E61', color: '#F5FBE6', transition: 'all 0.2s' }}>الخزنة</button>
            <button onClick={() => setSelectedCategory('delivery')} style={{ padding: '5px 10px', borderRadius: '6px', fontSize: '11px', cursor: 'pointer', border: 'none', background: selectedCategory === 'delivery' ? '#DE802B' : '#215E61', color: '#F5FBE6', transition: 'all 0.2s' }}>النقلات</button>
            <button onClick={() => setSelectedCategory('expenses')} style={{ padding: '5px 10px', borderRadius: '6px', fontSize: '11px', cursor: 'pointer', border: 'none', background: selectedCategory === 'expenses' ? '#DE802B' : '#215E61', color: '#F5FBE6', transition: 'all 0.2s' }}>المصاريف</button>
            <button onClick={() => setSelectedCategory('returns')} style={{ padding: '5px 10px', borderRadius: '6px', fontSize: '11px', cursor: 'pointer', border: 'none', background: selectedCategory === 'returns' ? '#DE802B' : '#215E61', color: '#F5FBE6', transition: 'all 0.2s' }}>المرتجعات</button>
            <button onClick={() => setSelectedCategory('suppliers_report')} style={{ padding: '5px 10px', borderRadius: '6px', fontSize: '11px', cursor: 'pointer', border: 'none', background: selectedCategory === 'suppliers_report' ? '#DE802B' : '#215E61', color: '#F5FBE6', transition: 'all 0.2s' }}>ديون التجار</button>
          </div>

          {/* مساحة عرض الرسائل */}
          <div style={{ flex: 1, padding: '15px', overflowY: 'auto', background: '#F5FBE6', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {messages.map((msg) => (
              <div 
                key={msg.id} 
                style={{ 
                  alignSelf: msg.sender === 'user' ? 'flex-start' : 'flex-end',
                  background: msg.sender === 'user' ? '#215E61' : '#fff',
                  color: msg.sender === 'user' ? '#F5FBE6' : '#233D4F',
                  padding: '10px 14px',
                  borderRadius: msg.sender === 'user' ? '14px 14px 0 14px' : '14px 14px 14px 0',
                  maxWidth: '85%',
                  fontSize: '13px',
                  lineHeight: '1.5',
                  boxShadow: '0 2px 6px rgba(35, 61, 79, 0.06)',
                  border: msg.sender === 'bot' ? '1px solid #215E61' : 'none'
                }}
              >
                {renderMessageContent(msg)}
              </div>
            ))}
            
            {loading && (
              <div style={{ alignSelf: 'flex-end', background: '#fff', border: '1px solid #DE802B', padding: '10px 14px', borderRadius: '14px', fontSize: '12px', color: '#233D4F', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Loader2 size={14} style={{ transform: 'rotate(0deg)', color: '#DE802B' }} />
                جاري مراجعة طلبك ببيانات السيستم الحية...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* حقل إدخال الرسائل والسؤال */}
          <form onSubmit={handleSendMessage} style={{ padding: '10px', borderTop: '1px solid #215E61', display: 'flex', gap: '8px', background: '#fff' }}>
            <input 
              type="text" 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={selectedCategory === 'general' ? "اسأل عن أي شيء بالسيستم..." : `بحث مخصص في قسم [${selectedCategory}]...`}
              style={{ flex: 1, padding: '10px 12px', borderRadius: '8px', border: '1px solid #215E61', fontSize: '13px', outline: 'none', transition: 'border-color 0.2s' }}
              onFocus={(e) => e.currentTarget.style.borderColor = '#DE802B'}
              onBlur={(e) => e.currentTarget.style.borderColor = '#215E61'}
            />
            <button 
              type="submit" 
              disabled={loading}
              style={{ background: '#215E61', color: '#F5FBE6', border: 'none', padding: '0 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', transition: 'background 0.2s' }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#233D4F'}
              onMouseLeave={(e) => e.currentTarget.style.background = '#215E61'}
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default DevSphereChatBot;