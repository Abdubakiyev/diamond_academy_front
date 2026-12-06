"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Gem,
  Headphones,
  Lightbulb,
  ListChecks,
  Menu,
  Mic,
  Pencil,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Timer,
  Trophy,
  TrendingUp,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";

/* ============================================================================
   DIAMOND ACADEMY — bosh sahifa ( "/" )
   Tailwind + lucide-react. Animatsiya keyframe'lari globals.css da (dh-keyframes.css).
   3D: haqiqiy hajmli olmos (CSS 3D), sichqoncha/scroll parallaksi, shisha kartalar.
   Yangi: Practice test bo'limi (interaktiv mini-test), bento imkoniyatlar,
   CEFR shkala, FAQ, scroll progress, mobil pastki CTA.
   ============================================================================ */

/* ───────────── Auth: token + role (localStorage) ─────────────
   token yo'q   -> "Ro'yxatdan o'tish"  (/register)
   token bor:
     ADMIN      -> /diamond-academy/admin           ("Admin panelga o'tish")
     TEACHER    -> /diamond-academy/admin/groups    ("Guruhlar jadvaliga o'tish")
     USER       -> /home                            ("Testni boshlash")          */
type Role = "ADMIN" | "TEACHER" | "USER";

const USER_CHANGE_EVENT = "user-change"; // Header chiqishda shu hodisani yuboradi

const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  window.addEventListener(USER_CHANGE_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(USER_CHANGE_EVENT, cb);
  };
};

/** localStorage'dagi rolni o'qiydi: avval "user_role", bo'lmasa "user" JSON ichidan */
function readStoredRole(): string {
  const direct = localStorage.getItem("user_role");
  if (direct) return direct;
  try {
    const user = JSON.parse(localStorage.getItem("user") ?? "null") as { role?: string } | null;
    return user?.role ?? "";
  } catch {
    return "";
  }
}

// Token yo'q bo'lsa null qaytadi
function getRole(): Role | null {
  const token = localStorage.getItem("access_token");
  if (!token) return null;
  // "ADMIN", "admin", '"ADMIN"' ko'rinishlarining hammasini qabul qiladi
  const role = readStoredRole().toUpperCase();
  if (role.includes("ADMIN")) return "ADMIN";
  if (role.includes("TEACHER")) return "TEACHER";
  return "USER";
}

function useAuthRole(): Role | null {
  return useSyncExternalStore<Role | null>(subscribe, getRole, () => null);
}

const REGISTER_CTA = { href: "/register", text: "Ro‘yxatdan o‘tish" };

const CTA: Record<Role, { href: string; text: string }> = {
  ADMIN: { href: "/diamond-academy/admin", text: "Admin panelga o‘tish" },
  TEACHER: { href: "/diamond-academy/admin/groups", text: "Guruhlar jadvaliga o‘tish" },
  USER: { href: "/home", text: "Testni boshlash" },
};

/** Practice testlar ro'yxati sahifasi (foydalanuvchi uchun testlar) */
const PRACTICE_HREF = "/practice";

/* ───────────── Reklamalar (Advertisement) ─────────────
   MUHIM: endpoint manzilini o'zingizning backend yo'lingizga moslang.
   Javob: Advertisement[]  yoki  { data: Advertisement[] }                 */
type Ad = {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  mediaType: "IMAGE" | "VIDEO" | null;
  isActive?: boolean;
};

const API = process.env.NEXT_PUBLIC_API_URL ?? "";
const ADS_ENDPOINT = `${API}/advertisement/active`; // <-- moslang

async function fetchActiveAds(): Promise<Ad[]> {
  try {
    const res = await fetch(ADS_ENDPOINT);
    if (!res.ok) return [];
    const json = await res.json();
    const list = Array.isArray(json) ? json : json?.data;
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

/* 3D olmos, shisha kartalar va soya uchun stillar */
const DH3_CSS = `/* ===== 3D olmos ===== */
.dh3-scene{perspective:1100px;perspective-origin:50% 38%}
.dh3-tilt{transform-style:preserve-3d;transform:rotateX(calc(-24deg + var(--py,0) * -14deg)) rotateY(calc(var(--px,0) * 28deg));transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.dh3-spin{position:relative;width:0;height:0;transform-style:preserve-3d;animation:dh3-spin 16s linear infinite}
.dh3-f{position:absolute;left:50%;top:50%;transform-style:flat;animation:dh3-lit 16s linear infinite;will-change:filter}
.dh3-f>i{position:absolute;inset:0;display:block}
.dh3-crown{backface-visibility:hidden}
.dh3-pav{backface-visibility:visible}
.dh3-girdle{backface-visibility:hidden;background:linear-gradient(180deg,#e9e5ff,#8b8fe8 55%,#5b4bc4);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.55)}
.dh3-table{background:radial-gradient(circle at 34% 28%,rgba(255,255,255,.98),rgba(207,232,255,.9) 38%,rgba(150,160,255,.85) 100%),repeating-conic-gradient(from 22.5deg,rgba(255,255,255,.35) 0 22.5deg,rgba(120,130,255,.25) 22.5deg 45deg);background-blend-mode:normal,overlay;box-shadow:inset 0 0 40px rgba(255,255,255,.55);backface-visibility:visible}
/* uchburchak ranglari: yoritilgan tomondan soyaga */
.dh3-a{background:linear-gradient(170deg,#eaf6ff 0%,#a9d4ff 40%,#6c8cf0 100%)}
.dh3-b{background:linear-gradient(170deg,#c9d7ff 0%,#8f9bf5 55%,#5b5bd6 100%)}
.dh3-c{background:linear-gradient(170deg,#e6d6ff 0%,#a98bff 50%,#6d28d9 100%)}
.dh3-d{background:linear-gradient(170deg,#a5e8ff 0%,#5aa9ff 55%,#3b3bc4 100%)}
.dh3-e{background:linear-gradient(170deg,#7c8cf0 0%,#4a38b8 60%,#241a73 100%)}
.dh3-g{background:linear-gradient(170deg,#e0f7ff 0%,#9bd2ff 45%,#6d5be0 100%)}
.dh3-glint{position:absolute;pointer-events:none;animation:dh3-tw 3.6s ease-in-out infinite;opacity:0;filter:drop-shadow(0 0 8px rgba(186,230,253,.95))}
.dh3-rays{animation:dh3-rot 40s linear infinite}
.dh3-float{animation:dh3-float 7s ease-in-out infinite}
.dh3-grain{background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .75 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}
.dh3-card{box-shadow:var(--shx,0px) var(--shy,18px) 50px -22px rgba(0,0,0,.75),inset 0 1px 0 rgba(255,255,255,.14),inset 0 -1px 0 rgba(255,255,255,.03)}
@keyframes dh3-spin{to{transform:rotateY(360deg)}}
@keyframes dh3-lit{0%{filter:brightness(1.3) saturate(1.1)}25%{filter:brightness(1)}50%{filter:brightness(.62) saturate(.95)}75%{filter:brightness(1)}100%{filter:brightness(1.3) saturate(1.1)}}
@keyframes dh3-tw{0%,100%{opacity:0;transform:scale(.3) rotate(0deg)}50%{opacity:1;transform:scale(1) rotate(45deg)}}
@keyframes dh3-rot{to{transform:rotate(360deg)}}
@keyframes dh3-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
@media (prefers-reduced-motion:reduce){.dh3-spin,.dh3-f,.dh3-glint,.dh3-rays,.dh3-float{animation:none!important}.dh3-glint{opacity:.8}}
`;

/* ───────────── Ma'lumotlar ───────────── */
const MARQUEE = [
  "Listening",
  "Reading",
  "Writing",
  "Speaking",
  "Practice testlar",
  "AI tekshiruv",
  "Video darslar",
  "Vazifalar",
  "Multilevel mock",
  "CEFR B1 · B2 · C1",
];

type Feature = { icon: LucideIcon; title: string; text: string; wide?: boolean; tag?: string };

const FEATURES: Feature[] = [
  {
    icon: Headphones,
    title: "To‘liq Multilevel mock",
    text: "Haqiqiy imtihondagi kabi 4 bo‘lim: bo‘limlar bo‘yicha taymer, audio va avtomatik topshirish. Natija 0–75 ball va CEFR darajasi ko‘rinishida.",
    wide: true,
    tag: "Asosiy",
  },
  {
    icon: Target,
    title: "Practice testlar",
    text: "Bitta bo‘limni tanlab, vaqt chegarasiz mashq qiling: audioni to‘xtating, qayta eshiting, xatolaringizni ko‘ring.",
    tag: "Yangi",
  },
  { icon: Pencil, title: "AI Writing tekshiruvi", text: "Yozma ishingiz mezonlar bo‘yicha tahlil qilinadi: ball, xatolar va aniq maslahatlar." },
  { icon: Mic, title: "AI Speaking tekshiruvi", text: "Javobingiz yoziladi va matnga o‘giriladi. Ravonlik, lug‘at va grammatika bo‘yicha baho oling." },
  {
    icon: Play,
    title: "Video darslar va vazifalar",
    text: "Dars videosi, konspekt va materiallar bir joyda. Vazifani rasm yoki matn bilan yuboring — o‘qituvchi baho va izoh qoldiradi.",
  },
];

const SKILLS: { icon: LucideIcon; name: string; meta: string; note: string }[] = [
  { icon: Headphones, name: "Listening", meta: "6 part · 35 savol", note: "Audio bo‘yicha test, moslashtirish va xarita topshiriqlari" },
  { icon: BookOpen, name: "Reading", meta: "5 part · 35 savol", note: "Matnlar, sarlavha tanlash, True/False va bo‘sh joylarni to‘ldirish" },
  { icon: Pencil, name: "Writing", meta: "2 ta topshiriq", note: "Xat va esse. AI mezonlar bo‘yicha baholaydi" },
  { icon: Mic, name: "Speaking", meta: "3 qism", note: "Suhbat, rasm tavsifi va munozara. Har bir qismga vaqt belgilangan" },
];

const STEPS = [
  { t: "Ro‘yxatdan o‘ting", d: "Telefon raqamingiz va parol bilan bir daqiqada akkaunt oching." },
  { t: "Testni tanlang", d: "To‘liq Multilevel yoki alohida bo‘lim (practice) testini boshlang." },
  { t: "Topshiring", d: "Mockda taymer ishlaydi, practice'da vaqt chegarasi yo‘q. Javoblaringiz avtomatik saqlanadi." },
  { t: "Natija va maslahat", d: "Har bir bo‘lim bo‘yicha ball, daraja va yaxshilash yo‘llari." },
];

const STATS = [
  { n: 4, s: "", l: "Skill: Listening, Reading, Writing, Speaking" },
  { n: 75, s: "", l: "Har bir bo‘limdagi maksimal ball" },
  { n: 24, s: "/7", l: "Istalgan vaqtda test topshirish" },
  { n: 3, s: " daraja", l: "B1, B2 va C1 darajalari" },
];

const SPARKS: [number, number, number][] = [
  [8, 18, 0], [18, 70, 1.2], [30, 36, 2.1], [44, 86, 0.6], [56, 12, 1.7],
  [66, 58, 2.6], [78, 26, 0.3], [88, 78, 1.1], [14, 92, 2.3], [92, 8, 1.9],
];

const NAV = [
  { href: "#imkoniyatlar", label: "Imkoniyatlar" },
  { href: "#practice", label: "Practice test" },
  { href: "#multilevel", label: "Multilevel" },
  { href: "#narx", label: "Narx" },
  { href: "#savollar", label: "Savollar" },
];

/* ── Practice test: bo'limlar ── */
const PRACTICE_TABS: {
  skill: string;
  icon: LucideIcon;
  lead: string;
  points: string[];
}[] = [
  {
    skill: "Listening",
    icon: Headphones,
    lead: "Audio sizning ixtiyoringizda: to‘xtating, ortga qaytaring, sekinlashtiring va xohlagancha qayta eshiting.",
    points: ["To‘xtatish va ±10 soniya o‘tkazish", "Tezlik 0.75x dan 1.5x gacha", "Cheksiz qayta eshitish"],
  },
  {
    skill: "Reading",
    icon: BookOpen,
    lead: "Matnlar ustida shoshilmasdan ishlang: o‘qish va javobni topish ko‘nikmasini vaqt bosimisiz mashq qiling.",
    points: ["Sarlavha va matnlarni moslashtirish", "True / False / Not Given", "Istalgan payt yakunlash"],
  },
  {
    skill: "Writing",
    icon: Pencil,
    lead: "Yozma topshiriqni taymersiz yozing — sun’iy intellekt mezonlar bo‘yicha baholaydi.",
    points: ["Xat va esse topshiriqlari", "Mezonlar bo‘yicha ball", "Xatolar va aniq maslahatlar"],
  },
  {
    skill: "Speaking",
    icon: Mic,
    lead: "Javobingizni yozing, tinglab ko‘ring va ma’qul bo‘lmasa qayta yozing. Keyin yuboring — AI baholaydi.",
    points: ["Yuborishdan oldin tinglash", "Cheksiz qayta yozish", "Ravonlik, lug‘at va grammatika bahosi"],
  },
];

const PRACTICE_PERKS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Timer, title: "Vaqt chegarasiz", text: "Shoshilmasdan ishlang va istalgan payt yakunlang." },
  { icon: Zap, title: "Tezkor natija", text: "Yakunlagach ball va tahlilni darhol ko‘rasiz." },
  { icon: ListChecks, title: "Xatolar tahlili", text: "Qaysi savollar xato bo‘lgani va to‘g‘ri javob ko‘rinadi." },
  { icon: TrendingUp, title: "O‘sishni kuzating", text: "Natijalaringiz saqlanadi, avvalgilari bilan solishtirasiz." },
];

const COMPARE: { row: string; practice: string; full: string }[] = [
  { row: "Qamrov", practice: "Aynan bitta bo‘lim", full: "4 bo‘lim birgalikda" },
  { row: "Maqsad", practice: "Zaif joyni mashq qilish", full: "Haqiqiy imtihon tajribasi" },
  { row: "Vaqt", practice: "Chegarasiz, audio va yozuv erkin", full: "Bo‘limlar bo‘yicha alohida taymer" },
  { row: "Natija", practice: "Bo‘lim bali va xatolar tahlili", full: "0–75 ball va CEFR daraja" },
];

/* ── Practice test: interaktiv demo savollar ── */
type DemoQ = { skill: string; prompt: string; passage?: string; options: string[]; answer: number; why: string };

const DEMO: DemoQ[] = [
  {
    skill: "Reading",
    passage: "“Despite the heavy rain, the match went ahead as planned.”",
    prompt: "What does “went ahead” mean in this sentence?",
    options: ["Was cancelled", "Took place", "Was postponed", "Ended early"],
    answer: 1,
    why: "“Go ahead” — o‘tkazildi, rejadagidek bo‘ldi. Yomg‘irga qaramay o‘yin bekor qilinmagan.",
  },
  {
    skill: "Grammar",
    prompt: "If I ____ you, I would apply for that job.",
    options: ["am", "was", "were", "be"],
    answer: 2,
    why: "Xayoliy (2-tur) shartli gapda “if” dan keyin barcha shaxslar uchun “were” ishlatiladi.",
  },
  {
    skill: "Vocabulary",
    prompt: "She is very ____ — she never gives up, even when things get difficult.",
    options: ["persistent", "reluctant", "careless", "generous"],
    answer: 0,
    why: "“Persistent” — qat’iyatli, taslim bo‘lmaydigan. Gapdagi “never gives up” shuni bildiradi.",
  },
];

const LEVELS = [
  { lvl: "B1", range: "38–50", w: "basis-[30%]", cls: "from-sky-400/70 to-sky-300/40" },
  { lvl: "B2", range: "51–64", w: "basis-[38%]", cls: "from-violet-400/70 to-violet-300/40" },
  { lvl: "C1", range: "65–75", w: "basis-[32%]", cls: "from-fuchsia-400/70 to-fuchsia-300/40" },
];

const FAQ: { q: string; a: string }[] = [
  {
    q: "Practice test nima va to‘liq mockdan nimasi bilan farq qiladi?",
    a: "Practice test — aynan bitta bo‘limga (Listening, Reading, Writing yoki Speaking) mo‘ljallangan mashq testi: vaqt chegarasi yo‘q, istalgan payt yakunlaysiz va qaysi savollar xato bo‘lganini ko‘rasiz. To‘liq Multilevel mock esa haqiqiy imtihondek 4 bo‘limni vaqt bilan o‘tkazadi va CEFR darajasini beradi.",
  },
  {
    q: "Testlar bepulmi?",
    a: "Diamond Academy o‘quvchilari barcha testlarni bepul topshiradi. Boshqa foydalanuvchilar har bir test uchun alohida to‘laydi; narx test sahifasida ko‘rsatiladi. Narxi 0 bo‘lgan testlar hamma uchun bepul.",
  },
  {
    q: "Vaqt tugasa nima bo‘ladi?",
    a: "To‘liq mockda taymer server tomonda ham tekshiriladi: vaqt tugaganda javoblaringiz avtomatik topshiriladi va saqlangan javoblar yo‘qolmaydi. Practice testlarda vaqt chegarasi umuman yo‘q.",
  },
  {
    q: "Listening audiosi qachon qo‘yiladi?",
    a: "To‘liq mockda audio imtihondagidek cheklangan marta eshittiriladi. Practice testda esa to‘xtatish, ortga qaytarish, tezlikni o‘zgartirish va cheksiz qayta eshitish mumkin.",
  },
  {
    q: "Speaking javobini qayta yozish mumkinmi?",
    a: "Practice testda ha: yozuvni tinglab ko‘rasiz, ma’qul bo‘lmasa qayta yozasiz, so‘ng yuborasiz. To‘liq mockda esa imtihondagidek javob bir marta yoziladi.",
  },
  {
    q: "Writing va Speaking natijasini kim baholaydi?",
    a: "Avval sun’iy intellekt mezonlar bo‘yicha ball va maslahat beradi. Kerak bo‘lsa, o‘qituvchi yoki admin bahoni ko‘rib chiqib o‘zgartira oladi.",
  },
];

/* ───────────── Umumiy Tailwind bo'laklari ───────────── */
const GRAD_TEXT =
  "bg-gradient-to-r from-sky-300 via-violet-400 to-fuchsia-300 bg-clip-text text-transparent";
// bg-violet-400 — gradientni tanimaydigan eski brauzerlar uchun zaxira rang
const BTN =
  "relative inline-flex items-center justify-center gap-2.5 rounded-full bg-violet-400 bg-gradient-to-r from-sky-300 via-violet-400 to-fuchsia-300 bg-[length:200%_100%] font-semibold text-[#08091a] shadow-[0_8px_30px_-8px_rgba(125,211,252,.55)] transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-[position:100%_0] hover:shadow-[0_14px_40px_-8px_rgba(167,139,250,.7)]";
const BTN_GHOST =
  "inline-flex items-center justify-center gap-2.5 rounded-full border border-white/10 bg-white/5 font-semibold text-slate-100 backdrop-blur transition-all duration-300 hover:border-sky-300/40 hover:bg-white/10";
const POP =
  "opacity-0 animate-[dh-pop_.7s_ease_forwards] motion-reduce:animate-none motion-reduce:opacity-100";
const WORD =
  "inline-block opacity-0 animate-[dh-word_.8s_cubic-bezier(.2,.8,.2,1)_forwards] motion-reduce:animate-none motion-reduce:opacity-100";
const CARD =
  "dh3-card relative flex h-full flex-col gap-3 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[.09] to-white/[.02] p-7 backdrop-blur-sm transition-colors duration-300 hover:border-sky-300/40";

/* ───────────── Kichik komponentlar ───────────── */

/** Scroll bilan silliq paydo bo'lish */
function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delay}ms`,
        transform: on ? "none" : "perspective(1100px) rotateX(14deg) translateY(36px) scale(.97)",
        transformOrigin: "50% 100%",
      }}
      className={`h-full transition-all duration-[900ms] ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:!transform-none motion-reduce:opacity-100 motion-reduce:blur-0 motion-reduce:transition-none ${
        on ? "opacity-100 blur-0" : "opacity-0 blur-sm"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/** 0 dan berilgan songacha sanaydi */
function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVal(to);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min((now - start) / 1600, 1);
          setVal(Math.round(to * (1 - Math.pow(1 - p, 3))));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);

  return (
    <span ref={ref}>
      {val}
      {suffix}
    </span>
  );
}

/** Sichqoncha ustida 3D egilish + yorug'lik */
function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 9}deg) rotateY(${(x - 0.5) * 12}deg) translateZ(0)`;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    // yorug'lik yuqori-chapdan tushadi: soya egilishga qarama-qarshi tomonga siljiydi
    el.style.setProperty("--shx", `${(0.5 - x) * 34}px`);
    el.style.setProperty("--shy", `${18 + (0.5 - y) * 30}px`);
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "";
    el.style.removeProperty("--shx");
    el.style.removeProperty("--shy");
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`group h-full transition-transform duration-200 ease-out ${className}`}
    >
      {children}
    </div>
  );
}

const GLOW =
  "pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-[radial-gradient(300px_circle_at_var(--mx,50%)_var(--my,50%),rgba(186,230,253,.22),rgba(167,139,250,.08)_45%,transparent_70%)]";

function IconBox({ icon: Icon, size = "md" }: { icon: LucideIcon; size?: "md" | "sm" }) {
  const box = size === "md" ? "h-14 w-14 rounded-2xl" : "h-11 w-11 rounded-xl";
  return (
    <div
      className={`flex ${box} items-center justify-center border border-sky-300/25 bg-sky-300/10 text-sky-300 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110`}
    >
      <Icon className={size === "md" ? "h-6 w-6" : "h-5 w-5"} />
    </div>
  );
}

function SectionHead({ eyebrow, children, sub }: { eyebrow: string; children: ReactNode; sub?: string }) {
  return (
    <div className="mx-auto mb-14 flex max-w-2xl flex-col items-center gap-3.5 text-center">
      <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[.18em] text-sky-300">
        <span className="h-px w-6 bg-gradient-to-r from-transparent to-sky-300" />
        {eyebrow}
        <span className="h-px w-6 bg-gradient-to-l from-transparent to-sky-300" />
      </span>
      <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl md:text-5xl">{children}</h2>
      {sub && <p className="text-lg text-slate-400">{sub}</p>}
    </div>
  );
}

/** Haqiqiy hajmli (CSS 3D) sakkiburchakli brilliant: toj, belbog', pavilion va stol. Yorug'lik aylanishga mos o'zgaradi. */
const DM = (() => {
  const R = 110,
    RT = 70,
    HC = 60,
    HP = 118,
    GH = 7;
  const A = R * Math.cos(Math.PI / 8);
  const S = 2 * R * Math.sin(Math.PI / 8);
  const AT = RT * Math.cos(Math.PI / 8);
  const ST = 2 * RT * Math.sin(Math.PI / 8);
  const CL = Math.hypot(HC, A - AT);
  const CPHI = (Math.atan2(A - AT, HC) * 180) / Math.PI;
  const PL = Math.hypot(HP, A);
  const PPSI = (Math.atan2(A, HP) * 180) / Math.PI;
  const t = (S - ST) / 2 / S;
  const oct = [0, 1, 2, 3, 4, 5, 6, 7]
    .map((k) => {
      const a = ((k * 45 + 22.5) * Math.PI) / 180;
      return `${(50 + 50 * Math.cos(a)).toFixed(2)}% ${(50 + 50 * Math.sin(a)).toFixed(2)}%`;
    })
    .join(",");
  return { A, S, ST, CL, CPHI, PL, PPSI, t, oct, RT, HC, GH };
})();

function Diamond3D() {
  const { A, S, CL, CPHI, PL, PPSI, t, oct, RT, HC, GH } = DM;
  const crown = [
    ["dh3-a", `polygon(${t * 100}% 0,${(1 - t) * 100}% 0,50% 100%)`],
    ["dh3-d", `polygon(${t * 100}% 0,50% 100%,0 100%)`],
    ["dh3-c", `polygon(${(1 - t) * 100}% 0,100% 100%,50% 100%)`],
  ] as const;
  const pav = [
    ["dh3-g", "polygon(0 0,50% 0,50% 100%)"],
    ["dh3-e", "polygon(50% 0,100% 0,50% 100%)"],
  ] as const;

  return (
    <div className="dh3-scene" aria-hidden="true">
      <div className="dh3-tilt">
        <div className="dh3-spin">
          {Array.from({ length: 8 }, (_, i) => {
            const th = i * 45;
            return (
              <Fragment key={i}>
                <div
                  className="dh3-f dh3-crown"
                  style={{
                    width: S,
                    height: CL,
                    marginLeft: -S / 2,
                    marginTop: -CL - GH / 2,
                    transformOrigin: "50% 100%",
                    transform: `rotateY(${th}deg) translateZ(${A}px) rotateX(${CPHI}deg)`,
                    animationDelay: `${i * -2}s`,
                  }}
                >
                  {crown.map(([c, p]) => (
                    <i key={c} className={c} style={{ clipPath: p }} />
                  ))}
                </div>
                <div
                  className="dh3-f dh3-girdle"
                  style={{
                    width: S,
                    height: GH,
                    marginLeft: -S / 2,
                    marginTop: -GH / 2,
                    transform: `rotateY(${th}deg) translateZ(${A}px)`,
                    animationDelay: `${i * -2}s`,
                  }}
                />
                <div
                  className="dh3-f dh3-pav"
                  style={{
                    width: S,
                    height: PL,
                    marginLeft: -S / 2,
                    marginTop: GH / 2,
                    transformOrigin: "50% 0",
                    transform: `rotateY(${th}deg) translateZ(${A}px) rotateX(${-PPSI}deg)`,
                    animationDelay: `${i * -2 + 8}s`,
                  }}
                >
                  {pav.map(([c, p]) => (
                    <i key={c} className={c} style={{ clipPath: p }} />
                  ))}
                </div>
              </Fragment>
            );
          })}
          <div
            className="dh3-f dh3-table"
            style={{
              width: RT * 2,
              height: RT * 2,
              marginLeft: -RT,
              marginTop: -RT,
              clipPath: `polygon(${oct})`,
              transform: `translateY(${-HC - GH / 2}px) rotateX(90deg)`,
              animation: "none",
            }}
          />
        </div>
      </div>
    </div>
  );
}

/** Brilliant atrofidagi yulduzcha uchqunlari */
const GLINTS: [string, string, number, number][] = [
  ["12%", "22%", 0, 22],
  ["82%", "18%", 1.1, 16],
  ["90%", "58%", 2.2, 20],
  ["6%", "64%", 0.6, 14],
  ["70%", "84%", 1.7, 18],
  ["34%", "8%", 2.8, 12],
];

function Glints() {
  return (
    <>
      {GLINTS.map(([x, y, d, size], k) => (
        <svg
          key={k}
          viewBox="0 0 24 24"
          className="dh3-glint"
          style={{ left: x, top: y, width: size, height: size, animationDelay: `${d}s` }}
        >
          <path d="M12 0 14 10 24 12 14 14 12 24 10 14 0 12 10 10Z" fill="#fff" />
        </svg>
      ))}
    </>
  );
}

/** Admin joylagan faol reklamalar slayderi */
function AdSlider({ ads }: { ads: Ad[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = ads.length;
  const go = useCallback((d: number) => setI((v) => (v + d + n) % n), [n]);

  useEffect(() => {
    if (n < 2 || paused) return;
    const t = setInterval(() => go(1), 6000);
    return () => clearInterval(t);
  }, [n, paused, go]);

  if (n === 0) return null;

  return (
    <div
      className="relative overflow-hidden rounded-[28px] border border-white/10 bg-white/5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="flex transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${i * 100}%)` }}
      >
        {ads.map((ad, idx) => (
          <article
            key={ad.id}
            aria-hidden={idx !== i}
            className="grid min-h-[380px] shrink-0 grow-0 basis-full md:grid-cols-[1.1fr_1fr]"
          >
            <div className="relative min-h-[260px] overflow-hidden">
              {ad.imageUrl && ad.mediaType === "VIDEO" ? (
                <video
                  src={ad.imageUrl}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover"
                />
              ) : ad.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={ad.imageUrl} alt={ad.title} loading="lazy" className="h-full w-full object-cover" />
              ) : (
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,#3b82f6,transparent_60%),radial-gradient(circle_at_70%_70%,#a855f7,transparent_60%)] bg-[#0b0d24]" />
              )}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent from-50% to-[#080a1c]/90 md:bg-gradient-to-r md:from-transparent md:from-55%" />
            </div>
            <div className="flex flex-col items-start justify-center gap-3.5 p-7 pb-12 md:p-11">
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-sky-300/10 px-3.5 py-1.5 text-xs text-sky-300">
                <Sparkles className="h-3.5 w-3.5" /> Yangilik
              </span>
              <h3 className="text-2xl font-extrabold leading-tight md:text-3xl">{ad.title}</h3>
              <p className="whitespace-pre-line text-slate-400">{ad.description}</p>
            </div>
          </article>
        ))}
      </div>

      {n > 1 && (
        <>
          <button
            onClick={() => go(-1)}
            aria-label="Oldingi"
            className="absolute left-3.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/10 bg-[#05060f]/60 backdrop-blur transition hover:scale-110 hover:bg-sky-300/20"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => go(1)}
            aria-label="Keyingi"
            className="absolute right-3.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/10 bg-[#05060f]/60 backdrop-blur transition hover:scale-110 hover:bg-sky-300/20"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
            {ads.map((a, idx) => (
              <button
                key={a.id}
                onClick={() => setI(idx)}
                aria-label={`${idx + 1}-e‘lon`}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  idx === i ? "w-7 bg-sky-300" : "w-2.5 bg-white/30"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** Practice test: sahifaning o'zida sinab ko'riladigan mini-test (3 ta savol) */
function PracticeDemo({ ctaHref, ctaText }: { ctaHref: string; ctaText: string }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = DEMO[i];
  const answered = picked !== null;

  const pick = (k: number) => {
    if (answered) return;
    setPicked(k);
    if (k === q.answer) setScore((s) => s + 1);
  };
  const next = () => {
    if (i + 1 >= DEMO.length) {
      setDone(true);
      return;
    }
    setI(i + 1);
    setPicked(null);
  };
  const reset = () => {
    setI(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  const verdict =
    score === DEMO.length
      ? "Ajoyib! Hammasi to‘g‘ri."
      : score >= 2
        ? "Yaxshi natija! Yana mashq qilsangiz, mukammal bo‘ladi."
        : "Boshlanishi yomon emas. Practice testlar aynan shu uchun.";

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[36px] bg-gradient-to-br from-sky-400/20 via-violet-500/20 to-fuchsia-500/20 blur-2xl"
      />
      <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0b0d22]/90 p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,.8)] backdrop-blur-xl sm:p-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-sky-300/10 px-3 py-1 text-xs text-sky-300">
            <Sparkles className="h-3.5 w-3.5" /> Sinab ko‘ring
          </span>
          <div className="flex items-center gap-1.5" aria-label={`Savol ${Math.min(i + 1, DEMO.length)} / ${DEMO.length}`}>
            {DEMO.map((_, k) => (
              <span
                key={k}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  k < i || done ? "w-6 bg-sky-300" : k === i ? "w-6 bg-violet-400" : "w-3 bg-white/15"
                }`}
              />
            ))}
          </div>
        </div>

        {done ? (
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <div className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-sky-300 via-violet-400 to-fuchsia-300 text-[#08091a] shadow-[0_10px_40px_-8px_rgba(167,139,250,.7)]">
              <Trophy className="h-8 w-8" />
            </div>
            <div>
              <div className={`text-5xl font-extrabold tracking-tight ${GRAD_TEXT}`}>
                {score}/{DEMO.length}
              </div>
              <p className="mt-2 text-slate-400">{verdict}</p>
            </div>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              <Link href={ctaHref} className={`${BTN} px-6 py-3 text-[15px]`}>
                {ctaText} <ArrowRight className="h-4 w-4" />
              </Link>
              <button onClick={reset} className={`${BTN_GHOST} px-5 py-3 text-[15px]`}>
                <RotateCcw className="h-4 w-4" /> Qayta
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-1 text-xs uppercase tracking-[.16em] text-slate-500">
              {q.skill} · {i + 1}/{DEMO.length}
            </div>
            {q.passage && (
              <blockquote className="mb-3 rounded-2xl border-l-2 border-violet-400/70 bg-white/[.04] px-4 py-3 text-[15px] italic text-slate-300">
                {q.passage}
              </blockquote>
            )}
            <h3 className="mb-5 text-lg font-semibold leading-snug sm:text-xl">{q.prompt}</h3>

            <ul className="flex flex-col gap-2.5">
              {q.options.map((opt, k) => {
                const isRight = answered && k === q.answer;
                const isWrong = answered && k === picked && k !== q.answer;
                return (
                  <li key={opt}>
                    <button
                      onClick={() => pick(k)}
                      disabled={answered}
                      className={`group flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-[15px] transition-all duration-200 ${
                        isRight
                          ? "border-emerald-400/60 bg-emerald-400/10 text-emerald-100"
                          : isWrong
                            ? "border-rose-400/60 bg-rose-400/10 text-rose-100"
                            : answered
                              ? "border-white/5 bg-white/[.02] text-slate-500"
                              : "border-white/10 bg-white/[.04] text-slate-200 hover:border-sky-300/50 hover:bg-sky-300/10"
                      }`}
                    >
                      <span
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold ${
                          isRight
                            ? "bg-emerald-400 text-[#052e1c]"
                            : isWrong
                              ? "bg-rose-400 text-[#3b0a14]"
                              : "bg-white/10 text-slate-300"
                        }`}
                      >
                        {isRight ? <Check className="h-4 w-4" /> : isWrong ? <X className="h-4 w-4" /> : "ABCD"[k]}
                      </span>
                      {opt}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mt-5 min-h-[88px]" aria-live="polite">
              {answered && (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <p className="flex gap-2.5 text-sm text-slate-400">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <span>
                      <b className={picked === q.answer ? "text-emerald-300" : "text-rose-300"}>
                        {picked === q.answer ? "To‘g‘ri! " : "Noto‘g‘ri. "}
                      </b>
                      {q.why}
                    </span>
                  </p>
                  <button onClick={next} className={`${BTN} shrink-0 px-5 py-2.5 text-sm`}>
                    {i + 1 >= DEMO.length ? "Natija" : "Keyingisi"} <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ───────────── Sahifa ───────────── */
export default function LandingPage() {
  const role = useAuthRole();
  const [scrolled, setScrolled] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const [menu, setMenu] = useState(false);
  const [ads, setAds] = useState<Ad[]>([]);
  const [tab, setTab] = useState(0);
  const progressRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const rafRef = useRef(0);

  // token yo'q -> "Ro'yxatdan o'tish"; token bor -> rolga qarab ("Testni boshlash" / admin / o'qituvchi)
  const { href: ctaHref, text: ctaText } = role ? CTA[role] : REGISTER_CTA;
  // Practice bo'limidagi tugma: kirgan bo'lsa testlar ro'yxatiga, aks holda ro'yxatdan o'tishga
  const practiceHref = role ? PRACTICE_HREF : "/register";
  const practiceText = role ? "Practice testlarni ochish" : "Ro‘yxatdan o‘tib boshlash";

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      setShowBar(y > 640);
      heroRef.current?.style.setProperty("--sy", String(Math.min(y / 700, 1)));
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let alive = true;
    fetchActiveAds().then((list) => alive && setAds(list));
    return () => {
      alive = false;
    };
  }, []);

  const T = PRACTICE_TABS[tab];

  // Sichqoncha holati (-1..1): hero qatlamlari turli chuqurlikda siljiydi
  const onHeroMove = (e: PointerEvent<HTMLElement>) => {
    const el = heroRef.current;
    if (!el || e.pointerType === "touch") return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--px", (((clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
      el.style.setProperty("--py", (((clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
    });
  };
  const onHeroLeave = () => {
    cancelAnimationFrame(rafRef.current);
    heroRef.current?.style.setProperty("--px", "0");
    heroRef.current?.style.setProperty("--py", "0");
  };

  return (
    <div className="min-h-screen scroll-smooth overflow-x-clip bg-[#05060f] font-sans leading-relaxed text-slate-100 antialiased [color-scheme:dark]">
      <style>{DH3_CSS}</style>
      {/* Plyonka donadorligi: sahifaga "jonli" ko'rinish beradi */}
      <div aria-hidden="true" className="dh3-grain pointer-events-none fixed inset-0 z-[60] opacity-[.045] mix-blend-overlay" />
      {/* ============ NAVBAR ============ */}
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${
          scrolled ? "border-white/10 bg-[#05060f]/75 backdrop-blur-xl" : "border-transparent"
        }`}
      >
        {/* Scroll progress */}
        <div
          ref={progressRef}
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-sky-300 via-violet-400 to-fuchsia-300"
        />
        <div className="mx-auto flex h-[68px] w-[min(1180px,100%-40px)] items-center justify-between gap-5">
          <Link href="/" className="inline-flex items-center gap-2.5 whitespace-nowrap font-semibold" aria-label="Diamond Academy">
            <Gem className="h-7 w-7 text-sky-300" />
            <span>
              Diamond <b className={GRAD_TEXT}>Academy</b>
            </span>
          </Link>

          <nav
            className={`absolute left-0 right-0 top-[68px] flex flex-col border-b border-white/10 bg-[#05060f]/95 px-5 pb-5 pt-2.5 backdrop-blur-xl transition-all duration-300 md:static md:ml-auto md:mr-2 md:flex-row md:items-center md:gap-7 md:border-0 md:bg-transparent md:p-0 md:opacity-100 md:backdrop-blur-none md:pointer-events-auto md:translate-y-0 ${
              menu ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0"
            }`}
          >
            {NAV.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setMenu(false)}
                className="border-b border-white/10 py-3.5 text-sm text-slate-400 transition-colors hover:text-slate-100 md:border-0 md:py-0"
              >
                {l.label}
              </a>
            ))}
            <Link href={ctaHref} className={`${BTN} mt-3.5 px-5 py-2.5 text-sm md:hidden`}>
              {ctaText}
            </Link>
          </nav>

          <Link href={ctaHref} className={`${BTN} px-[18px] py-[9px] text-sm max-md:hidden`}>
            {ctaText}
          </Link>

          <button
            onClick={() => setMenu((v) => !v)}
            aria-label="Menyu"
            aria-expanded={menu}
            className="grid h-[42px] w-[42px] place-items-center rounded-xl border border-white/10 bg-white/5 md:hidden"
          >
            {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* ============ HERO ============ */}
      <section
        ref={heroRef}
        onPointerMove={onHeroMove}
        onPointerLeave={onHeroLeave}
        className="relative overflow-hidden pb-24 pt-[120px] lg:pt-[150px]"
      >
        {/* Aurora (eng uzoq qatlam: sekin siljiydi) */}
        <div
          className="pointer-events-none absolute -inset-10 overflow-hidden transition-transform duration-500 ease-out"
          style={{ transform: "translate3d(calc(var(--px,0) * -22px), calc(var(--py,0) * -16px), 0)" }}
          aria-hidden="true"
        >
          <i className="absolute -left-28 -top-36 h-[520px] w-[520px] animate-[dh-drift_14s_ease-in-out_infinite_alternate] rounded-full bg-blue-500 opacity-50 blur-[90px]" />
          <i className="absolute -right-28 top-[10%] h-[460px] w-[460px] animate-[dh-drift_17s_ease-in-out_infinite_alternate-reverse] rounded-full bg-violet-600 opacity-50 blur-[90px]" />
          <i className="absolute -bottom-40 left-[38%] h-[380px] w-[380px] animate-[dh-drift_19s_ease-in-out_infinite_alternate] rounded-full bg-fuchsia-500 opacity-30 blur-[90px]" />
        </div>
        {/* Setka */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.09)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.09)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,#000_30%,transparent_75%)]"
        />
        {/* Yulduzchalar */}
        {SPARKS.map(([x, y, d], k) => (
          <span
            key={k}
            aria-hidden="true"
            className="pointer-events-none absolute h-1 w-1 animate-[dh-twinkle_3.4s_ease-in-out_infinite] rounded-full bg-white opacity-0 shadow-[0_0_12px_3px_rgba(125,211,252,.8)]"
            style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }}
          />
        ))}

        <div className="relative mx-auto grid w-[min(1180px,100%-40px)] items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          {/* Matn */}
          <div className="flex flex-col items-start gap-6">
            <a
              href="#practice"
              className={`${POP} group inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-sky-300/10 px-3.5 py-1.5 text-[13px] text-sky-300 transition-colors hover:bg-sky-300/20`}
              style={{ animationDelay: "100ms" }}
            >
              <Sparkles className="h-3.5 w-3.5" /> Yangi: Practice testlar va AI tekshiruv
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </a>

            <h1 className="text-[clamp(2.5rem,5.6vw,4.6rem)] font-extrabold leading-[1.06] tracking-[-.03em] [perspective:600px]">
              {["Ingliz", "tilini"].map((w, i) => (
                <span key={w} className={WORD} style={{ animationDelay: `${150 + (i + 1) * 110}ms` }}>
                  {w}&nbsp;
                </span>
              ))}
              <span
                className={`inline-block opacity-0 animate-[dh-word_.8s_cubic-bezier(.2,.8,.2,1)_forwards,dh-flow_5s_linear_infinite] bg-gradient-to-r from-sky-300 via-violet-400 to-fuchsia-300 bg-[length:200%_100%] bg-clip-text text-transparent motion-reduce:animate-none motion-reduce:opacity-100`}
                style={{ animationDelay: `${150 + 3 * 110}ms, 0s` }}
              >
                olmosdek&nbsp;
              </span>
              <span className={WORD} style={{ animationDelay: `${150 + 4 * 110}ms` }}>
                sayqallang
              </span>
            </h1>

            <p className={`${POP} max-w-[56ch] text-lg text-slate-400`} style={{ animationDelay: "700ms" }}>
              Video darslar, vazifalar, <b className="text-slate-100">Practice testlar</b> va haqiqiy imtihon formatidagi
              online <b className="text-slate-100">Multilevel (CEFR)</b> mock. Natijangizni sun’iy intellekt tahlil qilib,
              aniq ball va maslahat beradi.
            </p>

            <div className={`${POP} flex flex-wrap gap-3.5`} style={{ animationDelay: "820ms" }}>
              <Link href={ctaHref} className={`${BTN} px-8 py-4 text-[17px]`}>
                {ctaText} <ArrowRight className="h-[18px] w-[18px]" />
                <span className="pointer-events-none absolute -inset-0.5 animate-[dh-pulse_2.6s_infinite] rounded-full border-2 border-sky-300 opacity-0" />
              </Link>
              <a href="#practice" className={`${BTN_GHOST} px-8 py-4 text-[17px]`}>
                <Target className="h-[18px] w-[18px] text-sky-300" /> Practice testni sinash
              </a>
            </div>

            <ul className={`${POP} flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-400`} style={{ animationDelay: "940ms" }}>
              {["To‘liq imtihon formati", "AI tahlil va maslahat", "Telefon va kompyuterda"].map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-sky-300" /> {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Vizual */}
          <div className="relative order-first grid h-[440px] place-items-center sm:h-[480px] lg:order-none lg:h-[520px]" aria-hidden="true">
            {/* Nur nurlari + zamin soyasi */}
            <div className="pointer-events-none absolute left-1/2 top-[40%] h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 max-sm:h-[380px] max-sm:w-[380px]">
              <div className="dh3-rays absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(125,211,252,.20)_18deg,transparent_42deg,rgba(167,139,250,.20)_100deg,transparent_130deg,rgba(232,121,249,.16)_200deg,transparent_232deg,rgba(125,211,252,.18)_290deg,transparent_320deg)] [mask-image:radial-gradient(circle,#000_16%,transparent_66%)]" />
              <div className="absolute inset-[22%] rounded-full bg-[radial-gradient(circle,rgba(125,211,252,.30),rgba(139,92,246,.14)_50%,transparent_72%)] blur-xl" />
            </div>

            <div
              className="relative mt-3.5 self-start transition-transform duration-500 ease-out"
              style={{ transform: "translate3d(calc(var(--px,0) * 14px), calc(var(--py,0) * 10px + var(--sy,0) * 70px), 0)" }}
            >
              <div className="dh3-float relative grid h-[250px] w-[250px] place-items-center scale-[.8] sm:h-[310px] sm:w-[310px] sm:scale-100 lg:scale-[1.12]">
                <Diamond3D />
                <Glints />
              </div>
              {/* Zamindagi aks va soya */}
              <div className="pointer-events-none absolute -bottom-16 left-1/2 h-8 w-[70%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(ellipse,rgba(125,211,252,.55),rgba(139,92,246,.2)_55%,transparent_72%)] blur-md" />
              <span className="absolute -inset-10 animate-[dh-rot_24s_linear_infinite] rounded-full border border-dashed border-sky-300/25 max-sm:hidden" />
              <span className="absolute -inset-[90px] animate-[dh-rot_38s_linear_infinite] rounded-full border border-dashed border-violet-400/15 [animation-direction:reverse] max-sm:hidden" />
            </div>

            {[
              { Icon: Headphones, t: "Listening", c: "left-[4%] top-[6%]", d: "0s" },
              { Icon: BookOpen, t: "Reading", c: "right-0 top-[14%]", d: "-1.2s" },
              { Icon: Pencil, t: "Writing", c: "-left-[2%] top-[46%]", d: "-2.4s" },
              { Icon: Mic, t: "Speaking", c: "-right-[2%] top-[40%]", d: "-3.4s" },
            ].map(({ Icon, t, c, d }, k) => (
              <div
                key={t}
                className={`absolute hidden transition-transform duration-300 ease-out sm:block ${c}`}
                style={{ transform: `translate3d(calc(var(--px,0) * ${k % 2 ? -34 : 34}px), calc(var(--py,0) * ${k < 2 ? 26 : -26}px), 0)` }}
              >
                <div
                  style={{ animationDelay: d }}
                  className="inline-flex animate-[dh-bob_5s_ease-in-out_infinite] items-center gap-2 rounded-2xl border border-white/15 bg-gradient-to-b from-white/[.14] to-white/[.04] px-3.5 py-2 text-sm shadow-[0_18px_40px_-14px_rgba(0,0,0,.8),inset_0_1px_0_rgba(255,255,255,.25)] backdrop-blur-xl"
                >
                  <Icon className="h-4 w-4 text-sky-300" /> {t}
                </div>
              </div>
            ))}

            <div className="absolute bottom-0 left-1/2 w-[min(330px,92%)] -translate-x-1/2">
            <div
              className="rounded-[20px] border border-white/15 bg-gradient-to-b from-[#161a3a]/85 to-[#0c0e22]/90 p-[18px] pb-3.5 shadow-[0_40px_70px_-24px_rgba(0,0,0,.85),0_0_0_1px_rgba(125,211,252,.06),inset_0_1px_0_rgba(255,255,255,.2)] backdrop-blur-2xl transition-transform duration-300 ease-out"
              style={{ transform: "perspective(900px) translate3d(calc(var(--px,0) * -12px), calc(var(--py,0) * -9px), 0) rotateX(calc(var(--py,0) * 5deg)) rotateY(calc(var(--px,0) * -7deg))" }}
            >
              <div className="mb-3 flex items-center justify-between text-[13px] text-slate-400">
                <span>Namuna natija</span>
                <b className="rounded-full bg-violet-400 bg-gradient-to-r from-sky-300 via-violet-400 to-fuchsia-300 px-3 py-0.5 text-lg text-[#08091a]">
                  B2
                </b>
              </div>
              {(
                [
                  ["Listening", 62],
                  ["Reading", 58],
                  ["Writing", 55],
                  ["Speaking", 60],
                ] as const
              ).map(([name, v], k) => (
                <div key={name} className="mb-2 grid grid-cols-[74px_1fr_28px] items-center gap-2.5 text-[13px] text-slate-400">
                  <span>{name}</span>
                  <i className="block h-[7px] overflow-hidden rounded-full bg-white/10">
                    <u
                      className="block h-full w-0 animate-[dh-fill_1.2s_cubic-bezier(.2,.8,.2,1)_forwards] rounded-full bg-violet-400 bg-gradient-to-r from-sky-300 via-violet-400 to-fuchsia-300 no-underline motion-reduce:animate-none motion-reduce:w-[var(--w)]"
                      style={{ "--w": `${(v / 75) * 100}%`, animationDelay: `${0.9 + k * 0.15}s` } as CSSProperties}
                    />
                  </i>
                  <em className="text-right not-italic text-slate-100">{v}</em>
                </div>
              ))}
            </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ MARQUEE ============ */}
      <div
        aria-hidden="true"
        className="overflow-hidden border-y border-white/10 bg-white/[.02] py-4 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]"
      >
        <div className="flex w-max animate-[dh-marq_32s_linear_infinite] gap-11">
          {[...MARQUEE, ...MARQUEE].map((m, k) => (
            <span key={k} className="inline-flex items-center gap-2.5 whitespace-nowrap text-[15px] text-slate-400">
              <Gem className="h-3.5 w-3.5 text-sky-300" /> {m}
            </span>
          ))}
        </div>
      </div>

      {/* ============ STATS ============ */}
      <section className="mx-auto grid w-[min(1180px,100%-40px)] grid-cols-2 gap-4 pb-2.5 pt-[70px] lg:grid-cols-4 lg:gap-[18px]">
        {STATS.map((s, k) => (
          <Reveal key={s.l} delay={k * 90}>
            <div className="relative h-full overflow-hidden rounded-[20px] border border-white/10 bg-white/5 p-6 text-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/60 to-transparent"
              />
              <strong className={`block text-4xl font-extrabold tracking-tight md:text-5xl ${GRAD_TEXT}`}>
                <Counter to={s.n} suffix={s.s} />
              </strong>
              <span className="text-sm text-slate-400">{s.l}</span>
            </div>
          </Reveal>
        ))}
      </section>

      {/* ============ IMKONIYATLAR (bento) ============ */}
      <section id="imkoniyatlar" className="relative scroll-mt-16 py-[70px] md:py-[100px]">
        <div className="mx-auto w-[min(1180px,100%-40px)]">
          <Reveal>
            <SectionHead
              eyebrow="Imkoniyatlar"
              sub="Darslardan tortib AI baholashgacha. Natijaga olib boradigan hamma narsa shu yerda."
            >
              O‘qish va imtihonga tayyorlanish — <em className={`not-italic ${GRAD_TEXT}`}>bitta platformada</em>
            </SectionHead>
          </Reveal>

          <div className="grid gap-5 md:grid-cols-6">
            {FEATURES.map((f, k) => (
              <div key={f.title} className={f.wide ? "md:col-span-4" : "md:col-span-2"}>
                <Reveal delay={(k % 3) * 100}>
                  <Tilt>
                    <div className={`${CARD} ${f.tag === "Yangi" ? "!border-violet-400/40 !from-violet-400/[.12] !to-sky-300/[.04]" : ""}`}>
                      <span className={GLOW} />
                      <div className="flex items-start justify-between">
                        <IconBox icon={f.icon} />
                        {f.tag && (
                          <span className="rounded-full border border-sky-300/25 bg-sky-300/10 px-3 py-1 text-xs text-sky-300">
                            {f.tag}
                          </span>
                        )}
                      </div>
                      <h3 className="text-xl font-bold">{f.title}</h3>
                      <p className="text-[15px] text-slate-400">{f.text}</p>
                      {f.tag === "Yangi" && (
                        <a
                          href="#practice"
                          className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-semibold text-sky-300 transition-colors hover:text-sky-200"
                        >
                          Sinab ko‘rish <ArrowRight className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </Tilt>
                </Reveal>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ PRACTICE TEST ============ */}
      <section
        id="practice"
        className="relative scroll-mt-16 overflow-hidden bg-gradient-to-b from-transparent via-[#0a0c1d] to-transparent py-[70px] md:py-[100px]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 top-20 h-[420px] w-[420px] rounded-full bg-violet-600 opacity-20 blur-[100px]"
        />
        <div className="relative mx-auto w-[min(1180px,100%-40px)]">
          <Reveal>
            <SectionHead
              eyebrow="Practice test"
              sub="Bitta bo‘limni tanlang, vaqt bilan ishlang va natijani darhol ko‘ring. Zaif joyingizni aniqlab, aynan shuni mustahkamlang."
            >
              Har kuni <em className={`not-italic ${GRAD_TEXT}`}>mashq qiling</em>, natija o‘sadi
            </SectionHead>
          </Reveal>

          <div className="grid items-start gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
            {/* Chap: bo'limlar */}
            <Reveal>
              <div className="flex flex-col gap-6">
                <div role="tablist" aria-label="Practice test bo‘limlari" className="grid grid-cols-4 gap-2 rounded-2xl border border-white/10 bg-white/[.04] p-1.5">
                  {PRACTICE_TABS.map((t, k) => {
                    const Icon = t.icon;
                    const on = k === tab;
                    return (
                      <button
                        key={t.skill}
                        role="tab"
                        aria-selected={on}
                        onClick={() => setTab(k)}
                        className={`flex flex-col items-center gap-1.5 rounded-xl px-1 py-3 text-xs font-semibold transition-all duration-200 sm:text-sm ${
                          on
                            ? "bg-violet-400 bg-gradient-to-r from-sky-300 via-violet-400 to-fuchsia-300 text-[#08091a] shadow-[0_8px_24px_-8px_rgba(167,139,250,.7)]"
                            : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                        {t.skill}
                      </button>
                    );
                  })}
                </div>

                <div key={T.skill} className="animate-[dh-pop_.5s_ease_forwards] rounded-3xl border border-white/10 bg-gradient-to-br from-white/[.07] to-white/[.02] p-7">
                  <h3 className="mb-2 flex items-center gap-2.5 text-2xl font-bold">
                    <T.icon className="h-6 w-6 text-sky-300" /> {T.skill} practice
                  </h3>
                  <p className="mb-5 text-slate-400">{T.lead}</p>
                  <ul className="flex flex-col gap-3">
                    {T.points.map((p) => (
                      <li key={p} className="flex items-start gap-3 text-[15px]">
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sky-300/15 text-sky-300">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        {p}
                      </li>
                    ))}
                  </ul>
                  <Link href={practiceHref} className={`${BTN} mt-7 px-6 py-3 text-[15px]`}>
                    {practiceText} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {PRACTICE_PERKS.map((p) => (
                    <div key={p.title} className="flex gap-3 rounded-2xl border border-white/10 bg-white/[.03] p-4">
                      <p.icon className="mt-0.5 h-5 w-5 shrink-0 text-violet-300" />
                      <div>
                        <b className="block text-sm">{p.title}</b>
                        <span className="text-[13px] leading-snug text-slate-400">{p.text}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* O'ng: interaktiv demo */}
            <Reveal delay={120}>
              <PracticeDemo ctaHref={practiceHref} ctaText={practiceText} />
            </Reveal>
          </div>

          {/* Practice vs To'liq mock */}
          <Reveal delay={80}>
            <div className="mt-16 overflow-hidden rounded-3xl border border-white/10 bg-white/[.03]">
              <div className="grid grid-cols-[.8fr_1fr_1fr] border-b border-white/10 bg-white/[.04] text-sm font-semibold">
                <span className="p-4 text-slate-500" />
                <span className="flex items-center gap-2 p-4 text-sky-300">
                  <Target className="h-4 w-4" /> Practice test
                </span>
                <span className="flex items-center gap-2 p-4 text-violet-300">
                  <Gem className="h-4 w-4" /> To‘liq mock
                </span>
              </div>
              {COMPARE.map((r) => (
                <div key={r.row} className="grid grid-cols-[.8fr_1fr_1fr] border-b border-white/5 text-sm last:border-0">
                  <span className="p-4 text-slate-500">{r.row}</span>
                  <span className="p-4">{r.practice}</span>
                  <span className="p-4 text-slate-300">{r.full}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ MULTILEVEL ============ */}
      <section id="multilevel" className="relative scroll-mt-16 py-[70px] md:py-[100px]">
        <div className="mx-auto w-[min(1180px,100%-40px)]">
          <Reveal>
            <SectionHead
              eyebrow="Multilevel (CEFR)"
              sub="To‘rt bo‘lim, har biri o‘z vaqti bilan. Natija 0–75 ball va CEFR darajasi ko‘rinishida beriladi."
            >
              Imtihon xuddi <em className={`not-italic ${GRAD_TEXT}`}>haqiqiysidek</em> o‘tadi
            </SectionHead>
          </Reveal>

          <div className="grid gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
            {SKILLS.map((s, k) => (
              <Reveal key={s.name} delay={k * 100}>
                <Tilt>
                  <div className={CARD}>
                    <span className={GLOW} />
                    <span className="absolute right-[18px] top-2 text-7xl font-extrabold leading-none text-white/5">
                      0{k + 1}
                    </span>
                    <IconBox icon={s.icon} />
                    <h3 className="text-xl font-bold">{s.name}</h3>
                    <b className="text-sm font-semibold text-sky-300">{s.meta}</b>
                    <p className="text-[15px] text-slate-400">{s.note}</p>
                  </div>
                </Tilt>
              </Reveal>
            ))}
          </div>

          {/* CEFR shkala */}
          <Reveal delay={100}>
            <div className="mt-14 rounded-3xl border border-white/10 bg-white/[.03] p-6 sm:p-8">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
                <h3 className="text-xl font-bold">Natija qanday beriladi?</h3>
                <span className="text-sm text-slate-400">To‘rt bo‘lim o‘rtacha balli bo‘yicha</span>
              </div>
              <div className="flex gap-1.5">
                {LEVELS.map((l) => (
                  <div key={l.lvl} className={`${l.w} min-w-0`}>
                    <div className={`flex h-14 items-center justify-center rounded-xl bg-sky-400/50 bg-gradient-to-r ${l.cls} text-lg font-extrabold`}>
                      {l.lvl}
                    </div>
                    <div className="mt-2 text-center text-sm text-slate-400">{l.range} ball</div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-sm text-slate-500">Har bir bo‘lim 0–75 ball. 38 balldan past natija B1 dan pastga kiradi.</p>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, k) => (
              <Reveal key={s.t} delay={k * 110}>
                <div className="relative border-t-2 border-white/10 px-5 pb-2 pt-[22px]">
                  <span className="absolute -top-0.5 left-0 h-0.5 w-11 bg-gradient-to-r from-sky-300 to-violet-400" />
                  <span className="mb-3 grid h-[34px] w-[34px] place-items-center rounded-full bg-violet-400 bg-gradient-to-r from-sky-300 to-violet-400 text-sm font-bold text-[#08091a]">
                    {k + 1}
                  </span>
                  <h4 className="mb-1.5 text-[17px] font-semibold">{s.t}</h4>
                  <p className="text-[15px] text-slate-400">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ E'LONLAR (Advertisement) ============ */}
      {ads.length > 0 && (
        <section id="yangiliklar" className="relative scroll-mt-16 py-[70px] md:py-[100px]">
          <div className="mx-auto w-[min(1180px,100%-40px)]">
            <Reveal>
              <SectionHead eyebrow="E‘lonlar">
                Yangiliklar va <em className={`not-italic ${GRAD_TEXT}`}>aksiyalar</em>
              </SectionHead>
            </Reveal>
            <Reveal delay={100}>
              <AdSlider ads={ads} />
            </Reveal>
          </div>
        </section>
      )}

      {/* ============ NARX ============ */}
      <section
        id="narx"
        className="relative scroll-mt-16 bg-gradient-to-b from-transparent via-[#0a0c1d] to-transparent py-[70px] md:py-[100px]"
      >
        <div className="mx-auto w-[min(1180px,100%-40px)]">
          <Reveal>
            <SectionHead eyebrow="Narx">
              Sizga mos <em className={`not-italic ${GRAD_TEXT}`}>variantni</em> tanlang
            </SectionHead>
          </Reveal>

          <div className="mx-auto grid max-w-[880px] gap-[22px] md:grid-cols-2">
            <Reveal>
              <Tilt>
                <div className={`${CARD} !border-sky-300/40 !from-sky-300/[.12] !to-violet-400/[.06] shadow-[0_30px_80px_-30px_rgba(125,211,252,.35)]`}>
                  <span className={GLOW} />
                  <span className="inline-flex w-fit items-center gap-2 rounded-full border border-sky-300/25 bg-sky-300/10 px-3.5 py-1.5 text-xs text-sky-300">
                    Eng qulay
                  </span>
                  <h3 className="text-xl font-bold">Diamond Academy o‘quvchisi</h3>
                  <strong className={`text-4xl font-extrabold tracking-tight ${GRAD_TEXT}`}>Bepul</strong>
                  <p className="text-[15px] text-slate-400">
                    Markazimizda o‘qiydigan o‘quvchilar barcha testlarni cheklovsiz topshiradi.
                  </p>
                  <ul className="mt-1.5 flex flex-col gap-2.5 text-[15px]">
                    {["To‘liq Multilevel mock", "Practice testlar", "AI Writing va Speaking", "Video darslar va vazifalar"].map((t) => (
                      <li key={t} className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 shrink-0 text-sky-300" /> {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </Tilt>
            </Reveal>

            <Reveal delay={120}>
              <Tilt>
                <div className={CARD}>
                  <span className={GLOW} />
                  <h3 className="text-xl font-bold">Mehmon</h3>
                  <strong className="text-3xl font-extrabold leading-tight tracking-tight">Har bir test uchun</strong>
                  <p className="text-[15px] text-slate-400">
                    Markazda o‘qimasangiz ham testlarni topshirishingiz mumkin. To‘lov har bir test uchun alohida.
                  </p>
                  <ul className="mt-1.5 flex flex-col gap-2.5 text-[15px]">
                    {["Natija va CEFR daraja", "AI tahlil va maslahat", "Test narxi test sahifasida ko‘rsatiladi"].map((t) => (
                      <li key={t} className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 shrink-0 text-sky-300" /> {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </Tilt>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============ SAVOLLAR (FAQ) ============ */}
      <section id="savollar" className="relative scroll-mt-16 py-[70px] md:py-[100px]">
        <div className="mx-auto w-[min(820px,100%-40px)]">
          <Reveal>
            <SectionHead eyebrow="Savollar">
              Ko‘p so‘raladigan <em className={`not-italic ${GRAD_TEXT}`}>savollar</em>
            </SectionHead>
          </Reveal>

          <div className="flex flex-col gap-3">
            {FAQ.map((f, k) => (
              <Reveal key={f.q} delay={k * 60}>
                <details className="group rounded-2xl border border-white/10 bg-white/[.03] transition-colors open:border-sky-300/30 open:bg-white/[.05]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-left font-semibold marker:hidden [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <ChevronDown className="h-5 w-5 shrink-0 text-sky-300 transition-transform duration-300 group-open:rotate-180" />
                  </summary>
                  <p className="px-5 pb-5 text-[15px] text-slate-400">{f.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ YAKUNIY CTA ============ */}
      <section className="relative overflow-hidden border-t border-white/10 py-[120px] text-center">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <i className="absolute -left-28 -top-36 h-[520px] w-[520px] animate-[dh-drift_14s_ease-in-out_infinite_alternate] rounded-full bg-blue-500 opacity-40 blur-[90px]" />
          <i className="absolute -bottom-40 left-[38%] h-[380px] w-[380px] animate-[dh-drift_19s_ease-in-out_infinite_alternate] rounded-full bg-fuchsia-500 opacity-30 blur-[90px]" />
        </div>
        <Reveal>
          <div className="relative mx-auto flex w-[min(1180px,100%-40px)] flex-col items-center gap-5">
            <Gem className="h-14 w-14 animate-[dh-float_5s_ease-in-out_infinite] text-sky-300 drop-shadow-[0_10px_24px_rgba(125,211,252,.6)]" />
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl md:text-5xl">
              Natijangizni bugundan <em className={`not-italic ${GRAD_TEXT}`}>yaxshilang</em>
            </h2>
            <p className="text-lg text-slate-400">Ro‘yxatdan o‘ting va birinchi testni hoziroq boshlang.</p>
            <div className="flex flex-wrap justify-center gap-3.5">
              <Link href={ctaHref} className={`${BTN} px-8 py-4 text-[17px]`}>
                {ctaText} <ArrowRight className="h-[18px] w-[18px]" />
              </Link>
              <a href="#practice" className={`${BTN_GHOST} px-8 py-4 text-[17px]`}>
                <Target className="h-[18px] w-[18px] text-sky-300" /> Practice testni sinash
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="border-t border-white/10 py-7 pb-24 text-sm text-slate-400 md:pb-7">
        <div className="mx-auto flex w-[min(1180px,100%-40px)] flex-wrap items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2.5 font-semibold text-slate-100">
            <Gem className="h-[22px] w-[22px] text-sky-300" /> Diamond <b className={GRAD_TEXT}>Academy</b>
          </span>
          <nav className="flex flex-wrap gap-x-5 gap-y-2">
            {NAV.map((l) => (
              <a key={l.href} href={l.href} className="transition-colors hover:text-slate-100">
                {l.label}
              </a>
            ))}
          </nav>
          <span>© {new Date().getFullYear()} Diamond Academy. Barcha huquqlar himoyalangan.</span>
        </div>
      </footer>

      {/* ============ MOBIL PASTKI CTA ============ */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#05060f]/90 px-5 py-3 backdrop-blur-xl transition-transform duration-300 md:hidden ${
          showBar ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <Link href={ctaHref} className={`${BTN} w-full px-6 py-3.5 text-[15px]`}>
          {ctaText} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
