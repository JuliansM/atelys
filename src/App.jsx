import React, { createContext, useContext, useMemo, useState, useEffect, useRef, useCallback } from "react";
import {
  LayoutDashboard, Calendar, Users, Ruler, Scissors, ClipboardList, Package,
  Wallet, CreditCard, UserCog, BarChart3, Settings, Sparkles, Bell, Search,
  Sun, Moon, ChevronRight, ChevronDown, Plus, X, Check, Clock, AlertTriangle,
  TrendingUp, TrendingDown, MoreHorizontal, Filter, ArrowUpRight, Shirt, Star,
  LogOut, Menu, Send, Phone, Mail, MapPin, Layers, ExternalLink, Command,
  CircleDot, Store, ShieldCheck, Download, ArrowLeft
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

/* ============================================================
   ATELYS — ERP para Sastrerías & Modisterías
   "Tu atelier, a la medida."
   Demo de una sola pieza · estado en memoria
   ============================================================ */

const COP = (n) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n || 0);
const fDate = (d) =>
  new Date(d).toLocaleDateString("es-CO", { day: "2-digit", month: "short" });
const fDateLong = (d) =>
  new Date(d).toLocaleDateString("es-CO", { day: "2-digit", month: "long", year: "numeric" });

/* ---------------- MOCK DATA ---------------- */
const NOMBRES = ["Valentina Ríos","Carlos Mendoza","Lucía Fernández","Andrés Gómez","María Camila Ortiz","Sebastián Vargas","Daniela Castro","Julián Restrepo","Paola Herrera","Mateo Salazar","Isabella Nieto","Santiago León","Camila Rojas","Nicolás Ospina","Gabriela Suárez","Felipe Cárdenas","Antonia Muñoz","Emilio Pardo","Sara Beltrán","Tomás Aguilar","Manuela Quintero","David Cortés","Laura Pineda","Ricardo Vélez","Ximena Duarte","Alejandro Ruiz","Sofía Marín","Esteban Lozano","Carolina Bravo","Óscar Peña"];
const PRENDAS = ["Traje sastre","Vestido de gala","Blazer entallado","Camisa a medida","Falda lápiz","Pantalón formal","Esmoquin","Abrigo de lana","Chaqueta de lino","Vestido de novia","Chaleco","Enterizo"];
const STAGES = [
  { id: "recibido", label: "Recibido" },
  { id: "medicion", label: "Medición" },
  { id: "diseno", label: "Diseño" },
  { id: "corte", label: "Corte" },
  { id: "costura", label: "Costura" },
  { id: "prueba1", label: "Primera prueba" },
  { id: "correccion", label: "Corrección" },
  { id: "planchado", label: "Planchado" },
  { id: "empaque", label: "Empaque" },
  { id: "listo", label: "Listo" },
  { id: "entregado", label: "Entregado" },
];
const EMP_NOMBRES = ["Rosa Delgado","Miguel Ángel Parra","Teresa Cano","Fabián Correa","Lorena Ávila","Héctor Núñez","Diana Montoya","Álvaro Ceballos","Yuliana Prieto","Germán Torres"];
const ROLES_EMP = ["Modista senior","Sastre","Cortador","Diseñador","Aprendiz","Modista","Planchado","Costurera"];

let seed = 7;
const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const between = (a, b) => Math.floor(rnd() * (b - a + 1)) + a;
const daysFromNow = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString(); };

const employees = EMP_NOMBRES.map((nombre, i) => ({
  id: `E-${i + 1}`,
  nombre,
  rol: ROLES_EMP[i % ROLES_EMP.length],
  terminadas: between(28, 96),
  horas: between(120, 200),
  activas: between(1, 7),
  eficiencia: between(78, 99),
  avatar: nombre.split(" ").map((p) => p[0]).slice(0, 2).join(""),
}));

const customers = NOMBRES.map((nombre, i) => {
  const ordenes = between(1, 9);
  return {
    id: `C-${1000 + i}`,
    nombre,
    telefono: `+57 3${between(10, 24)} ${between(100, 999)} ${between(1000, 9999)}`,
    email: nombre.toLowerCase().replace(/[^a-z]/g, ".").replace(/\.+/g, ".") + "@correo.com",
    ciudad: pick(["Montería","Medellín","Bogotá","Cartagena","Barranquilla","Sincelejo"]),
    genero: pick(["Mujer","Hombre"]),
    tipo: i < 8 ? "Frecuente" : i > 22 ? "Nuevo" : "Regular",
    ordenes,
    saldo: rnd() > 0.55 ? between(1, 9) * 50000 : 0,
    totalGastado: between(4, 42) * 120000,
    avatar: nombre.split(" ").map((p) => p[0]).slice(0, 2).join(""),
    ultima: daysFromNow(-between(1, 120)),
    medidas: {
      Pecho: between(84, 112), Cintura: between(66, 98), Cadera: between(88, 116),
      Hombro: between(38, 50), Largo: between(58, 82), Manga: between(56, 66),
      Cuello: between(34, 44), "Tiro": between(24, 32),
    },
  };
});

const orders = Array.from({ length: 34 }).map((_, i) => {
  const cliente = pick(customers);
  const emp = pick(employees);
  const stage = STAGES[between(0, STAGES.length - 1)].id;
  const total = between(2, 12) * 90000;
  return {
    id: `ORD-${2400 + i}`,
    cliente: cliente.nombre,
    clienteId: cliente.id,
    prenda: pick(PRENDAS),
    empleado: emp.nombre,
    stage,
    prioridad: pick(["Alta", "Media", "Baja"]),
    total,
    abonado: rnd() > 0.4 ? Math.round(total * (rnd() * 0.7)) : total,
    entrega: daysFromNow(between(-4, 20)),
    creada: daysFromNow(-between(2, 40)),
  };
});

const inventory = [
  { cat: "Telas", nombre: "Paño inglés negro", stock: 3, min: 8, unidad: "m", precio: 68000 },
  { cat: "Telas", nombre: "Lino italiano crudo", stock: 24, min: 10, unidad: "m", precio: 54000 },
  { cat: "Telas", nombre: "Seda salvaje marfil", stock: 6, min: 6, unidad: "m", precio: 92000 },
  { cat: "Telas", nombre: "Gabardina azul noche", stock: 18, min: 8, unidad: "m", precio: 47000 },
  { cat: "Telas", nombre: "Lana fría gris Oxford", stock: 2, min: 10, unidad: "m", precio: 71000 },
  { cat: "Botones", nombre: "Botón de nácar 15mm", stock: 340, min: 100, unidad: "und", precio: 900 },
  { cat: "Botones", nombre: "Botón forrado seda", stock: 42, min: 80, unidad: "und", precio: 1500 },
  { cat: "Botones", nombre: "Botón de cuerno 20mm", stock: 88, min: 60, unidad: "und", precio: 2200 },
  { cat: "Cremalleras", nombre: "Cremallera invisible 22cm", stock: 12, min: 30, unidad: "und", precio: 3200 },
  { cat: "Cremalleras", nombre: "Cremallera metálica 18cm", stock: 55, min: 25, unidad: "und", precio: 2800 },
  { cat: "Hilos", nombre: "Hilo poliéster negro", stock: 60, min: 20, unidad: "cono", precio: 6500 },
  { cat: "Hilos", nombre: "Hilo de seda marfil", stock: 4, min: 12, unidad: "cono", precio: 12000 },
  { cat: "Hilos", nombre: "Hilo azul noche", stock: 28, min: 15, unidad: "cono", precio: 6500 },
  { cat: "Etiquetas", nombre: "Etiqueta tejida Atelys", stock: 210, min: 100, unidad: "und", precio: 700 },
  { cat: "Etiquetas", nombre: "Etiqueta cuidado prenda", stock: 34, min: 100, unidad: "und", precio: 300 },
  { cat: "Elásticos", nombre: "Elástico 3cm blanco", stock: 40, min: 20, unidad: "m", precio: 1800 },
  { cat: "Elásticos", nombre: "Elástico 5cm negro", stock: 9, min: 20, unidad: "m", precio: 2400 },
].map((x, i) => ({ id: `INV-${i + 1}`, ...x }));

const payments = Array.from({ length: 22 }).map((_, i) => {
  const c = pick(customers);
  return {
    id: `PAY-${900 + i}`,
    cliente: c.nombre,
    metodo: pick(["Efectivo", "Nequi", "Transferencia", "Tarjeta"]),
    monto: between(1, 9) * 50000,
    fecha: daysFromNow(-between(0, 30)),
    orden: `ORD-${2400 + between(0, 33)}`,
    tipo: rnd() > 0.35 ? "Abono" : "Saldo",
  };
});

const cajaMovs = [
  { hora: "08:15", concepto: "Apertura de caja", tipo: "Apertura", monto: 200000 },
  { hora: "09:40", concepto: "Abono ORD-2412 · Valentina Ríos", tipo: "Ingreso", monto: 250000 },
  { hora: "10:05", concepto: "Compra hilos (proveedor)", tipo: "Gasto", monto: -78000 },
  { hora: "11:20", concepto: "Pago total ORD-2419 · Carlos M.", tipo: "Ingreso", monto: 540000 },
  { hora: "12:30", concepto: "Almuerzo equipo", tipo: "Gasto", monto: -45000 },
  { hora: "14:10", concepto: "Abono ORD-2431 · Nequi", tipo: "Ingreso", monto: 150000 },
  { hora: "15:45", concepto: "Domicilio entrega", tipo: "Gasto", monto: -12000 },
  { hora: "16:20", concepto: "Pago tarjeta ORD-2408", tipo: "Ingreso", monto: 380000 },
];

const ventasMes = [
  { mes: "Feb", ventas: 5.4, prendas: 42 }, { mes: "Mar", ventas: 6.1, prendas: 48 },
  { mes: "Abr", ventas: 5.9, prendas: 45 }, { mes: "May", ventas: 7.2, prendas: 58 },
  { mes: "Jun", ventas: 6.8, prendas: 54 }, { mes: "Jul", ventas: 8.3, prendas: 66 },
  { mes: "Ago", ventas: 7.9, prendas: 61 }, { mes: "Sep", ventas: 9.1, prendas: 72 },
];

const notifsSeed = [
  { id: 1, txt: "ORD-2412 pasó a Primera prueba", time: "hace 8 min", read: false, tone: "info" },
  { id: 2, txt: "Stock bajo: Paño inglés negro (3 m)", time: "hace 26 min", read: false, tone: "warn" },
  { id: 3, txt: "Nuevo cliente: Antonia Muñoz", time: "hace 1 h", read: false, tone: "good" },
  { id: 4, txt: "ORD-2408 lista para entrega", time: "hace 2 h", read: true, tone: "good" },
  { id: 5, txt: "Cita de prueba 3:00 pm · Sebastián V.", time: "hace 3 h", read: true, tone: "info" },
];

const iaSugerencias = [
  "¿Qué pedidos vencen hoy?",
  "¿Qué clientes deben dinero?",
  "¿Qué modista tiene más carga?",
  "¿Cuánta tela negra queda?",
];
const iaRespuestas = {
  "¿Qué pedidos vencen hoy?": "Hoy vencen **3 pedidos**: ORD-2412 (Valentina Ríos · Primera prueba), ORD-2427 (Nicolás Ospina · Corte) y ORD-2431 (Camila Rojas · Costura). El de mayor riesgo es ORD-2412: va con 1 día de holgura y prioridad alta.",
  "¿Qué clientes deben dinero?": "Hay **9 clientes con saldo pendiente**, por un total de $1.850.000. Los tres mayores: Carlos Mendoza ($450.000), Paola Herrera ($300.000) y Mateo Salazar ($250.000). ¿Quieres que prepare un recordatorio por WhatsApp?",
  "¿Qué modista tiene más carga?": "**Rosa Delgado** lidera con 7 órdenes activas y 96% de eficiencia. Le siguen Teresa Cano (6) y Lorena Ávila (5). Si necesitas balancear, Álvaro Ceballos tiene capacidad libre esta semana.",
  "¿Cuánta tela negra queda?": "Queda **poca tela negra**: Paño inglés negro con 3 m (mínimo 8) y Lana fría gris Oxford con 2 m. Ambas por debajo del punto de reorden. Estimo que alcanza para ~1 traje. Recomiendo reponer antes del viernes.",
};

/* ---------------- CONTEXT ---------------- */
const AppCtx = createContext(null);
const useApp = () => useContext(AppCtx);

/* ---------------- UI PRIMITIVES ---------------- */
function Toasts() {
  const { toasts } = useApp();
  return (
    <div className="toast-wrap">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.tone}`}>
          {t.tone === "good" ? <Check size={16} /> : t.tone === "warn" ? <AlertTriangle size={16} /> : <CircleDot size={16} />}
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

function Badge({ children, tone = "neutral" }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

function priorityTone(p) { return p === "Alta" ? "danger" : p === "Media" ? "warn" : "muted"; }
function stageIndex(id) { return STAGES.findIndex((s) => s.id === id); }
function stageTone(id) {
  const i = stageIndex(id);
  if (id === "entregado" || id === "listo") return "good";
  if (id === "recibido" || id === "medicion") return "muted";
  return i > 6 ? "gold" : "info";
}

function Drawer({ open, onClose, title, children, width = 460 }) {
  if (!open) return null;
  return (
    <div className="overlay" onClick={onClose}>
      <div className="drawer" style={{ width }} onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <h3 className="serif">{title}</h3>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="drawer-body">{children}</div>
      </div>
    </div>
  );
}

function Dialog({ open, onClose, title, children, footer }) {
  if (!open) return null;
  return (
    <div className="overlay center" onClick={onClose}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <h3 className="serif">{title}</h3>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="dialog-body">{children}</div>
        {footer && <div className="dialog-foot">{footer}</div>}
      </div>
    </div>
  );
}

/* ---------------- LOGO ---------------- */
function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-label="Atelys">
      <rect x="1" y="1" width="38" height="38" rx="11" fill="var(--ink)" />
      <path d="M20 9 L28.5 30 H24.6 L20 17.8 L15.4 30 H11.5 Z" fill="var(--gold)" />
      <path d="M15.6 24.4 H24.4" stroke="var(--bone)" strokeWidth="1.4" strokeDasharray="2 2" strokeLinecap="round" />
      <circle cx="20" cy="12.2" r="1.5" fill="var(--bone)" />
    </svg>
  );
}

/* ---------------- SIDEBAR ---------------- */
const NAV = [
  { group: "Principal", items: [
    { key: "dashboard", label: "Panel", icon: LayoutDashboard },
    { key: "agenda", label: "Agenda", icon: Calendar },
  ]},
  { group: "Operación", items: [
    { key: "ordenes", label: "Órdenes", icon: ClipboardList },
    { key: "produccion", label: "Producción", icon: Scissors },
    { key: "clientes", label: "Clientes", icon: Users },
    { key: "medidas", label: "Medidas", icon: Ruler },
  ]},
  { group: "Finanzas", items: [
    { key: "caja", label: "Caja", icon: Wallet },
    { key: "pagos", label: "Pagos", icon: CreditCard },
  ]},
  { group: "Recursos", items: [
    { key: "inventario", label: "Inventario", icon: Package },
    { key: "empleados", label: "Equipo", icon: UserCog },
  ]},
  { group: "Análisis", items: [
    { key: "reportes", label: "Reportes", icon: BarChart3 },
    { key: "configuracion", label: "Configuración", icon: Settings },
  ]},
];

function Sidebar({ mobileOpen, setMobileOpen }) {
  const { route, navigate } = useApp();
  return (
    <>
      {mobileOpen && <div className="scrim" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="brand" onClick={() => navigate("dashboard")}>
          <Logo />
          <div>
            <div className="brand-name serif">Atelys</div>
            <div className="brand-tag">Atelier Suite</div>
          </div>
        </div>

        <button className="ia-cta" onClick={() => { navigate("asistente"); setMobileOpen(false); }}>
          <Sparkles size={16} />
          <span>Asistente Atelys</span>
          <Badge tone="gold">IA</Badge>
        </button>

        <nav className="nav">
          {NAV.map((g) => (
            <div key={g.group} className="nav-group">
              <div className="nav-group-title">{g.group}</div>
              {g.items.map((it) => {
                const Icon = it.icon;
                const active = route === it.key;
                return (
                  <button key={it.key}
                    className={`nav-item ${active ? "active" : ""}`}
                    onClick={() => { navigate(it.key); setMobileOpen(false); }}>
                    <Icon size={17} />
                    <span>{it.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <button className="portal-link" onClick={() => { navigate("portal"); setMobileOpen(false); }}>
          <Store size={16} /> <span>Portal del cliente</span> <ExternalLink size={13} />
        </button>
      </aside>
    </>
  );
}

/* ---------------- TOPBAR ---------------- */
const CRUMB = {
  dashboard: "Panel", agenda: "Agenda", ordenes: "Órdenes", produccion: "Producción",
  clientes: "Clientes", medidas: "Medidas corporales", caja: "Caja", pagos: "Pagos",
  inventario: "Inventario", empleados: "Equipo", reportes: "Reportes",
  configuracion: "Configuración", asistente: "Asistente Atelys", portal: "Portal del cliente",
};

function Topbar({ setMobileOpen }) {
  const { theme, toggleTheme, setPaletteOpen, notifs, markAllRead, navigate, toast } = useApp();
  const [bellOpen, setBellOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const route = useApp().route;
  const unread = notifs.filter((n) => !n.read).length;
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-btn only-mobile" onClick={() => setMobileOpen(true)}><Menu size={18} /></button>
        <nav className="crumbs">
          <span className="crumb-root">Atelys</span>
          <ChevronRight size={14} className="crumb-sep" />
          <span className="crumb-current">{CRUMB[route] || "Panel"}</span>
        </nav>
      </div>

      <button className="global-search" onClick={() => setPaletteOpen(true)}>
        <Search size={15} />
        <span>Buscar clientes, órdenes, telas…</span>
        <kbd>⌘K</kbd>
      </button>

      <div className="topbar-right">
        <button className="icon-btn" onClick={toggleTheme} title="Tema">
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="pop-anchor">
          <button className="icon-btn" onClick={() => { setBellOpen((o) => !o); setUserOpen(false); }}>
            <Bell size={18} />
            {unread > 0 && <span className="dot" />}
          </button>
          {bellOpen && (
            <div className="pop" onMouseLeave={() => setBellOpen(false)}>
              <div className="pop-head">
                <span>Notificaciones</span>
                <button className="link" onClick={markAllRead}>Marcar leídas</button>
              </div>
              {notifs.map((n) => (
                <div key={n.id} className={`notif ${n.read ? "" : "unread"}`}>
                  <span className={`notif-dot notif-${n.tone}`} />
                  <div>
                    <div className="notif-txt">{n.txt}</div>
                    <div className="notif-time">{n.time}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pop-anchor">
          <button className="user-chip" onClick={() => { setUserOpen((o) => !o); setBellOpen(false); }}>
            <div className="avatar">JB</div>
            <div className="only-desktop">
              <div className="user-name">Julián B.</div>
              <div className="user-role">Administrador</div>
            </div>
            <ChevronDown size={14} className="only-desktop" />
          </button>
          {userOpen && (
            <div className="pop pop-user" onMouseLeave={() => setUserOpen(false)}>
              <button className="pop-item" onClick={() => { navigate("configuracion"); setUserOpen(false); }}><Settings size={15} /> Configuración</button>
              <button className="pop-item" onClick={() => { navigate("portal"); setUserOpen(false); }}><Store size={15} /> Portal del cliente</button>
              <button className="pop-item" onClick={() => { toggleTheme(); }}>{theme === "dark" ? <Sun size={15} /> : <Moon size={15} />} Cambiar tema</button>
              <div className="pop-sep" />
              <button className="pop-item danger" onClick={() => { toast("Sesión cerrada", "info"); setUserOpen(false); }}><LogOut size={15} /> Cerrar sesión</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

/* ---------------- COMMAND PALETTE ---------------- */
function CommandPalette() {
  const { paletteOpen, setPaletteOpen, navigate, toast } = useApp();
  const [q, setQ] = useState("");
  const inputRef = useRef(null);
  useEffect(() => { if (paletteOpen) setTimeout(() => inputRef.current?.focus(), 20); else setQ(""); }, [paletteOpen]);
  if (!paletteOpen) return null;

  const actions = [
    ...Object.entries(CRUMB).map(([key, label]) => ({ type: "Ir a", label, run: () => navigate(key) })),
    { type: "Acción", label: "Nueva orden", run: () => { navigate("ordenes"); toast("Abre el formulario de orden", "info"); } },
    { type: "Acción", label: "Registrar pago", run: () => navigate("pagos") },
    ...customers.slice(0, 12).map((c) => ({ type: "Cliente", label: c.nombre, run: () => navigate("clientes") })),
  ];
  const filtered = q ? actions.filter((a) => a.label.toLowerCase().includes(q.toLowerCase())) : actions.slice(0, 8);

  return (
    <div className="overlay center" onClick={() => setPaletteOpen(false)}>
      <div className="palette" onClick={(e) => e.stopPropagation()}>
        <div className="palette-input">
          <Command size={16} />
          <input ref={inputRef} value={q} placeholder="Escribe un comando o busca…"
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && filtered[0]) { filtered[0].run(); setPaletteOpen(false); } if (e.key === "Escape") setPaletteOpen(false); }} />
          <kbd>esc</kbd>
        </div>
        <div className="palette-list">
          {filtered.length === 0 && <div className="palette-empty">Sin resultados para “{q}”.</div>}
          {filtered.map((a, i) => (
            <button key={i} className="palette-item" onClick={() => { a.run(); setPaletteOpen(false); }}>
              <span className="palette-type">{a.type}</span>
              <span>{a.label}</span>
              <ArrowUpRight size={14} className="palette-arrow" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- SHARED BITS ---------------- */
function PageHead({ title, sub, action }) {
  return (
    <div className="page-head">
      <div>
        <h1 className="serif page-title">{title}</h1>
        {sub && <p className="page-sub">{sub}</p>}
      </div>
      {action}
    </div>
  );
}
function Empty({ icon: Icon = Search, title, sub }) {
  return (
    <div className="empty">
      <div className="empty-ico"><Icon size={22} /></div>
      <div className="empty-title">{title}</div>
      {sub && <div className="empty-sub">{sub}</div>}
    </div>
  );
}
function Skeleton({ h = 90 }) { return <div className="skeleton" style={{ height: h }} />; }

/* ---------------- DASHBOARD ---------------- */
function KPI({ label, value, delta, up, gold }) {
  return (
    <div className="kpi">
      <div className="kpi-label">{label}</div>
      <div className={`kpi-value serif ${gold ? "gold-text" : ""}`}>{value}</div>
      {delta != null && (
        <div className={`kpi-delta ${up ? "up" : "down"}`}>
          {up ? <TrendingUp size={13} /> : <TrendingDown size={13} />} {delta}
        </div>
      )}
    </div>
  );
}

function Dashboard() {
  const { orders, navigate } = useApp();
  const [loading, setLoading] = useState(true);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 550); return () => clearTimeout(t); }, []);

  const activas = orders.filter((o) => !["entregado"].includes(o.stage)).length;
  const atrasadas = orders.filter((o) => new Date(o.entrega) < new Date() && o.stage !== "entregado").length;
  const entregadas = orders.filter((o) => o.stage === "entregado").length;
  const cajaHoy = cajaMovs.reduce((a, m) => a + m.monto, 0);

  const estadoData = [
    { name: "Activas", value: activas, color: "var(--indigo)" },
    { name: "Atrasadas", value: atrasadas, color: "var(--danger)" },
    { name: "Entregadas", value: entregadas, color: "var(--gold)" },
  ];
  const prodPorEtapa = STAGES.map((s) => ({ etapa: s.label.split(" ")[0], n: orders.filter((o) => o.stage === s.id).length }));

  if (loading) {
    return (
      <div className="page">
        <PageHead title="Panel" sub="Cargando el pulso del taller…" />
        <div className="grid-kpi">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} h={100} />)}</div>
        <div className="grid-2"><Skeleton h={300} /><Skeleton h={300} /></div>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHead title="Buen día, Julián" sub="Esto es lo que está pasando en el taller hoy."
        action={<button className="btn btn-primary" onClick={() => navigate("ordenes")}><Plus size={16} /> Nueva orden</button>} />

      <div className="grid-kpi">
        <KPI label="Ventas del mes" value={COP(9100000)} delta="+12.4%" up gold />
        <KPI label="Órdenes activas" value={activas} delta="+3" up />
        <KPI label="Atrasadas" value={atrasadas} delta="-1" up={false} />
        <KPI label="Prendas entregadas" value={entregadas} delta="+7" up />
        <KPI label="Caja del día" value={COP(cajaHoy)} delta="+8.1%" up />
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-head">
            <div><div className="card-title">Ventas y producción</div><div className="card-sub">Últimos 8 meses (millones COP)</div></div>
            <Badge tone="good">+12.4%</Badge>
          </div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer>
              <AreaChart data={ventasMes} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="gV" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--gold)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--gold)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                <XAxis dataKey="mes" tick={{ fill: "var(--muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "var(--muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="ventas" stroke="var(--gold)" strokeWidth={2.5} fill="url(#gV)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-head"><div><div className="card-title">Estado de órdenes</div><div className="card-sub">Distribución actual</div></div></div>
          <div style={{ height: 240, display: "flex", alignItems: "center" }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={estadoData} dataKey="value" innerRadius={58} outerRadius={90} paddingAngle={3} stroke="none">
                  {estadoData.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pie-legend">
              {estadoData.map((e) => (
                <div key={e.name} className="legend-row">
                  <span className="legend-dot" style={{ background: e.color }} />
                  <span>{e.name}</span><b>{e.value}</b>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-head"><div className="card-title">Producción por etapa</div></div>
          <div style={{ height: 200 }}>
            <ResponsiveContainer>
              <BarChart data={prodPorEtapa} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                <XAxis dataKey="etapa" tick={{ fill: "var(--muted)", fontSize: 10 }} axisLine={false} tickLine={false} interval={0} angle={-30} textAnchor="end" height={50} />
                <YAxis tick={{ fill: "var(--muted)", fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--hover)" }} />
                <Bar dataKey="n" fill="var(--indigo)" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div className="card-title">Actividad reciente</div>
            <button className="link" onClick={() => navigate("produccion")}>Ver tablero</button>
          </div>
          <div className="feed">
            {[
              { i: Scissors, t: "ORD-2412 avanzó a Primera prueba", w: "Rosa Delgado · hace 8 min", tone: "info" },
              { i: Check, t: "Pago total recibido · ORD-2419", w: "Nequi · hace 40 min", tone: "good" },
              { i: AlertTriangle, t: "Stock bajo: Paño inglés negro", w: "Inventario · hace 26 min", tone: "warn" },
              { i: Users, t: "Nuevo cliente registrado", w: "Antonia Muñoz · hace 1 h", tone: "gold" },
              { i: Shirt, t: "ORD-2408 lista para entrega", w: "Empaque · hace 2 h", tone: "good" },
            ].map((f, i) => (
              <div key={i} className="feed-row">
                <span className={`feed-ico feed-${f.tone}`}><f.i size={14} /></span>
                <div><div className="feed-t">{f.t}</div><div className="feed-w">{f.w}</div></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head"><div className="card-title">Top del equipo este mes</div></div>
        <div className="rank-row-wrap">
          {[...employees].sort((a, b) => b.terminadas - a.terminadas).slice(0, 4).map((e, i) => (
            <div key={e.id} className="mini-rank">
              <div className={`rank-badge r${i}`}>{i + 1}</div>
              <div className="avatar sm">{e.avatar}</div>
              <div className="mini-rank-info"><div className="mr-name">{e.nombre}</div><div className="mr-role">{e.rol}</div></div>
              <div className="mr-num serif">{e.terminadas}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
const tooltipStyle = { background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 10, color: "var(--ink)", fontSize: 12, boxShadow: "var(--shadow)" };

/* ---------------- PRODUCCIÓN (KANBAN) ---------------- */
function Produccion() {
  const { orders, setOrders, toast } = useApp();
  const [dragId, setDragId] = useState(null);
  const [overCol, setOverCol] = useState(null);

  const move = (id, stage) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, stage } : o)));
    const st = STAGES.find((s) => s.id === stage);
    toast(`${id} → ${st.label}`, "good");
  };

  return (
    <div className="page">
      <PageHead title="Producción" sub="Arrastra las tarjetas para mover cada prenda por el flujo del taller."
        action={<div className="chip-row"><Badge tone="info">{orders.filter(o=>o.stage!=="entregado").length} en curso</Badge></div>} />
      <div className="kanban">
        {STAGES.map((s) => {
          const cards = orders.filter((o) => o.stage === s.id);
          return (
            <div key={s.id}
              className={`kcol ${overCol === s.id ? "kover" : ""}`}
              onDragOver={(e) => { e.preventDefault(); setOverCol(s.id); }}
              onDragLeave={() => setOverCol(null)}
              onDrop={() => { if (dragId) move(dragId, s.id); setDragId(null); setOverCol(null); }}>
              <div className="kcol-head">
                <span className={`kdot k-${stageTone(s.id)}`} />
                <span className="kcol-title">{s.label}</span>
                <span className="kcol-count">{cards.length}</span>
              </div>
              <div className="kcol-body">
                {cards.length === 0 && <div className="kempty">Suelta aquí</div>}
                {cards.map((o) => (
                  <div key={o.id} className="kcard" draggable
                    onDragStart={() => setDragId(o.id)}
                    onDragEnd={() => { setDragId(null); setOverCol(null); }}>
                    <div className="kcard-top">
                      <span className="kcard-id">{o.id}</span>
                      <Badge tone={priorityTone(o.prioridad)}>{o.prioridad}</Badge>
                    </div>
                    <div className="kcard-prenda">{o.prenda}</div>
                    <div className="kcard-cliente">{o.cliente}</div>
                    <div className="kcard-foot">
                      <span className="avatar xs">{o.empleado.split(" ").map(p=>p[0]).slice(0,2).join("")}</span>
                      <span className={`kcard-date ${new Date(o.entrega) < new Date() ? "late" : ""}`}>
                        <Clock size={11} /> {fDate(o.entrega)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- ÓRDENES ---------------- */
function Ordenes() {
  const { orders, setOrders, toast } = useApp();
  const [q, setQ] = useState("");
  const [fStage, setFStage] = useState("todas");
  const [detail, setDetail] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ cliente: "", prenda: "", empleado: "", prioridad: "Media", total: "", entrega: "" });
  const [errs, setErrs] = useState({});

  const rows = orders.filter((o) =>
    (fStage === "todas" || o.stage === fStage) &&
    (o.id.toLowerCase().includes(q.toLowerCase()) || o.cliente.toLowerCase().includes(q.toLowerCase()) || o.prenda.toLowerCase().includes(q.toLowerCase()))
  );

  const submit = () => {
    const e = {};
    if (!form.cliente) e.cliente = "Selecciona un cliente";
    if (!form.prenda) e.prenda = "Indica la prenda";
    if (!form.total || Number(form.total) <= 0) e.total = "Monto inválido";
    if (!form.entrega) e.entrega = "Fecha requerida";
    setErrs(e);
    if (Object.keys(e).length) return;
    const nueva = {
      id: `ORD-${2400 + orders.length + 1}`, cliente: form.cliente, clienteId: "C-nuevo",
      prenda: form.prenda, empleado: form.empleado || "Sin asignar", stage: "recibido",
      prioridad: form.prioridad, total: Number(form.total), abonado: 0,
      entrega: new Date(form.entrega).toISOString(), creada: new Date().toISOString(),
    };
    setOrders((prev) => [nueva, ...prev]);
    setCreating(false);
    setForm({ cliente: "", prenda: "", empleado: "", prioridad: "Media", total: "", entrega: "" });
    toast(`Orden ${nueva.id} creada`, "good");
  };

  return (
    <div className="page">
      <PageHead title="Órdenes" sub={`${rows.length} de ${orders.length} órdenes`}
        action={<button className="btn btn-primary" onClick={() => setCreating(true)}><Plus size={16} /> Nueva orden</button>} />

      <div className="toolbar">
        <div className="search-inline"><Search size={15} /><input placeholder="Buscar por orden, cliente o prenda…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="seg">
          {["todas", ...STAGES.map((s) => s.id)].slice(0, 6).map((s) => (
            <button key={s} className={`seg-btn ${fStage === s ? "on" : ""}`} onClick={() => setFStage(s)}>
              {s === "todas" ? "Todas" : STAGES.find((x) => x.id === s).label}
            </button>
          ))}
          <div className="select-wrap">
            <Filter size={13} />
            <select value={fStage} onChange={(e) => setFStage(e.target.value)}>
              <option value="todas">Todas las etapas</option>
              {STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="card no-pad">
        <table className="table">
          <thead><tr><th>Orden</th><th>Cliente</th><th>Prenda</th><th>Etapa</th><th>Prioridad</th><th>Entrega</th><th className="ta-r">Saldo</th></tr></thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id} onClick={() => setDetail(o)} className="row-click">
                <td className="mono">{o.id}</td>
                <td>{o.cliente}</td>
                <td>{o.prenda}</td>
                <td><Badge tone={stageTone(o.stage)}>{STAGES.find((s) => s.id === o.stage).label}</Badge></td>
                <td><Badge tone={priorityTone(o.prioridad)}>{o.prioridad}</Badge></td>
                <td className={new Date(o.entrega) < new Date() && o.stage !== "entregado" ? "late" : ""}>{fDate(o.entrega)}</td>
                <td className="ta-r">{o.total - o.abonado > 0 ? <b className="warn-text">{COP(o.total - o.abonado)}</b> : <span className="muted-text">Pagado</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <Empty title="Sin órdenes que coincidan" sub="Ajusta la búsqueda o el filtro de etapa." />}
      </div>

      <Drawer open={!!detail} onClose={() => setDetail(null)} title={detail?.id} width={480}>
        {detail && <OrderDetail o={detail} />}
      </Drawer>

      <Dialog open={creating} onClose={() => setCreating(false)} title="Nueva orden"
        footer={<><button className="btn btn-ghost" onClick={() => setCreating(false)}>Cancelar</button><button className="btn btn-primary" onClick={submit}>Crear orden</button></>}>
        <div className="form-grid">
          <Field label="Cliente" err={errs.cliente}>
            <select value={form.cliente} onChange={(e) => setForm({ ...form, cliente: e.target.value })}>
              <option value="">Selecciona…</option>
              {customers.slice(0, 14).map((c) => <option key={c.id}>{c.nombre}</option>)}
            </select>
          </Field>
          <Field label="Prenda" err={errs.prenda}>
            <select value={form.prenda} onChange={(e) => setForm({ ...form, prenda: e.target.value })}>
              <option value="">Selecciona…</option>
              {PRENDAS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </Field>
          <Field label="Modista / responsable">
            <select value={form.empleado} onChange={(e) => setForm({ ...form, empleado: e.target.value })}>
              <option value="">Asignar luego</option>
              {employees.map((e) => <option key={e.id}>{e.nombre}</option>)}
            </select>
          </Field>
          <Field label="Prioridad">
            <select value={form.prioridad} onChange={(e) => setForm({ ...form, prioridad: e.target.value })}>
              <option>Alta</option><option>Media</option><option>Baja</option>
            </select>
          </Field>
          <Field label="Total (COP)" err={errs.total}>
            <input type="number" placeholder="0" value={form.total} onChange={(e) => setForm({ ...form, total: e.target.value })} />
          </Field>
          <Field label="Fecha de entrega" err={errs.entrega}>
            <input type="date" value={form.entrega} onChange={(e) => setForm({ ...form, entrega: e.target.value })} />
          </Field>
        </div>
      </Dialog>
    </div>
  );
}

function Field({ label, children, err }) {
  return <label className={`field ${err ? "field-err" : ""}`}><span>{label}</span>{children}{err && <em>{err}</em>}</label>;
}

function OrderDetail({ o }) {
  const saldo = o.total - o.abonado;
  const idx = stageIndex(o.stage);
  return (
    <div>
      <div className="od-top">
        <div><div className="od-prenda serif">{o.prenda}</div><div className="od-cli">{o.cliente}</div></div>
        <Badge tone={priorityTone(o.prioridad)}>{o.prioridad}</Badge>
      </div>
      <div className="od-facts">
        <div><span>Responsable</span><b>{o.empleado}</b></div>
        <div><span>Entrega</span><b>{fDateLong(o.entrega)}</b></div>
        <div><span>Total</span><b>{COP(o.total)}</b></div>
        <div><span>Saldo</span><b className={saldo > 0 ? "warn-text" : "good-text"}>{saldo > 0 ? COP(saldo) : "Pagado"}</b></div>
      </div>
      <div className="od-section-title">Línea de producción</div>
      <div className="od-timeline">
        {STAGES.map((s, i) => (
          <div key={s.id} className={`tl-step ${i < idx ? "done" : i === idx ? "current" : ""}`}>
            <span className="tl-dot" />
            <span className="tl-label">{s.label}</span>
          </div>
        ))}
      </div>
      <div className="od-section-title">Fotografías</div>
      <div className="od-photos">
        {[0,1,2].map((i)=><div key={i} className="od-photo"><Shirt size={20} /></div>)}
      </div>
      <div className="od-note">
        <b>Notas:</b> Cliente solicita bajo de manga 1 cm y forro en satín. Confirmar botón de nácar.
      </div>
    </div>
  );
}

/* ---------------- CLIENTES ---------------- */
function Clientes() {
  const { navigate } = useApp();
  const [q, setQ] = useState("");
  const [tipo, setTipo] = useState("Todos");
  const [sel, setSel] = useState(null);
  const rows = customers.filter((c) =>
    (tipo === "Todos" || c.tipo === tipo) &&
    (c.nombre.toLowerCase().includes(q.toLowerCase()) || c.telefono.includes(q) || c.email.includes(q.toLowerCase()))
  );
  return (
    <div className="page">
      <PageHead title="Clientes" sub={`${rows.length} clientes`}
        action={<button className="btn btn-primary"><Plus size={16} /> Nuevo cliente</button>} />
      <div className="toolbar">
        <div className="search-inline"><Search size={15} /><input placeholder="Buscar por nombre, teléfono o correo…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="seg">
          {["Todos", "Frecuente", "Regular", "Nuevo"].map((t) => (
            <button key={t} className={`seg-btn ${tipo === t ? "on" : ""}`} onClick={() => setTipo(t)}>{t}</button>
          ))}
        </div>
      </div>
      <div className="card no-pad">
        <table className="table">
          <thead><tr><th>Cliente</th><th>Contacto</th><th>Ciudad</th><th>Tipo</th><th className="ta-c">Órdenes</th><th className="ta-r">Saldo</th></tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id} onClick={() => setSel(c)} className="row-click">
                <td><div className="cell-user"><span className="avatar sm">{c.avatar}</span><div><div className="cu-name">{c.nombre}</div><div className="cu-id mono">{c.id}</div></div></div></td>
                <td><div className="cu-sub">{c.telefono}</div><div className="cu-sub muted-text">{c.email}</div></td>
                <td>{c.ciudad}</td>
                <td><Badge tone={c.tipo === "Frecuente" ? "gold" : c.tipo === "Nuevo" ? "info" : "muted"}>{c.tipo}</Badge></td>
                <td className="ta-c">{c.ordenes}</td>
                <td className="ta-r">{c.saldo > 0 ? <b className="warn-text">{COP(c.saldo)}</b> : <span className="muted-text">Al día</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <Empty title="Ningún cliente coincide" sub="Prueba con otro término de búsqueda." />}
      </div>
      <Drawer open={!!sel} onClose={() => setSel(null)} title={sel?.nombre} width={500}>
        {sel && <ClienteDetail c={sel} onMedidas={() => { setSel(null); navigate("medidas"); }} />}
      </Drawer>
    </div>
  );
}

function ClienteDetail({ c, onMedidas }) {
  const [tab, setTab] = useState("perfil");
  const tabs = [["perfil","Perfil"],["medidas","Medidas"],["ordenes","Órdenes"],["timeline","Historial"]];
  return (
    <div>
      <div className="cd-hero">
        <span className="avatar lg">{c.avatar}</span>
        <div>
          <div className="cd-name serif">{c.nombre}</div>
          <div className="cd-meta"><Badge tone={c.tipo === "Frecuente" ? "gold" : "muted"}>{c.tipo}</Badge> · {c.genero} · {c.ciudad}</div>
        </div>
      </div>
      <div className="cd-quick">
        <div><span>Órdenes</span><b>{c.ordenes}</b></div>
        <div><span>Total gastado</span><b>{COP(c.totalGastado)}</b></div>
        <div><span>Saldo</span><b className={c.saldo>0?"warn-text":"good-text"}>{c.saldo>0?COP(c.saldo):"Al día"}</b></div>
      </div>
      <div className="tabs">{tabs.map(([k,l]) => <button key={k} className={`tab ${tab===k?"on":""}`} onClick={() => setTab(k)}>{l}</button>)}</div>

      {tab === "perfil" && (
        <div className="cd-list">
          <div className="cd-row"><Phone size={15} /><span>{c.telefono}</span></div>
          <div className="cd-row"><Mail size={15} /><span>{c.email}</span></div>
          <div className="cd-row"><MapPin size={15} /><span>{c.ciudad}, Colombia</span></div>
          <div className="cd-row"><Clock size={15} /><span>Última visita {fDateLong(c.ultima)}</span></div>
        </div>
      )}
      {tab === "medidas" && (
        <div>
          <div className="med-grid">
            {Object.entries(c.medidas).map(([k, v]) => (
              <div key={k} className="med-cell"><div className="med-k">{k}</div><div className="med-v serif">{v}<em>cm</em></div></div>
            ))}
          </div>
          <button className="btn btn-ghost full" onClick={onMedidas}><Ruler size={15} /> Abrir ficha de medidas</button>
        </div>
      )}
      {tab === "ordenes" && (
        <div className="cd-orders">
          {orders.filter(o => o.cliente === c.nombre).slice(0,5).length === 0
            ? <Empty icon={ClipboardList} title="Sin órdenes registradas" />
            : orders.filter(o => o.cliente === c.nombre).slice(0,5).map(o => (
              <div key={o.id} className="cd-order">
                <div><div className="mono cd-oid">{o.id}</div><div className="cd-opr">{o.prenda}</div></div>
                <Badge tone={stageTone(o.stage)}>{STAGES.find(s=>s.id===o.stage).label}</Badge>
              </div>
            ))}
        </div>
      )}
      {tab === "timeline" && (
        <div className="cd-timeline">
          {[["Orden entregada","Traje sastre azul noche",-3],["Abono recibido","$250.000 · Nequi",-6],["Prueba realizada","Ajuste de hombros",-9],["Orden creada","Traje sastre",-20]].map(([t,w,d],i)=>(
            <div key={i} className="ctl-row"><span className="ctl-dot" /><div><div className="ctl-t">{t}</div><div className="ctl-w">{w} · {fDate(daysFromNow(d))}</div></div></div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- MEDIDAS ---------------- */
function Medidas() {
  const [cliente, setCliente] = useState(customers[0]);
  const partes = ["Pecho","Cintura","Cadera","Hombro","Largo","Manga","Cuello","Tiro"];
  const historico = [
    { fecha: "Ene 2025", Pecho: cliente.medidas.Pecho - 2, Cintura: cliente.medidas.Cintura + 3 },
    { fecha: "May 2025", Pecho: cliente.medidas.Pecho - 1, Cintura: cliente.medidas.Cintura + 1 },
    { fecha: "Hoy", Pecho: cliente.medidas.Pecho, Cintura: cliente.medidas.Cintura },
  ];
  return (
    <div className="page">
      <PageHead title="Medidas corporales" sub="Ficha antropométrica con histórico y comparación entre fechas." />
      <div className="grid-medidas">
        <div className="card">
          <div className="card-head"><div className="card-title">Cliente</div></div>
          <select className="full-select" value={cliente.id} onChange={(e) => setCliente(customers.find(c => c.id === e.target.value))}>
            {customers.slice(0, 14).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
          <div className="med-persona">
            <span className="avatar lg">{cliente.avatar}</span>
            <div><div className="serif cd-name">{cliente.nombre}</div><div className="cd-meta">{cliente.genero} · {cliente.ciudad}</div></div>
          </div>
          <div className="body-figure">
            <svg viewBox="0 0 120 220" className="figure-svg">
              <circle cx="60" cy="24" r="14" />
              <path d="M60 38 L60 130 M60 52 L30 92 M60 52 L90 92 M60 130 L42 200 M60 130 L78 200" />
              {partes.slice(0,4).map((p,i)=>(<circle key={p} cx={i%2?90:30} cy={60+i*20} r="3" className="mnode" />))}
            </svg>
            <div className="figure-tip">Toca un punto para editar la medida</div>
          </div>
        </div>

        <div className="card">
          <div className="card-head"><div className="card-title">Medidas actuales</div><Badge tone="gold">{cliente.genero}</Badge></div>
          <div className="med-grid big">
            {partes.map((p) => (
              <div key={p} className="med-cell edit">
                <div className="med-k">{p}</div>
                <div className="med-v serif">{cliente.medidas[p]}<em>cm</em></div>
              </div>
            ))}
          </div>
          <div className="card-head mt"><div className="card-title">Evolución (Pecho vs Cintura)</div></div>
          <div style={{ height: 180 }}>
            <ResponsiveContainer>
              <BarChart data={historico} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                <XAxis dataKey="fecha" tick={{ fill: "var(--muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "var(--muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--hover)" }} />
                <Bar dataKey="Pecho" fill="var(--indigo)" radius={[4,4,0,0]} />
                <Bar dataKey="Cintura" fill="var(--gold)" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- AGENDA ---------------- */
function Agenda() {
  const today = new Date();
  const [sel, setSel] = useState(today.getDate());
  const year = today.getFullYear(), month = today.getMonth();
  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const eventos = { [today.getDate()]: [{ h: "09:00", t: "Prueba · Valentina R.", tone: "info" }, { h: "15:00", t: "Entrega · ORD-2408", tone: "good" }],
    [today.getDate()+1]: [{ h: "11:00", t: "Medición · nuevo cliente", tone: "gold" }],
    [today.getDate()+3]: [{ h: "10:30", t: "Corrección · Sebastián V.", tone: "warn" }] };
  const cells = [...Array(firstDay).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  return (
    <div className="page">
      <PageHead title="Agenda" sub={today.toLocaleDateString("es-CO",{month:"long",year:"numeric"})}
        action={<button className="btn btn-primary"><Plus size={16} /> Agendar cita</button>} />
      <div className="grid-agenda">
        <div className="card">
          <div className="cal-week">{["Lu","Ma","Mi","Ju","Vi","Sa","Do"].map(d=><span key={d}>{d}</span>)}</div>
          <div className="cal-grid">
            {cells.map((d, i) => (
              <button key={i} disabled={!d} className={`cal-cell ${d===sel?"on":""} ${d===today.getDate()?"today":""} ${!d?"blank":""}`} onClick={() => d && setSel(d)}>
                {d && <span className="cal-num">{d}</span>}
                {d && eventos[d] && <span className="cal-dots">{eventos[d].map((e,j)=><span key={j} className={`cal-dot cal-${e.tone}`} />)}</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-head"><div className="card-title">{sel} de {today.toLocaleDateString("es-CO",{month:"long"})}</div></div>
          {eventos[sel] ? eventos[sel].map((e,i)=>(
            <div key={i} className="agenda-ev">
              <span className={`ev-hour`}>{e.h}</span>
              <span className={`ev-bar ev-${e.tone}`} />
              <span className="ev-txt">{e.t}</span>
            </div>
          )) : <Empty icon={Calendar} title="Sin citas este día" sub="Agenda pruebas, mediciones o entregas." />}
        </div>
      </div>
    </div>
  );
}

/* ---------------- INVENTARIO ---------------- */
function Inventario() {
  const { toast } = useApp();
  const [cat, setCat] = useState("Todas");
  const [q, setQ] = useState("");
  const cats = ["Todas", ...Array.from(new Set(inventory.map((i) => i.cat)))];
  const rows = inventory.filter((i) => (cat === "Todas" || i.cat === cat) && i.nombre.toLowerCase().includes(q.toLowerCase()));
  const bajos = inventory.filter((i) => i.stock < i.min);
  return (
    <div className="page">
      <PageHead title="Inventario" sub={`${inventory.length} insumos · ${bajos.length} bajo mínimo`}
        action={<button className="btn btn-primary"><Plus size={16} /> Agregar insumo</button>} />
      {bajos.length > 0 && (
        <div className="alert-bar">
          <AlertTriangle size={16} />
          <span><b>{bajos.length} insumos</b> por debajo del punto de reorden: {bajos.slice(0,3).map(b=>b.nombre).join(", ")}.</span>
          <button className="btn btn-sm" onClick={() => toast("Orden de compra generada", "good")}>Generar compra</button>
        </div>
      )}
      <div className="toolbar">
        <div className="search-inline"><Search size={15} /><input placeholder="Buscar insumo…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="seg">{cats.map((c) => <button key={c} className={`seg-btn ${cat === c ? "on" : ""}`} onClick={() => setCat(c)}>{c}</button>)}</div>
      </div>
      <div className="card no-pad">
        <table className="table">
          <thead><tr><th>Insumo</th><th>Categoría</th><th>Stock</th><th className="ta-r">Precio</th><th>Estado</th></tr></thead>
          <tbody>
            {rows.map((i) => {
              const pct = Math.min(100, Math.round((i.stock / (i.min * 2)) * 100));
              const low = i.stock < i.min;
              return (
                <tr key={i.id}>
                  <td>{i.nombre}</td>
                  <td><Badge tone="muted">{i.cat}</Badge></td>
                  <td>
                    <div className="stock-cell">
                      <div className="stock-num">{i.stock} <em>{i.unidad}</em></div>
                      <div className="stock-bar"><span className={low ? "low" : ""} style={{ width: pct + "%" }} /></div>
                    </div>
                  </td>
                  <td className="ta-r">{COP(i.precio)}</td>
                  <td>{low ? <Badge tone="danger">Bajo</Badge> : i.stock === i.min ? <Badge tone="warn">Justo</Badge> : <Badge tone="good">OK</Badge>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- CAJA ---------------- */
function Caja() {
  const { toast } = useApp();
  const [abierta, setAbierta] = useState(true);
  const ingresos = cajaMovs.filter((m) => m.monto > 0 && m.tipo !== "Apertura").reduce((a, m) => a + m.monto, 0);
  const gastos = cajaMovs.filter((m) => m.monto < 0).reduce((a, m) => a + m.monto, 0);
  const saldo = cajaMovs.reduce((a, m) => a + m.monto, 0);
  return (
    <div className="page">
      <PageHead title="Caja del día" sub={fDateLong(new Date())}
        action={abierta
          ? <button className="btn btn-primary" onClick={() => { setAbierta(false); toast("Caja cerrada. Resumen guardado.", "good"); }}>Cerrar caja</button>
          : <button className="btn btn-primary" onClick={() => { setAbierta(true); toast("Caja abierta", "good"); }}>Abrir caja</button>} />
      <div className="grid-3">
        <div className="card stat"><div className="stat-l">Ingresos</div><div className="stat-v serif good-text">{COP(ingresos)}</div></div>
        <div className="card stat"><div className="stat-l">Gastos</div><div className="stat-v serif danger-text">{COP(Math.abs(gastos))}</div></div>
        <div className="card stat"><div className="stat-l">Saldo en caja</div><div className="stat-v serif gold-text">{COP(saldo)}</div></div>
      </div>
      <div className="card no-pad">
        <div className="card-head pad"><div className="card-title">Movimientos de hoy</div><Badge tone={abierta ? "good" : "muted"}>{abierta ? "Abierta" : "Cerrada"}</Badge></div>
        <table className="table">
          <thead><tr><th>Hora</th><th>Concepto</th><th>Tipo</th><th className="ta-r">Monto</th></tr></thead>
          <tbody>
            {cajaMovs.map((m, i) => (
              <tr key={i}>
                <td className="mono">{m.hora}</td>
                <td>{m.concepto}</td>
                <td><Badge tone={m.monto > 0 ? "good" : m.tipo === "Apertura" ? "muted" : "danger"}>{m.tipo}</Badge></td>
                <td className={`ta-r ${m.monto > 0 ? "good-text" : "danger-text"}`}>{m.monto > 0 ? "+" : "−"}{COP(Math.abs(m.monto))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- PAGOS ---------------- */
function Pagos() {
  const [metodo, setMetodo] = useState("Todos");
  const rows = payments.filter((p) => metodo === "Todos" || p.metodo === metodo);
  const total = rows.reduce((a, p) => a + p.monto, 0);
  const metodos = ["Todos", "Efectivo", "Nequi", "Transferencia", "Tarjeta"];
  const porMetodo = ["Efectivo","Nequi","Transferencia","Tarjeta"].map(m=>({ metodo:m, total: payments.filter(p=>p.metodo===m).reduce((a,p)=>a+p.monto,0)}));
  return (
    <div className="page">
      <PageHead title="Pagos" sub={`${rows.length} transacciones · ${COP(total)}`}
        action={<button className="btn btn-primary"><Plus size={16} /> Registrar pago</button>} />
      <div className="grid-2">
        <div className="card no-pad">
          <div className="toolbar in-card">
            <div className="seg">{metodos.map((m) => <button key={m} className={`seg-btn ${metodo === m ? "on" : ""}`} onClick={() => setMetodo(m)}>{m}</button>)}</div>
          </div>
          <table className="table">
            <thead><tr><th>Cliente</th><th>Método</th><th>Tipo</th><th>Fecha</th><th className="ta-r">Monto</th></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td>{p.cliente}</td>
                  <td><Badge tone={p.metodo === "Nequi" ? "info" : p.metodo === "Efectivo" ? "good" : "muted"}>{p.metodo}</Badge></td>
                  <td>{p.tipo}</td>
                  <td>{fDate(p.fecha)}</td>
                  <td className="ta-r good-text">{COP(p.monto)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <div className="card-head"><div className="card-title">Recaudo por método</div></div>
          <div style={{ height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={porMetodo} layout="vertical" margin={{ left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" horizontal={false} />
                <XAxis type="number" tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v)=>`${v/1000}k`} />
                <YAxis type="category" dataKey="metodo" tick={{ fill: "var(--muted)", fontSize: 12 }} axisLine={false} tickLine={false} width={90} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--hover)" }} formatter={(v)=>COP(v)} />
                <Bar dataKey="total" fill="var(--gold)" radius={[0,5,5,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- EMPLEADOS ---------------- */
function Empleados() {
  const ranked = [...employees].sort((a, b) => b.terminadas - a.terminadas);
  return (
    <div className="page">
      <PageHead title="Equipo" sub={`${employees.length} personas · productividad del mes`} />
      <div className="emp-grid">
        {ranked.map((e, i) => (
          <div key={e.id} className="card emp-card">
            <div className="emp-top">
              <span className="avatar lg">{e.avatar}</span>
              <div className="emp-info"><div className="emp-name serif">{e.nombre}</div><div className="emp-role">{e.rol}</div></div>
              {i < 3 && <span className={`rank-badge r${i}`}><Star size={12} /></span>}
            </div>
            <div className="emp-stats">
              <div><span>Terminadas</span><b>{e.terminadas}</b></div>
              <div><span>Activas</span><b>{e.activas}</b></div>
              <div><span>Horas</span><b>{e.horas}</b></div>
            </div>
            <div className="emp-eff"><div className="emp-eff-bar"><span style={{ width: e.eficiencia + "%" }} /></div><span className="emp-eff-n">{e.eficiencia}%</span></div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- REPORTES ---------------- */
function Reportes() {
  const { toast } = useApp();
  return (
    <div className="page">
      <PageHead title="Reportes" sub="Ventas, producción, inventario y utilidades."
        action={<button className="btn btn-ghost" onClick={() => toast("Exportando PDF…", "info")}><Download size={15} /> Exportar</button>} />
      <div className="grid-2">
        <div className="card">
          <div className="card-head"><div className="card-title">Ventas por mes</div><Badge tone="good">+18% YoY</Badge></div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer>
              <AreaChart data={ventasMes} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs><linearGradient id="gR" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--indigo)" stopOpacity={0.3} /><stop offset="100%" stopColor="var(--indigo)" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                <XAxis dataKey="mes" tick={{ fill: "var(--muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "var(--muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="ventas" stroke="var(--indigo)" strokeWidth={2.5} fill="url(#gR)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><div className="card-title">Prendas producidas</div></div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={ventasMes} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                <XAxis dataKey="mes" tick={{ fill: "var(--muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "var(--muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--hover)" }} />
                <Bar dataKey="prendas" fill="var(--gold)" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <div className="grid-3">
        {[["Ventas del mes", COP(9100000), "+12.4%"],["Utilidad estimada", COP(3640000), "+9.8%"],["Ticket promedio", COP(342000), "+4.2%"]].map(([l,v,d])=>(
          <div key={l} className="card stat"><div className="stat-l">{l}</div><div className="stat-v serif">{v}</div><div className="kpi-delta up"><TrendingUp size={13} /> {d}</div></div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- CONFIGURACIÓN ---------------- */
function Configuracion() {
  const [tab, setTab] = useState("empresa");
  const tabs = [["empresa","Empresa"],["sucursales","Sucursales"],["usuarios","Usuarios"],["roles","Roles y permisos"]];
  return (
    <div className="page">
      <PageHead title="Configuración" sub="Datos del atelier, sucursales y control de acceso." />
      <div className="tabs big">{tabs.map(([k,l]) => <button key={k} className={`tab ${tab===k?"on":""}`} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === "empresa" && (
        <div className="card">
          <div className="form-grid">
            <Field label="Nombre del atelier"><input defaultValue="Atelier Julián B." /></Field>
            <Field label="NIT"><input defaultValue="901.234.567-8" /></Field>
            <Field label="Teléfono"><input defaultValue="+57 300 000 0000" /></Field>
            <Field label="Ciudad"><input defaultValue="Montería, Córdoba" /></Field>
          </div>
          <button className="btn btn-primary">Guardar cambios</button>
        </div>
      )}
      {tab === "sucursales" && (
        <div className="card no-pad"><table className="table"><thead><tr><th>Sucursal</th><th>Ciudad</th><th>Responsable</th><th>Estado</th></tr></thead><tbody>
          {[["Taller Centro","Montería","Rosa Delgado","Activa"],["Punto Norte","Montería","Teresa Cano","Activa"],["Showroom","Medellín","Lorena Ávila","Nueva"]].map(([s,c,r,e],i)=>(
            <tr key={i}><td>{s}</td><td>{c}</td><td>{r}</td><td><Badge tone={e==="Nueva"?"info":"good"}>{e}</Badge></td></tr>
          ))}
        </tbody></table></div>
      )}
      {tab === "usuarios" && (
        <div className="card no-pad"><table className="table"><thead><tr><th>Usuario</th><th>Rol</th><th>Estado</th></tr></thead><tbody>
          {[["Julián B.","Administrador","Activo"],["Rosa Delgado","Producción","Activo"],["Miguel Á. Parra","Ventas","Activo"],["Diana Montoya","Solo lectura","Invitado"]].map(([u,r,e],i)=>(
            <tr key={i}><td><div className="cell-user"><span className="avatar sm">{u.split(" ").map(p=>p[0]).slice(0,2).join("")}</span>{u}</div></td><td>{r}</td><td><Badge tone={e==="Activo"?"good":"muted"}>{e}</Badge></td></tr>
          ))}
        </tbody></table></div>
      )}
      {tab === "roles" && (
        <div className="grid-3">
          {[["Administrador","Acceso total","gold"],["Producción","Órdenes y tablero","info"],["Ventas","Clientes y pagos","muted"]].map(([r,d,t],i)=>(
            <div key={i} className="card role-card">
              <ShieldCheck size={20} className="role-ico" />
              <div className="role-name serif">{r}</div><div className="role-desc">{d}</div>
              <div className="role-perms">{["Clientes","Órdenes","Caja","Reportes"].map((p,j)=>(<span key={p} className={`perm ${i===0||j<2-i+1?"on":""}`}>{p}</span>))}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- ASISTENTE IA ---------------- */
function Asistente() {
  const [msgs, setMsgs] = useState([{ role: "ia", text: "Hola Julián 👋 Soy tu asistente Atelys. Pregúntame por pedidos, saldos, carga de trabajo o inventario." }]);
  const [q, setQ] = useState("");
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);
  const ask = (text) => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { role: "user", text }]);
    setQ("");
    setMsgs((m) => [...m, { role: "ia", text: "…", typing: true }]);
    setTimeout(() => {
      const resp = iaRespuestas[text] || "Analicé los datos del taller. En este momento tienes 34 órdenes registradas, 9 clientes con saldo y 5 insumos por reponer. ¿Quieres que profundice en alguno?";
      setMsgs((m) => [...m.filter((x) => !x.typing), { role: "ia", text: resp }]);
    }, 700);
  };
  return (
    <div className="page ia-page">
      <PageHead title="Asistente Atelys" sub="Consulta el estado del taller en lenguaje natural." action={<Badge tone="gold">IA · demo</Badge>} />
      <div className="ia-shell">
        <div className="ia-thread">
          {msgs.map((m, i) => (
            <div key={i} className={`ia-msg ${m.role}`}>
              {m.role === "ia" && <span className="ia-ava"><Sparkles size={14} /></span>}
              <div className={`ia-bubble ${m.typing ? "typing" : ""}`}>
                {m.typing ? <span className="dots"><i /><i /><i /></span> : renderMd(m.text)}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>
        <div className="ia-suggest">
          {iaSugerencias.map((s) => <button key={s} className="chip" onClick={() => ask(s)}>{s}</button>)}
        </div>
        <div className="ia-input">
          <input value={q} placeholder="Escribe tu pregunta…" onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && ask(q)} />
          <button className="btn btn-primary" onClick={() => ask(q)}><Send size={15} /></button>
        </div>
      </div>
    </div>
  );
}
function renderMd(t) {
  const parts = t.split(/(\*\*[^*]+\*\*)/g);
  return <span>{parts.map((p, i) => p.startsWith("**") ? <b key={i}>{p.slice(2, -2)}</b> : p)}</span>;
}

/* ---------------- PORTAL CLIENTE ---------------- */
function Portal() {
  const { navigate, theme, toggleTheme } = useApp();
  const orden = { id: "ORD-2412", prenda: "Traje sastre azul noche", stage: "prueba1", total: 780000, abonado: 500000, entrega: daysFromNow(4) };
  const idx = stageIndex(orden.stage);
  const saldo = orden.total - orden.abonado;
  return (
    <div className="portal">
      <div className="portal-top">
        <div className="brand"><Logo /><div><div className="brand-name serif">Atelys</div><div className="brand-tag">Portal del cliente</div></div></div>
        <div className="portal-top-r">
          <button className="icon-btn" onClick={toggleTheme}>{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button>
          <button className="btn btn-ghost" onClick={() => navigate("dashboard")}><ArrowLeft size={15} /> Volver al panel</button>
        </div>
      </div>
      <div className="portal-body">
        <div className="portal-hello">
          <div className="portal-eyebrow">Bienvenida</div>
          <h1 className="serif portal-h1">Valentina, tu prenda va en camino ✦</h1>
          <p className="portal-p">Sigue el estado de tu {orden.prenda.toLowerCase()} en tiempo real.</p>
        </div>
        <div className="portal-card">
          <div className="pc-head"><div><div className="mono pc-id">{orden.id}</div><div className="pc-prenda serif">{orden.prenda}</div></div><Badge tone="gold">{STAGES[idx].label}</Badge></div>
          <div className="pc-progress">
            <div className="pc-bar"><span style={{ width: `${(idx / (STAGES.length - 1)) * 100}%` }} /></div>
            <div className="pc-steps">
              {["Recibido","Corte","Costura","Prueba","Listo"].map((s, i) => (
                <span key={s} className={`pc-step ${i <= idx / 2.2 ? "done" : ""}`}>{s}</span>
              ))}
            </div>
          </div>
          <div className="pc-facts">
            <div><span>Entrega estimada</span><b>{fDateLong(orden.entrega)}</b></div>
            <div><span>Total</span><b>{COP(orden.total)}</b></div>
            <div><span>Saldo pendiente</span><b className="warn-text">{COP(saldo)}</b></div>
          </div>
          <button className="btn btn-primary full">Pagar saldo con Nequi</button>
        </div>
        <div className="portal-hist">
          <div className="card-title">Historial de prendas</div>
          {[["Vestido de gala verde","Entregado", -40],["Blazer entallado","Entregado", -95]].map(([p,e,d],i)=>(
            <div key={i} className="ph-row"><Shirt size={16} /><div><div className="ph-p">{p}</div><div className="ph-d">Entregado el {fDate(daysFromNow(d))}</div></div><Badge tone="good">{e}</Badge></div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- ROOT ---------------- */
const PAGES = {
  dashboard: Dashboard, agenda: Agenda, ordenes: Ordenes, produccion: Produccion,
  clientes: Clientes, medidas: Medidas, caja: Caja, pagos: Pagos, inventario: Inventario,
  empleados: Empleados, reportes: Reportes, configuracion: Configuracion, asistente: Asistente,
};

export default function App() {
  const [theme, setTheme] = useState("light");
  const [route, setRoute] = useState("dashboard");
  const [orders, setOrders] = useState(() => orders_init());
  const [toasts, setToasts] = useState([]);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [notifs, setNotifs] = useState(notifsSeed);
  const [mobileOpen, setMobileOpen] = useState(false);

  const toast = useCallback((msg, tone = "info") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, msg, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);
  const navigate = useCallback((k) => { setRoute(k); }, []);
  const toggleTheme = useCallback(() => setTheme((t) => (t === "light" ? "dark" : "light")), []);
  const markAllRead = useCallback(() => setNotifs((n) => n.map((x) => ({ ...x, read: true }))), []);

  useEffect(() => {
    const h = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPaletteOpen((o) => !o); } };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const ctx = { theme, toggleTheme, route, navigate, orders, setOrders, toasts, toast, paletteOpen, setPaletteOpen, notifs, markAllRead };
  const Page = PAGES[route];

  return (
    <AppCtx.Provider value={ctx}>
      <StyleSheet />
      <div className="atelys-root" data-theme={theme}>
        {route === "portal" ? <Portal /> : (
          <div className="app-shell">
            <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
            <div className="main">
              <Topbar setMobileOpen={setMobileOpen} />
              <main className="content">{Page ? <Page /> : <Dashboard />}</main>
            </div>
          </div>
        )}
        <CommandPalette />
        <Toasts />
      </div>
    </AppCtx.Provider>
  );
}

function orders_init() { return orders.map((o) => ({ ...o })); }

/* ============================================================
   DESIGN SYSTEM
   ============================================================ */
function StyleSheet() {
  return (
    <style>{`
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;450;500;600;700&display=swap');

.atelys-root{
  --ink:#17161C; --bone:#FAF8F3; --surface:#FFFFFF; --surface-2:#F6F4EF;
  --line:#EAE6DD; --muted:#7C7A85; --text:#1C1B22; --hover:#F1EEE7;
  --gold:#C2A24C; --gold-soft:#F3ECD8; --indigo:#5A4BDA; --indigo-soft:#ECEAFB;
  --good:#2E9E6B; --good-soft:#E4F4EC; --warn:#C98A26; --warn-soft:#FBF0DC;
  --danger:#D0453B; --danger-soft:#FBE7E4; --info:#3B7DD8; --info-soft:#E7F0FC;
  --shadow:0 1px 2px rgba(20,18,25,.04), 0 8px 24px rgba(20,18,25,.06);
  --radius:14px;
  font-family:'Inter',system-ui,sans-serif; color:var(--text);
  -webkit-font-smoothing:antialiased;
}
.atelys-root[data-theme="dark"]{
  --ink:#E9E6DE; --bone:#0F0E13; --surface:#17161D; --surface-2:#1D1C24;
  --line:#2A2833; --muted:#8B8994; --text:#E7E5EC; --hover:#22212B;
  --gold:#D4B563; --gold-soft:#2A2418; --indigo:#8579FF; --indigo-soft:#211F35;
  --good:#3FB985; --good-soft:#14261E; --warn:#D9A34A; --warn-soft:#2A2113;
  --danger:#E56B60; --danger-soft:#2A1614; --info:#5B95E6; --info-soft:#12203A;
  --shadow:0 1px 2px rgba(0,0,0,.3), 0 8px 24px rgba(0,0,0,.35);
}
.atelys-root *{box-sizing:border-box}
.serif{font-family:'Fraunces',Georgia,serif; letter-spacing:-.01em}
.gold-text{color:var(--gold)} .good-text{color:var(--good)} .warn-text{color:var(--warn)}
.danger-text{color:var(--danger)} .muted-text{color:var(--muted)} .mono{font-variant-numeric:tabular-nums; font-feature-settings:"tnum"}
.ta-r{text-align:right} .ta-c{text-align:center}

.app-shell{display:flex; min-height:100vh; background:var(--bone)}
.main{flex:1; min-width:0; display:flex; flex-direction:column}
.content{flex:1; overflow-x:hidden}

/* SIDEBAR */
.sidebar{width:248px; background:var(--surface); border-right:1px solid var(--line); display:flex; flex-direction:column; padding:16px 12px; position:sticky; top:0; height:100vh; flex-shrink:0}
.brand{display:flex; align-items:center; gap:11px; padding:6px 8px 14px; cursor:pointer}
.brand-name{font-size:20px; font-weight:600; line-height:1; color:var(--ink)}
.brand-tag{font-size:11px; color:var(--muted); letter-spacing:.04em; text-transform:uppercase; margin-top:3px}
.ia-cta{display:flex; align-items:center; gap:9px; width:100%; padding:10px 12px; margin:2px 0 14px; border:1px solid var(--line); border-radius:11px; background:linear-gradient(135deg,var(--gold-soft),transparent); color:var(--text); font-size:13.5px; font-weight:500; cursor:pointer; transition:.15s}
.ia-cta:hover{border-color:var(--gold); transform:translateY(-1px)}
.ia-cta span{flex:1; text-align:left}
.nav{flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:14px}
.nav-group-title{font-size:10.5px; text-transform:uppercase; letter-spacing:.07em; color:var(--muted); padding:0 10px 6px; font-weight:600}
.nav-item{display:flex; align-items:center; gap:11px; width:100%; padding:8.5px 11px; border:none; background:none; color:var(--muted); font-size:13.5px; font-weight:450; border-radius:9px; cursor:pointer; transition:.13s; position:relative; font-family:inherit}
.nav-item:hover{background:var(--hover); color:var(--text)}
.nav-item.active{background:var(--surface-2); color:var(--ink); font-weight:550}
.nav-item.active::before{content:""; position:absolute; left:-12px; top:9px; bottom:9px; width:3px; border-radius:2px; background:repeating-linear-gradient(var(--gold),var(--gold) 3px,transparent 3px,transparent 6px)}
.nav-item.active svg{color:var(--gold)}
.portal-link{display:flex; align-items:center; gap:9px; padding:10px 11px; margin-top:10px; border-top:1px dashed var(--line); background:none; border-left:none; border-right:none; border-bottom:none; color:var(--muted); font-size:12.5px; cursor:pointer; font-family:inherit}
.portal-link:hover{color:var(--text)}
.portal-link span{flex:1; text-align:left}

/* TOPBAR */
.topbar{display:flex; align-items:center; gap:16px; padding:12px 24px; background:color-mix(in srgb,var(--bone) 82%,transparent); backdrop-filter:blur(10px); border-bottom:1px solid var(--line); position:sticky; top:0; z-index:20}
.topbar-left{display:flex; align-items:center; gap:8px}
.crumbs{display:flex; align-items:center; gap:6px; font-size:13px}
.crumb-root{color:var(--muted)} .crumb-sep{color:var(--muted)} .crumb-current{font-weight:550; color:var(--text)}
.global-search{flex:1; max-width:420px; display:flex; align-items:center; gap:9px; padding:8px 12px; background:var(--surface); border:1px solid var(--line); border-radius:10px; color:var(--muted); font-size:13px; cursor:pointer; transition:.15s; font-family:inherit}
.global-search:hover{border-color:var(--muted)}
.global-search span{flex:1; text-align:left}
kbd{font-family:inherit; font-size:11px; padding:2px 6px; border:1px solid var(--line); border-radius:5px; background:var(--surface-2); color:var(--muted)}
.topbar-right{display:flex; align-items:center; gap:8px; margin-left:auto}
.icon-btn{display:grid; place-items:center; width:36px; height:36px; border:1px solid transparent; border-radius:9px; background:none; color:var(--muted); cursor:pointer; transition:.13s; position:relative}
.icon-btn:hover{background:var(--hover); color:var(--text)}
.dot{position:absolute; top:8px; right:8px; width:7px; height:7px; border-radius:50%; background:var(--danger); border:2px solid var(--bone)}
.pop-anchor{position:relative}
.user-chip{display:flex; align-items:center; gap:9px; padding:5px 8px 5px 5px; border:1px solid var(--line); border-radius:10px; background:var(--surface); cursor:pointer; font-family:inherit; transition:.13s}
.user-chip:hover{border-color:var(--muted)}
.avatar{display:grid; place-items:center; width:34px; height:34px; border-radius:9px; background:var(--ink); color:var(--bone); font-size:12px; font-weight:600; flex-shrink:0}
.avatar.sm{width:30px; height:30px; font-size:11px; border-radius:8px}
.avatar.xs{width:22px; height:22px; font-size:9px; border-radius:6px}
.avatar.lg{width:52px; height:52px; font-size:16px; border-radius:13px}
.user-name{font-size:13px; font-weight:550; line-height:1.1; text-align:left}
.user-role{font-size:11px; color:var(--muted); text-align:left}
.pop{position:absolute; right:0; top:46px; width:300px; background:var(--surface); border:1px solid var(--line); border-radius:13px; box-shadow:var(--shadow); padding:8px; z-index:40; animation:pop .14s ease}
.pop-user{width:230px}
@keyframes pop{from{opacity:0; transform:translateY(-4px)} to{opacity:1; transform:none}}
.pop-head{display:flex; justify-content:space-between; align-items:center; padding:6px 8px 8px; font-size:13px; font-weight:600}
.link{background:none; border:none; color:var(--indigo); font-size:12px; cursor:pointer; font-family:inherit; font-weight:500}
.notif{display:flex; gap:10px; padding:9px 8px; border-radius:9px; cursor:pointer}
.notif:hover{background:var(--hover)}
.notif.unread{background:var(--surface-2)}
.notif-dot{width:7px; height:7px; border-radius:50%; margin-top:5px; flex-shrink:0}
.notif-info{background:var(--info)} .notif-warn{background:var(--warn)} .notif-good{background:var(--good)}
.notif-txt{font-size:12.5px; line-height:1.35} .notif-time{font-size:11px; color:var(--muted); margin-top:2px}
.pop-item{display:flex; align-items:center; gap:10px; width:100%; padding:9px 10px; border:none; background:none; color:var(--text); font-size:13px; border-radius:8px; cursor:pointer; font-family:inherit}
.pop-item:hover{background:var(--hover)}
.pop-item.danger{color:var(--danger)}
.pop-sep{height:1px; background:var(--line); margin:6px 4px}

/* PAGE */
.page{padding:24px; max-width:1280px; margin:0 auto; display:flex; flex-direction:column; gap:18px}
.page-head{display:flex; justify-content:space-between; align-items:flex-end; gap:16px; flex-wrap:wrap}
.page-title{font-size:26px; font-weight:600; color:var(--ink); line-height:1.1}
.page-sub{font-size:13.5px; color:var(--muted); margin-top:5px}

/* BUTTONS */
.btn{display:inline-flex; align-items:center; gap:7px; padding:9px 15px; border-radius:10px; font-size:13.5px; font-weight:550; border:1px solid transparent; cursor:pointer; font-family:inherit; transition:.14s}
.btn-primary{background:var(--indigo); color:#fff; box-shadow:0 1px 2px rgba(90,75,218,.3)}
.btn-primary:hover{filter:brightness(1.07); transform:translateY(-1px)}
.btn-ghost{background:var(--surface); border-color:var(--line); color:var(--text)}
.btn-ghost:hover{border-color:var(--muted)}
.btn-sm{padding:6px 11px; font-size:12.5px; background:var(--surface); border-color:var(--line); color:var(--text)}
.btn.full{width:100%; justify-content:center}

/* BADGE */
.badge{display:inline-flex; align-items:center; gap:4px; padding:2.5px 9px; border-radius:20px; font-size:11.5px; font-weight:550; line-height:1.4}
.badge-neutral,.badge-muted{background:var(--surface-2); color:var(--muted)}
.badge-gold{background:var(--gold-soft); color:var(--gold)}
.badge-good{background:var(--good-soft); color:var(--good)}
.badge-warn{background:var(--warn-soft); color:var(--warn)}
.badge-danger{background:var(--danger-soft); color:var(--danger)}
.badge-info{background:var(--info-soft); color:var(--info)}

/* CARD */
.card{background:var(--surface); border:1px solid var(--line); border-radius:var(--radius); padding:18px; box-shadow:var(--shadow)}
.card.no-pad{padding:0; overflow:hidden}
.card-head{display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:14px; gap:10px}
.card-head.pad{padding:16px 18px; margin:0}
.card-head.mt{margin-top:20px}
.card-title{font-size:14.5px; font-weight:600; color:var(--ink)}
.card-sub{font-size:12px; color:var(--muted); margin-top:3px}

/* GRIDS */
.grid-kpi{display:grid; grid-template-columns:repeat(5,1fr); gap:14px}
.grid-2{display:grid; grid-template-columns:1fr 1fr; gap:18px}
.grid-3{display:grid; grid-template-columns:repeat(3,1fr); gap:14px}
.grid-medidas{display:grid; grid-template-columns:340px 1fr; gap:18px}
.grid-agenda{display:grid; grid-template-columns:1fr 340px; gap:18px}

/* KPI */
.kpi{background:var(--surface); border:1px solid var(--line); border-radius:var(--radius); padding:16px 17px; box-shadow:var(--shadow)}
.kpi-label{font-size:12px; color:var(--muted); font-weight:500}
.kpi-value{font-size:23px; font-weight:600; color:var(--ink); margin:6px 0 4px; line-height:1}
.kpi-delta{display:inline-flex; align-items:center; gap:3px; font-size:11.5px; font-weight:600}
.kpi-delta.up{color:var(--good)} .kpi-delta.down{color:var(--danger)}

/* CHART EXTRAS */
.pie-legend{display:flex; flex-direction:column; gap:10px; padding-right:12px; min-width:130px}
.legend-row{display:flex; align-items:center; gap:8px; font-size:12.5px; color:var(--muted)}
.legend-row b{margin-left:auto; color:var(--text)}
.legend-dot{width:9px; height:9px; border-radius:3px}

/* FEED */
.feed{display:flex; flex-direction:column; gap:2px}
.feed-row{display:flex; gap:11px; padding:8px 4px; border-bottom:1px dashed var(--line)}
.feed-row:last-child{border-bottom:none}
.feed-ico{display:grid; place-items:center; width:28px; height:28px; border-radius:8px; flex-shrink:0}
.feed-info{background:var(--info-soft); color:var(--info)} .feed-good{background:var(--good-soft); color:var(--good)}
.feed-warn{background:var(--warn-soft); color:var(--warn)} .feed-gold{background:var(--gold-soft); color:var(--gold)}
.feed-t{font-size:13px; font-weight:500} .feed-w{font-size:11.5px; color:var(--muted); margin-top:1px}

/* RANK */
.rank-row-wrap{display:grid; grid-template-columns:repeat(4,1fr); gap:12px}
.mini-rank{display:flex; align-items:center; gap:10px; padding:10px; border:1px solid var(--line); border-radius:11px}
.rank-badge{display:grid; place-items:center; width:22px; height:22px; border-radius:7px; font-size:11px; font-weight:700; background:var(--surface-2); color:var(--muted); flex-shrink:0}
.rank-badge.r0{background:var(--gold); color:#fff} .rank-badge.r1{background:#B8B2A4; color:#fff} .rank-badge.r2{background:#C58E5C; color:#fff}
.mini-rank-info{flex:1; min-width:0}
.mr-name{font-size:12.5px; font-weight:550; white-space:nowrap; overflow:hidden; text-overflow:ellipsis}
.mr-role{font-size:11px; color:var(--muted)}
.mr-num{font-size:18px; font-weight:600; color:var(--ink)}

/* TOOLBAR / TABLE */
.toolbar{display:flex; align-items:center; gap:12px; flex-wrap:wrap}
.toolbar.in-card{padding:14px 16px 0}
.search-inline{display:flex; align-items:center; gap:8px; padding:8px 12px; background:var(--surface); border:1px solid var(--line); border-radius:10px; flex:1; min-width:220px; max-width:380px; color:var(--muted)}
.search-inline input{border:none; background:none; outline:none; font-size:13px; color:var(--text); width:100%; font-family:inherit}
.seg{display:flex; gap:4px; background:var(--surface); border:1px solid var(--line); border-radius:10px; padding:3px; flex-wrap:wrap; align-items:center}
.seg-btn{padding:6px 12px; border:none; background:none; color:var(--muted); font-size:12.5px; font-weight:500; border-radius:7px; cursor:pointer; font-family:inherit; transition:.12s}
.seg-btn:hover{color:var(--text)}
.seg-btn.on{background:var(--surface-2); color:var(--ink)}
.select-wrap{display:flex; align-items:center; gap:6px; padding:0 8px; color:var(--muted)}
.select-wrap select{border:none; background:none; font-size:12.5px; color:var(--text); font-family:inherit; outline:none; cursor:pointer}
.table{width:100%; border-collapse:collapse; font-size:13px}
.table thead th{text-align:left; font-size:11px; text-transform:uppercase; letter-spacing:.05em; color:var(--muted); font-weight:600; padding:12px 16px; border-bottom:1px solid var(--line); background:var(--surface-2)}
.table tbody td{padding:12px 16px; border-bottom:1px solid var(--line); vertical-align:middle}
.table tbody tr:last-child td{border-bottom:none}
.row-click{cursor:pointer; transition:.1s}
.row-click:hover{background:var(--hover)}
.late{color:var(--danger); font-weight:550}
.cell-user{display:flex; align-items:center; gap:10px}
.cu-name{font-weight:550; font-size:13px} .cu-id{font-size:11px; color:var(--muted)}
.cu-sub{font-size:12px}

/* STOCK */
.stock-cell{display:flex; flex-direction:column; gap:5px; min-width:110px}
.stock-num{font-size:12.5px; font-weight:550} .stock-num em{color:var(--muted); font-style:normal; font-size:11px}
.stock-bar{height:5px; background:var(--surface-2); border-radius:3px; overflow:hidden}
.stock-bar span{display:block; height:100%; background:var(--good); border-radius:3px}
.stock-bar span.low{background:var(--danger)}
.alert-bar{display:flex; align-items:center; gap:11px; padding:12px 16px; background:var(--warn-soft); border:1px solid var(--warn); border-radius:12px; color:var(--warn); font-size:13px}
.alert-bar span{flex:1} .alert-bar b{color:var(--warn)}

/* STAT */
.card.stat{padding:16px 18px}
.stat-l{font-size:12px; color:var(--muted); font-weight:500}
.stat-v{font-size:22px; font-weight:600; margin-top:6px; color:var(--ink)}

/* EMPTY / SKELETON */
.empty{display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px; padding:48px 20px; text-align:center}
.empty-ico{display:grid; place-items:center; width:48px; height:48px; border-radius:13px; background:var(--surface-2); color:var(--muted)}
.empty-title{font-size:14px; font-weight:600; color:var(--text)}
.empty-sub{font-size:12.5px; color:var(--muted)}
.skeleton{background:linear-gradient(90deg,var(--surface-2) 25%,var(--hover) 50%,var(--surface-2) 75%); background-size:200% 100%; border-radius:var(--radius); animation:shimmer 1.4s infinite}
@keyframes shimmer{0%{background-position:200% 0} 100%{background-position:-200% 0}}

/* KANBAN */
.kanban{display:flex; gap:12px; overflow-x:auto; padding-bottom:12px}
.kcol{flex:0 0 236px; background:var(--surface-2); border:1px solid var(--line); border-radius:13px; padding:10px; transition:.13s; min-height:200px}
.kcol.kover{border-color:var(--gold); background:var(--gold-soft)}
.kcol-head{display:flex; align-items:center; gap:8px; padding:4px 6px 10px}
.kdot{width:8px; height:8px; border-radius:50%}
.k-good{background:var(--good)} .k-info{background:var(--info)} .k-gold{background:var(--gold)} .k-muted{background:var(--muted)}
.kcol-title{font-size:12.5px; font-weight:600; flex:1}
.kcol-count{font-size:11px; color:var(--muted); background:var(--surface); padding:1px 8px; border-radius:20px; border:1px solid var(--line)}
.kcol-body{display:flex; flex-direction:column; gap:8px; min-height:40px}
.kempty{text-align:center; font-size:11.5px; color:var(--muted); padding:14px; border:1px dashed var(--line); border-radius:9px}
.kcard{background:var(--surface); border:1px solid var(--line); border-radius:11px; padding:11px; cursor:grab; box-shadow:var(--shadow); transition:.12s}
.kcard:hover{border-color:var(--muted); transform:translateY(-1px)}
.kcard:active{cursor:grabbing}
.kcard-top{display:flex; justify-content:space-between; align-items:center; margin-bottom:7px}
.kcard-id{font-size:10.5px; color:var(--muted); font-variant-numeric:tabular-nums}
.kcard-prenda{font-size:13px; font-weight:600; color:var(--ink)}
.kcard-cliente{font-size:11.5px; color:var(--muted); margin-top:1px}
.kcard-foot{display:flex; align-items:center; justify-content:space-between; margin-top:9px}
.kcard-date{display:flex; align-items:center; gap:3px; font-size:11px; color:var(--muted)}
.kcard-date.late{color:var(--danger); font-weight:600}

/* DRAWER / DIALOG / OVERLAY */
.overlay{position:fixed; inset:0; background:rgba(15,14,19,.42); z-index:50; display:flex; justify-content:flex-end; animation:fade .15s}
.overlay.center{align-items:center; justify-content:center}
@keyframes fade{from{opacity:0} to{opacity:1}}
.drawer{background:var(--surface); height:100%; border-left:1px solid var(--line); overflow-y:auto; animation:slidein .2s ease; max-width:92vw}
@keyframes slidein{from{transform:translateX(24px); opacity:.6} to{transform:none; opacity:1}}
.drawer-head{display:flex; justify-content:space-between; align-items:center; padding:18px 20px; border-bottom:1px solid var(--line); position:sticky; top:0; background:var(--surface); z-index:2}
.drawer-head h3{font-size:17px; font-weight:600}
.drawer-body{padding:20px}
.dialog{background:var(--surface); border:1px solid var(--line); border-radius:16px; width:520px; max-width:94vw; box-shadow:var(--shadow); animation:pop .16s ease; max-height:90vh; overflow:hidden; display:flex; flex-direction:column}
.dialog-body{padding:20px; overflow-y:auto}
.dialog-foot{display:flex; justify-content:flex-end; gap:10px; padding:14px 20px; border-top:1px solid var(--line)}

/* FORM */
.form-grid{display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:6px}
.field{display:flex; flex-direction:column; gap:6px}
.field span{font-size:12px; font-weight:550; color:var(--text)}
.field input,.field select,.full-select{padding:9px 11px; border:1px solid var(--line); border-radius:9px; background:var(--surface); color:var(--text); font-size:13px; font-family:inherit; outline:none; transition:.13s; width:100%}
.field input:focus,.field select:focus{border-color:var(--indigo); box-shadow:0 0 0 3px var(--indigo-soft)}
.field em{font-size:11px; color:var(--danger); font-style:normal}
.field-err input,.field-err select{border-color:var(--danger)}
.full-select{margin-bottom:14px}

/* ORDER DETAIL */
.od-top{display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:16px}
.od-prenda{font-size:19px; font-weight:600} .od-cli{font-size:13px; color:var(--muted); margin-top:2px}
.od-facts{display:grid; grid-template-columns:1fr 1fr; gap:12px; padding:14px; background:var(--surface-2); border-radius:12px; margin-bottom:18px}
.od-facts span{font-size:11px; color:var(--muted); display:block} .od-facts b{font-size:13.5px}
.od-section-title{font-size:12px; font-weight:600; text-transform:uppercase; letter-spacing:.05em; color:var(--muted); margin:16px 0 12px}
.od-timeline{display:flex; flex-direction:column; gap:0}
.tl-step{display:flex; align-items:center; gap:11px; padding:5px 0; position:relative}
.tl-step::before{content:""; position:absolute; left:5px; top:16px; bottom:-6px; width:2px; background:var(--line)}
.tl-step:last-child::before{display:none}
.tl-dot{width:12px; height:12px; border-radius:50%; border:2px solid var(--line); background:var(--surface); z-index:1}
.tl-step.done .tl-dot{background:var(--gold); border-color:var(--gold)}
.tl-step.current .tl-dot{background:var(--indigo); border-color:var(--indigo); box-shadow:0 0 0 4px var(--indigo-soft)}
.tl-label{font-size:12.5px; color:var(--muted)}
.tl-step.done .tl-label,.tl-step.current .tl-label{color:var(--text); font-weight:500}
.od-photos{display:flex; gap:10px}
.od-photo{width:72px; height:72px; border-radius:11px; background:var(--surface-2); border:1px dashed var(--line); display:grid; place-items:center; color:var(--muted)}
.od-note{margin-top:16px; padding:12px 14px; background:var(--surface-2); border-radius:11px; font-size:12.5px; line-height:1.5; color:var(--muted)}
.od-note b{color:var(--text)}

/* CLIENTE DETAIL */
.cd-hero{display:flex; align-items:center; gap:14px; margin-bottom:16px}
.cd-name{font-size:19px; font-weight:600}
.cd-meta{font-size:12.5px; color:var(--muted); margin-top:3px; display:flex; align-items:center; gap:6px}
.cd-quick{display:grid; grid-template-columns:repeat(3,1fr); gap:10px; padding:14px; background:var(--surface-2); border-radius:12px; margin-bottom:16px}
.cd-quick span{font-size:11px; color:var(--muted); display:block} .cd-quick b{font-size:14px}
.tabs{display:flex; gap:4px; border-bottom:1px solid var(--line); margin-bottom:16px}
.tabs.big{margin-bottom:18px}
.tab{padding:9px 13px; border:none; background:none; color:var(--muted); font-size:13px; font-weight:500; cursor:pointer; font-family:inherit; border-bottom:2px solid transparent; margin-bottom:-1px; transition:.12s}
.tab:hover{color:var(--text)}
.tab.on{color:var(--ink); border-bottom-color:var(--gold); font-weight:600}
.cd-list{display:flex; flex-direction:column; gap:2px}
.cd-row{display:flex; align-items:center; gap:11px; padding:10px 4px; font-size:13px; color:var(--text); border-bottom:1px dashed var(--line)}
.cd-row svg{color:var(--muted)}
.cd-orders{display:flex; flex-direction:column; gap:8px}
.cd-order{display:flex; justify-content:space-between; align-items:center; padding:12px 14px; border:1px solid var(--line); border-radius:11px}
.cd-oid{font-size:11px; color:var(--muted)} .cd-opr{font-size:13px; font-weight:550}
.cd-timeline{display:flex; flex-direction:column}
.ctl-row{display:flex; gap:12px; padding:0 0 16px; position:relative}
.ctl-row::before{content:""; position:absolute; left:5px; top:14px; bottom:0; width:2px; background:var(--line)}
.ctl-row:last-child::before{display:none}
.ctl-dot{width:12px; height:12px; border-radius:50%; background:var(--gold); flex-shrink:0; margin-top:2px; z-index:1}
.ctl-t{font-size:13px; font-weight:550} .ctl-w{font-size:11.5px; color:var(--muted); margin-top:2px}

/* MEDIDAS */
.med-grid{display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:14px}
.med-grid.big{grid-template-columns:repeat(4,1fr)}
.med-cell{padding:12px; background:var(--surface-2); border-radius:11px; border:1px solid var(--line)}
.med-cell.edit{cursor:pointer; transition:.12s} .med-cell.edit:hover{border-color:var(--gold)}
.med-k{font-size:11px; color:var(--muted); font-weight:500}
.med-v{font-size:22px; font-weight:600; color:var(--ink); margin-top:4px} .med-v em{font-size:12px; color:var(--muted); font-style:normal; margin-left:2px}
.med-persona{display:flex; align-items:center; gap:12px; margin:16px 0}
.body-figure{border:1px dashed var(--line); border-radius:13px; padding:16px; display:flex; flex-direction:column; align-items:center; gap:10px}
.figure-svg{width:120px; height:200px}
.figure-svg circle{fill:none; stroke:var(--muted); stroke-width:2}
.figure-svg path{stroke:var(--muted); stroke-width:2; fill:none; stroke-linecap:round}
.figure-svg .mnode{fill:var(--gold); stroke:var(--gold)}
.figure-tip{font-size:11px; color:var(--muted)}
.full{width:100%; justify-content:center}

/* AGENDA */
.cal-week{display:grid; grid-template-columns:repeat(7,1fr); gap:4px; margin-bottom:8px}
.cal-week span{text-align:center; font-size:11px; color:var(--muted); font-weight:600}
.cal-grid{display:grid; grid-template-columns:repeat(7,1fr); gap:4px}
.cal-cell{aspect-ratio:1; border:1px solid var(--line); border-radius:9px; background:var(--surface); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:3px; cursor:pointer; font-family:inherit; transition:.1s; position:relative}
.cal-cell:hover:not(.blank){border-color:var(--muted)}
.cal-cell.blank{border:none; background:none; cursor:default}
.cal-cell.today{border-color:var(--gold)}
.cal-cell.on{background:var(--indigo); border-color:var(--indigo)}
.cal-cell.on .cal-num{color:#fff}
.cal-num{font-size:12.5px; color:var(--text); font-weight:500}
.cal-dots{display:flex; gap:2px}
.cal-dot{width:4px; height:4px; border-radius:50%}
.cal-info{background:var(--info)} .cal-good{background:var(--good)} .cal-gold{background:var(--gold)} .cal-warn{background:var(--warn)}
.agenda-ev{display:flex; align-items:center; gap:10px; padding:11px 4px; border-bottom:1px dashed var(--line)}
.ev-hour{font-size:12px; font-weight:600; color:var(--muted); width:44px}
.ev-bar{width:3px; align-self:stretch; border-radius:2px}
.ev-info{background:var(--info)} .ev-good{background:var(--good)} .ev-gold{background:var(--gold)} .ev-warn{background:var(--warn)}
.ev-txt{font-size:13px; font-weight:500}

/* EMPLEADOS */
.emp-grid{display:grid; grid-template-columns:repeat(3,1fr); gap:14px}
.emp-card{padding:16px}
.emp-top{display:flex; align-items:center; gap:12px; margin-bottom:14px}
.emp-info{flex:1; min-width:0} .emp-name{font-size:15px; font-weight:600} .emp-role{font-size:12px; color:var(--muted)}
.emp-stats{display:grid; grid-template-columns:repeat(3,1fr); gap:8px; margin-bottom:12px}
.emp-stats span{font-size:10.5px; color:var(--muted); display:block} .emp-stats b{font-size:16px; color:var(--ink)}
.emp-eff{display:flex; align-items:center; gap:9px}
.emp-eff-bar{flex:1; height:6px; background:var(--surface-2); border-radius:3px; overflow:hidden}
.emp-eff-bar span{display:block; height:100%; background:linear-gradient(90deg,var(--indigo),var(--gold)); border-radius:3px}
.emp-eff-n{font-size:12px; font-weight:600; color:var(--gold)}

/* ROLES */
.role-card{text-align:left}
.role-ico{color:var(--gold); margin-bottom:10px}
.role-name{font-size:16px; font-weight:600} .role-desc{font-size:12.5px; color:var(--muted); margin:3px 0 12px}
.role-perms{display:flex; flex-wrap:wrap; gap:6px}
.perm{font-size:11px; padding:3px 9px; border-radius:20px; background:var(--surface-2); color:var(--muted)}
.perm.on{background:var(--good-soft); color:var(--good)}

/* IA */
.ia-page{max-width:820px}
.ia-shell{display:flex; flex-direction:column; gap:14px; height:calc(100vh - 200px); min-height:440px}
.ia-thread{flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:16px; padding:4px}
.ia-msg{display:flex; gap:10px; max-width:82%}
.ia-msg.user{align-self:flex-end; flex-direction:row-reverse}
.ia-ava{display:grid; place-items:center; width:30px; height:30px; border-radius:9px; background:var(--gold-soft); color:var(--gold); flex-shrink:0}
.ia-bubble{padding:12px 15px; border-radius:14px; font-size:13.5px; line-height:1.55; background:var(--surface); border:1px solid var(--line)}
.ia-msg.user .ia-bubble{background:var(--indigo); color:#fff; border-color:var(--indigo)}
.ia-bubble b{color:inherit; font-weight:650}
.dots{display:inline-flex; gap:4px} .dots i{width:6px; height:6px; border-radius:50%; background:var(--muted); animation:blink 1.2s infinite}
.dots i:nth-child(2){animation-delay:.2s} .dots i:nth-child(3){animation-delay:.4s}
@keyframes blink{0%,60%,100%{opacity:.3} 30%{opacity:1}}
.ia-suggest{display:flex; gap:8px; flex-wrap:wrap}
.chip{padding:8px 13px; border:1px solid var(--line); border-radius:20px; background:var(--surface); color:var(--text); font-size:12.5px; cursor:pointer; font-family:inherit; transition:.12s}
.chip:hover{border-color:var(--gold); color:var(--gold)}
.ia-input{display:flex; gap:10px}
.ia-input input{flex:1; padding:12px 15px; border:1px solid var(--line); border-radius:12px; background:var(--surface); color:var(--text); font-size:13.5px; outline:none; font-family:inherit}
.ia-input input:focus{border-color:var(--indigo); box-shadow:0 0 0 3px var(--indigo-soft)}

/* PALETTE */
.palette{width:560px; max-width:92vw; background:var(--surface); border:1px solid var(--line); border-radius:16px; box-shadow:var(--shadow); overflow:hidden; animation:pop .15s; margin-top:-8vh}
.palette-input{display:flex; align-items:center; gap:11px; padding:16px 18px; border-bottom:1px solid var(--line); color:var(--muted)}
.palette-input input{flex:1; border:none; background:none; outline:none; font-size:15px; color:var(--text); font-family:inherit}
.palette-list{max-height:340px; overflow-y:auto; padding:8px}
.palette-item{display:flex; align-items:center; gap:11px; width:100%; padding:10px 12px; border:none; background:none; border-radius:9px; cursor:pointer; font-family:inherit; font-size:13.5px; color:var(--text); text-align:left}
.palette-item:hover{background:var(--hover)}
.palette-type{font-size:10.5px; text-transform:uppercase; letter-spacing:.05em; color:var(--muted); background:var(--surface-2); padding:2px 7px; border-radius:6px; font-weight:600}
.palette-arrow{margin-left:auto; color:var(--muted)}
.palette-empty{padding:24px; text-align:center; color:var(--muted); font-size:13px}

/* TOASTS */
.toast-wrap{position:fixed; bottom:22px; right:22px; z-index:80; display:flex; flex-direction:column; gap:9px}
.toast{display:flex; align-items:center; gap:9px; padding:11px 15px; border-radius:11px; background:var(--ink); color:var(--bone); font-size:13px; font-weight:500; box-shadow:var(--shadow); animation:toastin .22s ease}
.toast-good svg{color:#5fd39c} .toast-warn svg{color:#f0b656} .toast-info svg{color:#8aa8f0}
@keyframes toastin{from{transform:translateY(10px); opacity:0} to{transform:none; opacity:1}}

/* PORTAL */
.portal{min-height:100vh; background:var(--bone)}
.portal-top{display:flex; justify-content:space-between; align-items:center; padding:16px 32px; border-bottom:1px solid var(--line); background:var(--surface)}
.portal-top-r{display:flex; align-items:center; gap:10px}
.portal-body{max-width:640px; margin:0 auto; padding:44px 24px; display:flex; flex-direction:column; gap:24px}
.portal-hello{text-align:center}
.portal-eyebrow{font-size:12px; text-transform:uppercase; letter-spacing:.12em; color:var(--gold); font-weight:600}
.portal-h1{font-size:30px; font-weight:600; color:var(--ink); margin:8px 0 6px; line-height:1.15}
.portal-p{font-size:14px; color:var(--muted)}
.portal-card{background:var(--surface); border:1px solid var(--line); border-radius:18px; padding:24px; box-shadow:var(--shadow)}
.pc-head{display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:22px}
.pc-id{font-size:11px; color:var(--muted)} .pc-prenda{font-size:18px; font-weight:600; margin-top:2px}
.pc-progress{margin-bottom:22px}
.pc-bar{height:7px; background:var(--surface-2); border-radius:4px; overflow:hidden; margin-bottom:10px}
.pc-bar span{display:block; height:100%; background:linear-gradient(90deg,var(--indigo),var(--gold)); border-radius:4px; transition:width .5s}
.pc-steps{display:flex; justify-content:space-between}
.pc-step{font-size:11px; color:var(--muted)} .pc-step.done{color:var(--gold); font-weight:600}
.pc-facts{display:grid; grid-template-columns:repeat(3,1fr); gap:12px; padding:16px; background:var(--surface-2); border-radius:13px; margin-bottom:18px}
.pc-facts span{font-size:11px; color:var(--muted); display:block} .pc-facts b{font-size:13.5px}
.portal-hist{background:var(--surface); border:1px solid var(--line); border-radius:16px; padding:20px}
.portal-hist .card-title{margin-bottom:12px}
.ph-row{display:flex; align-items:center; gap:12px; padding:11px 0; border-bottom:1px dashed var(--line)}
.ph-row:last-child{border-bottom:none} .ph-row svg{color:var(--muted)}
.ph-p{font-size:13.5px; font-weight:550} .ph-d{font-size:11.5px; color:var(--muted); margin-top:1px}
.ph-row .badge{margin-left:auto}

/* RESPONSIVE */
.only-mobile{display:none} .scrim{display:none}
@media(max-width:1080px){
  .grid-kpi{grid-template-columns:repeat(2,1fr)} .grid-2,.grid-3,.grid-medidas,.grid-agenda{grid-template-columns:1fr}
  .rank-row-wrap{grid-template-columns:1fr 1fr} .emp-grid{grid-template-columns:1fr 1fr}
}
@media(max-width:760px){
  .sidebar{position:fixed; z-index:60; transform:translateX(-100%); transition:transform .22s; box-shadow:var(--shadow)}
  .sidebar.open{transform:none}
  .scrim{display:block; position:fixed; inset:0; background:rgba(0,0,0,.4); z-index:55}
  .only-mobile{display:grid} .only-desktop{display:none}
  .global-search{display:none}
  .emp-grid,.rank-row-wrap,.grid-kpi{grid-template-columns:1fr}
  .form-grid{grid-template-columns:1fr} .page{padding:16px}
  .topbar{padding:12px 16px}
}
`}</style>
  );
}
