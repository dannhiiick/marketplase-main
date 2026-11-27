"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowLeft, Check, ChevronRight, Star, Package, TrendingUp, Eye, EyeOff } from "lucide-react";
import { NexusLogo } from "@/components/NexusLogo";

const PERKS = [
  { icon: TrendingUp, title: "Тысячи покупателей", titleKz: "Мыңдаған сатып алушылар", desc: "Доступ к глобальной аудитории коллекционеров и дизайнеров.", descKz: "Коллекционерлар мен дизайнерлердің ғаламдық аудиториясына қол жетімділік." },
  { icon: Star, title: "Честные выплаты", titleKz: "Әділ төлем", desc: "До 85% с каждой продажи — прозрачная система без скрытых комиссий.", descKz: "Әрбір сатылымнан 85%-ға дейін — жасырын комиссиясыз ашық жүйе." },
  { icon: Package, title: "Мгновенная публикация", titleKz: "Лезде жариялау", desc: "Загружайте и публикуйте свои товары в несколько кликов.", descKz: "Тауарларыңызды бірнеше шертумен жүктеп, жариялаңыз." },
];

type Step = "info" | "auth" | "register" | "success";
type AuthMode = "login" | "register";

export default function BecomeSellerPage() {
  const [lang, setLang] = useState<"kz" | "ru">("ru");
  const [step, setStep] = useState<Step>("info");
  const [authMode, setAuthMode] = useState<AuthMode>("register");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [registeredName, setRegisteredName] = useState("");

  // Login form
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register form
  const [form, setForm] = useState({
    name: "", email: "", password: "", confirmPassword: "",
    specialty: "", bio: "", storeName: "", phone: "", city: "", category: ""
  });

  const resetErrors = () => { setError(""); setSuccess(""); };

  const switchMode = (m: AuthMode) => { setAuthMode(m); resetErrors(); };

  /* ── Login ── */
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); resetErrors();
    try {
      const res = await fetch("/api/auth", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || (lang === "kz" ? "Қате email немесе пароль" : "Неверный email или пароль")); return; }
      if (data.role === "support") { setError(lang === "kz" ? "Қол жетімділік жоқ" : "Нет доступа"); return; }
      // Redirect to dashboard
      window.location.href = "/dashboard";
    } catch { setError(lang === "kz" ? "Сервермен байланыс қатесі" : "Ошибка соединения с сервером"); }
    finally { setLoading(false); }
  };

  /* ── Register ── */
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    resetErrors();
    if (!form.name || !form.email || !form.password || !form.specialty) {
      setError(lang === "kz" ? "Барлық міндетті өрістерді толтырыңыз" : "Заполните все обязательные поля");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError(lang === "kz" ? "Парольдер сәйкес келмейді" : "Пароли не совпадают");
      return;
    }
    if (form.password.length < 6) {
      setError(lang === "kz" ? "Құпиясөз кемінде 6 таңба болуы керек" : "Пароль должен быть не менее 6 символов");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name, email: form.email, password: form.password,
          role: "seller", specialty: form.specialty, bio: form.bio,
          storeName: form.storeName, phone: form.phone, city: form.city,
          category: form.category,
          avatar: `https://picsum.photos/seed/${Date.now().toString(36)}/200/200`,
          sales: 0, rating: 0,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || (lang === "kz" ? "Тіркелу қатесі" : "Ошибка регистрации"));
        return;
      }
      setRegisteredName(form.name);
      setStep("success");
    } catch {
      setError(lang === "kz" ? "Қате пайда болды, қайталап көріңіз" : "Произошла ошибка, попробуйте снова");
    }
    setLoading(false);
  };

  const inputCls = "w-full px-4 py-3.5 rounded-xl bg-white/[0.04] border border-white/10 focus:border-[#ff8040] focus:outline-none transition-colors text-sm placeholder-white/20";

  return (
    <main className="min-h-screen bg-black text-white selection:bg-[#ff8040]/30">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#ff8040]/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[100px]" />
      </div>

      {/* Navbar */}
      <nav className="h-16 border-b border-white/10 flex items-center justify-between px-6 md:px-12 bg-black/80 backdrop-blur-xl sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative">
            <NexusLogo size={36} />
            <div className="absolute inset-0 rounded-[10px] ring-1 ring-white/10 group-hover:ring-[#ff8040]/40 transition-all" />
          </div>
          <span className="text-[22px] font-black tracking-[-0.04em]">Play<span className="text-[#FF1493]">Toys</span></span>
        </Link>
        <div className="flex items-center gap-4">
          <button onClick={() => setLang(lang === "kz" ? "ru" : "kz")}
            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-bold uppercase transition-colors">{lang}</button>
          <Link href="/" className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm font-semibold">
            <ArrowLeft className="w-4 h-4" /> {lang === "kz" ? "Басты бетке" : "Главная"}
          </Link>
        </div>
      </nav>

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-16">

        {/* ── INFO STEP ── */}
        {step === "info" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center min-h-[70vh]">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#ff8040]/10 border border-[#ff8040]/20 text-[#ff8040] text-xs font-bold uppercase tracking-wider mb-8">
                <div className="w-2 h-2 rounded-full bg-[#ff8040] animate-pulse" />
                {lang === "ru" ? "Стать продавцом" : "Сатушы болу"}
              </div>
              <h1 className="text-5xl md:text-7xl font-black leading-[0.9] mb-6">
                {lang === "kz" ? (<>Жаса.<br /><span className="text-[#ff8040]">Сата.</span><br />Табыс.</>) : (<>Создавай.<br /><span className="text-[#ff8040]">Продавай.</span><br />Зарабатывай.</>)}
              </h1>
              <p className="text-white/50 text-lg leading-relaxed mb-10 max-w-md">
                {lang === "ru"
                  ? "Присоединяйтесь к тысячам продавцов игрушек, которые монетизируют свой талант на PlayToys."
                  : "Мыңдаған ойыншық сатушыларына қосылыңыз, олар PlayToys платформасында дарындарын ақшаға айналдырады."}
              </p>
              <div className="flex flex-col gap-4 mb-10">
                {PERKS.map((perk, i) => (
                  <div key={i} className="flex items-start gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-[#ff8040]/20 transition-colors group">
                    <div className="w-10 h-10 rounded-xl bg-[#ff8040]/10 flex items-center justify-center shrink-0 group-hover:bg-[#ff8040]/20 transition-colors">
                      <perk.icon className="w-5 h-5 text-[#ff8040]" />
                    </div>
                    <div>
                      <p className="font-bold text-sm mb-1">{lang === "kz" ? perk.titleKz : perk.title}</p>
                      <p className="text-xs text-white/40 leading-relaxed">{lang === "kz" ? perk.descKz : perk.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={() => setStep("auth")}
                className="group flex items-center gap-3 px-8 py-4 rounded-full bg-[#ff8040] text-black font-bold hover:bg-[#ff9060] transition-all hover:shadow-[0_0_40px_rgba(255,128,64,0.4)]">
                {lang === "ru" ? "Начать регистрацию" : "Тіркелуді бастау"}
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* Right — Stats */}
            <div className="hidden lg:block">
              <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-8 backdrop-blur-xl">
                <p className="text-white/30 text-sm font-semibold mb-8">{lang === "kz" ? "Біздің сатушылар табыс табады" : "Наши продавцы зарабатывают"}</p>
                <div className="grid grid-cols-2 gap-4 mb-8">
                  {[
                    { v: "85%", l: lang === "ru" ? "Комиссия продавца" : "Сатушы комиссиясы" },
                    { v: "12K+", l: lang === "ru" ? "Активных покупателей" : "Белсенді сатып алушылар" },
                    { v: "3.2K", l: lang === "ru" ? "Продавцов на платформе" : "Платформадағы сатушылар" },
                    { v: "350М ₸", l: lang === "ru" ? "Объём выплат" : "Төлем сомасы" },
                  ].map((s, i) => (
                    <div key={i} className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                      <div className="text-3xl font-black text-[#ff8040] mb-1">{s.v}</div>
                      <div className="text-xs text-white/30">{s.l}</div>
                    </div>
                  ))}
                </div>
                <div className="flex -space-x-3">
                  {["av1", "av2", "av3", "av4", "av5"].map(seed => (
                    <img key={seed} src={`https://picsum.photos/seed/${seed}/40/40`} className="w-10 h-10 rounded-full border-2 border-black object-cover" />
                  ))}
                  <div className="w-10 h-10 rounded-full bg-[#ff8040]/20 border-2 border-black flex items-center justify-center text-[10px] font-bold text-[#ff8040]">+3K</div>
                </div>
                <p className="text-white/30 text-xs mt-3">{lang === "kz" ? "PlayToys-та сатулады" : "Уже продают на PlayToys"}</p>
              </div>
            </div>
          </div>
        )}

        {/* ── AUTH STEP (Login + Register tabs) ── */}
        {step === "auth" && (
          <div className="max-w-lg mx-auto">
            <button onClick={() => setStep("info")} className="flex items-center gap-2 text-white/40 hover:text-white text-sm font-semibold mb-8 transition-colors">
              <ArrowLeft className="w-4 h-4" /> {lang === "kz" ? "Артқа" : "Назад"}
            </button>

            <div className="p-8 rounded-3xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl shadow-[0_40px_120px_rgba(0,0,0,0.5)]">
              {/* Header */}
              <div className="mb-7 text-center">
                <NexusLogo size={38} className="mx-auto mb-3" />
                <h2 className="text-2xl font-black">
                  {authMode === "register"
                    ? (lang === "kz" ? "Сатушы тіркелуі" : "Регистрация продавца")
                    : (lang === "kz" ? "Аккаунтқа кіру" : "Войти в аккаунт")}
                </h2>
                <p className="text-white/35 text-sm mt-1">
                  {authMode === "register"
                    ? (lang === "kz" ? "Сатушы аккаунтын құрыңыз" : "Создайте аккаунт продавца")
                    : (lang === "kz" ? "Бар аккаунтқа кіріңіз" : "Войдите в существующий аккаунт")}
                </p>
              </div>

              {/* Tabs */}
              <div className="flex p-1 mb-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                {(["register", "login"] as AuthMode[]).map((m) => (
                  <button key={m} onClick={() => switchMode(m)}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${authMode === m ? "bg-[#ff8040] text-black shadow-[0_0_20px_rgba(255,128,64,0.25)]" : "text-white/40 hover:text-white"}`}>
                    {m === "register"
                      ? (lang === "kz" ? "Тіркелу" : "Регистрация")
                      : (lang === "kz" ? "Кіру" : "Войти")}
                  </button>
                ))}
              </div>

              {/* Alerts */}
              {error && <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">⚠ {error}</div>}
              {success && <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">✓ {success}</div>}

              {/* ── LOGIN FORM ── */}
              {authMode === "login" && (
                <form onSubmit={handleLogin} className="flex flex-col gap-4">
                  <div>
                    <label className="text-[11px] font-bold text-white/35 uppercase tracking-wider mb-1.5 block">Email</label>
                    <input type="email" placeholder="your@email.com" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} required className={inputCls} />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-white/35 uppercase tracking-wider mb-1.5 block">{lang === "kz" ? "Пароль" : "Пароль"}</label>
                    <div className="relative">
                      <input type={showPass ? "text" : "password"} placeholder="••••••••" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} required
                        className={inputCls + " pr-11"} />
                      <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors">
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <button type="submit" disabled={loading}
                    className="w-full py-3.5 mt-2 rounded-xl bg-[#ff8040] text-black font-bold hover:bg-[#ff9060] transition-all hover:shadow-[0_0_30px_rgba(255,128,64,0.3)] disabled:opacity-60 disabled:cursor-not-allowed text-sm">
                    {loading ? (lang === "kz" ? "Жүктелуде..." : "Входим...") : (lang === "kz" ? "Кіру" : "Войти")}
                  </button>
                  <p className="text-center text-xs text-white/25 mt-2">
                    {lang === "kz" ? "Аккаунт жоқ па? " : "Нет аккаунта? "}
                    <button type="button" onClick={() => switchMode("register")} className="text-[#ff8040] hover:text-[#ff9060] font-semibold transition-colors">
                      {lang === "kz" ? "Тіркелу" : "Зарегистрироваться"}
                    </button>
                  </p>
                </form>
              )}

              {/* ── REGISTER FORM ── */}
              {authMode === "register" && (
                <form onSubmit={handleRegister} className="flex flex-col gap-4">
                  <div>
                    <label className="text-[11px] font-bold text-white/35 uppercase tracking-wider mb-1.5 block">{lang === "kz" ? "Аты / Псевдоним *" : "Имя / Псевдоним *"}</label>
                    <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                      placeholder={lang === "kz" ? "Айболат Игрушки" : "CosmicForge"} className={inputCls} />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-white/35 uppercase tracking-wider mb-1.5 block">Email *</label>
                    <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                      placeholder="seller@example.com" className={inputCls} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-white/35 uppercase tracking-wider mb-1.5 block">{lang === "kz" ? "Пароль *" : "Пароль *"}</label>
                      <div className="relative">
                        <input type={showPass ? "text" : "password"} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                          placeholder="••••••••" className={inputCls + " pr-10"} />
                        <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors">
                          {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-white/35 uppercase tracking-wider mb-1.5 block">{lang === "kz" ? "Растау *" : "Повтор *"}</label>
                      <input type={showPass ? "text" : "password"} value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                        placeholder="••••••••" className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-white/35 uppercase tracking-wider mb-1.5 block">{lang === "kz" ? "Мамандандырылған *" : "Специализация *"}</label>
                    <select value={form.specialty} onChange={e => setForm({ ...form, specialty: e.target.value })}
                      className={inputCls + " cursor-pointer"}>
                      <option value="" className="bg-[#111]">{lang === "kz" ? "Мамандандырылғанды таңдаңыз" : "Выберите специализацию"}</option>
                      {["Конструкторы", "Куклы и аксессуары", "Мягкие игрушки", "Радиоуправляемые", "Настольные игры", "Развивающие", "Плюшевые", "Другое"].map(s => (
                        <option key={s} value={s} className="bg-[#111]">{s}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-white/35 uppercase tracking-wider mb-1.5 block">{lang === "kz" ? "Дүкен атауы" : "Название магазина"}</label>
                      <input type="text" value={form.storeName} onChange={e => setForm({ ...form, storeName: e.target.value })} placeholder={lang === "kz" ? "Менің дүкенім" : "Мой магазин"} className={inputCls} />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-white/35 uppercase tracking-wider mb-1.5 block">{lang === "kz" ? "Қала" : "Город"}</label>
                      <input type="text" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder={lang === "kz" ? "Алматы" : "Алматы"} className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-white/35 uppercase tracking-wider mb-1.5 block">{lang === "kz" ? "Өзіңіз туралы" : "О себе (необязательно)"}</label>
                    <textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })}
                      placeholder={lang === "kz" ? "Стиліңіз бен тәжірибеңіз туралы айтып беріңіз..." : "Расскажите немного о своём стиле и опыте..."}
                      rows={2} className={inputCls + " resize-none"} />
                  </div>
                  <button type="submit" disabled={loading}
                    className="w-full py-3.5 mt-1 rounded-xl bg-[#ff8040] text-black font-bold hover:bg-[#ff9060] transition-all hover:shadow-[0_0_30px_rgba(255,128,64,0.3)] disabled:opacity-60 disabled:cursor-not-allowed text-sm">
                    {loading
                      ? (lang === "kz" ? "Аккаунт құрылуда..." : "Создаём аккаунт...")
                      : (lang === "kz" ? "Сатушы аккаунтын құру" : "Создать аккаунт продавца")}
                  </button>
                  <p className="text-center text-xs text-white/25 mt-1">
                    {lang === "kz" ? "Аккаунт бар ма? " : "Уже есть аккаунт? "}
                    <button type="button" onClick={() => switchMode("login")} className="text-[#ff8040] hover:text-[#ff9060] font-semibold transition-colors">
                      {lang === "kz" ? "Кіру" : "Войти"}
                    </button>
                  </p>
                </form>
              )}
            </div>
          </div>
        )}

        {/* ── SUCCESS STEP ── */}
        {step === "success" && (
          <div className="max-w-lg mx-auto text-center py-20">
            <div className="w-24 h-24 rounded-full bg-[#ff8040]/10 border-2 border-[#ff8040]/30 flex items-center justify-center mx-auto mb-8">
              <Check className="w-12 h-12 text-[#ff8040]" />
            </div>
            <h2 className="text-4xl font-black mb-4">{lang === "kz" ? "Қош келдіңіз!" : "Добро пожаловать!"}</h2>
            <p className="text-white/50 text-lg mb-8">
              {lang === "kz"
                ? `Сатушы аккаунты «${registeredName}» сәтті құрылды. Панельге кіріп, тауарларды қосуға болады.`
                : `Аккаунт продавца «${registeredName}» успешно создан. Войдите в панель управления, чтобы начать добавлять товары.`}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/dashboard" className="px-8 py-4 rounded-full bg-[#ff8040] text-black font-bold hover:bg-[#ff9060] transition-all hover:shadow-[0_0_30px_rgba(255,128,64,0.4)]">
                {lang === "kz" ? "Панельге өту" : "Перейти в Dashboard"}
              </Link>
              <Link href="/" className="px-8 py-4 rounded-full border border-white/10 font-bold hover:bg-white/5 transition-colors">
                {lang === "kz" ? "Басты бетке" : "На главную"}
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
