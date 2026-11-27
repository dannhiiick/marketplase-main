"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Trash2, Plus, Minus, ShieldCheck, Wallet,
  CreditCard, CheckCircle2, Package
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { LangCtx, Lang, T } from "@/lib/i18n";

interface CartItem {
  id: string;
  userId: string;
  productId: string;
  productTitle: string;
  price: number;
  currency: string;
  image: string;
  qty?: number;
}

export default function CheckoutCartPage() {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>("ru");
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [method, setMethod] = useState<"kaspi" | "card">("kaspi");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("current_user");
    if (stored) {
      try {
        const user = JSON.parse(stored);
        setUserId(user.id);
      } catch (e) {
        console.error("Failed to parse user");
        router.push("/dashboard");
      }
    } else {
      router.push("/dashboard");
    }
  }, [router]);

  useEffect(() => {
    if (!userId) return;
    fetch(`/api/cart?userId=${userId}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setItems(data);
          const qtyMap: Record<string, number> = {};
          data.forEach((item: CartItem) => { qtyMap[item.id] = 1; });
          setQuantities(qtyMap);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [userId]);

  const updateQuantity = (id: string, delta: number) => {
    setQuantities(prev => {
      const next = { ...prev };
      const newQty = Math.max(1, (next[id] || 1) + delta);
      next[id] = Math.min(10, newQty);
      return next;
    });
  };

  const removeItem = async (id: string) => {
    await fetch(`/api/cart/${id}`, { method: "DELETE" });
    setItems(prev => prev.filter(i => i.id !== id));
    setQuantities(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    window.dispatchEvent(new Event("cart-updated"));
  };

  const subtotal = items.reduce((acc, item) => acc + item.price * (quantities[item.id] || 1), 0);
  const delivery = 1500;
  const total = subtotal + delivery;

  const handlePay = async () => {
    if (items.length === 0 || !userId) return;
    setProcessing(true);
    try {
      // Create orders for each item
      for (const item of items) {
        const qty = quantities[item.id] || 1;
        for (let i = 0; i < qty; i++) {
          await fetch("/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ buyerId: userId, productId: item.productId }),
          });
        }
      }
      // Clear cart
      await fetch(`/api/cart?userId=${userId}`, { method: "DELETE" });
      window.dispatchEvent(new Event("cart-updated"));
      setSuccess(true);
    } catch (e) {
      console.error(e);
      alert(lang === "kz" ? "Төлем қатесі" : "Ошибка оплаты");
    }
    setProcessing(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-[#FF1493]/20 border-t-[#FF1493] animate-spin" />
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white/[0.03] border border-white/10 rounded-3xl p-10 text-center backdrop-blur-xl"
        >
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-400" />
          </div>
          <h1 className="text-3xl font-black mb-4">
            {lang === "kz" ? "Тапсырыс расталды!" : "Заказ оформлен!"}
          </h1>
          <p className="text-white/50 mb-8 leading-relaxed">
            {lang === "kz"
              ? `${items.length} тауар сәтті тапсырылды! Балаларыңызға қуаныш әкеліңіз!`
              : `${items.length} товаров успешно заказано! Радуйте своих детей!`}
          </p>
          <div className="flex flex-col gap-3">
            <Link href="/catalog" className="w-full py-4 rounded-xl font-bold bg-[#FF1493] text-black hover:bg-[#FF4DB4] transition-colors text-center">
              {lang === "kz" ? "Дүкенге оралу" : "Вернуться в магазин"}
            </Link>
            <Link href="/" className="w-full py-4 rounded-xl font-bold border border-white/10 hover:bg-white/5 transition-colors text-white text-center">
              {lang === "kz" ? "Басты бетке" : "На главную"}
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center">
          <div className="w-24 h-24 rounded-3xl bg-[#FF1493]/5 border border-[#FF1493]/10 flex items-center justify-center mx-auto mb-8">
            <Package className="w-10 h-10 text-[#FF1493]/40" />
          </div>
          <h1 className="text-3xl font-black mb-4">
            {lang === "kz" ? "Себет бос" : "Корзина пуста"}
          </h1>
          <p className="text-white/40 mb-8 text-sm leading-relaxed">
            {lang === "kz"
              ? "Себетте тауар жоқ. Дүкеннен тауарларды қосып, балаларыңызға қуаныш әкеліңіз!"
              : "В корзине пока ничего нет. Добавьте товары из каталога и порадуйте детей!"}
          </p>
          <Link href="/catalog" className="inline-block px-8 py-4 rounded-full bg-[#FF1493] text-black font-bold hover:bg-[#ff9060] transition-all shadow-[0_0_20px_rgba(255,128,64,0.3)]">
            {lang === "kz" ? "Дүкенге кіру" : "Перейти в каталог"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <LangCtx.Provider value={{ lang, setLang }}>
      <div className="min-h-screen bg-black text-white selection:bg-[#FF1493]/30 selection:text-white">
        {/* Navbar */}
        <nav className="h-16 border-b border-white/10 flex items-center px-6 md:px-12 bg-black/70 backdrop-blur-xl sticky top-0 z-50">
          <Link href="/" className="flex items-center gap-2 text-white/50 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-semibold text-sm">{lang === "kz" ? "Басты бетке" : "На главную"}</span>
          </Link>
          <div className="flex-1" />
          <div className="flex items-center gap-1 p-1 rounded-full border border-white/10 bg-white/[0.03]">
            {(["kz", "ru"] as Lang[]).map(l => (
              <button key={l} onClick={() => setLang(l)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase transition-all ${
                  lang === l ? "bg-[#FF1493] text-black" : "text-white/40 hover:text-white"
                }`}>{l}</button>
            ))}
          </div>
        </nav>

        <div className="max-w-6xl mx-auto px-6 py-12">
          <h1 className="text-4xl md:text-5xl font-black mb-10">
            {lang === "kz" ? "Себет" : "Корзина"}
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Left: Cart Items */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              <AnimatePresence>
                {items.map(item => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    className="flex items-center gap-5 bg-white/[0.03] border border-white/[0.08] rounded-2xl p-5 group hover:border-[#FF1493]/20 transition-all"
                  >
                    {/* Image */}
                    <Link href={`/checkout/${item.productId}`} className="shrink-0">
                      <img src={item.image} alt={item.productTitle} className="w-24 h-24 rounded-xl object-cover group-hover:scale-[1.03] transition-transform duration-300" />
                    </Link>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <Link href={`/checkout/${item.productId}`}>
                        <h3 className="font-bold text-sm hover:text-[#FF1493] transition-colors line-clamp-1">{item.productTitle}</h3>
                      </Link>
                      <p className="text-[#FF1493] font-black text-lg mt-1">
                        {item.price.toLocaleString("ru-RU")} {item.currency}
                      </p>

                      {/* Quantity controls */}
                      <div className="flex items-center gap-3 mt-3">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-sm font-bold w-6 text-center">{quantities[item.id] || 1}</span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs text-white/25 ml-2">
                          {(item.price * (quantities[item.id] || 1)).toLocaleString("ru-RU")} {item.currency}
                        </span>
                      </div>
                    </div>

                    {/* Remove */}
                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-2.5 rounded-xl hover:bg-red-500/10 text-white/25 hover:text-red-400 transition-all shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Right: Order Summary & Payment */}
            <div className="lg:pt-0">
              <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 sticky top-24">
                <h3 className="text-lg font-black mb-6">
                  {lang === "kz" ? "Тапсырыс деректері" : "Детали заказа"}
                </h3>

                {/* Summary */}
                <div className="space-y-4 mb-6">
                  <div className="flex items-center justify-between">
                    <span className="text-white/50 text-sm">{lang === "kz" ? "Тауарлар" : "Товары"} ({items.length})</span>
                    <span className="font-semibold text-sm">{subtotal.toLocaleString("ru-RU")} {items[0]?.currency || "₸"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/50 text-sm">{lang === "kz" ? "Жеткізу" : "Доставка"}</span>
                    <span className="font-semibold text-sm text-white/70">1 500 ₸</span>
                  </div>
                  <div className="border-t border-white/[0.08] pt-4 flex items-center justify-between">
                    <span className="font-bold text-lg">{lang === "kz" ? "Қорытынды" : "Итого"}</span>
                    <span className="text-2xl font-black text-[#FF1493]">{total.toLocaleString("ru-RU")} ₸</span>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="mb-6">
                  <p className="text-xs font-bold text-white/40 uppercase tracking-wider mb-3">
                    {lang === "kz" ? "Төлем түрі" : "Способ оплаты"}
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setMethod("kaspi")}
                      className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all text-sm ${
                        method === "kaspi"
                          ? "border-[#FF1493] bg-[#FF1493]/5"
                          : "border-white/10 bg-white/[0.02] hover:border-white/30"
                      }`}
                    >
                      <Wallet className={`w-6 h-6 ${method === "kaspi" ? "text-[#FF1493]" : "text-white/50"}`} />
                      <span className={`font-bold ${method === "kaspi" ? "text-[#FF1493]" : "text-white/70"}`}>Kaspi</span>
                    </button>
                    <button
                      onClick={() => setMethod("card")}
                      className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all text-sm ${
                        method === "card"
                          ? "border-[#FF1493] bg-[#FF1493]/5"
                          : "border-white/10 bg-white/[0.02] hover:border-white/30"
                      }`}
                    >
                      <CreditCard className={`w-6 h-6 ${method === "card" ? "text-[#FF1493]" : "text-white/50"}`} />
                      <span className={`font-bold ${method === "card" ? "text-[#FF1493]" : "text-white/70"}`}>
                        {lang === "kz" ? "Карта" : "Карта"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Pay button */}
                <button
                  onClick={handlePay}
                  disabled={processing}
                  className="w-full py-4 rounded-xl bg-[#FF1493] text-black font-black text-base hover:bg-[#FF4DB4] transition-colors flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed mb-4"
                >
                  {processing ? (
                    <>
                      <div className="w-5 h-5 rounded-full border-2 border-black/20 border-t-black animate-spin" />
                      {lang === "kz" ? "Өңделуде..." : "Обработка..."}
                    </>
                  ) : (
                    <>
                      {lang === "kz" ? "Төлем" : "Оплатить"} {total.toLocaleString("ru-RU")} ₸
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 text-white/30 text-xs">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {lang === "kz" ? "Қауіпсіз шифрланған төлем" : "Безопасный зашифрованный платёж"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </LangCtx.Provider>
  );
}
