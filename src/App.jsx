import React, { useState, useEffect, useMemo } from "react";
import {
  ShoppingCart, Search, Menu, X, User, Plus, Minus, Trash2, Star,
  Truck, ShieldCheck, RotateCcw, Headphones, ChevronRight, Check,
  Package, LayoutDashboard, LogOut, Pencil, Tag, Bell, BarChart3,
  Settings, ImageOff, ArrowLeft, Filter, Heart, Mail, AlertTriangle
} from "lucide-react";

/* ============================== DESIGN TOKENS ==============================
   FLORAX — refined "Old Money" modern menswear
   Cream:    #F2ECE1   Ink:     #1B1812   Line:  #DCD2BF
   Hunter:   #2E3B2B  (signature accent — used sparingly: CTAs, active states)
   Brass:    #A9823B  (sale / premium accent)
   Display: 'Fraunces' (serif, editorial) — Body: 'Inter' — Utility: 'IBM Plex Mono'
=============================================================================*/

const FONTS_LINK = "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500;600&display=swap";

const money = (n) => `৳${Number(n).toFixed(0)}`;
const uid = (p = "id") => `${p}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

const DEFAULT_CATEGORIES = [
  { id: "cat_polo", name: "Polo Shirts" },
  { id: "cat_tshirt", name: "T-Shirts" },
  { id: "cat_shirt", name: "Shirts" },
  { id: "cat_pants", name: "Pants" },
];

const SEED_DESCRIPTION = "Elevate your everyday wardrobe with the FLORAX Premium Old Money Polo. Designed with a timeless Old Money-inspired aesthetic, this polo combines a clean silhouette, elegant contrast detailing, and everyday comfort. Perfect for casual outings, dates, hangouts, events, and everyday wear.";
const SEED_FEATURES = [
  "Premium Old Money-inspired design", "Regular fit", "Super comfortable", "Classic polo collar",
  "Elegant contrast collar detailing", "Contrast sleeve detailing", "Clean and sophisticated appearance",
  "Easy to pair with jeans, chinos, trousers, or shorts", "Suitable for casual and semi-formal styling",
];

const DEFAULT_PRODUCTS = [
  {
    id: uid("p"), name: "Premium Old Money Polo", category: "cat_polo", price: 499, salePrice: null,
    stock: 25, sold: false, description: SEED_DESCRIPTION, features: SEED_FEATURES, fit: "Regular Fit",
    returnPolicy: "Easy Return & Exchange Policy", images: [], variants: {}, // sizes/colors not provided — add in Admin → Products
    rating: 0, reviews: [], featured: true, newArrival: true, bestSeller: false,
  },
];

const DEFAULT_CONTENT = {
  businessName: "FLORAX",
  footerTagline: "Wear Your Style. Own Your Look.",
  heroHeadline: "ELEVATE YOUR EVERYDAY STYLE.",
  heroSub: "Premium-inspired menswear designed for effortless confidence, comfort, and timeless style.",
  heroImage: "",
  aboutText: "FLORAX is built around the idea that looking good shouldn't require spending excessively. We create accessible fashion with modern designs, comfortable fits, and a timeless aesthetic. The goal is to become a trusted men's fashion brand known for Style, Comfort, Quality and Value.",
  shippingInfo: "Orders are processed within 1–2 business days and typically arrive within 3–7 business days depending on your location.",
  returnInfo: "Items can be returned or exchanged within 7 days of delivery, provided tags are intact and the item is unworn.",
  email: "support@florax.com",
  phone: "+880 1XXX-XXXXXX",
  address: "Dhaka, Bangladesh",
  instagram: "instagram.com/florax",
  facebook: "facebook.com/florax",
  tiktok: "tiktok.com/@florax",
  deliveryCharge: 60,
  deliveryFreeOver: 1500,
  adminPassword: "florax2026",
};

const DEFAULT_DISCOUNTS = [{ code: "FLORAX10", percent: 10, active: true }];

/* ============================== STORAGE HOOK ============================== */

function useStore() {
  const [products, setProducts] = useState(null);
  const [categories, setCategories] = useState(null);
  const [orders, setOrders] = useState(null);
  const [content, setContent] = useState(null);
  const [discounts, setDiscounts] = useState(null);
  const [messages, setMessages] = useState(null);
  const [subscribers, setSubscribers] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      async function loadOrSeed(key, fallback) {
        try { const r = await window.storage.get(key, true); return r ? JSON.parse(r.value) : fallback; }
        catch { return fallback; }
      }
      const [p, c, o, ct, d, m, s] = await Promise.all([
        loadOrSeed("florax:products", DEFAULT_PRODUCTS),
        loadOrSeed("florax:categories", DEFAULT_CATEGORIES),
        loadOrSeed("florax:orders", []),
        loadOrSeed("florax:content", DEFAULT_CONTENT),
        loadOrSeed("florax:discounts", DEFAULT_DISCOUNTS),
        loadOrSeed("florax:messages", []),
        loadOrSeed("florax:subscribers", []),
      ]);
      setProducts(p); setCategories(c); setOrders(o); setContent(ct); setDiscounts(d); setMessages(m); setSubscribers(s);
      setLoaded(true);
    })();
    const refresh = async () => {
      try {
        const keys = ["florax:products","florax:categories","florax:orders","florax:content","florax:discounts","florax:messages","florax:subscribers"];
        const vals = await Promise.all(keys.map(async (key) => { const r = await fetch(`/api/store?key=${encodeURIComponent(key)}`); if (!r.ok) throw new Error("refresh failed"); return r.json(); }));
        const map = Object.fromEntries(keys.map((k,i)=>[k, vals[i]?.value]));
        if (map["florax:products"]) setProducts(map["florax:products"]);
        if (map["florax:categories"]) setCategories(map["florax:categories"]);
        if (map["florax:orders"]) setOrders(map["florax:orders"]);
        if (map["florax:content"]) setContent(map["florax:content"]);
        if (map["florax:discounts"]) setDiscounts(map["florax:discounts"]);
        if (map["florax:messages"]) setMessages(map["florax:messages"]);
        if (map["florax:subscribers"]) setSubscribers(map["florax:subscribers"]);
      } catch {}
    };
    window.addEventListener("florax:refresh", refresh);
    return () => window.removeEventListener("florax:refresh", refresh);
  }, []);

  async function persist(key, value, setter) {
    setter(value);
    try { await window.storage.set(key, JSON.stringify(value), true); } catch (e) { console.error("storage error", e); }
  }

  return {
    loaded,
    products, setProducts: (v) => persist("florax:products", v, setProducts),
    categories, setCategories: (v) => persist("florax:categories", v, setCategories),
    orders, setOrders: (v) => persist("florax:orders", v, setOrders),
    content, setContent: (v) => persist("florax:content", v, setContent),
    discounts, setDiscounts: (v) => persist("florax:discounts", v, setDiscounts),
    messages, setMessages: (v) => persist("florax:messages", v, setMessages),
    subscribers, setSubscribers: (v) => persist("florax:subscribers", v, setSubscribers),
  };
}

/* ============================== SMALL UI PARTS ============================== */

function hashCode(s) { let h = 0; for (let i = 0; i < s.length; i++) { h = (h << 5) - h + s.charCodeAt(i); h |= 0; } return h; }

function ProductImage({ product, className }) {
  if (product.images && product.images[0]) {
    return <img src={product.images[0]} alt={product.name} className={className} style={{ objectFit: "cover" }} />;
  }
  const hue = Math.abs(hashCode(product.name)) % 40 + 30;
  return (
    <div className={className} style={{
      background: `linear-gradient(150deg, hsl(${hue},22%,90%), hsl(${hue - 10},16%,76%))`,
      display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 8,
    }}>
      <span style={{ fontFamily: "'Fraunces',serif", fontSize: 30, fontWeight: 600, color: "rgba(27,24,18,0.45)" }}>{product.name.charAt(0)}</span>
      <ImageOff size={13} color="rgba(27,24,18,0.3)" />
    </div>
  );
}

function Stars({ rating, size = 13 }) {
  return (
    <div style={{ display: "flex", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} fill={i <= Math.round(rating) ? "#A9823B" : "none"} color={i <= Math.round(rating) ? "#A9823B" : "#CFC6B4"} />
      ))}
    </div>
  );
}

function Badge({ children, tone = "ink" }) {
  const tones = {
    ink: { bg: "#1B1812", color: "#F2ECE1" },
    hunter: { bg: "#2E3B2B", color: "#F2ECE1" },
    brass: { bg: "#A9823B", color: "#F2ECE1" },
    outline: { bg: "transparent", color: "#1B1812", border: "1px solid #1B181233" },
    danger: { bg: "#8C3A2C", color: "#F2ECE1" },
  };
  const t = tones[tone];
  return (
    <span style={{
      background: t.bg, color: t.color, border: t.border || "none",
      fontFamily: "'IBM Plex Mono',monospace", fontSize: 10, letterSpacing: "0.07em",
      padding: "4px 10px", borderRadius: 3, textTransform: "uppercase", fontWeight: 600, whiteSpace: "nowrap",
    }}>{children}</span>
  );
}

function Button({ children, onClick, variant = "primary", size = "md", disabled, style, type = "button", full }) {
  const base = {
    fontFamily: "'Inter',sans-serif", fontWeight: 600, borderRadius: 2, cursor: disabled ? "not-allowed" : "pointer",
    border: "none", transition: "opacity .15s ease, background .15s ease", display: "inline-flex", alignItems: "center",
    justifyContent: "center", gap: 8, opacity: disabled ? 0.45 : 1, width: full ? "100%" : "auto", letterSpacing: "0.02em",
  };
  const sizes = { sm: { padding: "8px 15px", fontSize: 12.5 }, md: { padding: "13px 24px", fontSize: 13.5 }, lg: { padding: "16px 32px", fontSize: 14 } };
  const variants = {
    primary: { background: "#1B1812", color: "#F2ECE1" },
    hunter: { background: "#2E3B2B", color: "#F2ECE1" },
    outline: { background: "transparent", color: "#1B1812", border: "1.5px solid #1B1812" },
    outlineLight: { background: "transparent", color: "#F2ECE1", border: "1.5px solid #F2ECE1" },
    ghost: { background: "transparent", color: "#1B1812" },
    danger: { background: "#8C3A2C", color: "#F2ECE1" },
    brass: { background: "#A9823B", color: "#F2ECE1" },
  };
  return (
    <button type={type} disabled={disabled} onClick={onClick}
      style={{ ...base, ...sizes[size], ...variants[variant], textTransform: "uppercase", ...style }}>
      {children}
    </button>
  );
}

function Input({ label, ...props }) {
  return (
    <label style={{ display: "block", marginBottom: 14 }}>
      {label && <div style={{ fontSize: 12, fontWeight: 600, color: "#1B1812", marginBottom: 6 }}>{label}</div>}
      <input {...props} style={{
        width: "100%", boxSizing: "border-box", padding: "11px 13px", borderRadius: 3, border: "1.5px solid #DCD2BF",
        fontFamily: "'Inter',sans-serif", fontSize: 14, outline: "none", background: "#fff", ...(props.style || {}),
      }} />
    </label>
  );
}
function TextArea({ label, ...props }) {
  return (
    <label style={{ display: "block", marginBottom: 14 }}>
      {label && <div style={{ fontSize: 12, fontWeight: 600, color: "#1B1812", marginBottom: 6 }}>{label}</div>}
      <textarea {...props} style={{
        width: "100%", boxSizing: "border-box", padding: "11px 13px", borderRadius: 3, border: "1.5px solid #DCD2BF",
        fontFamily: "'Inter',sans-serif", fontSize: 14, outline: "none", resize: "vertical", background: "#fff", ...(props.style || {}),
      }} />
    </label>
  );
}
function Select({ label, children, ...props }) {
  return (
    <label style={{ display: "block", marginBottom: 14 }}>
      {label && <div style={{ fontSize: 12, fontWeight: 600, color: "#1B1812", marginBottom: 6 }}>{label}</div>}
      <select {...props} style={{
        width: "100%", boxSizing: "border-box", padding: "11px 13px", borderRadius: 3, border: "1.5px solid #DCD2BF",
        fontFamily: "'Inter',sans-serif", fontSize: 14, outline: "none", background: "#fff",
      }}>{children}</select>
    </label>
  );
}

/* ============================== HEADER / FOOTER ============================== */

function Header({ content, cartCount, wishCount, nav, setNav, search, setSearch, mobileOpen, setMobileOpen }) {
  const links = [["home", "Home"], ["shop", "Shop"], ["about", "About"], ["contact", "Contact"]];
  return (
    <header style={{ position: "sticky", top: 0, zIndex: 40, background: "#F2ECE1F5", backdropFilter: "blur(8px)", borderBottom: "1px solid #DCD2BF" }}>
      <div style={{ maxWidth: 1220, margin: "0 auto", padding: "18px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
        <div onClick={() => setNav({ view: "home" })} style={{ cursor: "pointer", fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: 25, letterSpacing: "0.02em", color: "#1B1812" }}>
          {content.businessName}
        </div>
        <nav style={{ display: "flex", gap: 34 }} className="desktop-nav">
          {links.map(([k, label]) => (
            <span key={k} onClick={() => setNav({ view: k })} style={{
              cursor: "pointer", fontSize: 12.5, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em",
              color: nav.view === k ? "#2E3B2B" : "#1B1812", borderBottom: nav.view === k ? "1.5px solid #2E3B2B" : "1.5px solid transparent", paddingBottom: 4,
            }}>{label}</span>
          ))}
        </nav>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div className="desktop-search" style={{ position: "relative" }}>
            <Search size={14} style={{ position: "absolute", left: 11, top: 11 }} color="#8A8270" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setNav({ view: "shop" }); }} placeholder="Search…"
              style={{ padding: "9px 12px 9px 32px", borderRadius: 3, border: "1.5px solid #DCD2BF", fontSize: 13, width: 170, fontFamily: "'Inter',sans-serif", outline: "none", background: "#fff" }} />
          </div>
          <div onClick={() => setNav({ view: "wishlist" })} style={{ cursor: "pointer", position: "relative" }} title="Wishlist">
            <Heart size={19} color="#1B1812" />
            {wishCount > 0 && <span style={{ position: "absolute", top: -7, right: -8, background: "#8C3A2C", color: "#fff", fontSize: 9.5, fontWeight: 700, borderRadius: 20, padding: "1px 5px" }}>{wishCount}</span>}
          </div>
          <div onClick={() => setNav({ view: "admin" })} style={{ cursor: "pointer" }} title="Account / Admin"><User size={19} color="#1B1812" /></div>
          <div onClick={() => setNav({ view: "cart" })} style={{ cursor: "pointer", position: "relative" }}>
            <ShoppingCart size={20} color="#1B1812" />
            {cartCount > 0 && <span style={{ position: "absolute", top: -7, right: -8, background: "#2E3B2B", color: "#fff", fontSize: 9.5, fontWeight: 700, borderRadius: 20, padding: "1px 5px" }}>{cartCount}</span>}
          </div>
          <div className="mobile-only" onClick={() => setMobileOpen(!mobileOpen)} style={{ cursor: "pointer" }}>{mobileOpen ? <X size={22} /> : <Menu size={22} />}</div>
        </div>
      </div>
      {mobileOpen && (
        <div className="mobile-only" style={{ borderTop: "1px solid #DCD2BF", padding: "14px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
          <input value={search} onChange={(e) => { setSearch(e.target.value); setNav({ view: "shop" }); setMobileOpen(false); }} placeholder="Search…"
            style={{ padding: "10px 12px", borderRadius: 3, border: "1.5px solid #DCD2BF", fontSize: 14 }} />
          {links.map(([k, label]) => (
            <span key={k} onClick={() => { setNav({ view: k }); setMobileOpen(false); }} style={{ fontSize: 15, fontWeight: 600, textTransform: "uppercase" }}>{label}</span>
          ))}
        </div>
      )}
      <style>{`
        @media (max-width: 860px) { .desktop-nav, .desktop-search { display: none !important; } .mobile-only { display: block !important; } }
        @media (min-width: 861px) { .mobile-only { display: none !important; } }
      `}</style>
    </header>
  );
}

function Footer({ content, setNav, subscribe }) {
  const [email, setEmail] = useState("");
  const [subbed, setSubbed] = useState(false);
  return (
    <footer style={{ background: "#1B1812", color: "#F2ECE1", marginTop: 90 }}>
      <div style={{ maxWidth: 1220, margin: "0 auto", padding: "50px 24px", borderBottom: "1px solid #38332A", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 20 }}>
        <div>
          <div style={{ fontFamily: "'Fraunces',serif", fontSize: 19, fontWeight: 600, marginBottom: 4 }}>Join the FLORAX list</div>
          <div style={{ fontSize: 12.5, color: "#B8AF9C" }}>New arrivals, restocks and members-only offers.</div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" style={{ padding: "11px 14px", borderRadius: 3, border: "1px solid #4A4436", background: "#241F17", color: "#F2ECE1", fontSize: 13, width: 210 }} />
          <Button variant="brass" onClick={() => { if (email.includes("@")) { subscribe(email); setSubbed(true); setEmail(""); } }}>{subbed ? "Subscribed ✓" : "Subscribe"}</Button>
        </div>
      </div>
      <div style={{ maxWidth: 1220, margin: "0 auto", padding: "50px 24px 28px", display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr", gap: 36 }} className="footer-grid">
        <div>
          <div style={{ fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: 22, marginBottom: 8 }}>{content.businessName}</div>
          <p style={{ fontSize: 13, color: "#B8AF9C" }}>{content.footerTagline}</p>
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#A9823B", marginBottom: 14 }}>Shop</div>
          {["New Arrivals", "Best Sellers", "Sale"].map((l) => <div key={l} onClick={() => setNav({ view: "shop" })} style={{ fontSize: 13, color: "#B8AF9C", marginBottom: 10, cursor: "pointer" }}>{l}</div>)}
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#A9823B", marginBottom: 14 }}>Support</div>
          <div onClick={() => setNav({ view: "contact" })} style={{ fontSize: 13, color: "#B8AF9C", marginBottom: 10, cursor: "pointer" }}>Contact Us</div>
          <div onClick={() => setNav({ view: "policies" })} style={{ fontSize: 13, color: "#B8AF9C", marginBottom: 10, cursor: "pointer" }}>Shipping Info</div>
          <div onClick={() => setNav({ view: "policies" })} style={{ fontSize: 13, color: "#B8AF9C", marginBottom: 10, cursor: "pointer" }}>Return &amp; Exchange</div>
          <div style={{ fontSize: 13, color: "#B8AF9C" }}>Privacy Policy · Terms</div>
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#A9823B", marginBottom: 14 }}>Contact</div>
          <div style={{ fontSize: 13, color: "#B8AF9C", marginBottom: 10 }}>{content.email}</div>
          <div style={{ fontSize: 13, color: "#B8AF9C", marginBottom: 10 }}>{content.phone}</div>
          <div style={{ fontSize: 13, color: "#B8AF9C", marginBottom: 10 }}>{content.instagram}</div>
          <div style={{ fontSize: 13, color: "#B8AF9C" }}>{content.facebook} · {content.tiktok}</div>
        </div>
      </div>
      <div style={{ borderTop: "1px solid #38332A", padding: "16px 24px", fontSize: 11.5, color: "#8A8270", textAlign: "center" }}>
        © {new Date().getFullYear()} {content.businessName}. All rights reserved. — Prototype storefront.
      </div>
      <style>{`@media (max-width: 780px) { .footer-grid { grid-template-columns: 1fr 1fr !important; } }`}</style>
    </footer>
  );
}

/* ============================== PRODUCT CARD ============================== */

function ProductCard({ product, setNav, addToCart, wishlist, toggleWish }) {
  const outOfStock = product.sold || product.stock <= 0;
  const isWished = wishlist.includes(product.id);
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div style={{ position: "relative", borderRadius: 4, overflow: "hidden", aspectRatio: "4/5", marginBottom: 12, cursor: "pointer" }} onClick={() => setNav({ view: "product", id: product.id })}>
        <ProductImage product={product} className="pcimg" />
        <style>{`.pcimg{width:100%;height:100%;transition:transform .4s ease}`}</style>
        <div style={{ position: "absolute", top: 10, left: 10, display: "flex", gap: 6 }}>
          {product.salePrice && <Badge tone="brass">Sale</Badge>}
          {product.newArrival && !product.salePrice && <Badge tone="hunter">New</Badge>}
          {outOfStock && <Badge tone="danger">Sold out</Badge>}
        </div>
        <div onClick={(e) => { e.stopPropagation(); toggleWish(product.id); }} style={{ position: "absolute", top: 10, right: 10, width: 30, height: 30, borderRadius: "50%", background: "#F2ECE1E6", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <Heart size={14} fill={isWished ? "#8C3A2C" : "none"} color={isWished ? "#8C3A2C" : "#1B1812"} />
        </div>
      </div>
      <div onClick={() => setNav({ view: "product", id: product.id })} style={{ cursor: "pointer" }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: "#1B1812", marginBottom: 3 }}>{product.name}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <span style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 13.5, fontWeight: 600, color: product.salePrice ? "#8C3A2C" : "#1B1812" }}>{money(product.salePrice || product.price)}</span>
          {product.salePrice && <span style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 12, color: "#9C9484", textDecoration: "line-through" }}>{money(product.price)}</span>}
        </div>
      </div>
      <Button size="sm" variant="primary" full disabled={outOfStock} onClick={() => addToCart(product, 1, {})}>Add to Cart</Button>
    </div>
  );
}

/* ============================== HOME PAGE ============================== */

function HomePage({ content, products, categories, setNav, addToCart, wishlist, toggleWish }) {
  const featured = products.find((p) => p.featured) || products[0];
  const gridProducts = products.slice(0, 8);
  return (
    <div>
      <section style={{ position: "relative", minHeight: "78vh", display: "flex", alignItems: "center", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: content.heroImage ? `url(${content.heroImage}) center/cover` : "linear-gradient(150deg,#2E3B2B,#1B1812)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(27,24,18,0.15), rgba(27,24,18,0.65))" }} />
        <div style={{ position: "relative", maxWidth: 720, margin: "0 auto", textAlign: "center", padding: "0 24px" }}>
          <div style={{ color: "#D9CFA9", fontSize: 12, letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 18 }}>Modern Old Money Menswear</div>
          <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: "clamp(34px,6vw,60px)", fontWeight: 600, lineHeight: 1.12, color: "#F2ECE1", marginBottom: 20, letterSpacing: "0.01em" }}>{content.heroHeadline}</h1>
          <p style={{ fontSize: 15.5, lineHeight: 1.7, color: "#E4DCC8", maxWidth: 480, margin: "0 auto 34px" }}>{content.heroSub}</p>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <Button variant="brass" size="lg" onClick={() => setNav({ view: "shop" })}>Shop Now</Button>
            <Button variant="outlineLight" size="lg" onClick={() => setNav({ view: "shop" })}>Explore Collection</Button>
          </div>
        </div>
      </section>

      {featured && (
        <section style={{ maxWidth: 1220, margin: "0 auto", padding: "90px 24px 20px" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <div style={{ fontSize: 11.5, letterSpacing: "0.15em", textTransform: "uppercase", color: "#A9823B", fontWeight: 700, marginBottom: 8 }}>Featured</div>
            <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 30, fontWeight: 600, color: "#1B1812" }}>This Season's Pick</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 54, alignItems: "center" }} className="feat-grid">
            <div style={{ borderRadius: 6, overflow: "hidden", aspectRatio: "4/5" }}><ProductImage product={featured} className="featimg" /><style>{`.featimg{width:100%;height:100%}`}</style></div>
            <div>
              <h3 style={{ fontFamily: "'Fraunces',serif", fontSize: 26, fontWeight: 600, marginBottom: 10, color: "#1B1812" }}>{featured.name}</h3>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <span style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 20, fontWeight: 600, color: featured.salePrice ? "#8C3A2C" : "#1B1812" }}>{money(featured.salePrice || featured.price)}</span>
                {featured.salePrice && <span style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 15, color: "#9C9484", textDecoration: "line-through" }}>{money(featured.price)}</span>}
                {featured.sold || featured.stock <= 0 ? <Badge tone="danger">Sold out</Badge> : <Badge tone="hunter">In stock</Badge>}
              </div>
              <p style={{ fontSize: 14, lineHeight: 1.75, color: "#4A4436", marginBottom: 26, maxWidth: 440 }}>{featured.description}</p>
              <div style={{ display: "flex", gap: 12 }}>
                <Button variant="outline" onClick={() => setNav({ view: "product", id: featured.id })}>View Product</Button>
                <Button variant="primary" disabled={featured.sold || featured.stock <= 0} onClick={() => addToCart(featured, 1, {})}>Add to Cart</Button>
              </div>
            </div>
          </div>
        </section>
      )}

      <section style={{ maxWidth: 1220, margin: "0 auto", padding: "90px 24px 20px" }}>
        <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 26, fontWeight: 600, color: "#1B1812", marginBottom: 30, textAlign: "center" }}>Shop by Category</h2>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(categories.length, 4)},1fr)`, gap: 20 }} className="cat-grid">
          {categories.map((c, i) => (
            <div key={c.id} onClick={() => setNav({ view: "shop", category: c.id })} style={{ cursor: "pointer", borderRadius: 5, overflow: "hidden", position: "relative", aspectRatio: "3/4" }}>
              <div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, hsl(${i * 45 + 60},18%,${34 - i * 2}%), #1B1812)` }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", padding: 18 }}>
                <div style={{ fontFamily: "'Fraunces',serif", fontSize: 16, fontWeight: 600, color: "#F2ECE1" }}>{c.name}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ maxWidth: 1220, margin: "0 auto", padding: "90px 24px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 30 }}>
          <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 26, fontWeight: 600, color: "#1B1812" }}>New Arrivals</h2>
          <span onClick={() => setNav({ view: "shop" })} style={{ fontSize: 12.5, color: "#2E3B2B", cursor: "pointer", fontWeight: 600, textTransform: "uppercase" }}>View all →</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 26 }} className="prod-grid">
          {gridProducts.map((p) => <ProductCard key={p.id} product={p} setNav={setNav} addToCart={addToCart} wishlist={wishlist} toggleWish={toggleWish} />)}
        </div>
      </section>

      <section style={{ maxWidth: 1220, margin: "0 auto", padding: "90px 24px 30px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 30 }} className="why-grid">
          {[[ShieldCheck, "Premium Quality", "Every piece checked before it ships."], [Truck, "Fast Delivery", "Nationwide shipping, tracked."], [RotateCcw, "Easy Returns", "7-day return & exchange window."], [Headphones, "Real Support", "A person replies, same day."]].map(([Icon, t, d], i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#2E3B2B12", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}><Icon size={18} color="#2E3B2B" /></div>
              <div style={{ fontWeight: 700, fontSize: 13.5, color: "#1B1812", marginBottom: 5 }}>{t}</div>
              <div style={{ fontSize: 12.5, color: "#7A7364", lineHeight: 1.5 }}>{d}</div>
            </div>
          ))}
        </div>
      </section>
      <style>{`
        @media (max-width: 900px){ .prod-grid,.why-grid{grid-template-columns:repeat(2,1fr) !important} .feat-grid{grid-template-columns:1fr !important} .cat-grid{grid-template-columns:repeat(2,1fr) !important} }
      `}</style>
    </div>
  );
}

/* ============================== SHOP PAGE ============================== */

function ShopPage({ products, categories, setNav, addToCart, search, setSearch, presetCategory, wishlist, toggleWish }) {
  const [category, setCategory] = useState(presetCategory || "all");
  const [sort, setSort] = useState("newest");
  const [maxPrice, setMaxPrice] = useState(3000);
  const [availOnly, setAvailOnly] = useState(false);

  useEffect(() => { if (presetCategory) setCategory(presetCategory); }, [presetCategory]);

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      const q = search.trim().toLowerCase();
      const catName = categories.find(c => c.id === p.category)?.name.toLowerCase() || "";
      const matchesQ = !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || catName.includes(q);
      const matchesCat = category === "all" || p.category === category;
      const matchesPrice = (p.salePrice || p.price) <= maxPrice;
      const matchesAvail = !availOnly || (!p.sold && p.stock > 0);
      return matchesQ && matchesCat && matchesPrice && matchesAvail;
    });
    if (sort === "price-asc") list.sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price));
    if (sort === "price-desc") list.sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price));
    if (sort === "popular") list.sort((a, b) => (b.reviews?.length || 0) - (a.reviews?.length || 0));
    if (sort === "bestseller") list = list.filter((p) => p.bestSeller).concat(list.filter((p) => !p.bestSeller));
    return list;
  }, [products, search, category, sort, maxPrice, availOnly, categories]);

  return (
    <div style={{ maxWidth: 1220, margin: "0 auto", padding: "44px 24px 90px" }}>
      <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 32, fontWeight: 600, color: "#1B1812", marginBottom: 8 }}>Shop All</h1>
      <p style={{ fontSize: 13, color: "#7A7364", marginBottom: 34 }}>{filtered.length} product{filtered.length !== 1 ? "s" : ""}</p>
      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 44 }} className="shop-grid">
        <aside>
          <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 12, display: "flex", alignItems: "center", gap: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}><Filter size={13} /> Category</div>
          <div onClick={() => setCategory("all")} style={{ cursor: "pointer", padding: "6px 0", fontSize: 13, color: category === "all" ? "#2E3B2B" : "#4A4436", fontWeight: category === "all" ? 700 : 400 }}>All products</div>
          {categories.map((c) => <div key={c.id} onClick={() => setCategory(c.id)} style={{ cursor: "pointer", padding: "6px 0", fontSize: 13, color: category === c.id ? "#2E3B2B" : "#4A4436", fontWeight: category === c.id ? 700 : 400 }}>{c.name}</div>)}
          <div style={{ fontWeight: 700, fontSize: 12, margin: "24px 0 10px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Max price: {money(maxPrice)}</div>
          <input type="range" min={200} max={3000} step={50} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} style={{ width: "100%" }} />
          <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, marginTop: 18 }}><input type="checkbox" checked={availOnly} onChange={(e) => setAvailOnly(e.target.checked)} /> In stock only</label>
        </aside>
        <div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 20 }}>
            <Select value={sort} onChange={(e) => setSort(e.target.value)} style={{ maxWidth: 190 }}>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="popular">Most Reviewed</option>
              <option value="bestseller">Best Selling</option>
            </Select>
          </div>
          {filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 0", color: "#8A8270" }}>
              <Search size={28} style={{ marginBottom: 12 }} />
              <div style={{ fontSize: 14.5, fontWeight: 600 }}>No products found</div>
              <div style={{ fontSize: 12.5 }}>Try a different search term or category.</div>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 26 }} className="shop-prod-grid">
              {filtered.map((p) => <ProductCard key={p.id} product={p} setNav={setNav} addToCart={addToCart} wishlist={wishlist} toggleWish={toggleWish} />)}
            </div>
          )}
        </div>
      </div>
      <style>{`@media (max-width: 780px){ .shop-grid{grid-template-columns:1fr !important} .shop-prod-grid{grid-template-columns:repeat(2,1fr) !important} }`}</style>
    </div>
  );
}

/* ============================== PRODUCT DETAIL PAGE ============================== */

function ProductPage({ product, products, categories, setNav, addToCart, wishlist, toggleWish, addReview }) {
  const [qty, setQty] = useState(1);
  const [variant, setVariant] = useState({});
  const [added, setAdded] = useState(false);
  const [reviewForm, setReviewForm] = useState({ name: "", rating: 5, text: "" });

  if (!product) return <div style={{ padding: 80, textAlign: "center" }}>Product not found. <span style={{ color: "#2E3B2B", cursor: "pointer" }} onClick={() => setNav({ view: "shop" })}>Back to shop</span></div>;

  const outOfStock = product.sold || product.stock <= 0;
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 3);
  const catName = categories.find((c) => c.id === product.category)?.name;
  const reviews = product.reviews || [];
  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const variantKeys = Object.entries(product.variants || {}).filter(([, opts]) => opts && opts.length);
  const variantComplete = variantKeys.every(([k]) => variant[k]);

  function handleAdd(buyNow) {
    if (!variantComplete) return;
    addToCart(product, qty, variant);
    setAdded(true); setTimeout(() => setAdded(false), 1800);
    if (buyNow) setNav({ view: "checkout" });
  }
  function submitReview() {
    if (!reviewForm.name || !reviewForm.text) return;
    addReview(product.id, reviewForm);
    setReviewForm({ name: "", rating: 5, text: "" });
  }

  return (
    <div style={{ maxWidth: 1220, margin: "0 auto", padding: "36px 24px 100px" }}>
      <div onClick={() => setNav({ view: "shop" })} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "#7A7364", cursor: "pointer", marginBottom: 24 }}><ArrowLeft size={13} /> Back to shop</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 58 }} className="pd-grid">
        <div style={{ borderRadius: 6, overflow: "hidden", aspectRatio: "4/5" }}><ProductImage product={product} className="pdimg" /><style>{`.pdimg{width:100%;height:100%}`}</style></div>
        <div>
          <Badge tone="outline">{catName}</Badge>
          <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 28, fontWeight: 600, color: "#1B1812", margin: "14px 0 8px" }}>{product.name}</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <Stars rating={avgRating} /><span style={{ fontSize: 12, color: "#8A8270" }}>{reviews.length} review{reviews.length !== 1 ? "s" : ""}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
            <span style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 23, fontWeight: 600, color: product.salePrice ? "#8C3A2C" : "#1B1812" }}>{money(product.salePrice || product.price)}</span>
            {product.salePrice && <span style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 15, color: "#9C9484", textDecoration: "line-through" }}>{money(product.price)}</span>}
            {outOfStock ? <Badge tone="danger">Sold out</Badge> : <Badge tone="hunter">{product.stock} in stock</Badge>}
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.75, color: "#4A4436", marginBottom: 18, maxWidth: 460 }}>{product.description}</p>

          {product.features && product.features.length > 0 && (
            <ul style={{ margin: "0 0 20px", padding: "0 0 0 18px", fontSize: 13, lineHeight: 1.9, color: "#4A4436" }}>
              {product.features.map((f, i) => <li key={i}>{f}</li>)}
            </ul>
          )}
          {product.fit && <div style={{ fontSize: 12.5, color: "#4A4436", marginBottom: 10 }}><b>Fit:</b> {product.fit}</div>}
          {product.returnPolicy && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "#2E3B2B", marginBottom: 22, background: "#2E3B2B0D", padding: "9px 12px", borderRadius: 4, maxWidth: 400 }}>
              <RotateCcw size={14} /> {product.returnPolicy}
            </div>
          )}

          {variantKeys.map(([key, opts]) => (
            <div key={key} style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 8 }}>{key}</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {opts.map((o) => (
                  <div key={o} onClick={() => setVariant({ ...variant, [key]: o })} style={{
                    padding: "8px 15px", borderRadius: 3, fontSize: 12.5, cursor: "pointer",
                    border: variant[key] === o ? "1.5px solid #2E3B2B" : "1.5px solid #DCD2BF",
                    color: variant[key] === o ? "#2E3B2B" : "#4A4436", fontWeight: 600,
                  }}>{o}</div>
                ))}
              </div>
            </div>
          ))}
          {variantKeys.length === 0 && <div style={{ fontSize: 12, color: "#9C9484", marginBottom: 18 }}>One size/color — no variant selection needed.</div>}

          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 24 }}>
            <div style={{ fontSize: 12, fontWeight: 700, marginRight: 4, textTransform: "uppercase" }}>Qty</div>
            <div style={{ display: "flex", alignItems: "center", border: "1.5px solid #DCD2BF", borderRadius: 3 }}>
              <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ border: "none", background: "none", padding: "8px 12px", cursor: "pointer" }}><Minus size={13} /></button>
              <span style={{ padding: "0 12px", fontSize: 14, fontWeight: 600 }}>{qty}</span>
              <button onClick={() => setQty(Math.min(product.stock || 99, qty + 1))} style={{ border: "none", background: "none", padding: "8px 12px", cursor: "pointer" }}><Plus size={13} /></button>
            </div>
          </div>
          {!variantComplete && variantKeys.length > 0 && <div style={{ fontSize: 12, color: "#8C3A2C", marginBottom: 12 }}>Please select {variantKeys.map(([k]) => k).join(" and ")}.</div>}
          <div style={{ display: "flex", gap: 12 }}>
            <Button variant="outline" size="lg" style={{ flex: 1 }} disabled={outOfStock || !variantComplete} onClick={() => handleAdd(false)}>{added ? <><Check size={15} /> Added</> : "Add to Cart"}</Button>
            <Button variant="primary" size="lg" style={{ flex: 1 }} disabled={outOfStock || !variantComplete} onClick={() => handleAdd(true)}>Buy Now</Button>
          </div>
          <div onClick={() => toggleWish(product.id)} style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 16, fontSize: 12.5, color: "#4A4436", cursor: "pointer" }}>
            <Heart size={15} fill={wishlist.includes(product.id) ? "#8C3A2C" : "none"} color={wishlist.includes(product.id) ? "#8C3A2C" : "#4A4436"} />
            {wishlist.includes(product.id) ? "Saved to wishlist" : "Add to wishlist"}
          </div>
        </div>
      </div>

      <div style={{ marginTop: 80, maxWidth: 640 }}>
        <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 21, fontWeight: 600, color: "#1B1812", marginBottom: 20 }}>Reviews ({reviews.length})</h2>
        {reviews.map((r, i) => (
          <div key={i} style={{ borderBottom: "1px solid #E7E0D2", padding: "14px 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ fontWeight: 700, fontSize: 13 }}>{r.name}</span><Stars rating={r.rating} size={12} />
            </div>
            <div style={{ fontSize: 13, color: "#4A4436" }}>{r.text}</div>
          </div>
        ))}
        {reviews.length === 0 && <div style={{ fontSize: 13, color: "#9C9484", marginBottom: 20 }}>No reviews yet — be the first.</div>}
        <div style={{ marginTop: 22, background: "#fff", border: "1px solid #E7E0D2", borderRadius: 6, padding: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12 }}>Write a review</div>
          <Input label="Your name" value={reviewForm.name} onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })} />
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Rating</div>
            <div style={{ display: "flex", gap: 4 }}>
              {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={20} onClick={() => setReviewForm({ ...reviewForm, rating: n })} style={{ cursor: "pointer" }} fill={n <= reviewForm.rating ? "#A9823B" : "none"} color={n <= reviewForm.rating ? "#A9823B" : "#CFC6B4"} />)}
            </div>
          </div>
          <TextArea label="Review" rows={3} value={reviewForm.text} onChange={(e) => setReviewForm({ ...reviewForm, text: e.target.value })} />
          <Button variant="primary" onClick={submitReview}>Submit Review</Button>
        </div>
      </div>

      {related.length > 0 && (
        <div style={{ marginTop: 80 }}>
          <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 21, fontWeight: 600, color: "#1B1812", marginBottom: 24 }}>Related products</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 26 }} className="related-grid">
            {related.map((p) => <ProductCard key={p.id} product={p} setNav={setNav} addToCart={addToCart} wishlist={wishlist} toggleWish={toggleWish} />)}
          </div>
        </div>
      )}
      <style>{`@media (max-width:780px){ .pd-grid{grid-template-columns:1fr !important} .related-grid{grid-template-columns:repeat(2,1fr) !important} }`}</style>
    </div>
  );
}

/* ============================== WISHLIST PAGE ============================== */

function WishlistPage({ wishlist, products, setNav, addToCart, toggleWish }) {
  const items = products.filter((p) => wishlist.includes(p.id));
  return (
    <div style={{ maxWidth: 1220, margin: "0 auto", padding: "44px 24px 90px" }}>
      <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 30, fontWeight: 600, color: "#1B1812", marginBottom: 28 }}>Your Wishlist</h1>
      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "50px 0" }}>
          <Heart size={30} color="#CFC6B4" style={{ marginBottom: 14 }} />
          <div style={{ fontSize: 14, color: "#7A7364", marginBottom: 20 }}>Nothing saved yet.</div>
          <Button variant="primary" onClick={() => setNav({ view: "shop" })}>Browse the shop</Button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 26 }} className="wish-grid">
          {items.map((p) => <ProductCard key={p.id} product={p} setNav={setNav} addToCart={addToCart} wishlist={wishlist} toggleWish={toggleWish} />)}
        </div>
      )}
      <style>{`@media (max-width:900px){ .wish-grid{grid-template-columns:repeat(2,1fr) !important} }`}</style>
    </div>
  );
}

/* ============================== CART PAGE ============================== */

function CartPage({ cart, products, updateQty, removeItem, setNav, content }) {
  const items = cart.map((ci) => ({ ...ci, product: products.find((p) => p.id === ci.productId) })).filter((i) => i.product);
  const subtotal = items.reduce((s, i) => s + (i.product.salePrice || i.product.price) * i.qty, 0);
  const delivery = subtotal === 0 ? 0 : subtotal >= content.deliveryFreeOver ? 0 : content.deliveryCharge;
  const total = subtotal + delivery;

  return (
    <div style={{ maxWidth: 1020, margin: "0 auto", padding: "44px 24px 90px" }}>
      <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 30, fontWeight: 600, color: "#1B1812", marginBottom: 28 }}>Your Cart</h1>
      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0" }}>
          <ShoppingCart size={30} color="#CFC6B4" style={{ marginBottom: 14 }} />
          <div style={{ fontSize: 14, color: "#7A7364", marginBottom: 20 }}>Your cart is empty.</div>
          <Button variant="primary" onClick={() => setNav({ view: "shop" })}>Continue Shopping</Button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 40 }} className="cart-grid">
          <div>
            {items.map((i) => (
              <div key={i.productId + JSON.stringify(i.variant)} style={{ display: "flex", gap: 16, padding: "18px 0", borderBottom: "1px solid #E7E0D2" }}>
                <div style={{ width: 84, height: 84, borderRadius: 5, overflow: "hidden", flexShrink: 0 }}><ProductImage product={i.product} className="cartimg" /><style>{`.cartimg{width:100%;height:100%}`}</style></div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: "#1B1812" }}>{i.product.name}</div>
                  {Object.entries(i.variant || {}).length > 0 && <div style={{ fontSize: 11.5, color: "#8A8270", margin: "3px 0" }}>{Object.entries(i.variant).map(([k, v]) => `${k}: ${v}`).join(" · ")}</div>}
                  <div style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 13, fontWeight: 600, color: "#1B1812", margin: "6px 0" }}>{money(i.product.salePrice || i.product.price)}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", border: "1.5px solid #DCD2BF", borderRadius: 3 }}>
                      <button onClick={() => updateQty(i, Math.max(1, i.qty - 1))} style={{ border: "none", background: "none", padding: "5px 10px", cursor: "pointer" }}><Minus size={12} /></button>
                      <span style={{ padding: "0 10px", fontSize: 13, fontWeight: 600 }}>{i.qty}</span>
                      <button onClick={() => updateQty(i, i.qty + 1)} style={{ border: "none", background: "none", padding: "5px 10px", cursor: "pointer" }}><Plus size={12} /></button>
                    </div>
                    <span onClick={() => removeItem(i)} style={{ cursor: "pointer", color: "#8C3A2C" }}><Trash2 size={14} /></span>
                  </div>
                </div>
              </div>
            ))}
            <Button variant="ghost" size="sm" onClick={() => setNav({ view: "shop" })} style={{ marginTop: 14, paddingLeft: 0 }}>← Continue shopping</Button>
          </div>
          <div style={{ border: "1px solid #DCD2BF", borderRadius: 6, padding: 24, height: "fit-content", background: "#fff" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 10, color: "#4A4436" }}><span>Subtotal</span><span>{money(subtotal)}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 14, color: "#4A4436" }}><span>Delivery</span><span>{delivery === 0 ? "Free" : money(delivery)}</span></div>
            <div style={{ borderTop: "1px solid #DCD2BF", paddingTop: 14, display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 700, color: "#1B1812", marginBottom: 20 }}><span>Total</span><span>{money(total)}</span></div>
            <Button variant="primary" full size="lg" onClick={() => setNav({ view: "checkout" })}>Proceed to Checkout</Button>
          </div>
        </div>
      )}
      <style>{`@media (max-width: 720px){ .cart-grid{grid-template-columns:1fr !important} }`}</style>
    </div>
  );
}

/* ============================== CHECKOUT PAGE ============================== */

function CheckoutPage({ cart, products, content, discounts, setNav, placeOrder }) {
  const items = cart.map((ci) => ({ ...ci, product: products.find((p) => p.id === ci.productId) })).filter((i) => i.product);
  const subtotal = items.reduce((s, i) => s + (i.product.salePrice || i.product.price) * i.qty, 0);
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", city: "", notes: "" });
  const [payment, setPayment] = useState("cod");
  const [discountCode, setDiscountCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(null);
  const [discountMsg, setDiscountMsg] = useState("");
  const [errors, setErrors] = useState({});

  const delivery = subtotal === 0 ? 0 : subtotal >= content.deliveryFreeOver ? 0 : content.deliveryCharge;
  const discountAmt = appliedDiscount ? (subtotal * appliedDiscount.percent) / 100 : 0;
  const total = subtotal + delivery - discountAmt;

  function applyDiscount() {
    const d = discounts.find((x) => x.code.toLowerCase() === discountCode.trim().toLowerCase() && x.active);
    if (d) { setAppliedDiscount(d); setDiscountMsg(`Applied — ${d.percent}% off`); } else { setAppliedDiscount(null); setDiscountMsg("Invalid or inactive code"); }
  }
  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = "Required";
    if (!form.phone.trim()) e.phone = "Required";
    if (!form.email.trim() || !form.email.includes("@")) e.email = "Valid email required";
    if (!form.address.trim()) e.address = "Required";
    if (!form.city.trim()) e.city = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }
  function submit() {
    if (items.length === 0) return;
    if (!validate()) return;
    placeOrder({ form, payment, items, subtotal, delivery, discount: appliedDiscount, total });
  }

  if (items.length === 0) return <div style={{ textAlign: "center", padding: "90px 24px" }}>Your cart is empty. <span style={{ color: "#2E3B2B", cursor: "pointer" }} onClick={() => setNav({ view: "shop" })}>Go to shop</span></div>;

  return (
    <div style={{ maxWidth: 1020, margin: "0 auto", padding: "44px 24px 90px" }}>
      <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 30, fontWeight: 600, color: "#1B1812", marginBottom: 28 }}>Checkout</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 40 }} className="checkout-grid">
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}>Delivery Information</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }} className="form-grid">
            <Input label="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label="Phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <Input label="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Delivery address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <Input label="City / area" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <TextArea label="Delivery instructions (optional)" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          {Object.keys(errors).length > 0 && <div style={{ color: "#8C3A2C", fontSize: 12, marginBottom: 10 }}>Please fill all required fields correctly.</div>}

          <div style={{ fontWeight: 700, fontSize: 14, margin: "20px 0 14px" }}>Payment Method</div>
          <div onClick={() => setPayment("cod")} style={{ display: "flex", alignItems: "center", gap: 10, border: payment === "cod" ? "1.5px solid #2E3B2B" : "1.5px solid #DCD2BF", borderRadius: 4, padding: "12px 14px", marginBottom: 10, cursor: "pointer" }}>
            <div style={{ width: 15, height: 15, borderRadius: "50%", border: "1.5px solid #2E3B2B", display: "flex", alignItems: "center", justifyContent: "center" }}>{payment === "cod" && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#2E3B2B" }} />}</div>
            <div><div style={{ fontSize: 13, fontWeight: 600 }}>Cash on Delivery</div><div style={{ fontSize: 11.5, color: "#8A8270" }}>Pay when your order arrives</div></div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, border: "1.5px solid #E7E0D2", borderRadius: 4, padding: "12px 14px", opacity: 0.55 }}>
            <div style={{ width: 15, height: 15, borderRadius: "50%", border: "1.5px solid #9C9484" }} />
            <div><div style={{ fontSize: 13, fontWeight: 600 }}>Online Payment</div><div style={{ fontSize: 11.5, color: "#8A8270" }}>Coming soon — connect a payment gateway (bKash / card) to enable</div></div>
          </div>
        </div>

        <div style={{ border: "1px solid #DCD2BF", borderRadius: 6, padding: 24, height: "fit-content", background: "#fff" }}>
          <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 14 }}>Order Summary</div>
          {items.map((i) => (
            <div key={i.productId + JSON.stringify(i.variant)} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#4A4436", marginBottom: 8 }}>
              <span>{i.product.name}{Object.keys(i.variant || {}).length ? ` (${Object.values(i.variant).join(", ")})` : ""} × {i.qty}</span><span>{money((i.product.salePrice || i.product.price) * i.qty)}</span>
            </div>
          ))}
          <div style={{ display: "flex", gap: 8, margin: "14px 0" }}>
            <input value={discountCode} onChange={(e) => setDiscountCode(e.target.value)} placeholder="Discount code" style={{ flex: 1, padding: "8px 10px", borderRadius: 3, border: "1.5px solid #DCD2BF", fontSize: 12 }} />
            <Button size="sm" variant="outline" onClick={applyDiscount}>Apply</Button>
          </div>
          {discountMsg && <div style={{ fontSize: 11.5, color: appliedDiscount ? "#2E3B2B" : "#8C3A2C", marginBottom: 10 }}>{discountMsg}</div>}
          <div style={{ borderTop: "1px solid #DCD2BF", paddingTop: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 8 }}><span>Subtotal</span><span>{money(subtotal)}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 8 }}><span>Delivery</span><span>{delivery === 0 ? "Free" : money(delivery)}</span></div>
            {appliedDiscount && <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 8, color: "#2E3B2B" }}><span>Discount</span><span>-{money(discountAmt)}</span></div>}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 700, borderTop: "1px solid #DCD2BF", paddingTop: 12, marginTop: 6 }}><span>Total</span><span>{money(total)}</span></div>
          </div>
          <Button variant="primary" full size="lg" style={{ marginTop: 18 }} onClick={submit}>Place Order</Button>
        </div>
      </div>
      <style>{`@media (max-width:780px){ .checkout-grid{grid-template-columns:1fr !important} .form-grid{grid-template-columns:1fr !important} }`}</style>
    </div>
  );
}

/* ============================== CONFIRMATION PAGE ============================== */

function ConfirmationPage({ order, setNav }) {
  if (!order) return <div style={{ textAlign: "center", padding: 90 }}>No recent order found. <span style={{ color: "#2E3B2B", cursor: "pointer" }} onClick={() => setNav({ view: "home" })}>Go home</span></div>;
  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "60px 24px 100px", textAlign: "center" }}>
      <div style={{ width: 58, height: 58, borderRadius: "50%", background: "#2E3B2B14", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}><Check size={26} color="#2E3B2B" /></div>
      <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 27, fontWeight: 600, color: "#1B1812", marginBottom: 8 }}>ORDER CONFIRMED ✓</h1>
      <p style={{ fontSize: 14, color: "#7A7364", marginBottom: 30 }}>Thank you for shopping with FLORAX, {order.customer.name}.</p>
      <div style={{ border: "1px solid #DCD2BF", borderRadius: 6, padding: 24, textAlign: "left", marginBottom: 24, background: "#fff" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}><span style={{ fontSize: 12, color: "#8A8270" }}>Order ID</span><span style={{ fontFamily: "'IBM Plex Mono',monospace", fontWeight: 700, fontSize: 13 }}>{order.id}</span></div>
        {order.items.map((i) => (
          <div key={i.productId + JSON.stringify(i.variant)} style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 8, color: "#4A4436" }}>
            <span>{i.product.name}{Object.keys(i.variant || {}).length ? ` (${Object.values(i.variant).join(", ")})` : ""} × {i.qty}</span><span>{money((i.product.salePrice || i.product.price) * i.qty)}</span>
          </div>
        ))}
        <div style={{ borderTop: "1px solid #DCD2BF", marginTop: 10, paddingTop: 10, display: "flex", justifyContent: "space-between", fontWeight: 700 }}><span>Total</span><span>{money(order.total)}</span></div>
        <div style={{ marginTop: 16, fontSize: 12, color: "#7A7364", lineHeight: 1.8 }}>
          <div>Deliver to: {order.customer.address}, {order.customer.city}</div>
          <div>Payment: {order.payment === "cod" ? "Cash on Delivery" : "Online Payment"}</div>
          <div>Estimated delivery: 3–7 business days</div>
        </div>
      </div>
      <Button variant="primary" onClick={() => setNav({ view: "shop" })}>Continue Shopping</Button>
    </div>
  );
}

/* ============================== ABOUT / CONTACT / POLICIES ============================== */

function AboutPage({ content }) {
  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "70px 24px 100px" }}>
      <div style={{ fontSize: 11.5, letterSpacing: "0.15em", textTransform: "uppercase", color: "#A9823B", fontWeight: 700, marginBottom: 12, textAlign: "center" }}>About Us</div>
      <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 32, fontWeight: 600, color: "#1B1812", marginBottom: 22, textAlign: "center" }}>{content.businessName}</h1>
      <p style={{ fontSize: 15.5, lineHeight: 1.85, color: "#4A4436", textAlign: "center" }}>{content.aboutText}</p>
      <div style={{ display: "flex", justifyContent: "center", gap: 40, marginTop: 40 }}>
        {["Style", "Comfort", "Quality", "Value"].map((w) => <div key={w} style={{ fontFamily: "'Fraunces',serif", fontSize: 14, fontWeight: 600, color: "#2E3B2B" }}>{w}</div>)}
      </div>
    </div>
  );
}

function PoliciesPage({ content }) {
  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "60px 24px 100px" }}>
      <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 28, fontWeight: 600, color: "#1B1812", marginBottom: 30 }}>Shipping &amp; Returns</h1>
      <div style={{ marginBottom: 30 }}>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>Shipping Information</div>
        <p style={{ fontSize: 13.5, color: "#4A4436", lineHeight: 1.8 }}>{content.shippingInfo}</p>
      </div>
      <div>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>Return &amp; Exchange Policy</div>
        <p style={{ fontSize: 13.5, color: "#4A4436", lineHeight: 1.8 }}>{content.returnInfo}</p>
      </div>
    </div>
  );
}

function ContactPage({ content, sendMessage }) {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  function submit() { if (!form.name || !form.email || !form.message) return; sendMessage(form); setSent(true); setForm({ name: "", email: "", message: "" }); }
  return (
    <div style={{ maxWidth: 920, margin: "0 auto", padding: "60px 24px 100px" }}>
      <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 30, fontWeight: 600, color: "#1B1812", marginBottom: 30 }}>Contact Us</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 44 }} className="contact-grid">
        <div>
          {sent && <div style={{ background: "#2E3B2B14", color: "#2E3B2B", padding: "10px 14px", borderRadius: 4, fontSize: 13, marginBottom: 16 }}>Message sent — we'll get back to you soon.</div>}
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <TextArea label="Message" rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          <Button variant="primary" onClick={submit}>Send Message</Button>
        </div>
        <div style={{ fontSize: 13.5, color: "#4A4436", lineHeight: 2.2 }}>
          <div><strong>Email</strong><br />{content.email}</div>
          <div style={{ marginTop: 14 }}><strong>Phone</strong><br />{content.phone}</div>
          <div style={{ marginTop: 14 }}><strong>Location</strong><br />{content.address}</div>
          <div style={{ marginTop: 14 }}><strong>Social</strong><br />{content.instagram} · {content.facebook} · {content.tiktok}</div>
        </div>
      </div>
      <style>{`@media (max-width:700px){ .contact-grid{grid-template-columns:1fr !important} }`}</style>
    </div>
  );
}

/* ============================== ADMIN DASHBOARD ============================== */

function AdminLogin({ content, onLogin }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  return (
    <div style={{ maxWidth: 380, margin: "90px auto", padding: "0 24px", textAlign: "center" }}>
      <LayoutDashboard size={28} color="#2E3B2B" style={{ marginBottom: 14 }} />
      <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 23, fontWeight: 600, marginBottom: 6 }}>Owner Login</h1>
      <p style={{ fontSize: 12.5, color: "#8A8270", marginBottom: 24 }}>FLORAX admin dashboard access.</p>
      <Input label="Password" type="password" value={pw} onChange={(e) => setPw(e.target.value)} />
      {err && <div style={{ color: "#8C3A2C", fontSize: 12, marginBottom: 10 }}>{err}</div>}
      <Button variant="primary" full onClick={async () => { setErr(""); try { const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) }); const data = await r.json(); if (!r.ok) throw new Error(data.error || "Incorrect password"); onLogin(); } catch (e) { setErr(e.message || "Login failed"); } }}>Log In</Button>
      <div style={{ fontSize: 11, color: "#B8AF9C", marginTop: 14 }}>Admin password is configured securely in your Vercel environment variables.</div>
    </div>
  );
}

function VariantEditor({ variants, onChange }) {
  const [keys, setKeys] = useState(() => Object.keys(variants || {}).length ? Object.keys(variants) : ["Size", "Color"]);
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Variants (leave blank if not applicable)</div>
      {keys.map((k) => (
        <div key={k} style={{ marginBottom: 8 }}>
          <div style={{ fontSize: 11.5, color: "#7A7364", marginBottom: 4 }}>{k} (comma separated, e.g. S, M, L, XL)</div>
          <input
            defaultValue={(variants?.[k] || []).join(", ")}
            onBlur={(e) => onChange({ ...variants, [k]: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
            style={{ width: "100%", boxSizing: "border-box", padding: "9px 12px", borderRadius: 3, border: "1.5px solid #DCD2BF", fontSize: 13 }}
          />
        </div>
      ))}
    </div>
  );
}

function AdminDashboard({ store, wishlistCount, setNav, onLogout }) {
  const [tab, setTab] = useState("overview");
  const { products, setProducts, categories, setCategories, orders, setOrders, content, setContent, discounts, setDiscounts, messages, subscribers } = store;
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingContent, setEditingContent] = useState(content);
  const [newDiscount, setNewDiscount] = useState({ code: "", percent: 10 });
  const [newCategory, setNewCategory] = useState("");

  const revenue = orders.reduce((s, o) => s + o.total, 0);
  const today = new Date().toDateString();
  const todaysOrders = orders.filter((o) => new Date(o.date).toDateString() === today).length;
  const pending = orders.filter((o) => !["Delivered", "Cancelled"].includes(o.status)).length;
  const completed = orders.filter((o) => o.status === "Delivered").length;
  const lowStock = products.filter((p) => !p.sold && p.stock > 0 && p.stock <= 5);
  const bestSellers = useMemo(() => {
    const counts = {};
    orders.forEach((o) => o.items.forEach((i) => { counts[i.product.name] = (counts[i.product.name] || 0) + i.qty; }));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [orders]);

  const tabs = [["overview", "Overview", BarChart3], ["products", "Products", Package], ["orders", "Orders", ShoppingCart], ["discounts", "Discounts", Tag], ["content", "Site Content", Pencil], ["messages", "Messages", Bell], ["subscribers", "Subscribers", Mail], ["settings", "Settings", Settings]];

  function blankProduct() { return { id: uid("p"), name: "New Product", category: categories[0]?.id || "", price: 0, salePrice: null, stock: 0, sold: false, description: "", features: [], fit: "", returnPolicy: content.returnInfo, images: [], variants: {}, rating: 0, reviews: [], featured: false, newArrival: true, bestSeller: false }; }
  function saveProduct(p) { const exists = products.find((x) => x.id === p.id); setProducts(exists ? products.map((x) => (x.id === p.id ? p : x)) : [...products, p]); setEditingProduct(null); }
  function deleteProduct(id) { if (confirm("Delete this product permanently?")) setProducts(products.filter((p) => p.id !== id)); }
  async function updateOrderStatus(id, status) {
    try {
      const r = await fetch("/api/order-status", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ id, status }) });
      const data = await r.json(); if (!r.ok) throw new Error(data.error || "Could not update order");
      window.dispatchEvent(new CustomEvent("florax:refresh"));
    } catch (e) { alert(e.message || "Could not update order"); }
  }
  function addCategory() { if (!newCategory.trim()) return; setCategories([...categories, { id: uid("cat"), name: newCategory.trim() }]); setNewCategory(""); }
  function deleteCategory(id) { setCategories(categories.filter((c) => c.id !== id)); }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#EEE7D9" }}>
      <aside style={{ width: 220, background: "#1B1812", padding: "26px 14px", flexShrink: 0 }} className="admin-sidebar">
        <div style={{ color: "#F2ECE1", fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: 18, padding: "0 10px 22px" }}>FLORAX Admin</div>
        {tabs.map(([k, label, Icon]) => (
          <div key={k} onClick={() => setTab(k)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 4, cursor: "pointer", marginBottom: 3, background: tab === k ? "#2E3B2B" : "transparent", color: tab === k ? "#fff" : "#C9C0AC", fontSize: 13, fontWeight: 600 }}><Icon size={15} />{label}</div>
        ))}
        <div onClick={() => setNav({ view: "home" })} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", cursor: "pointer", color: "#C9C0AC", fontSize: 13, marginTop: 20 }}><ArrowLeft size={15} /> View storefront</div>
        <div onClick={onLogout} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", cursor: "pointer", color: "#C48373", fontSize: 13 }}><LogOut size={15} /> Log out</div>
      </aside>

      <main style={{ flex: 1, padding: "30px 34px", overflowX: "auto" }}>
        {tab === "overview" && (
          <div>
            <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 23, fontWeight: 600, marginBottom: 22 }}>Overview</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 20 }} className="stat-grid">
              {[["Total Orders", orders.length], ["Revenue", money(revenue)], ["Today's Orders", todaysOrders], ["Pending", pending]].map(([l, v]) => (
                <div key={l} style={{ background: "#fff", border: "1px solid #DCD2BF", borderRadius: 6, padding: 18 }}><div style={{ fontSize: 11.5, color: "#8A8270", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.04em" }}>{l}</div><div style={{ fontFamily: "'Fraunces',serif", fontSize: 21, fontWeight: 600, color: "#1B1812" }}>{v}</div></div>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 30 }} className="stat-grid">
              {[["Completed", completed], ["Products", products.length], ["Customers", new Set(orders.map((o) => o.customer.email)).size], ["Low Stock", lowStock.length]].map(([l, v]) => (
                <div key={l} style={{ background: "#fff", border: "1px solid #DCD2BF", borderRadius: 6, padding: 18 }}><div style={{ fontSize: 11.5, color: "#8A8270", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.04em" }}>{l}</div><div style={{ fontFamily: "'Fraunces',serif", fontSize: 21, fontWeight: 600, color: "#1B1812" }}>{v}</div></div>
              ))}
            </div>
            {lowStock.length > 0 && (
              <div style={{ background: "#A9823B14", border: "1px solid #A9823B44", borderRadius: 6, padding: 16, marginBottom: 26, display: "flex", gap: 10, alignItems: "flex-start" }}>
                <AlertTriangle size={16} color="#A9823B" style={{ marginTop: 2 }} />
                <div style={{ fontSize: 12.5, color: "#5A4A22" }}><b>Low stock:</b> {lowStock.map((p) => `${p.name} (${p.stock} left)`).join(", ")}</div>
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 20 }} className="ov-grid">
              <div style={{ background: "#fff", border: "1px solid #DCD2BF", borderRadius: 6, padding: 20 }}>
                <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 14 }}>Recent orders</div>
                {orders.slice(-5).reverse().map((o) => <div key={o.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, padding: "8px 0", borderBottom: "1px solid #F0EBDF" }}><span>{o.customer.name} — {o.id}</span><span style={{ fontWeight: 600 }}>{money(o.total)}</span></div>)}
                {orders.length === 0 && <div style={{ fontSize: 12, color: "#B8AF9C" }}>No orders yet.</div>}
              </div>
              <div style={{ background: "#fff", border: "1px solid #DCD2BF", borderRadius: 6, padding: 20 }}>
                <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 14 }}>Best sellers</div>
                {bestSellers.length === 0 && <div style={{ fontSize: 12, color: "#B8AF9C" }}>No sales yet.</div>}
                {bestSellers.map(([name, qty]) => <div key={name} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, padding: "8px 0", borderBottom: "1px solid #F0EBDF" }}><span>{name}</span><span style={{ fontWeight: 600 }}>{qty} sold</span></div>)}
              </div>
            </div>
          </div>
        )}

        {tab === "products" && !editingProduct && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
              <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 23, fontWeight: 600 }}>Products</h2>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <input value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="New category name" style={{ padding: "8px 10px", borderRadius: 3, border: "1.5px solid #DCD2BF", fontSize: 12.5 }} />
                <Button size="sm" variant="outline" onClick={addCategory}>Add Category</Button>
                <Button variant="primary" onClick={() => setEditingProduct(blankProduct())}><Plus size={15} /> Add Product</Button>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
              {categories.map((c) => <span key={c.id} style={{ fontSize: 11.5, background: "#fff", border: "1px solid #DCD2BF", borderRadius: 20, padding: "5px 12px", display: "flex", alignItems: "center", gap: 6 }}>{c.name} <X size={11} style={{ cursor: "pointer" }} onClick={() => deleteCategory(c.id)} /></span>)}
            </div>
            <div style={{ background: "#fff", border: "1px solid #DCD2BF", borderRadius: 6, overflow: "hidden" }}>
              {products.map((p) => (
                <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", borderBottom: "1px solid #F0EBDF" }}>
                  <div style={{ width: 42, height: 42, borderRadius: 4, overflow: "hidden", flexShrink: 0 }}><ProductImage product={p} className="admimg" /><style>{`.admimg{width:100%;height:100%}`}</style></div>
                  <div style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{p.name}</div>
                  <div style={{ width: 100, fontSize: 12, color: "#8A8270" }}>{categories.find((c) => c.id === p.category)?.name}</div>
                  <div style={{ width: 80, fontFamily: "'IBM Plex Mono',monospace", fontSize: 12.5 }}>{money(p.salePrice || p.price)}</div>
                  <div style={{ width: 80 }}>{p.sold || p.stock <= 0 ? <Badge tone="danger">Sold out</Badge> : <Badge tone="hunter">{p.stock} left</Badge>}</div>
                  <Button size="sm" variant="ghost" onClick={() => setEditingProduct(p)}><Pencil size={14} /></Button>
                  <Button size="sm" variant="ghost" onClick={() => deleteProduct(p.id)}><Trash2 size={14} color="#8C3A2C" /></Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "products" && editingProduct && (
          <div style={{ maxWidth: 580 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <Button size="sm" variant="ghost" onClick={() => setEditingProduct(null)}><ArrowLeft size={15} /></Button>
              <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 20, fontWeight: 600 }}>{products.find((p) => p.id === editingProduct.id) ? "Edit Product" : "New Product"}</h2>
            </div>
            <Input label="Product name" value={editingProduct.name} onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })} />
            <Select label="Category" value={editingProduct.category} onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Input label="Price (৳)" type="number" value={editingProduct.price} onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })} />
              <Input label="Sale price (৳, optional)" type="number" value={editingProduct.salePrice || ""} onChange={(e) => setEditingProduct({ ...editingProduct, salePrice: e.target.value ? Number(e.target.value) : null })} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Input label="Stock quantity" type="number" value={editingProduct.stock} onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#1B1812", marginBottom: 6 }}>Product image</div>
                <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                  <input id="florax-product-image" type="file" accept="image/*" style={{ display: "none" }} onChange={async (e) => {
                    const file = e.target.files?.[0]; if (!file) return;
                    if (file.size > 5 * 1024 * 1024) { alert("Image must be 5MB or smaller."); e.target.value = ""; return; }
                    const fd = new FormData(); fd.append("file", file);
                    const btn = document.getElementById("florax-upload-label"); if (btn) btn.textContent = "Uploading…";
                    try {
                      const r = await fetch("/api/upload-image", { method: "POST", body: fd });
                      const data = await r.json(); if (!r.ok) throw new Error(data.error || "Upload failed");
                      setEditingProduct({ ...editingProduct, images: [...(editingProduct.images || []).filter(Boolean), data.url] });
                    } catch (err) { alert(err.message || "Image upload failed"); }
                    finally { if (btn) btn.textContent = "Upload Image"; e.target.value = ""; }
                  }} />
                  <label id="florax-upload-label" htmlFor="florax-product-image" style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "10px 14px", border: "1.5px solid #1B1812", borderRadius: 3, cursor: "pointer", fontSize: 12.5, fontWeight: 600 }}>📸 Upload Image</label>
                  {editingProduct.images?.map((url, idx) => <div key={url + idx} style={{ position: "relative", width: 70, height: 70 }}><img src={url} alt="Product" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 4, border: "1px solid #DCD2BF" }} /><button type="button" onClick={() => setEditingProduct({ ...editingProduct, images: editingProduct.images.filter((_, i) => i !== idx) })} style={{ position: "absolute", top: -7, right: -7, border: "none", borderRadius: "50%", width: 20, height: 20, background: "#1B1812", color: "#fff", cursor: "pointer" }}>×</button></div>)}
                </div>
                <div style={{ fontSize: 10.5, color: "#8A8270", marginTop: 6 }}>JPG/PNG/WebP, up to 5MB. You can upload multiple photos.</div>
              </div>
            </div>
            <TextArea label="Description" rows={4} value={editingProduct.description} onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })} />
            <Input label="Fit (optional)" value={editingProduct.fit || ""} onChange={(e) => setEditingProduct({ ...editingProduct, fit: e.target.value })} />
            <Input label="Return policy note" value={editingProduct.returnPolicy || ""} onChange={(e) => setEditingProduct({ ...editingProduct, returnPolicy: e.target.value })} />
            <VariantEditor variants={editingProduct.variants} onChange={(v) => setEditingProduct({ ...editingProduct, variants: v })} />
            <div style={{ display: "flex", gap: 20, marginBottom: 18, flexWrap: "wrap" }}>
              <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5 }}><input type="checkbox" checked={editingProduct.sold} onChange={(e) => setEditingProduct({ ...editingProduct, sold: e.target.checked })} /> Mark sold out</label>
              <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5 }}><input type="checkbox" checked={editingProduct.featured} onChange={(e) => setEditingProduct({ ...editingProduct, featured: e.target.checked })} /> Featured on homepage</label>
              <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5 }}><input type="checkbox" checked={editingProduct.newArrival} onChange={(e) => setEditingProduct({ ...editingProduct, newArrival: e.target.checked })} /> New arrival badge</label>
              <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5 }}><input type="checkbox" checked={editingProduct.bestSeller} onChange={(e) => setEditingProduct({ ...editingProduct, bestSeller: e.target.checked })} /> Best seller</label>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <Button variant="primary" onClick={() => saveProduct(editingProduct)}>Save Product</Button>
              <Button variant="outline" onClick={() => setEditingProduct(null)}>Cancel</Button>
            </div>
          </div>
        )}

        {tab === "orders" && (
          <div>
            <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 23, fontWeight: 600, marginBottom: 20 }}>Orders</h2>
            {orders.length === 0 && <div style={{ fontSize: 13, color: "#8A8270" }}>No orders yet — they'll appear here the moment a customer checks out.</div>}
            {orders.slice().reverse().map((o) => (
              <div key={o.id} style={{ background: "#fff", border: "1px solid #DCD2BF", borderRadius: 6, padding: 18, marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 10 }}>
                  <div><div style={{ fontFamily: "'IBM Plex Mono',monospace", fontWeight: 700, fontSize: 13 }}>{o.id}</div><div style={{ fontSize: 11, color: "#8A8270" }}>{new Date(o.date).toLocaleString()}</div></div>
                  <Select value={o.status} onChange={(e) => updateOrderStatus(o.id, e.target.value)} style={{ maxWidth: 170, marginBottom: 0 }}>
                    {["New Order", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"].map((s) => <option key={s} value={s}>{s}</option>)}
                  </Select>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, fontSize: 12, color: "#4A4436", marginBottom: 10 }} className="order-detail-grid">
                  <div><b>{o.customer.name}</b><br />{o.customer.phone}<br />{o.customer.email}</div>
                  <div>{o.customer.address}, {o.customer.city}<br />Payment: {o.payment === "cod" ? "Cash on Delivery" : "Online"}</div>
                </div>
                <div style={{ borderTop: "1px solid #F0EBDF", paddingTop: 10 }}>
                  {o.items.map((i) => (
                    <div key={i.productId + JSON.stringify(i.variant)} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                      <span>{i.product.name}{Object.keys(i.variant || {}).length ? ` — ${Object.entries(i.variant).map(([k, v]) => `${k}: ${v}`).join(", ")}` : ""} × {i.qty}</span>
                      <span>{money((i.product.salePrice || i.product.price) * i.qty)}</span>
                    </div>
                  ))}
                  <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 13, marginTop: 8 }}><span>Total</span><span>{money(o.total)}</span></div>
                </div>
              </div>
            ))}
            <style>{`@media (max-width:600px){ .order-detail-grid{grid-template-columns:1fr !important} }`}</style>
          </div>
        )}

        {tab === "discounts" && (
          <div style={{ maxWidth: 480 }}>
            <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 23, fontWeight: 600, marginBottom: 20 }}>Discount codes</h2>
            <div style={{ background: "#fff", border: "1px solid #DCD2BF", borderRadius: 6, padding: 16, marginBottom: 20 }}>
              {discounts.map((d) => (
                <div key={d.code} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #F0EBDF" }}>
                  <span style={{ fontFamily: "'IBM Plex Mono',monospace", fontWeight: 700 }}>{d.code}</span>
                  <span style={{ fontSize: 12 }}>{d.percent}% off</span>
                  <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5 }}><input type="checkbox" checked={d.active} onChange={() => setDiscounts(discounts.map((x) => (x.code === d.code ? { ...x, active: !x.active } : x)))} /> Active</label>
                  <Trash2 size={13} color="#8C3A2C" style={{ cursor: "pointer" }} onClick={() => setDiscounts(discounts.filter((x) => x.code !== d.code))} />
                </div>
              ))}
              {discounts.length === 0 && <div style={{ fontSize: 12, color: "#8A8270" }}>No discount codes yet.</div>}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <Input label="New code" value={newDiscount.code} onChange={(e) => setNewDiscount({ ...newDiscount, code: e.target.value.toUpperCase() })} style={{ flex: 1 }} />
              <Input label="Percent off" type="number" value={newDiscount.percent} onChange={(e) => setNewDiscount({ ...newDiscount, percent: Number(e.target.value) })} style={{ width: 100 }} />
            </div>
            <Button variant="primary" onClick={() => { if (newDiscount.code) { setDiscounts([...discounts, { ...newDiscount, active: true }]); setNewDiscount({ code: "", percent: 10 }); } }}>Add Code</Button>
          </div>
        )}

        {tab === "content" && (
          <div style={{ maxWidth: 580 }}>
            <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 23, fontWeight: 600, marginBottom: 20 }}>Site content</h2>
            <Input label="Business name" value={editingContent.businessName} onChange={(e) => setEditingContent({ ...editingContent, businessName: e.target.value })} />
            <Input label="Footer tagline" value={editingContent.footerTagline} onChange={(e) => setEditingContent({ ...editingContent, footerTagline: e.target.value })} />
            <Input label="Hero headline" value={editingContent.heroHeadline} onChange={(e) => setEditingContent({ ...editingContent, heroHeadline: e.target.value })} />
            <TextArea label="Hero subtext" rows={2} value={editingContent.heroSub} onChange={(e) => setEditingContent({ ...editingContent, heroSub: e.target.value })} />
            <Input label="Hero image URL (optional)" value={editingContent.heroImage} onChange={(e) => setEditingContent({ ...editingContent, heroImage: e.target.value })} />
            <TextArea label="About text" rows={3} value={editingContent.aboutText} onChange={(e) => setEditingContent({ ...editingContent, aboutText: e.target.value })} />
            <TextArea label="Shipping info" rows={2} value={editingContent.shippingInfo} onChange={(e) => setEditingContent({ ...editingContent, shippingInfo: e.target.value })} />
            <TextArea label="Return/exchange info" rows={2} value={editingContent.returnInfo} onChange={(e) => setEditingContent({ ...editingContent, returnInfo: e.target.value })} />
            <Button variant="primary" onClick={() => setContent(editingContent)}>Save Content</Button>
          </div>
        )}

        {tab === "messages" && (
          <div>
            <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 23, fontWeight: 600, marginBottom: 20 }}>Contact messages</h2>
            {messages.length === 0 && <div style={{ fontSize: 13, color: "#8A8270" }}>No messages yet.</div>}
            {messages.slice().reverse().map((m, i) => (
              <div key={i} style={{ background: "#fff", border: "1px solid #DCD2BF", borderRadius: 6, padding: 16, marginBottom: 12 }}>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{m.name} <span style={{ fontWeight: 400, color: "#8A8270" }}>— {m.email}</span></div>
                <div style={{ fontSize: 12.5, color: "#4A4436", marginTop: 6 }}>{m.message}</div>
              </div>
            ))}
          </div>
        )}

        {tab === "subscribers" && (
          <div>
            <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 23, fontWeight: 600, marginBottom: 20 }}>Newsletter subscribers</h2>
            <p style={{ fontSize: 12.5, color: "#8A8270", marginBottom: 16 }}>{subscribers.length} subscriber{subscribers.length !== 1 ? "s" : ""} — export this list to your email marketing tool (Mailchimp, Klaviyo, etc.) to send campaigns.</p>
            <div style={{ background: "#fff", border: "1px solid #DCD2BF", borderRadius: 6, padding: 16 }}>
              {subscribers.slice().reverse().map((s, i) => <div key={i} style={{ fontSize: 12.5, padding: "6px 0", borderBottom: "1px solid #F0EBDF" }}>{s}</div>)}
              {subscribers.length === 0 && <div style={{ fontSize: 12, color: "#B8AF9C" }}>No subscribers yet.</div>}
            </div>
          </div>
        )}

        {tab === "settings" && (
          <div style={{ maxWidth: 480 }}>
            <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 23, fontWeight: 600, marginBottom: 20 }}>Settings</h2>
            <Input label="Contact email" value={editingContent.email} onChange={(e) => setEditingContent({ ...editingContent, email: e.target.value })} />
            <Input label="Contact phone" value={editingContent.phone} onChange={(e) => setEditingContent({ ...editingContent, phone: e.target.value })} />
            <Input label="Business location" value={editingContent.address} onChange={(e) => setEditingContent({ ...editingContent, address: e.target.value })} />
            <Input label="Instagram" value={editingContent.instagram} onChange={(e) => setEditingContent({ ...editingContent, instagram: e.target.value })} />
            <Input label="Facebook" value={editingContent.facebook} onChange={(e) => setEditingContent({ ...editingContent, facebook: e.target.value })} />
            <Input label="TikTok" value={editingContent.tiktok} onChange={(e) => setEditingContent({ ...editingContent, tiktok: e.target.value })} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Input label="Delivery charge (৳)" type="number" value={editingContent.deliveryCharge} onChange={(e) => setEditingContent({ ...editingContent, deliveryCharge: Number(e.target.value) })} />
              <Input label="Free delivery over (৳)" type="number" value={editingContent.deliveryFreeOver} onChange={(e) => setEditingContent({ ...editingContent, deliveryFreeOver: Number(e.target.value) })} />
            </div>
            <Input label="Admin password" value={editingContent.adminPassword} onChange={(e) => setEditingContent({ ...editingContent, adminPassword: e.target.value })} />
            <Button variant="primary" onClick={() => setContent(editingContent)}>Save Settings</Button>
          </div>
        )}
      </main>
      <style>{`
        @media (max-width: 800px){ .stat-grid{grid-template-columns:repeat(2,1fr) !important} .ov-grid{grid-template-columns:1fr !important} }
        @media (max-width: 700px){ .admin-sidebar{ width:64px !important; padding:16px 6px !important } .admin-sidebar div{ font-size:0 !important } }
      `}</style>
    </div>
  );
}

/* ============================== ROOT APP ============================== */

export default function App() {
  const store = useStore();
  const [nav, setNav] = useState({ view: "home" });
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const [cartToast, setCartToast] = useState("");

  // Keep every new page view at the top, including Checkout.
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [nav.view, nav.id, nav.category]);

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet"; link.href = FONTS_LINK;
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);

  if (!store.loaded) return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", fontFamily: "'Inter',sans-serif", color: "#1B1812" }}>Loading FLORAX…</div>;

  function addToCart(product, qty, variant) {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === product.id && JSON.stringify(i.variant) === JSON.stringify(variant));
      if (idx >= 0) { const copy = [...prev]; copy[idx] = { ...copy[idx], qty: copy[idx].qty + qty }; return copy; }
      return [...prev, { productId: product.id, qty, variant }];
    });
    setCartToast(`${product.name} added to cart ✓`);
    window.clearTimeout(window.__floraxCartToastTimer);
    window.__floraxCartToastTimer = window.setTimeout(() => setCartToast(""), 2200);
  }
  function updateQty(item, qty) { setCart((prev) => prev.map((i) => (i.productId === item.productId && JSON.stringify(i.variant) === JSON.stringify(item.variant) ? { ...i, qty } : i))); }
  function removeItem(item) { setCart((prev) => prev.filter((i) => !(i.productId === item.productId && JSON.stringify(i.variant) === JSON.stringify(item.variant)))); }
  function toggleWish(id) { setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])); }

  async function placeOrder({ form, payment, items, subtotal, delivery, discount, total }) {
    try {
      const r = await fetch("/api/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ form, payment, items, subtotal, delivery, discount, total }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Could not place order");
      setLastOrder(data.order);
      // Refresh the shared catalog/order state without writing from the customer browser.
      window.dispatchEvent(new CustomEvent("florax:refresh"));
      setCart([]);
      setNav({ view: "confirmation" });
    } catch (e) {
      alert(e.message || "Could not place order. Please try again.");
    }
  }

  function addReview(productId, review) {
    const updated = store.products.map((p) => (p.id === productId ? { ...p, reviews: [...(p.reviews || []), review] } : p));
    store.setProducts(updated);
  }
  function sendMessage(m) { store.setMessages([...store.messages, { ...m, date: new Date().toISOString() }]); }
  function subscribe(email) { if (!store.subscribers.includes(email)) store.setSubscribers([...store.subscribers, email]); }

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const selectedProduct = nav.view === "product" ? store.products.find((p) => p.id === nav.id) : null;
  const isAdmin = nav.view === "admin";

  return (
    <div style={{ fontFamily: "'Inter',sans-serif", background: "#F2ECE1", minHeight: "100vh", color: "#1B1812" }}>
      {!isAdmin && <Header content={store.content} cartCount={cartCount} wishCount={wishlist.length} nav={nav} setNav={setNav} search={search} setSearch={setSearch} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />}

      {nav.view === "home" && <HomePage content={store.content} products={store.products} categories={store.categories} setNav={setNav} addToCart={addToCart} wishlist={wishlist} toggleWish={toggleWish} />}
      {nav.view === "shop" && <ShopPage products={store.products} categories={store.categories} setNav={setNav} addToCart={addToCart} search={search} setSearch={setSearch} presetCategory={nav.category} wishlist={wishlist} toggleWish={toggleWish} />}
      {nav.view === "product" && <ProductPage product={selectedProduct} products={store.products} categories={store.categories} setNav={setNav} addToCart={addToCart} wishlist={wishlist} toggleWish={toggleWish} addReview={addReview} />}
      {nav.view === "wishlist" && <WishlistPage wishlist={wishlist} products={store.products} setNav={setNav} addToCart={addToCart} toggleWish={toggleWish} />}
      {nav.view === "cart" && <CartPage cart={cart} products={store.products} updateQty={updateQty} removeItem={removeItem} setNav={setNav} content={store.content} />}
      {nav.view === "checkout" && <CheckoutPage cart={cart} products={store.products} content={store.content} discounts={store.discounts} setNav={setNav} placeOrder={placeOrder} />}
      {nav.view === "confirmation" && <ConfirmationPage order={lastOrder} setNav={setNav} />}
      {nav.view === "about" && <AboutPage content={store.content} />}
      {nav.view === "policies" && <PoliciesPage content={store.content} />}
      {nav.view === "contact" && <ContactPage content={store.content} sendMessage={sendMessage} />}
      {nav.view === "admin" && !adminAuthed && <AdminLogin content={store.content} onLogin={() => setAdminAuthed(true)} />}
      {nav.view === "admin" && adminAuthed && <AdminDashboard store={store} setNav={setNav} onLogout={async () => { try { await fetch("/api/admin/logout", { method: "POST" }); } catch {} setAdminAuthed(false); setNav({ view: "home" }); }} />}

      {cartToast && (
        <div role="status" aria-live="polite" style={{
          position: "fixed", left: "50%", bottom: 26, transform: "translateX(-50%)", zIndex: 9999,
          background: "#1B1812", color: "#F2ECE1", padding: "12px 18px", borderRadius: 6,
          boxShadow: "0 10px 30px rgba(0,0,0,.22)", fontSize: 13, fontWeight: 600,
          display: "flex", alignItems: "center", gap: 8, maxWidth: "calc(100vw - 32px)", textAlign: "center"
        }}>
          <Check size={15} /> {cartToast}
        </div>
      )}

      {!isAdmin && <Footer content={store.content} setNav={setNav} subscribe={subscribe} />}
    </div>
  );
}
