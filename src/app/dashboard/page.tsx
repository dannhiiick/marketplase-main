"use client";

import { useState, useEffect } from "react";
import { User, Product, Order } from "@/lib/db";
import { Package, Users, ShoppingCart, LogOut, Plus, Edit2, Trash2, X, Upload, Eye, EyeOff } from "lucide-react";
import { NexusLogo } from "@/components/NexusLogo";

/* ─── Auth Page ─── */
function AuthPage({ onLogin }: { onLogin: (user: User) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const reset = () => { setName(""); setPassword(""); setConfirmPassword(""); setError(""); setSuccess(""); };

  const switchMode = (m: "login" | "register") => { setMode(m); reset(); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(""); setSuccess("");
    try {
      if (mode === "register") {
        if (password !== confirmPassword) { setError("Пароли не совпадают"); return; }
        if (password.length < 4) { setError("Пароль минимум 4 символа"); return; }
        const res = await fetch("/api/auth", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "register", name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) { setError(data.error || "Ошибка регистрации"); return; }
        setSuccess("Аккаунт создан! Теперь войдите.");
        setMode("login"); setName(""); setPassword(""); setConfirmPassword(""); setError("");
      } else {
        const res = await fetch("/api/auth", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) { setError(data.error || "Неверный email или пароль"); return; }
        if (data.role === "support") { setError("Support аккаунты не имеют доступа к панели"); return; }
        onLogin(data);
      }
    } catch { setError("Ошибка соединения с сервером"); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black p-4 relative overflow-hidden">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-[#FF1493]/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-72 h-72 rounded-full bg-[#ff8040]/5 blur-[100px] pointer-events-none" />

      <div className="relative w-full max-w-md">
        <div className="p-8 rounded-3xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl shadow-[0_40px_120px_rgba(0,0,0,0.6)]">
          {/* Logo */}
          <div className="mb-7 text-center">
            <div className="flex items-center justify-center gap-3 mb-2">
              <NexusLogo size={42} />
              <span className="text-3xl font-black tracking-[-0.04em]">Play<span className="text-[#FF1493]">Toys</span></span>
            </div>
            <p className="text-white/35 text-sm">{mode === "login" ? "Войдите в аккаунт" : "Создайте аккаунт"}</p>
          </div>

          {/* Tabs */}
          <div className="flex p-1 mb-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
            {(["login", "register"] as const).map((m) => (
              <button key={m} onClick={() => switchMode(m)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${mode === m ? "bg-[#FF1493] text-black shadow-[0_0_20px_rgba(255,20,147,0.25)]" : "text-white/40 hover:text-white"}`}>
                {m === "login" ? "Войти" : "Регистрация"}
              </button>
            ))}
          </div>

          {error && <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">⚠ {error}</div>}
          {success && <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">✓ {success}</div>}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === "register" && (
              <div>
                <label className="text-[11px] font-bold text-white/35 uppercase tracking-wider mb-1.5 block">Имя</label>
                <input type="text" placeholder="Ваше имя" value={name} onChange={e => setName(e.target.value)} required
                  className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] focus:border-[#FF1493] focus:outline-none transition-colors text-sm placeholder-white/20" />
              </div>
            )}

            <div>
              <label className="text-[11px] font-bold text-white/35 uppercase tracking-wider mb-1.5 block">Email</label>
              <input type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required
                className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] focus:border-[#FF1493] focus:outline-none transition-colors text-sm placeholder-white/20" />
            </div>

            <div>
              <label className="text-[11px] font-bold text-white/35 uppercase tracking-wider mb-1.5 block">Пароль</label>
              <div className="relative">
                <input type={showPass ? "text" : "password"} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required
                  className="w-full px-4 py-3 pr-11 rounded-xl bg-white/[0.04] border border-white/[0.08] focus:border-[#FF1493] focus:outline-none transition-colors text-sm placeholder-white/20" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === "register" && (
              <div>
                <label className="text-[11px] font-bold text-white/35 uppercase tracking-wider mb-1.5 block">Подтверждение пароля</label>
                <input type={showPass ? "text" : "password"} placeholder="••••••••" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required
                  className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] focus:border-[#FF1493] focus:outline-none transition-colors text-sm placeholder-white/20" />
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-3.5 mt-1 rounded-xl bg-[#FF1493] text-black font-bold hover:bg-[#ff4db8] transition-all hover:shadow-[0_0_30px_rgba(255,20,147,0.3)] disabled:opacity-60 disabled:cursor-not-allowed text-sm">
              {loading ? (mode === "login" ? "Входим..." : "Регистрируемся...") : (mode === "login" ? "Войти" : "Создать аккаунт")}
            </button>
          </form>

          <p className="text-center text-xs text-white/25 mt-6">
            {mode === "login" ? "Нет аккаунта? " : "Уже есть аккаунт? "}
            <button onClick={() => switchMode(mode === "login" ? "register" : "login")}
              className="text-[#FF1493] hover:text-[#ff4db8] font-semibold transition-colors">
              {mode === "login" ? "Зарегистрироваться" : "Войти"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─── Dashboard ─── */
export default function DashboardPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<"products" | "orders" | "users">("products");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProduct, setNewProduct] = useState({ title: "", price: "", desc: "", image: "" });
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const fetchData = async () => {
    if (!currentUser) return;
    try {
      if (currentUser.role === "admin") {
        const [pRes, oRes, uRes] = await Promise.all([fetch("/api/products"), fetch("/api/orders"), fetch("/api/users")]);
        setProducts(await pRes.json()); setOrders(await oRes.json()); setUsers(await uRes.json());
      } else if (currentUser.role === "seller") {
        const [pRes, oRes] = await Promise.all([fetch(`/api/products?sellerId=${currentUser.id}`), fetch(`/api/orders?sellerId=${currentUser.id}`)]);
        setProducts(await pRes.json()); setOrders(await oRes.json());
      } else if (currentUser.role === "buyer") {
        const oRes = await fetch(`/api/orders?buyerId=${currentUser.id}`);
        setOrders(await oRes.json()); setActiveTab("orders");
      }
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchData(); }, [currentUser]);

  const handleLogin = (user: User) => { setCurrentUser(user); setActiveTab(user.role === "buyer" ? "orders" : "products"); };
  const handleLogout = () => { setCurrentUser(null); setProducts([]); setOrders([]); setUsers([]); };

  const handleUpdateOrderStatus = async (id: string, status: string) => {
    await fetch(`/api/orders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    fetchData();
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.title || !newProduct.price) return;
    await fetch("/api/products", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newProduct.title, price: Number(newProduct.price), desc: newProduct.desc || "Тамаша ойыншық.", image: newProduct.image || "https://picsum.photos/seed/newproduct/600/400", sellerId: currentUser?.id, sellerName: currentUser?.name, status: "active" })
    });
    setShowAddModal(false); setNewProduct({ title: "", price: "", desc: "", image: "" }); fetchData();
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Delete product?")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" }); fetchData();
  };

  if (!currentUser) return <AuthPage onLogin={handleLogin} />;

  return (
    <div className="min-h-screen bg-black flex">
      {/* Sidebar */}
      <div className="w-64 border-r border-white/10 bg-white/[0.02] flex flex-col">
        <div className="p-6 flex items-center gap-3">
          <NexusLogo size={34} />
          <div>
            <h1 className="text-lg font-black leading-none">Play<span className="text-[#FF1493]">Toys</span></h1>
            <p className="text-xs text-white/40 capitalize mt-0.5">{currentUser.role} Dashboard</p>
          </div>
        </div>

        <div className="flex-1 px-4 flex flex-col gap-2">
          {currentUser.role !== "buyer" && (
            <button onClick={() => setActiveTab("products")}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === "products" ? "bg-[#FF1493]/10 text-[#FF1493] font-bold" : "text-white/60 hover:bg-white/5 hover:text-white"}`}>
              <Package className="w-5 h-5" /> Products
            </button>
          )}
          <button onClick={() => setActiveTab("orders")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === "orders" ? "bg-[#FF1493]/10 text-[#FF1493] font-bold" : "text-white/60 hover:bg-white/5 hover:text-white"}`}>
            <ShoppingCart className="w-5 h-5" /> Orders
          </button>
          {currentUser.role === "admin" && (
            <button onClick={() => setActiveTab("users")}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === "users" ? "bg-[#FF1493]/10 text-[#FF1493] font-bold" : "text-white/60 hover:bg-white/5 hover:text-white"}`}>
              <Users className="w-5 h-5" /> Users
            </button>
          )}
        </div>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-4 px-2">
            <img src={currentUser.avatar} alt="Avatar" className="w-10 h-10 rounded-full bg-white/10" />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm truncate">{currentUser.name}</p>
              <p className="text-xs text-white/40 truncate">{currentUser.email}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex w-full items-center justify-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-red-500/20 hover:text-red-400 transition-colors text-sm font-semibold text-white/60">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-8">
        <div className="max-w-6xl mx-auto">

          {/* Products Tab */}
          {activeTab === "products" && currentUser.role !== "buyer" && (
            <div>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-black">Products</h2>
                <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF1493] text-black font-bold hover:bg-[#ff4db8] transition-colors">
                  <Plus className="w-4 h-4" /> New Product
                </button>
              </div>
              <div className="bg-white/[0.02] border border-white/10 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-white/[0.05] border-b border-white/10 text-white/50 uppercase tracking-wider text-xs">
                    <tr><th className="p-4">Title</th><th className="p-4">Price</th><th className="p-4">Sales</th><th className="p-4">Status</th><th className="p-4">Seller</th><th className="p-4 text-right">Actions</th></tr>
                  </thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                        <td className="p-4 font-medium">{p.title}</td>
                        <td className="p-4 text-[#FF1493] font-bold">{p.price} {p.currency}</td>
                        <td className="p-4">{p.sales}</td>
                        <td className="p-4"><span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${p.status === "active" ? "bg-green-500/20 text-green-400" : p.status === "pending" ? "bg-yellow-500/20 text-yellow-400" : "bg-red-500/20 text-red-400"}`}>{p.status}</span></td>
                        <td className="p-4 text-white/50">{p.sellerName}</td>
                        <td className="p-4 text-right">
                          <button className="p-2 text-white/40 hover:text-white transition-colors"><Edit2 className="w-4 h-4" /></button>
                          <button onClick={() => handleDeleteProduct(p.id)} className="p-2 text-white/40 hover:text-red-400 transition-colors"><Trash2 className="w-4 h-4" /></button>
                        </td>
                      </tr>
                    ))}
                    {products.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-white/40">No products found.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === "orders" && (
            <div>
              <h2 className="text-3xl font-black mb-8">Orders</h2>
              <div className="bg-white/[0.02] border border-white/10 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-white/[0.05] border-b border-white/10 text-white/50 uppercase tracking-wider text-xs">
                    <tr>
                      <th className="p-4">Order ID</th><th className="p-4">Product</th><th className="p-4">Price</th>
                      <th className="p-4">Buyer</th><th className="p-4">Date</th><th className="p-4">Status</th>
                      {currentUser.role === "admin" && <th className="p-4 text-right">Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(o => (
                      <tr key={o.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                        <td className="p-4 font-mono text-white/40">{o.id}</td>
                        <td className="p-4 font-medium">{o.productTitle}</td>
                        <td className="p-4 font-bold text-[#FF1493]">{o.price} {o.currency}</td>
                        <td className="p-4 text-white/70">{o.buyerName}</td>
                        <td className="p-4 text-white/40">{o.createdAt}</td>
                        <td className="p-4"><span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${o.status === "completed" ? "bg-green-500/20 text-green-400" : o.status === "cancelled" ? "bg-red-500/20 text-red-400" : "bg-yellow-500/20 text-yellow-400"}`}>{o.status}</span></td>
                        {currentUser.role === "admin" && (
                          <td className="p-4 text-right space-x-2">
                            {o.status === "pending" && (<>
                              <button onClick={() => handleUpdateOrderStatus(o.id, "completed")} className="px-3 py-1 bg-green-500/10 text-green-400 rounded-lg text-xs font-bold hover:bg-green-500/20 transition-colors">Complete</button>
                              <button onClick={() => handleUpdateOrderStatus(o.id, "cancelled")} className="px-3 py-1 bg-red-500/10 text-red-400 rounded-lg text-xs font-bold hover:bg-red-500/20 transition-colors">Cancel</button>
                            </>)}
                          </td>
                        )}
                      </tr>
                    ))}
                    {orders.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-white/40">No orders found.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Users Tab */}
          {activeTab === "users" && currentUser.role === "admin" && (
            <div>
              <h2 className="text-3xl font-black mb-8">Users</h2>
              <div className="bg-white/[0.02] border border-white/10 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-white/[0.05] border-b border-white/10 text-white/50 uppercase tracking-wider text-xs">
                    <tr><th className="p-4">User</th><th className="p-4">Email</th><th className="p-4">Role</th><th className="p-4">Joined</th></tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                        <td className="p-4 flex items-center gap-3"><img src={u.avatar} alt="" className="w-8 h-8 rounded-full bg-white/10" /><span className="font-bold">{u.name}</span></td>
                        <td className="p-4 text-white/50">{u.email}</td>
                        <td className="p-4"><span className="px-2 py-1 rounded-md bg-white/10 text-[10px] font-bold uppercase text-white/70">{u.role}</span></td>
                        <td className="p-4 text-white/40">{u.createdAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#080808] border border-white/10 rounded-3xl overflow-hidden shadow-2xl relative">
            <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"><X className="w-5 h-5" /></button>
            <div className="p-8">
              <h3 className="text-2xl font-black mb-6">Add New Product</h3>
              <form onSubmit={handleCreateProduct} className="flex flex-col gap-4">
                <div>
                  <label className="text-xs font-bold text-white/50 uppercase tracking-wider mb-2 block">Product Title</label>
                  <input type="text" value={newProduct.title} onChange={e => setNewProduct({...newProduct, title: e.target.value})} placeholder="e.g. LEGO City Set" required className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 focus:border-[#FF1493] focus:outline-none transition-colors" />
                </div>
                <div>
                  <label className="text-xs font-bold text-white/50 uppercase tracking-wider mb-2 block">Price (₸)</label>
                  <input type="number" step="100" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} placeholder="5000" required className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 focus:border-[#FF1493] focus:outline-none transition-colors" />
                </div>
                <div>
                  <label className="text-xs font-bold text-white/50 uppercase tracking-wider mb-2 block">Description</label>
                  <textarea value={newProduct.desc} onChange={e => setNewProduct({...newProduct, desc: e.target.value})} placeholder="Describe the product..." rows={3} className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 focus:border-[#FF1493] focus:outline-none transition-colors resize-none" />
                </div>
                <div>
                  <label className="text-xs font-bold text-white/50 uppercase tracking-wider mb-2 block">Image URL (Optional)</label>
                  <input type="url" value={newProduct.image} onChange={e => setNewProduct({...newProduct, image: e.target.value})} placeholder="https://..." className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 focus:border-[#FF1493] focus:outline-none transition-colors" />
                </div>
                <div className="mt-4 pt-4 border-t border-white/10 flex justify-end gap-3">
                  <button type="button" onClick={() => setShowAddModal(false)} className="px-6 py-3 rounded-xl font-bold border border-white/10 hover:bg-white/5 transition-colors">Cancel</button>
                  <button type="submit" className="px-6 py-3 rounded-xl bg-[#FF1493] text-black font-bold hover:bg-[#ff4db8] transition-colors flex items-center gap-2"><Upload className="w-4 h-4" /> Publish</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
