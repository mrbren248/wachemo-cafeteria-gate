import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Home,
  Building2,
  GraduationCap,
  MapPin,
  BookOpen,
  Newspaper,
  MessageSquareWarning,
  Phone,
  Shield,
  Menu,
  X,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Search,
  Navigation,
  Lock,
  LogOut,
  Plus,
  Trash2,
  Send,
  ArrowRight,
  Globe,
  Mail,
  ChevronRight,
  Calendar,
  Map as MapIcon
} from 'lucide-react';

// ============================================================================
// CORE DATA & HELPERS (WACHEMO UNIVERSITY OFFICIAL INFORMATION)
// ============================================================================
const DEFAULT_HERO_IMAGE =
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1600&q=85';

const WCU_OFFICIAL_INFO = {
  mottoEn: 'Let your light shine in the society!',
  mottoAm: 'ብርሃናችሁ በማህበረሰቡ ውስጥ ይብራ',
  established: '2012',
  initialStudents: '538',
  currentStudents: '30,000+',
  departments: '73 UG & 73 PG',
  collegesCount: '7',
  branchCampus: 'Durame Campus',
  hospital: 'Nigist Eleni Mohammed Memorial Comprehensive Specialized Hospital',
  vision:
    'To be one of the leading universities in Ethiopia in teaching, research, and community service by 2030.',
  focusAreas: ['Quality Education', 'Applied Research', 'Health & Teaching', 'Agriculture', 'Technology Transfer', 'Peace & Inclusion'],
  centers: ['Shone', 'Homacho', 'Gimbichu', 'Mudula', 'Halaba'],
  emails: {
    general: 'info@wcu.edu.et',
    registrar: 'registrarpos@wcu.edu.et',
    ict: 'ict2@wcu.edu.et'
  },
  leadership: [
    { name: 'Dr. Dawit Hayeso', role: 'University President' },
    { name: 'Sara Shikur (PhD)', role: 'VP for Academic Affairs' },
    { name: 'Ermias Molito (PhD)', role: 'VP for Research & Community Service' },
    { name: 'Mr. Zewdie Kifle', role: 'VP for Administration & Development' }
  ]
};

const TRANSLATIONS = {
  en: {
    uniName: 'Wachemo University',
    locationSub: 'Hossana • Est. 2012',
    navHome: 'Home',
    navAbout: 'About',
    navAcademics: 'Academics',
    navMap: 'Campus Map',
    navAdmissions: 'Admissions',
    navNews: 'News',
    navReport: 'Report Issue',
    navContact: 'Contact',
    staffLogin: 'Staff Login',
    heroBadge: 'Hossana, Central Ethiopia • Est. 2012',
    heroDesc:
      'A peaceful center of higher learning, applied research, and community service serving {students} scholars across 7 colleges and Durame Campus.',
    btnAdmissions: 'Admissions',
    btnCampusMap: 'Campus Map',
    qaColleges: 'Academic Colleges',
    qaCollegesSub: '73 UG & 73 PG Programs',
    qaMap: 'Campus Directory',
    qaMapSub: 'Interactive Map & Routes',
    qaIssues: 'Student Issues',
    qaIssuesSub: 'Report Maintenance & Safety',
    qaNews: 'News & Notices',
    qaNewsSub: 'Official Announcements',
    byTheNumbers: 'By the Numbers',
    peaceHeading: 'Dedicated to scholarship, dignity, and peace.',
    readHistory: 'Read Our History',
    statFounded: 'Founded',
    statStudents: 'Students',
    statPrograms: 'UG & PG',
    statColleges: 'Colleges',
    campusChronicle: 'Campus Chronicle',
    newsHeading: 'News & Upcoming Events',
    allNews: 'All News',
    academicCalendar: 'Academic Calendar',
    academicExcellence: 'Academic Excellence',
    collegesHeading: 'Colleges & Schools',
    viewAll7: 'View All 7',
    footerLinks: 'University Links',
    footerContact: 'Official Contact'
  },
  am: {
    uniName: 'ዋቸሞ ዩኒቨርሲቲ',
    locationSub: 'ሆሳዕና • ተመሠረተ 2004 ዓ.ም',
    navHome: 'መነሻ',
    navAbout: 'ስለ እኛ',
    navAcademics: 'ትምህርት',
    navMap: 'የካምፓስ ካርታ',
    navAdmissions: 'ቅበላ',
    navNews: 'ዜናዎች',
    navReport: 'ችግር አሳውቅ',
    navContact: 'አድራሻ',
    staffLogin: 'የሰራተኞች መግቢያ',
    heroBadge: 'ሆሳዕና፣ ማዕከላዊ ኢትዮጵያ • 2004 ዓ.ም',
    heroDesc:
      'በ7 ኮሌጆች እና በዱራሜ ካምፓስ {students} ተማሪዎችን የሚያገለግል ሰላማዊ የከፍተኛ ትምህርት፣ የተግባር ምርምር እና የማህበረሰብ አገልግሎት ማዕከል።',
    btnAdmissions: 'ቅበላ እና ምዝገባ',
    btnCampusMap: 'የካምፓስ ካርታ',
    qaColleges: 'የትምህርት ኮሌጆች',
    qaCollegesSub: '73 የመጀመሪያ እና 73 የሁለተኛ ዲግሪ',
    qaMap: 'የካምፓስ ማውጫ',
    qaMapSub: 'ካርታ እና የእግር አቅጣጫ',
    qaIssues: 'የተማሪዎች ጥያቄ',
    qaIssuesSub: 'ጥገና እና ደህንነት አሳውቅ',
    qaNews: 'ዜና እና ማስታወቂያ',
    qaNewsSub: 'ኦፊሴላዊ መግለጫዎች',
    byTheNumbers: 'በአሃዝ',
    peaceHeading: 'ለእውቀት፣ ለክብር እና ለሰላም የቆመ ተቋም።',
    readHistory: 'ታሪካችንን ያንብቡ',
    statFounded: 'ተመሠረተ',
    statStudents: 'ተማሪዎች',
    statPrograms: 'ፕሮግራሞች',
    statColleges: 'ኮሌጆች',
    campusChronicle: 'የካምፓስ ዜና',
    newsHeading: 'ዜናዎች እና መጪ ሁነቶች',
    allNews: 'ሁሉም ዜናዎች',
    academicCalendar: 'የትምህርት ቀን መቁጠሪያ',
    academicExcellence: 'የትምህርት ልህቀት',
    collegesHeading: 'ኮሌጆች እና ትምህርት ቤቶች',
    viewAll7: 'ሁሉንም 7 እይ',
    footerLinks: 'የዩኒቨርሲቲው ማውጫ',
    footerContact: 'ኦፊሴላዊ አድራሻ'
  }
};

export default function App() {
  const [activeRoute, setActiveRoute] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCollegeFilter, setSelectedCollegeFilter] = useState('All');
  const [selectedMapBuildingId, setSelectedMapBuildingId] = useState('gate');
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('wcu_lang_v1') || 'en';
    } catch {
      return 'en';
    }
  });
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  useEffect(() => {
    try {
      localStorage.setItem('wcu_lang_v1', lang);
    } catch {}
  }, [lang]);

    try {
      const saved = localStorage.getItem('wcu_news_v1');
      return saved ? JSON.parse(saved) : INITIAL_NEWS;
    } catch {
      return INITIAL_NEWS;
    }
  });

  const [reports, setReports] = useState(() => {
    try {
      const saved = localStorage.getItem('wcu_reports_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('wcu_news_v1', JSON.stringify(newsList));
    } catch {}
  }, [newsList]);

  useEffect(() => {
    try {
      localStorage.setItem('wcu_reports_v1', JSON.stringify(reports));
    } catch {}
  }, [reports]);

  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const [issueForm, setIssueForm] = useState({
    studentId: '',
    fullName: '',
    category: ISSUE_CATEGORIES[0],
    location: '',
    urgency: 'Medium',
    description: ''
  });

  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [adminTab, setAdminTab] = useState('reports');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [storedPinHash, setStoredPinHash] = useState(() => {
    return localStorage.getItem('wcu_admin_pin_hash') || '';
  });

  // Editable Images State (Admin Image Manager)
  const [siteImages, setSiteImages] = useState(() => {
    const defaults = {
      about: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=80',
      library: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=700&q=80',
      students: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=700&q=80'
    };
    try {
      const saved = localStorage.getItem('wcu_site_images_v1');
      return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
    } catch {
      return defaults;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('wcu_site_images_v1', JSON.stringify(siteImages));
    } catch {}
  }, [siteImages]);

  const [newNews, setNewNews] = useState({ title: '', category: 'Announcements', summary: '', img: '' });
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  const handleAdminUnlock = async (e) => {
    e.preventDefault();
    setPinError('');
    const defaultHash = await hashPin('WCU#Admin2026!');
    const activeHash = storedPinHash || defaultHash;
    const inputHash = await hashPin(pinInput.trim());

    if (inputHash === activeHash) {
      setAdminAuthenticated(true);
      setPinInput('');
      showToast('Admin Portal unlocked securely.');
    } else {
      setPinError('Incorrect Admin PIN. Default is WCU#Admin2026!');
    }
  };

  const handleSaveNewPin = async (e) => {
    e.preventDefault();
    if (newPin.length < 6) {
      showToast('PIN must be at least 6 characters.', 'error');
      return;
    }
    if (newPin !== confirmPin) {
      showToast('PIN confirmation does not match.', 'error');
      return;
    }
    const newHash = await hashPin(newPin);
    setStoredPinHash(newHash);
    localStorage.setItem('wcu_admin_pin_hash', newHash);
    setNewPin('');
    setConfirmPin('');
    showToast('Admin PIN updated and encrypted with SHA-256.');
  };

  const handleSaveHeroImage = (e) => {
    e.preventDefault();
    const trimmed = heroInputUrl.trim();
    if (!trimmed) {
      showToast('Please enter a valid image URL.', 'error');
      return;
    }
    setHeroImageUrl(trimmed);
    try {
      localStorage.setItem('wcu_hero_image_v1', trimmed);
    } catch {}
    showToast('Homepage hero photo updated!');
  };

  const handleSubmitIssue = (e) => {
    e.preventDefault();
    if (!issueForm.studentId.trim() || !issueForm.fullName.trim() || !issueForm.description.trim()) {
      showToast('Please enter your University ID, Name, and Issue Description.', 'error');
      return;
    }
    const newReport = {
      id: `RPT-${Date.now().toString().slice(-6)}`,
      ...issueForm,
      status: 'Open',
      createdAt: new Date().toLocaleString()
    };
    setReports((prev) => [newReport, ...prev]);
    setIssueForm({
      studentId: '',
      fullName: '',
      category: ISSUE_CATEGORIES[0],
      location: '',
      urgency: 'Medium',
      description: ''
    });
    showToast(`Issue submitted (${newReport.id}). Campus admin has been notified.`);
  };

  const handleUpdateReportStatus = (id, status) => {
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    showToast(`Report ${id} marked as ${status}.`);
  };

  const handleDeleteReport = (id) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
    showToast('Report deleted.');
  };

  const handlePublishNews = (e) => {
    e.preventDefault();
    if (!newNews.title.trim() || !newNews.summary.trim()) {
      showToast('Title and summary are required.', 'error');
      return;
    }
    const item = {
      id: `n-${Date.now()}`,
      title: newNews.title.trim(),
      category: newNews.category,
      summary: newNews.summary.trim(),
      img: newNews.img.trim() || 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=900&q=80',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };
    setNewsList((prev) => [item, ...prev]);
    setNewNews({ title: '', category: 'Announcements', summary: '', img: '' });
    showToast('News article published to website.');
  };

  const handleUpdateNewsImage = (id, imgUrl) => {
    setNewsList((prev) => prev.map((n) => (n.id === id ? { ...n, img: imgUrl } : n)));
  };
    setNewsList((prev) => [item, ...prev]);
    setNewNews({ title: '', category: 'Announcements', summary: '' });
    showToast('News article published to website.');
  };

  const handleDeleteNews = (id) => {
    setNewsList((prev) => prev.filter((n) => n.id !== id));
    showToast('News article removed.');
  };

  const handleLogMeal = (e) => {
    e.preventDefault();
    const idClean = mealForm.studentId.trim().toUpperCase();
    const nameClean = mealForm.name.trim();
    if (!idClean || !nameClean) {
      showToast('Student ID and Name are required.', 'error');
      return;
    }
    const now = new Date();
    const todayStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const duplicate = mealRecords.find(
      (m) => m.studentId === idClean && m.mealType === mealForm.mealType && m.date === todayStr
    );
    if (duplicate) {
      setScanResult({
        status: 'denied',
        message: `${idClean} already checked in for ${mealForm.mealType} today at ${duplicate.time}.`
      });
      showToast(`Duplicate blocked: ${idClean} already ate ${mealForm.mealType}.`, 'error');
      return;
    }
    const record = {
      id: `M-${Date.now().toString().slice(-5)}`,
      studentId: idClean,
      name: nameClean,
      mealType: mealForm.mealType,
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: todayStr,
      status: 'Verified'
    };
    setMealRecords((prev) => [record, ...prev]);
    setScanResult({
      status: 'allowed',
      message: `${record.name} (${record.studentId}) verified for ${record.mealType} at ${record.time}.`
    });
    setMealForm({ studentId: '', name: '', mealType: mealForm.mealType });
    showToast(`${record.mealType} logged for ${record.studentId}.`);
  };

  const handleDeleteMeal = (id) => {
    setMealRecords((prev) => prev.filter((m) => m.id !== id));
    showToast('Meal record deleted.');
  };

  const navigate = (route) => {
    setActiveRoute(route);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const leadNews = newsList[0] || INITIAL_NEWS[0];
  const secondaryNews = newsList.slice(1, 4);

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-slate-900 font-sans">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-5 py-3 shadow-2xl text-sm font-semibold flex items-center gap-2 ${
            toast.type === 'error' ? 'bg-rose-800 text-white' : 'bg-slate-900 text-white'
          }`}
        >
          {toast.type === 'error' ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4 text-sky-400" />}
          {toast.message}
        </div>
      )}

      {/* Official Institutional Top Bar */}
      <div className="bg-slate-950 text-slate-300 text-[11px] border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-8 flex items-center justify-between gap-2">
          <div className="truncate font-medium tracking-wide">
            {lang === 'am' ? siteInfo.mottoAm : siteInfo.mottoEn}{' '}
            <span className="hidden sm:inline text-amber-300/90 ml-2">
              {lang === 'am' ? siteInfo.mottoEn : siteInfo.mottoAm}
            </span>
          </div>
          <div className="flex items-center gap-3 md:gap-5 shrink-0">
            <div className="flex items-center bg-slate-900 border border-slate-700 overflow-hidden">
              <button
                onClick={() => setLang('en')}
                className={`px-2 py-0.5 text-[10px] font-bold transition ${
                  lang === 'en' ? 'bg-sky-700 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLang('am')}
                className={`px-2 py-0.5 text-[10px] font-bold transition ${
                  lang === 'am' ? 'bg-sky-700 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                አማ
              </button>
            </div>
            <a href={`mailto:${WCU_OFFICIAL_INFO.emails.general}`} className="hidden md:inline hover:text-white transition">
              {WCU_OFFICIAL_INFO.emails.general}
            </a>
            <button onClick={() => navigate('report')} className="hidden md:inline hover:text-white transition">
              {t.navReport}
            </button>
            <button onClick={() => navigate('admin')} className="hidden md:inline text-sky-300 hover:text-white font-semibold transition">
              {t.staffLogin}
            </button>
          </div>
        </div>
      </div>

      {/* Primary Masthead Navigation */}
      <header className="sticky top-0 z-40 bg-white border-b border-stone-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
          <button
            onClick={() => navigate('home')}
            className="flex items-center gap-3.5 text-left shrink-0"
          >
            <WachemoGateLogo className="w-11 h-11 shrink-0" />
            <div>
              <div className="font-serif font-bold text-slate-900 text-lg sm:text-xl leading-none tracking-tight">
                {t.uniName}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-sky-800 mt-1">
                {t.locationSub}
              </div>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-6">
            {[
              { id: 'home', label: t.navHome },
              { id: 'about', label: t.navAbout },
              { id: 'academics', label: t.navAcademics },
              { id: 'map', label: t.navMap },
              { id: 'admissions', label: t.navAdmissions },
              { id: 'news', label: t.navNews },
              { id: 'report', label: t.navReport },
              { id: 'contact', label: t.navContact }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`text-xs font-bold uppercase tracking-wider py-2 border-b-2 transition ${
                  activeRoute === item.id
                    ? 'border-amber-600 text-slate-900'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={() => setMobileMenuOpen((p) => !p)}
              className="p-2 text-slate-800 hover:bg-stone-100"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-stone-200 px-4 py-3 space-y-1 shadow-xl">
            {[
              { id: 'home', label: t.navHome, icon: Home },
              { id: 'about', label: t.navAbout, icon: Building2 },
              { id: 'academics', label: t.navAcademics, icon: GraduationCap },
              { id: 'map', label: t.navMap, icon: MapPin },
              { id: 'admissions', label: t.navAdmissions, icon: BookOpen },
              { id: 'news', label: t.navNews, icon: Newspaper },
              { id: 'report', label: t.navReport, icon: MessageSquareWarning },
              { id: 'contact', label: t.navContact, icon: Phone },
              { id: 'admin', label: t.staffLogin, icon: Shield }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-semibold transition ${
                    activeRoute === item.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-stone-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* ==================================================================== */}
      {/* VIEW: EDITORIAL HOME PAGE                                            */}
      {/* ==================================================================== */}
      {activeRoute === 'home' && (
        <main className="flex-1 bg-white">
          {/* Full-Bleed Architectural University Hero */}
          <section className="relative w-full min-h-[460px] lg:min-h-[560px] bg-slate-900 flex items-end overflow-hidden">
            <img
              src={heroImageUrl}
              alt="Wachemo University Main Campus"
              className="absolute inset-0 w-full h-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
            <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 pb-16 pt-28">
              <div className="max-w-2xl space-y-4">
                <div className="inline-block border-l-2 border-amber-500 pl-3 text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300">
                  {t.heroBadge}
                </div>
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.08] tracking-tight">
                  {lang === 'am' ? siteInfo.mottoAm : siteInfo.mottoEn}
                </h1>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
                  {t.heroDesc.replace('{students}', siteInfo.currentStudents)}
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => navigate('admissions')}
                    className="px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs uppercase tracking-wider transition"
                  >
                    {t.btnAdmissions}
                  </button>
                  <button
                    onClick={() => navigate('map')}
                    className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/40 text-white font-bold text-xs uppercase tracking-wider transition flex items-center gap-2"
                  >
                    <MapIcon className="w-3.5 h-3.5" />
                    {t.btnCampusMap}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Official University Quick-Access Bar (Overlapping Strip) */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8 relative z-20">
            <div className="bg-white border border-stone-300 shadow-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-stone-200">
              {[
                { label: t.qaColleges, sub: t.qaCollegesSub, route: 'academics' },
                { label: t.qaMap, sub: t.qaMapSub, route: 'map' },
                { label: t.qaIssues, sub: t.qaIssuesSub, route: 'report' },
                { label: t.qaNews, sub: t.qaNewsSub, route: 'news' }
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => navigate(item.route)}
                  className="p-5 sm:p-6 text-left hover:bg-stone-50 transition group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-base sm:text-lg font-bold text-slate-900 group-hover:text-sky-800 transition">
                      {item.label}
                    </span>
                    <ArrowRight className="w-4 h-4 text-amber-700 shrink-0 group-hover:translate-x-1 transition" />
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">{item.sub}</div>
                </button>
              ))}
            </div>
          </section>

          {/* Editorial Facts & University Profile */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20 border-b border-stone-200">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-800">{t.byTheNumbers}</p>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
                  {t.peaceHeading}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {siteInfo.vision}
                </p>
                <button
                  onClick={() => navigate('about')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-900 pb-0.5 hover:text-sky-800 hover:border-sky-800 transition"
                >
                  {t.readHistory} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-6 lg:border-l lg:border-stone-200 lg:pl-12">
                {[
                  { val: siteInfo.established, lbl: t.statFounded },
                  { val: siteInfo.currentStudents, lbl: t.statStudents },
                  { val: '73 / 73', lbl: t.statPrograms },
                  { val: siteInfo.collegesCount, lbl: t.statColleges }
                ].map((stat) => (
                  <div key={stat.lbl}>
                    <div className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">{stat.val}</div>
                    <div className="w-6 h-0.5 bg-amber-600 my-2" />
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{stat.lbl}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Magazine-Style News & Campus Events */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
            <div className="flex items-end justify-between border-b border-stone-300 pb-4 mb-10">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-800">{t.campusChronicle}</p>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 mt-1">{t.newsHeading}</h2>
              </div>
              <button
                onClick={() => navigate('news')}
                className="text-xs font-bold uppercase tracking-wider text-slate-900 hover:text-sky-800 flex items-center gap-1"
              >
                {t.allNews} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* Featured Lead Story */}
              <article className="lg:col-span-7 group cursor-pointer" onClick={() => navigate('news')}>
                <div className="overflow-hidden bg-stone-200 aspect-[16/10] mb-5">
                  <img
                    src={leadNews.img || INITIAL_NEWS[0].img}
                    alt={leadNews.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-500"
                  />
                </div>
                <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider text-sky-800 mb-2">
                  <span>{leadNews.category}</span>
                  <span className="text-stone-400">•</span>
                  <span className="text-slate-500">{leadNews.date}</span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 leading-tight group-hover:text-sky-900 transition">
                  {leadNews.title}
                </h3>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed max-w-2xl">
                  {leadNews.summary}
                </p>
              </article>

              {/* Stacked Headlines + Events */}
              <div className="lg:col-span-5 space-y-8">
                <div className="space-y-5 divide-y divide-stone-200">
                  {secondaryNews.map((item, idx) => (
                    <article
                      key={item.id}
                      onClick={() => navigate('news')}
                      className={`${idx > 0 ? 'pt-5' : ''} cursor-pointer group`}
                    >
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        <span className="text-sky-800">{item.category}</span> • {item.date}
                      </div>
                      <h4 className="font-serif text-lg font-bold text-slate-900 leading-snug group-hover:text-sky-900 transition">
                        {item.title}
                      </h4>
                    </article>
                  ))}
                </div>

                <div className="bg-stone-50 border border-stone-300 p-6 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-800">
                    <Calendar className="w-4 h-4" /> {t.academicCalendar}
                  </div>
                  <div className="space-y-4">
                    {UPCOMING_EVENTS.map((ev) => (
                      <div key={ev.title} className="flex items-start gap-4">
                        <div className="w-12 shrink-0 text-center border border-stone-300 py-1 bg-white">
                          <div className="text-lg font-serif font-bold text-slate-900 leading-none">{ev.day}</div>
                          <div className="text-[9px] font-bold uppercase tracking-wider text-sky-800 mt-0.5">{ev.month}</div>
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-900 leading-snug">{ev.title}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{ev.loc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Visual Colleges Showcase */}
          <section className="bg-stone-50 border-y border-stone-200 py-16 lg:py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="flex items-end justify-between border-b border-stone-300 pb-4 mb-10">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-800">{t.academicExcellence}</p>
                  <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 mt-1">{t.collegesHeading}</h2>
                </div>
                <button
                  onClick={() => navigate('academics')}
                  className="text-xs font-bold uppercase tracking-wider text-slate-900 hover:text-sky-800 flex items-center gap-1"
                >
                  {t.viewAll7} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {WCU_COLLEGES.slice(0, 4).map((col) => (
                  <button
                    key={col.name}
                    onClick={() => navigate('academics')}
                    className="text-left bg-white border border-stone-300 overflow-hidden group hover:border-slate-900 transition"
                  >
                    <div className="h-44 overflow-hidden bg-stone-200">
                      <img
                        src={col.img}
                        alt={col.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                    </div>
                    <div className="p-5">
                      <div className="text-[10px] font-bold uppercase tracking-widest text-amber-700">{col.category}</div>
                      <h3 className="font-serif text-lg font-bold text-slate-900 mt-1 leading-snug">{col.name}</h3>
                      <div className="text-xs text-slate-500 mt-2">{col.students} active students</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Peaceful Campus Life Callout Strip */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-700">Student Support & Voices</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
                Committed to a peaceful, safe, and responsive campus.
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Notice an issue with your dormitory, water supply, dining hall, or internet connection? Submit a report directly to campus administration with your University ID for rapid resolution.
              </p>
              <button
                onClick={() => navigate('report')}
                className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider transition"
              >
                Submit a Campus Report
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <img
                src={siteImages.library}
                alt="Quiet University Library"
                className="w-full h-56 object-cover border border-stone-300"
              />
              <img
                src={siteImages.students}
                alt="Students Studying Together"
                className="w-full h-56 object-cover border border-stone-300 mt-6"
              />
            </div>
          </section>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW: INTERACTIVE 3D & REAL-PHOTO CAMPUS MAP                         */}
      {/* ==================================================================== */}
      {activeRoute === 'map' && (
        <WachemoCampusMap3D
          selectedBuildingId={selectedMapBuildingId}
          onSelectBuilding={setSelectedMapBuildingId}
          onNavigate={navigate}
        />
      )}

      {/* ==================================================================== */}
      {/* VIEW: ABOUT WACHEMO UNIVERSITY                                       */}
      {/* ==================================================================== */}
      {activeRoute === 'about' && (
        <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-800">About Our Institution</p>
              <h1 className="font-serif text-4xl font-bold text-slate-900">Wachemo University (WCU)</h1>
              <p className="text-slate-700 leading-relaxed">
                Wachemo University commenced operations in {WCU_OFFICIAL_INFO.established}, admitting {WCU_OFFICIAL_INFO.initialStudents} students across 12 departments under 4 colleges. Today, it serves over {WCU_OFFICIAL_INFO.currentStudents} students in regular and continuing education programs across {WCU_OFFICIAL_INFO.departments} departments and {WCU_OFFICIAL_INFO.collegesCount} colleges, alongside {WCU_OFFICIAL_INFO.branchCampus} and {WCU_OFFICIAL_INFO.hospital}.
              </p>
            </div>
            <div className="lg:col-span-5">
              <img
                src={siteImages.about}
                alt="Wachemo University Architecture"
                className="w-full h-64 object-cover border border-stone-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white border border-stone-300 p-8 space-y-3">
              <h2 className="font-serif text-2xl font-bold text-slate-900">2030 Vision</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{WCU_OFFICIAL_INFO.vision}</p>
            </div>
            <div className="bg-white border border-stone-300 p-8 space-y-4">
              <h2 className="font-serif text-2xl font-bold text-slate-900">Strategic Focus Areas</h2>
              <div className="flex flex-wrap gap-2">
                {WCU_OFFICIAL_INFO.focusAreas.map((area) => (
                  <span key={area} className="px-3 py-1 bg-sky-50 border border-sky-200 text-sky-900 text-xs font-bold">
                    {area}
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-500">
                Centers: {WCU_OFFICIAL_INFO.centers.join(' • ')}
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <h2 className="font-serif text-2xl font-bold text-slate-900 border-b border-stone-300 pb-3">University Leadership</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {WCU_OFFICIAL_INFO.leadership.map((leader) => (
                <div key={leader.name} className="bg-white border border-stone-300 p-5">
                  <div className="font-serif font-bold text-slate-900 text-lg">{leader.name}</div>
                  <div className="text-xs text-sky-800 font-semibold mt-1 leading-relaxed">{leader.role}</div>
                </div>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW: ACADEMICS & COLLEGES                                           */}
      {/* ==================================================================== */}
      {activeRoute === 'academics' && (
        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-300 pb-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-800">Academic Directory</p>
              <h1 className="font-serif text-4xl font-bold text-slate-900 mt-1">Colleges & Programs</h1>
            </div>
            <div className="flex flex-wrap gap-2">
              {['All', 'Engineering', 'Science', 'Health', 'Agriculture', 'Business', 'Social', 'Education'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCollegeFilter(cat)}
                  className={`px-3 py-1.5 text-xs font-bold border transition ${
                    selectedCollegeFilter === cat
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-stone-300 hover:border-slate-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {WCU_COLLEGES.filter((c) => selectedCollegeFilter === 'All' || c.category === selectedCollegeFilter).map((col) => (
              <div key={col.name} className="bg-white border border-stone-300 overflow-hidden flex flex-col">
                <img src={col.img} alt={col.name} className="w-full h-44 object-cover" />
                <div className="p-6 space-y-3 flex-1">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="uppercase tracking-wider text-sky-800">{col.category}</span>
                    <span className="text-slate-500">{col.students} students</span>
                  </div>
                  <h2 className="font-serif text-xl font-bold text-slate-900">{col.name}</h2>
                  <ul className="space-y-1.5 text-sm text-slate-600 pt-1">
                    {col.programs.map((p) => (
                      <li key={p} className="flex items-center gap-2">
                        <ChevronRight className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW: ADMISSIONS                                                     */}
      {/* ==================================================================== */}
      {activeRoute === 'admissions' && (
        <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-8">
          <div className="border-b border-stone-300 pb-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-800">Join Wachemo University</p>
            <h1 className="font-serif text-4xl font-bold text-slate-900 mt-1">Admissions & Enrollment</h1>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Check Eligibility', desc: 'Meet Ministry of Education placement criteria or postgraduate entrance requirements.' },
              { step: '02', title: 'Prepare Documents', desc: 'Original Grade 12 transcript, national ID, 4 passport photos, and placement slip.' },
              { step: '03', title: 'Register on Campus', desc: 'Complete biometric ID enrollment and receive your dorm and cafeteria smart card.' }
            ].map((s) => (
              <div key={s.step} className="bg-white border border-stone-300 p-6 space-y-2">
                <div className="text-3xl font-serif font-bold text-amber-700">{s.step}</div>
                <h3 className="font-serif text-xl font-bold text-slate-900">{s.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW: NEWS & EVENTS                                                  */}
      {/* ==================================================================== */}
      {activeRoute === 'news' && (
        <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-8">
          <div className="border-b border-stone-300 pb-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-800">Campus Updates</p>
            <h1 className="font-serif text-4xl font-bold text-slate-900 mt-1">News & Announcements</h1>
          </div>
          <div className="space-y-6">
            {newsList.map((item) => (
              <article key={item.id} className="bg-white border border-stone-300 grid grid-cols-1 sm:grid-cols-12 overflow-hidden">
                <div className="sm:col-span-4 bg-stone-200 min-h-[180px]">
                  <img
                    src={item.img || INITIAL_NEWS[0].img}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="sm:col-span-8 p-6 space-y-2">
                  <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider">
                    <span className="text-sky-800">{item.category}</span>
                    <span className="text-stone-400">•</span>
                    <span className="text-slate-500">{item.date}</span>
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-slate-900">{item.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.summary}</p>
                </div>
              </article>
            ))}
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW: CAMPUS ISSUE REPORTING PORTAL                                  */}
      {/* ==================================================================== */}
      {activeRoute === 'report' && (
        <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-14 space-y-6">
          <div className="border-b border-stone-300 pb-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-rose-700">Student & Staff Voices</p>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 mt-1">Report a Campus Issue</h1>
            <p className="text-sm text-slate-600 mt-1">
              Submit any issue happening across Wachemo University. Your University ID is required so campus administration can follow up.
            </p>
          </div>
          <form onSubmit={handleSubmitIssue} className="bg-white border border-stone-300 p-6 sm:p-8 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">University ID *</label>
                <input
                  type="text"
                  required
                  value={issueForm.studentId}
                  onChange={(e) => setIssueForm({ ...issueForm, studentId: e.target.value })}
                  placeholder="e.g. WCU1501234"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm focus:outline-none focus:border-sky-700"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={issueForm.fullName}
                  onChange={(e) => setIssueForm({ ...issueForm, fullName: e.target.value })}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm focus:outline-none focus:border-sky-700"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Issue Category</label>
                <select
                  value={issueForm.category}
                  onChange={(e) => setIssueForm({ ...issueForm, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm focus:outline-none focus:border-sky-700"
                >
                  {ISSUE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Urgency Level</label>
                <select
                  value={issueForm.urgency}
                  onChange={(e) => setIssueForm({ ...issueForm, urgency: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm focus:outline-none focus:border-sky-700"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Emergency">Emergency</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Location / Building / Room</label>
              <input
                type="text"
                value={issueForm.location}
                onChange={(e) => setIssueForm({ ...issueForm, location: e.target.value })}
                placeholder="e.g. Dorm Block 4, Room 203"
                className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm focus:outline-none focus:border-sky-700"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Describe the Issue *</label>
              <textarea
                rows={4}
                required
                value={issueForm.description}
                onChange={(e) => setIssueForm({ ...issueForm, description: e.target.value })}
                placeholder="Provide clear details so administration can resolve it quickly..."
                className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm focus:outline-none focus:border-sky-700"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition"
            >
              <Send className="w-4 h-4" />
              Submit Issue Report
            </button>
          </form>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW: CONTACT                                                        */}
      {/* ==================================================================== */}
      {activeRoute === 'contact' && (
        <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-800">Get In Touch</p>
            <h1 className="font-serif text-4xl font-bold text-slate-900">Contact WCU</h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Reach out to our main campus administration in Hossana for academic, admissions, or partnership inquiries.
            </p>
            <div className="space-y-3 pt-2 text-sm text-slate-700">
              <div className="flex items-center gap-3"><MapPin className="w-4 h-4 text-sky-800" /> P.O. Box 667, Hossana, Central Ethiopia</div>
              <div className="flex items-center gap-3"><Mail className="w-4 h-4 text-sky-800" /> General: {WCU_OFFICIAL_INFO.emails.general}</div>
              <div className="flex items-center gap-3"><Mail className="w-4 h-4 text-sky-800" /> Registrar: {WCU_OFFICIAL_INFO.emails.registrar}</div>
              <div className="flex items-center gap-3"><Mail className="w-4 h-4 text-sky-800" /> ICT Directorate: {WCU_OFFICIAL_INFO.emails.ict}</div>
              <div className="flex items-center gap-3"><Globe className="w-4 h-4 text-sky-800" /> www.wcu.edu.et</div>
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setContactSubmitted(true);
              setContactForm({ name: '', email: '', subject: '', message: '' });
              showToast('Your message has been sent.');
            }}
            className="bg-white border border-stone-300 p-6 space-y-4"
          >
            {contactSubmitted && (
              <div className="p-3 bg-sky-50 border border-sky-200 text-sky-900 text-xs font-bold">
                Thank you! We received your message.
              </div>
            )}
            <input
              type="text"
              required
              placeholder="Your Name"
              value={contactForm.name}
              onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm"
            />
            <input
              type="email"
              required
              placeholder="Your Email"
              value={contactForm.email}
              onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Subject"
              value={contactForm.subject}
              onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm"
            />
            <textarea
              rows={4}
              required
              placeholder="Message..."
              value={contactForm.message}
              onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm"
            />
            <button
              type="submit"
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider transition"
            >
              Send Message
            </button>
          </form>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW: ADMIN PORTAL (SHA-256 PIN LOCKED)                              */}
      {/* ==================================================================== */}
      {activeRoute === 'admin' && (
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-14">
          {!adminAuthenticated ? (
            <div className="max-w-md mx-auto bg-white border border-stone-300 p-8 space-y-5 text-center">
              <div className="w-12 h-12 bg-slate-900 text-white flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-serif text-2xl font-bold text-slate-900">Staff & Admin Portal</h1>
                <p className="text-xs text-slate-500 mt-1">
                  Enter your encrypted Administrator PIN to access Issue Reports, Website CMS, and Campus Photo Settings.
                </p>
              </div>
              <form onSubmit={handleAdminUnlock} className="space-y-3 text-left">
                <input
                  type="password"
                  required
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter Admin PIN..."
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-300 text-sm focus:outline-none focus:border-sky-700"
                />
                {pinError && <p className="text-xs text-rose-700 font-semibold">{pinError}</p>}
                <button
                  type="submit"
                  className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider transition"
                >
                  Unlock Admin Portal
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-300 pb-4">
                <div>
                  <h1 className="font-serif text-3xl font-bold text-slate-900">WCU Admin Control Panel</h1>
                  <p className="text-xs text-slate-500">Manage campus issue reports, website news, hero photo, and security PIN.</p>
                </div>
                <button
                  onClick={() => setAdminAuthenticated(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-stone-200 hover:bg-stone-300 text-xs font-bold text-slate-800 transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Lock Portal
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'reports', label: `Issue Reports (${reports.length})` },
                  { id: 'meals', label: `Cafeteria & Meal History (${mealRecords.length})` },
                  { id: 'cms', label: 'Website News CMS' },
                  { id: 'settings', label: 'Edit Site Info' },
                  { id: 'security', label: 'Security & Campus Photo' }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setAdminTab(t.id)}
                    className={`px-4 py-2 text-xs font-bold border transition ${
                      adminTab === t.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-stone-300 hover:border-slate-900'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {adminTab === 'reports' && (
                <div className="space-y-3">
                  {reports.length === 0 ? (
                    <div className="bg-white border border-stone-300 p-8 text-center text-sm text-slate-500">
                      No campus issue reports submitted yet.
                    </div>
                  ) : (
                    reports.map((r) => (
                      <div key={r.id} className="bg-white border border-stone-300 p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                            <span className="text-slate-900">{r.id}</span>
                            <span className="text-sky-800">{r.studentId}</span>
                            <span className="px-2 py-0.5 bg-stone-100 border border-stone-300 text-slate-700">{r.category}</span>
                            <span className="text-amber-700">{r.urgency}</span>
                            <span className="text-slate-400">• {r.createdAt}</span>
                          </div>
                          <div className="font-bold text-slate-900 text-sm">{r.fullName} {r.location ? `— ${r.location}` : ''}</div>
                          <p className="text-xs text-slate-600 leading-relaxed">{r.description}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            value={r.status}
                            onChange={(e) => handleUpdateReportStatus(r.id, e.target.value)}
                            className="px-2.5 py-1.5 bg-stone-50 border border-stone-300 text-xs font-bold"
                          >
                            <option value="Open">Open</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                          <button
                            onClick={() => handleDeleteReport(r.id)}
                            className="p-2 text-rose-700 hover:bg-rose-50"
                            title="Delete report"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {adminTab === 'meals' && (
                <div className="space-y-6">
                  {/* Live Meal Stats Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { label: 'Total Logged', value: mealRecords.length, tone: 'text-slate-900' },
                      { label: 'Breakfast', value: mealRecords.filter((m) => m.mealType === 'Breakfast').length, tone: 'text-sky-800' },
                      { label: 'Lunch', value: mealRecords.filter((m) => m.mealType === 'Lunch').length, tone: 'text-amber-700' },
                      { label: 'Dinner', value: mealRecords.filter((m) => m.mealType === 'Dinner').length, tone: 'text-indigo-800' }
                    ].map((s) => (
                      <div key={s.label} className="bg-white border border-stone-300 p-4">
                        <div className={`font-serif text-2xl font-bold ${s.tone}`}>{s.value}</div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mt-0.5">{s.label}</div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <form onSubmit={handleLogMeal} className="bg-white border border-stone-300 p-6 space-y-4 h-fit">
                      <h2 className="font-serif text-xl font-bold text-slate-900">Cafeteria Gate Scanner</h2>
                      <p className="text-xs text-slate-500">
                        Admin-only check-in. Automatically blocks duplicate meals for the same student and meal window today.
                      </p>

                      {scanResult && (
                        <div
                          className={`p-3 border-l-4 text-xs font-bold ${
                            scanResult.status === 'allowed'
                              ? 'bg-emerald-50 border-emerald-700 text-emerald-950'
                              : 'bg-rose-50 border-rose-700 text-rose-950'
                          }`}
                        >
                          {scanResult.status === 'allowed' ? 'ACCESS GRANTED — ' : 'DUPLICATE BLOCKED — '}
                          {scanResult.message}
                        </div>
                      )}

                      <input
                        type="text"
                        required
                        value={mealForm.studentId}
                        onChange={(e) => setMealForm({ ...mealForm, studentId: e.target.value })}
                        placeholder="Scan / Enter Student ID (e.g. WCU1501234)"
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm focus:outline-none focus:border-sky-700"
                      />
                      <input
                        type="text"
                        required
                        value={mealForm.name}
                        onChange={(e) => setMealForm({ ...mealForm, name: e.target.value })}
                        placeholder="Student Full Name"
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm focus:outline-none focus:border-sky-700"
                      />
                      <select
                        value={mealForm.mealType}
                        onChange={(e) => setMealForm({ ...mealForm, mealType: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm"
                      >
                        <option value="Breakfast">Breakfast</option>
                        <option value="Lunch">Lunch</option>
                        <option value="Dinner">Dinner</option>
                      </select>
                      <button
                        type="submit"
                        className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider"
                      >
                        Verify & Log Meal
                      </button>
                    </form>

                    <div className="lg:col-span-2 bg-white border border-stone-300 overflow-hidden">
                      <div className="p-3 border-b border-stone-200 flex items-center gap-2 bg-stone-50">
                        <Search className="w-4 h-4 text-slate-400 shrink-0" />
                        <input
                          type="text"
                          value={mealSearch}
                          onChange={(e) => setMealSearch(e.target.value)}
                          placeholder="Search student ID, name, or meal type..."
                          className="w-full bg-transparent text-xs text-slate-800 focus:outline-none"
                        />
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-stone-100 border-b border-stone-300 text-slate-700 uppercase tracking-wider">
                            <tr>
                              <th className="px-4 py-3">Student ID</th>
                              <th className="px-4 py-3">Name</th>
                              <th className="px-4 py-3">Meal</th>
                              <th className="px-4 py-3">Time / Date</th>
                              <th className="px-4 py-3 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-stone-200">
                            {mealRecords.filter((m) => {
                              const q = mealSearch.trim().toLowerCase();
                              if (!q) return true;
                              return (
                                m.studentId.toLowerCase().includes(q) ||
                                m.name.toLowerCase().includes(q) ||
                                m.mealType.toLowerCase().includes(q)
                              );
                            }).length === 0 ? (
                              <tr>
                                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                                  No matching meal records found.
                                </td>
                              </tr>
                            ) : (
                              mealRecords
                                .filter((m) => {
                                  const q = mealSearch.trim().toLowerCase();
                                  if (!q) return true;
                                  return (
                                    m.studentId.toLowerCase().includes(q) ||
                                    m.name.toLowerCase().includes(q) ||
                                    m.mealType.toLowerCase().includes(q)
                                  );
                                })
                                .map((m) => (
                                  <tr key={m.id} className="hover:bg-stone-50">
                                    <td className="px-4 py-3 font-bold text-slate-900">{m.studentId}</td>
                                    <td className="px-4 py-3 text-slate-700">{m.name}</td>
                                    <td className="px-4 py-3">
                                      <span className="px-2 py-0.5 bg-sky-50 border border-sky-200 text-sky-900 font-bold">
                                        {m.mealType}
                                      </span>
                                    </td>
                                    <td className="px-4 py-3 text-slate-500">{m.time} • {m.date}</td>
                                    <td className="px-4 py-3 text-right">
                                      <button
                                        onClick={() => handleDeleteMeal(m.id)}
                                        className="text-rose-700 hover:underline font-bold"
                                      >
                                        Delete
                                      </button>
                                    </td>
                                  </tr>
                                ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {adminTab === 'settings' && (
                <div className="bg-white border border-stone-300 p-6 space-y-4 max-w-2xl">
                  <h2 className="font-serif text-xl font-bold text-slate-900">Edit University Site Information</h2>
                  <p className="text-xs text-slate-500">Changes save automatically and update across your portal.</p>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">University Motto (English)</label>
                      <input
                        type="text"
                        value={siteInfo.mottoEn}
                        onChange={(e) => setSiteInfo({ ...siteInfo, mottoEn: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Total Enrolled Students</label>
                      <input
                        type="text"
                        value={siteInfo.currentStudents}
                        onChange={(e) => setSiteInfo({ ...siteInfo, currentStudents: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">General Contact Email</label>
                      <input
                        type="email"
                        value={siteInfo.emails.general}
                        onChange={(e) => setSiteInfo({ ...siteInfo, emails: { ...siteInfo.emails, general: e.target.value } })}
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">2030 Vision Statement</label>
                      <textarea
                        rows={3}
                        value={siteInfo.vision}
                        onChange={(e) => setSiteInfo({ ...siteInfo, vision: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              {adminTab === 'cms' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <form onSubmit={handlePublishNews} className="bg-white border border-stone-300 p-6 space-y-4">
                    <h2 className="font-serif text-xl font-bold text-slate-900">Publish New Announcement</h2>
                    <input
                      type="text"
                      required
                      value={newNews.title}
                      onChange={(e) => setNewNews({ ...newNews, title: e.target.value })}
                      placeholder="Headline title..."
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm"
                    />
                    <input
                      type="url"
                      value={newNews.img}
                      onChange={(e) => setNewNews({ ...newNews, img: e.target.value })}
                      placeholder="Image URL (optional, .jpg / .png)"
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm"
                    />
                    <select
                      value={newNews.category}
                      onChange={(e) => setNewNews({ ...newNews, category: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm"
                    >
                      <option value="Announcements">Announcements</option>
                      <option value="Academics">Academics</option>
                      <option value="Research">Research</option>
                      <option value="Innovation">Innovation</option>
                    </select>
                    <textarea
                      rows={4}
                      required
                      value={newNews.summary}
                      onChange={(e) => setNewNews({ ...newNews, summary: e.target.value })}
                      placeholder="Article summary..."
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm"
                    />
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4" /> Publish News
                    </button>
                  </form>
                  <div className="space-y-3">
                    {newsList.map((n) => (
                      <div key={n.id} className="bg-white border border-stone-300 p-4 flex items-start justify-between gap-3">
                        <div>
                          <div className="text-[11px] font-bold text-sky-800">{n.category} • {n.date}</div>
                          <div className="font-serif font-bold text-slate-900">{n.title}</div>
                        </div>
                        <button
                          onClick={() => handleDeleteNews(n.id)}
                          className="p-2 text-rose-700 hover:bg-rose-50 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {adminTab === 'security' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <form onSubmit={handleSaveNewPin} className="bg-white border border-stone-300 p-6 space-y-4">
                      <h2 className="font-serif text-xl font-bold text-slate-900">Change Admin PIN (SHA-256)</h2>
                      <input
                        type="password"
                        required
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value)}
                        placeholder="New private PIN (min 6 chars)"
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm"
                      />
                      <input
                        type="password"
                        required
                        value={confirmPin}
                        onChange={(e) => setConfirmPin(e.target.value)}
                        placeholder="Confirm new PIN"
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm"
                      />
                      <button
                        type="submit"
                        className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider"
                      >
                        Save Encrypted PIN
                      </button>
                    </form>

                    <form onSubmit={handleSaveHeroImage} className="bg-white border border-stone-300 p-6 space-y-4">
                      <h2 className="font-serif text-xl font-bold text-slate-900">Homepage Hero Image</h2>
                      <div className="h-24 bg-stone-100 border border-stone-200 overflow-hidden">
                        <img src={heroImageUrl} alt="Hero Preview" className="w-full h-full object-cover" />
                      </div>
                      <input
                        type="url"
                        required
                        value={heroInputUrl}
                        onChange={(e) => setHeroInputUrl(e.target.value)}
                        placeholder="https://example.com/wachemo-gate.jpg"
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 text-sm"
                      />
                      <button
                        type="submit"
                        className="w-full py-2.5 bg-sky-800 hover:bg-sky-900 text-white font-bold text-xs uppercase tracking-wider"
                      >
                        Update Hero Photo
                      </button>
                    </form>
                  </div>

                  {/* Full Site Image Manager */}
                  <div className="bg-white border border-stone-300 p-6 space-y-5">
                    <div>
                      <h2 className="font-serif text-xl font-bold text-slate-900">All Website Images Manager</h2>
                      <p className="text-xs text-slate-500">Edit any campus photo or news article image below. Changes save automatically.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {[
                        { key: 'about', label: 'About Page Campus Photo' },
                        { key: 'library', label: 'Homepage Library Photo' },
                        { key: 'students', label: 'Homepage Student Life Photo' }
                      ].map((imgItem) => (
                        <div key={imgItem.key} className="border border-stone-200 p-3 space-y-2 bg-stone-50">
                          <div className="text-xs font-bold text-slate-800">{imgItem.label}</div>
                          <img
                            src={siteImages[imgItem.key]}
                            alt={imgItem.label}
                            className="w-full h-28 object-cover border border-stone-300 bg-white"
                          />
                          <input
                            type="url"
                            value={siteImages[imgItem.key]}
                            onChange={(e) => setSiteImages({ ...siteImages, [imgItem.key]: e.target.value })}
                            placeholder="Paste direct image URL..."
                            className="w-full px-2.5 py-1.5 bg-white border border-stone-300 text-xs"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-stone-200 space-y-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">News Article Images</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {newsList.map((n) => (
                          <div key={n.id} className="flex items-center gap-3 border border-stone-200 p-2.5 bg-stone-50">
                            <img
                              src={n.img || INITIAL_NEWS[0].img}
                              alt={n.title}
                              className="w-16 h-12 object-cover border border-stone-300 shrink-0 bg-white"
                            />
                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="text-[11px] font-bold text-slate-800 truncate">{n.title}</div>
                              <input
                                type="url"
                                value={n.img || ''}
                                onChange={(e) => handleUpdateNewsImage(n.id, e.target.value)}
                                placeholder="News image URL..."
                                className="w-full px-2 py-1 bg-white border border-stone-300 text-[11px]"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      )}

      {/* Editorial Footer */}
      <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <WachemoGateLogo className="w-9 h-9" />
              <div>
                <div className="font-serif font-bold text-white text-base">Wachemo University</div>
                <div className="text-sky-400 text-[10px] uppercase tracking-widest">Hossana, Ethiopia</div>
              </div>
            </div>
            <p className="leading-relaxed">
              "{WCU_OFFICIAL_INFO.mottoEn}" — Committed to peace, academic rigor, and community transformation since 2012.
            </p>
          </div>
          <div className="space-y-2">
            <div className="text-white font-bold uppercase tracking-wider text-[11px] mb-2">{t.footerLinks}</div>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => navigate('about')} className="text-left hover:text-white">{t.navAbout}</button>
              <button onClick={() => navigate('academics')} className="text-left hover:text-white">{t.navAcademics}</button>
              <button onClick={() => navigate('map')} className="text-left hover:text-white">{t.navMap}</button>
              <button onClick={() => navigate('admissions')} className="text-left hover:text-white">{t.navAdmissions}</button>
              <button onClick={() => navigate('news')} className="text-left hover:text-white">{t.navNews}</button>
              <button onClick={() => navigate('report')} className="text-left hover:text-white">{t.navReport}</button>
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-white font-bold uppercase tracking-wider text-[11px] mb-2">{t.footerContact}</div>
            <div>P.O. Box 667, Hossana, Central Ethiopia</div>
            <div>{WCU_OFFICIAL_INFO.emails.general}</div>
            <div>{WCU_OFFICIAL_INFO.emails.registrar}</div>
            <button onClick={() => navigate('admin')} className="text-sky-400 hover:text-white font-semibold pt-1">
              Staff & Admin Portal →
            </button>
          </div>
        </div>
        <div className="border-t border-slate-800/80 py-4 text-center text-[11px] text-slate-500">
          © {new Date().getFullYear()} Wachemo University. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
