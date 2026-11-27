"use client";
import { useEffect, useState, useCallback } from "react";
import { ShoppingCart, Star, Menu, X, Search, Heart, ArrowRight, Trash2, Package } from "lucide-react";
import { NexusLogo } from "@/components/NexusLogo";

const CATS = [
  { emoji:"🧱", name:"Конструкторы", color:"#FF6B6B", bg:"#FFF0F0" },
  { emoji:"🧸", name:"Мягкие игрушки", color:"#FF9F43", bg:"#FFF5E6" },
  { emoji:"🚁", name:"Радиоуправляемые", color:"#6BCB77", bg:"#F0FFF4" },
  { emoji:"🎲", name:"Настольные игры", color:"#4D96FF", bg:"#EFF6FF" },
  { emoji:"🎎", name:"Куклы", color:"#C77DFF", bg:"#F8F0FF" },
  { emoji:"🔬", name:"STEM наборы", color:"#FF6B6B", bg:"#FFF0F0" },
  { emoji:"🧩", name:"Головоломки", color:"#FF9F43", bg:"#FFF5E6" },
  { emoji:"🏎️", name:"Машинки", color:"#6BCB77", bg:"#F0FFF4" },
];

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState("Все");

  useEffect(() => {
    const u = localStorage.getItem("current_user");
    if (u) try { setUser(JSON.parse(u)); } catch {}
    fetch("/api/products?status=active").then(r=>r.json()).then(d=>{ if(Array.isArray(d)) setProducts(d); });
  }, []);

  const fetchCart = useCallback(() => {
    if (!user) return;
    fetch(`/api/cart?userId=${user.id}`).then(r=>r.json()).then(d=>{ if(Array.isArray(d)) setCartItems(d); });
  }, [user]);

  useEffect(() => { fetchCart(); window.addEventListener("cart-updated", fetchCart); return ()=>window.removeEventListener("cart-updated",fetchCart); }, [fetchCart]);

  const addToCart = async (p: any) => {
    if (!user) { window.location.href="/dashboard"; return; }
    await fetch("/api/cart",{ method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ userId:user.id, productId:p.id, productTitle:p.title, price:p.price, currency:"₸", image:p.image }) });
    window.dispatchEvent(new Event("cart-updated"));
  };

  const removeFromCart = async (id: string) => {
    await fetch(`/api/cart/${id}`,{method:"DELETE"}); fetchCart();
  };

  const tags = ["Все","LEGO","Плюшевые","Радиоуправляемые","Настольные","Куклы","Развивающие","Новинка","Хит","Премиум"];
  const filtered = products.filter(p => {
    const matchTag = activeTag === "Все" || p.tags?.includes(activeTag);
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase());
    return matchTag && matchSearch;
  });

  const tagColors: Record<string,string> = { "LEGO":"#FF6B6B","Хит":"#FF9F43","Новинка":"#6BCB77","Премиум":"#C77DFF","Плюшевые":"#FF6B6B","Радиоуправляемые":"#4D96FF","Настольные":"#FF9F43","Куклы":"#C77DFF","Развивающие":"#6BCB77" };

  return (
    <div style={{ background:"#FFFBF4", minHeight:"100vh", fontFamily:"system-ui,sans-serif", color:"#2D2D2D" }}>

      {/* NAV */}
      <nav style={{ background:"white", borderBottom:"3px solid #FFE4B5", position:"sticky", top:0, zIndex:100, boxShadow:"0 2px 12px rgba(0,0,0,0.06)" }}>
        <div style={{ maxWidth:1200, margin:"0 auto", padding:"0 20px", height:68, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <a href="/" style={{ display:"flex", alignItems:"center", gap:10, textDecoration:"none" }}>
            <div style={{ width:40, height:40, borderRadius:12, background:"linear-gradient(135deg,#FF6B6B,#FF9F43)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>🧸</div>
            <span style={{ fontSize:22, fontWeight:900, color:"#2D2D2D" }}>Play<span style={{color:"#FF6B6B"}}>Toys</span></span>
          </a>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            {[{label:"Каталог",href:"/catalog"},{label:"Продавцам",href:"/become-seller"}].map(item=>(
              <a key={item.href} href={item.href} style={{ padding:"8px 16px", borderRadius:50, fontWeight:700, fontSize:14, color:"#666", textDecoration:"none", transition:"all 0.2s" }}
                onMouseEnter={e=>(e.currentTarget.style.background="#FFF0F0",e.currentTarget.style.color="#FF6B6B")}
                onMouseLeave={e=>(e.currentTarget.style.background="transparent",e.currentTarget.style.color="#666")}>{item.label}</a>
            ))}
            <button onClick={()=>setCartOpen(true)} style={{ position:"relative", width:42, height:42, borderRadius:50, border:"2px solid #FFE4B5", background:"white", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <ShoppingCart size={18} color="#FF6B6B" />
              {cartItems.length>0 && <span style={{ position:"absolute", top:-4, right:-4, width:18, height:18, borderRadius:50, background:"#FF6B6B", color:"white", fontSize:10, fontWeight:900, display:"flex", alignItems:"center", justifyContent:"center" }}>{cartItems.length}</span>}
            </button>
            <a href="/dashboard" style={{ padding:"10px 20px", borderRadius:50, background:"#FF6B6B", color:"white", fontWeight:800, fontSize:14, textDecoration:"none", boxShadow:"0 3px 0 #CC4444" }}>
              {user ? user.name.split(" ")[0] : "Войти"}
            </a>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ background:"linear-gradient(135deg,#FF6B6B 0%,#FF9F43 50%,#FFD93D 100%)", padding:"80px 20px 100px", textAlign:"center", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", top:20, left:"5%", fontSize:60, animation:"float 4s ease-in-out infinite" }}>🧸</div>
        <div style={{ position:"absolute", top:40, right:"8%", fontSize:50, animation:"float 5s ease-in-out infinite reverse" }}>🚀</div>
        <div style={{ position:"absolute", bottom:30, left:"15%", fontSize:45, animation:"float 3.5s ease-in-out infinite" }}>🎲</div>
        <div style={{ position:"absolute", bottom:20, right:"12%", fontSize:55, animation:"float 4.5s ease-in-out infinite reverse" }}>🧩</div>
        <style>{`@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-15px)}}`}</style>
        <div style={{ position:"relative", zIndex:1 }}>
          <div style={{ display:"inline-block", background:"rgba(255,255,255,0.3)", backdropFilter:"blur(10px)", borderRadius:50, padding:"8px 20px", marginBottom:20, fontSize:14, fontWeight:700, color:"white" }}>
            🎉 Лучшие игрушки для ваших детей!
          </div>
          <h1 style={{ fontSize:"clamp(36px,6vw,72px)", fontWeight:900, color:"white", margin:"0 0 16px", lineHeight:1.1, textShadow:"0 4px 20px rgba(0,0,0,0.1)" }}>
            Мир игрушек<br/><span style={{ background:"rgba(255,255,255,0.3)", borderRadius:16, padding:"4px 20px", display:"inline-block" }}>PlayToys! 🌟</span>
          </h1>
          <p style={{ fontSize:18, color:"rgba(255,255,255,0.9)", marginBottom:32, maxWidth:500, margin:"0 auto 32px" }}>
            Тысячи игрушек для детей всех возрастов — безопасно, весело и с быстрой доставкой по всему Казахстану
          </p>
          <div style={{ display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap" }}>
            <a href="/catalog" style={{ padding:"14px 32px", borderRadius:50, background:"white", color:"#FF6B6B", fontWeight:900, fontSize:16, textDecoration:"none", boxShadow:"0 4px 0 rgba(0,0,0,0.1)", display:"flex", alignItems:"center", gap:8 }}>
              Смотреть игрушки <ArrowRight size={18}/>
            </a>
            <a href="/become-seller" style={{ padding:"14px 32px", borderRadius:50, background:"rgba(255,255,255,0.2)", color:"white", fontWeight:800, fontSize:16, textDecoration:"none", border:"2px solid rgba(255,255,255,0.5)" }}>
              Стать продавцом
            </a>
          </div>
        </div>
      </section>

      {/* STATS TICKER */}
      <div style={{ background:"#FFD93D", padding:"12px 0", overflow:"hidden" }}>
        <div style={{ display:"flex", gap:40, animation:"ticker 20s linear infinite", whiteSpace:"nowrap" }}>
          {[...Array(3)].map((_,ri)=>(["🧸 Более 500 игрушек","⭐ Рейтинг 4.9","🚚 Быстрая доставка","🔒 Безопасные товары","🎁 Лучшие подарки","✅ Проверенные продавцы"].map((t,i)=>(
            <span key={`${ri}-${i}`} style={{ fontSize:14, fontWeight:800, color:"#2D2D2D" }}>{t}</span>
          ))))}
        </div>
        <style>{`@keyframes ticker{0%{transform:translateX(0)}100%{transform:translateX(-33.33%)}}`}</style>
      </div>

      <div style={{ maxWidth:1200, margin:"0 auto", padding:"60px 20px" }}>

        {/* CATEGORIES */}
        <div style={{ marginBottom:60 }}>
          <h2 style={{ fontSize:32, fontWeight:900, marginBottom:8, textAlign:"center" }}>Выбери категорию! 🎯</h2>
          <p style={{ color:"#888", textAlign:"center", marginBottom:32 }}>Найди игрушку по вкусу</p>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))", gap:12 }}>
            {CATS.map((c,i)=>(
              <button key={i} onClick={()=>window.location.href=`/catalog?q=${c.name}`}
                style={{ background:c.bg, border:`2px solid ${c.color}30`, borderRadius:20, padding:"20px 12px", cursor:"pointer", textAlign:"center", transition:"all 0.2s", display:"flex", flexDirection:"column", alignItems:"center", gap:8 }}
                onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-4px) scale(1.03)";e.currentTarget.style.borderColor=c.color;}}
                onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.borderColor=`${c.color}30`;}}>
                <span style={{ fontSize:36 }}>{c.emoji}</span>
                <span style={{ fontSize:12, fontWeight:800, color:c.color }}>{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* PRODUCTS */}
        <div>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:24, flexWrap:"wrap", gap:12 }}>
            <h2 style={{ fontSize:32, fontWeight:900 }}>Наши игрушки 🧨</h2>
            <div style={{ position:"relative" }}>
              <Search size={16} style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"#aaa" }}/>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Поиск игрушек..."
                style={{ paddingLeft:36, paddingRight:16, paddingTop:10, paddingBottom:10, borderRadius:50, border:"2px solid #FFE4B5", background:"white", fontSize:14, outline:"none", width:220 }}/>
            </div>
          </div>

          {/* Tags */}
          <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:28 }}>
            {tags.map(tag=>(
              <button key={tag} onClick={()=>setActiveTag(tag)}
                style={{ padding:"6px 16px", borderRadius:50, border:"2px solid", fontWeight:700, fontSize:13, cursor:"pointer", transition:"all 0.2s",
                  background:activeTag===tag?(tagColors[tag]||"#FF6B6B"):"white",
                  borderColor:activeTag===tag?(tagColors[tag]||"#FF6B6B"):"#E8E0D5",
                  color:activeTag===tag?"white":"#666" }}>{tag}</button>
            ))}
          </div>

          {/* Grid */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))", gap:20 }}>
            {filtered.slice(0,12).map((p:any)=>(
              <div key={p.id} style={{ background:"white", borderRadius:24, overflow:"hidden", boxShadow:"0 4px 0 rgba(0,0,0,0.07), 0 8px 20px rgba(0,0,0,0.05)", transition:"all 0.2s" }}
                onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-6px)";e.currentTarget.style.boxShadow="0 8px 0 rgba(0,0,0,0.07), 0 16px 30px rgba(0,0,0,0.1)";}}
                onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="0 4px 0 rgba(0,0,0,0.07), 0 8px 20px rgba(0,0,0,0.05)";}}>
                <div style={{ position:"relative", height:200, overflow:"hidden" }}>
                  <img src={p.image} alt={p.title} style={{ width:"100%", height:"100%", objectFit:"cover", transition:"transform 0.4s" }}
                    onMouseEnter={e=>e.currentTarget.style.transform="scale(1.08)"}
                    onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}/>
                  <div style={{ position:"absolute", top:10, left:10, display:"flex", gap:4, flexWrap:"wrap" }}>
                    {(p.tags||[]).slice(0,2).map((t:string)=>(
                      <span key={t} style={{ background:tagColors[t]||"#FF6B6B", color:"white", fontSize:10, fontWeight:800, padding:"3px 8px", borderRadius:50 }}>{t}</span>
                    ))}
                  </div>
                  <button onClick={()=>addToCart(p)} style={{ position:"absolute", bottom:10, right:10, width:36, height:36, borderRadius:50, background:"#FF6B6B", border:"none", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 2px 8px rgba(255,107,107,0.4)" }}>
                    <ShoppingCart size={16} color="white"/>
                  </button>
                </div>
                <div style={{ padding:"14px 16px" }}>
                  <p style={{ fontSize:13, color:"#aaa", marginBottom:4 }}>{p.sellerName}</p>
                  <h3 style={{ fontSize:15, fontWeight:800, marginBottom:8, lineHeight:1.3, color:"#2D2D2D" }}>{p.title}</h3>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                    <span style={{ fontSize:18, fontWeight:900, color:"#FF6B6B" }}>{(p.price||0).toLocaleString("ru-RU")} ₸</span>
                    <div style={{ display:"flex", alignItems:"center", gap:4, background:"#FFF8E1", borderRadius:50, padding:"3px 8px" }}>
                      <Star size={12} fill="#FFD93D" color="#FFD93D"/>
                      <span style={{ fontSize:12, fontWeight:800, color:"#FF9F43" }}>{Number(p.rating||0).toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {filtered.length === 0 && (
            <div style={{ textAlign:"center", padding:"60px 20px", color:"#aaa" }}>
              <div style={{ fontSize:60, marginBottom:16 }}>😔</div>
              <p style={{ fontSize:18, fontWeight:700 }}>Ничего не нашлось</p>
            </div>
          )}
          {filtered.length > 12 && (
            <div style={{ textAlign:"center", marginTop:32 }}>
              <a href="/catalog" style={{ padding:"14px 36px", borderRadius:50, background:"#FF6B6B", color:"white", fontWeight:800, fontSize:16, textDecoration:"none", display:"inline-block", boxShadow:"0 4px 0 #CC4444" }}>
                Смотреть все игрушки →
              </a>
            </div>
          )}
        </div>

        {/* CTA BANNER */}
        <div style={{ marginTop:80, borderRadius:32, background:"linear-gradient(135deg,#6BCB77,#4D96FF)", padding:"48px 40px", textAlign:"center", position:"relative", overflow:"hidden" }}>
          <div style={{ position:"absolute", top:-10, left:20, fontSize:70, opacity:0.2 }}>🎁</div>
          <div style={{ position:"absolute", bottom:-10, right:20, fontSize:70, opacity:0.2 }}>🌟</div>
          <h2 style={{ fontSize:32, fontWeight:900, color:"white", marginBottom:12 }}>Стань продавцом игрушек! 🚀</h2>
          <p style={{ color:"rgba(255,255,255,0.85)", fontSize:16, marginBottom:28, maxWidth:480, margin:"0 auto 28px" }}>
            Продавайте игрушки на нашей платформе и зарабатывайте до 85% с каждой продажи
          </p>
          <a href="/become-seller" style={{ padding:"14px 36px", borderRadius:50, background:"white", color:"#4D96FF", fontWeight:900, fontSize:16, textDecoration:"none", display:"inline-block", boxShadow:"0 4px 0 rgba(0,0,0,0.15)" }}>
            Начать продавать →
          </a>
        </div>
      </div>

      {/* FOOTER */}
      <footer style={{ background:"#2D2D2D", color:"white", padding:"40px 20px 20px", marginTop:40 }}>
        <div style={{ maxWidth:1200, margin:"0 auto" }}>
          <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:24 }}>
            <div style={{ width:40, height:40, borderRadius:12, background:"linear-gradient(135deg,#FF6B6B,#FF9F43)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>🧸</div>
            <span style={{ fontSize:20, fontWeight:900 }}>Play<span style={{color:"#FF6B6B"}}>Toys</span></span>
          </div>
          <p style={{ color:"#888", fontSize:14, marginBottom:24 }}>Лучший магазин детских игрушек в Казахстане. Качество, безопасность и радость для каждого ребёнка!</p>
          <div style={{ borderTop:"1px solid #444", paddingTop:20, display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:12 }}>
            <p style={{ color:"#666", fontSize:13 }}>© 2026 PlayToys. Все права защищены.</p>
            <div style={{ display:"flex", gap:16 }}>
              {["Каталог","Продавцам","Поддержка","О нас"].map(l=>(
                <a key={l} href="#" style={{ color:"#888", fontSize:13, textDecoration:"none" }}>{l}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* CART DRAWER */}
      {cartOpen && (
        <div style={{ position:"fixed", inset:0, zIndex:200 }} onClick={()=>setCartOpen(false)}>
          <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.4)" }}/>
          <div style={{ position:"absolute", right:0, top:0, bottom:0, width:360, background:"white", boxShadow:"-8px 0 40px rgba(0,0,0,0.15)", display:"flex", flexDirection:"column" }} onClick={e=>e.stopPropagation()}>
            <div style={{ padding:"20px 24px", borderBottom:"2px solid #FFE4B5", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
              <h3 style={{ fontSize:20, fontWeight:900, display:"flex", alignItems:"center", gap:8 }}><ShoppingCart size={20} color="#FF6B6B"/> Корзина</h3>
              <button onClick={()=>setCartOpen(false)} style={{ width:36, height:36, borderRadius:50, border:"none", background:"#FFF0F0", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}><X size={18} color="#FF6B6B"/></button>
            </div>
            <div style={{ flex:1, overflow:"auto", padding:20, display:"flex", flexDirection:"column", gap:12 }}>
              {cartItems.length===0 ? (
                <div style={{ textAlign:"center", padding:"60px 20px", color:"#aaa" }}>
                  <Package size={48} style={{ margin:"0 auto 16px", display:"block", opacity:0.3 }}/>
                  <p style={{ fontWeight:700 }}>Корзина пуста</p>
                  <p style={{ fontSize:13 }}>Добавьте игрушки!</p>
                </div>
              ) : cartItems.map((item:any)=>(
                <div key={item.id} style={{ display:"flex", gap:12, background:"#FFFBF4", borderRadius:16, padding:12, border:"2px solid #FFE4B5" }}>
                  <img src={item.image} style={{ width:64, height:64, borderRadius:12, objectFit:"cover" }}/>
                  <div style={{ flex:1, minWidth:0 }}>
                    <p style={{ fontSize:13, fontWeight:700, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{item.productTitle}</p>
                    <p style={{ fontSize:16, fontWeight:900, color:"#FF6B6B" }}>{item.price?.toLocaleString("ru-RU")} ₸</p>
                  </div>
                  <button onClick={()=>removeFromCart(item.id)} style={{ background:"none", border:"none", cursor:"pointer", color:"#ccc" }}><Trash2 size={16}/></button>
                </div>
              ))}
            </div>
            {cartItems.length>0 && (
              <div style={{ padding:20, borderTop:"2px solid #FFE4B5" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
                  <span style={{ fontWeight:700 }}>Итого:</span>
                  <span style={{ fontSize:20, fontWeight:900, color:"#FF6B6B" }}>{cartItems.reduce((a:number,i:any)=>a+i.price,0).toLocaleString("ru-RU")} ₸</span>
                </div>
                <a href="/checkout/cart" onClick={()=>setCartOpen(false)} style={{ display:"block", padding:"14px", borderRadius:50, background:"#FF6B6B", color:"white", textAlign:"center", fontWeight:900, textDecoration:"none", boxShadow:"0 4px 0 #CC4444" }}>
                  Оформить заказ 🛒
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
