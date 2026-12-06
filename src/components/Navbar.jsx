import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { X, ChevronDown } from "lucide-react";
import Icon from "./Icon";
import Logo from "./Logo";
import { SUPPORTED_LANGUAGES } from "../lib/LanguageContext";
import { useT } from "../lib/i18n";

// Vitu 6 vikuu vya menu ya simu.
const MAIN_ITEMS = [
  { to: "/", label: "Home", hint: "", icon: "home" },
  { to: "/hotels", label: "Stay", hint: "Hotels, where to stay", icon: "bed" },
  { to: "/things-to-do", label: "Tours & Things to Do", hint: "Tours, attractions, heritage", icon: "map" },
  { to: "/beaches", label: "Beaches & Food", hint: "Beaches, restaurants", icon: "waves" },
  { to: "/trip-builder", label: "Plan My Trip", hint: "Trip builder, itinerary, budget", icon: "spark", highlight: true },
  { to: "/guides", label: "Travel Guides", hint: "Guides, blog, FAQ", icon: "book" },
];

// Kila ukurasa ulioondolewa kwenye menu kuu unapatikana hapa (hakuna kilichopotea).
const MORE_CHIPS = [
  { to: "/near-me", label: "Near Me" },
  { to: "/where-should-i-stay", label: "Where Should I Stay?" },
  { to: "/zanzibar-by-budget", label: "Zanzibar by Budget" },
  { to: "/my-zanzibar", label: "My Zanzibar" },
  { to: "/before-you-go", label: "Before You Go" },
  { to: "/collections", label: "Collections" },
  { to: "/itinerary", label: "Itinerary" },
  { to: "/restaurants", label: "Restaurants" },
  { to: "/attractions", label: "Attractions" },
  { to: "/heritage", label: "Heritage" },
  { to: "/blog", label: "Blog" },
  { to: "/faq", label: "FAQ" },
  { to: "/kwa-watanzania", label: "Kwa Watanzania" },
  { to: "/zanzibar-leo", label: "Zanzibar Leo" },
  { to: "/find-host", label: "Find My Local Host" },
  { to: "/photo-spots", label: "Photo Spot Guide" },
  { to: "/sustainable", label: "Sustainable Zanzibar" },
  { to: "/#advertise", label: "Advertise" },
];

export default function MobileMenu({ open, onClose, expertLink, language, setLanguage }) {
  const t = useT();
  const [moreOpen, setMoreOpen] = useState(false);

  // Funga kwa kitufe cha Escape na zuia ukurasa wa nyuma kuscroll menu ikiwa wazi.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  // createPortal: header ina backdrop-blur, ambayo ingefanya menu ya "fixed"
  // ibane ndani ya header tu. Tunaiweka moja kwa moja kwenye <body>.
  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex flex-col bg-slate-50 md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={t("Menu")}
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4">
        <Link to="/" translate="no" onClick={onClose} className="flex items-center gap-2">
          <Logo />
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label={t("Close menu")}
          className="-mr-2 flex h-11 w-11 items-center justify-center text-slate-700"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 pt-2" aria-label="Main">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 py-3" translate="no">
          <span className="text-sm text-slate-500">{t("Language:")}</span>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Select language"
            translate="no"
            className="min-w-0 flex-1 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code} translate="no">
                {l.name}
              </option>
            ))}
          </select>
        </div>

        {MAIN_ITEMS.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            onClick={onClose}
            className="flex h-[68px] items-center gap-3.5 border-b border-slate-100"
          >
            <span
              className={
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] " +
                (item.highlight ? "bg-teal-700 text-white" : "bg-teal-50 text-teal-700")
              }
            >
              <Icon name={item.icon} size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-semibold text-slate-900">{t(item.label)}</span>
              {item.hint && <span className="mt-0.5 block text-[13px] text-slate-500">{t(item.hint)}</span>}
            </span>
            {item.hint && <Icon name="chevron" size={20} className="text-slate-400" />}
          </Link>
        ))}

        <div className="pb-6 pt-4">
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            aria-expanded={moreOpen}
            className="flex min-h-[44px] w-full items-center justify-between text-xs font-semibold tracking-[2px] text-slate-500"
          >
            {t("MORE")}
            <ChevronDown className={"h-4 w-4 transition-transform " + (moreOpen ? "rotate-180" : "")} />
          </button>
          {moreOpen && (
            <div className="mt-1 flex flex-wrap gap-2">
              {MORE_CHIPS.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={onClose}
                  className="flex h-10 items-center rounded-full border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700"
                >
                  {t(l.label)}
                </Link>
              ))}
            </div>
          )}
        </div>
      </nav>

      <div className="shrink-0 border-t border-slate-200 bg-white px-4 pb-5 pt-3.5">
        <a
          href={expertLink}
          target="_blank"
          rel="noreferrer"
          className="flex h-[52px] items-center justify-center gap-2.5 rounded-full bg-teal-700 text-base font-semibold text-white hover:bg-teal-800"
        >
          <Icon name="chat" size={22} />
          {t("Talk to a Local Expert")}
        </a>
        <div className="mt-3 flex justify-end text-sm">
          <Link to="/partner/login" onClick={onClose} className="py-2 font-semibold text-teal-700">
            {t("Own a business? Log in")}
          </Link>
        </div>
      </div>
    </div>,
    document.body
  );
}
