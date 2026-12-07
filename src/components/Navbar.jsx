import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, ChevronDown } from "lucide-react";
import Logo from "./Logo";
import MobileMenu from "./MobileMenu";
import { useLanguage, SUPPORTED_LANGUAGES } from "../lib/LanguageContext";
import { useT } from "../lib/i18n";
import { getAreaConfig } from "../data/areas";

// Main links shown directly on the navbar
const MAIN_LINKS = [
  { to: "/", label: "Home" },
  { to: "/things-to-do", label: "Things to Do" },
  { to: "/hotels", label: "Hotels" },
  { to: "/tours", label: "Tours" },
  { to: "/near-me", label: "Near Me" },
];

// The rest are placed inside the "Explore More" dropdown so the navbar
// doesn't get cramped or overflow the screen on desktop widths
const MORE_LINKS = [
  { to: "/where-should-i-stay", label: "Where Should I Stay?" },
  { to: "/zanzibar-by-budget", label: "Zanzibar by Budget" },
  { to: "/faq", label: "FAQ" },
  { to: "/my-zanzibar", label: "My Zanzibar" },
  { to: "/before-you-go", label: "Before You Go" },
  { to: "/guides", label: "Travel Guides" },
  { to: "/collections", label: "Collections" },
  { to: "/beaches", label: "Beaches" },
  { to: "/restaurants", label: "Restaurants" },
  { to: "/attractions", label: "Attractions" },
  { to: "/heritage", label: "Heritage" },
  { to: "/blog", label: "Blog" },
  { to: "/kwa-watanzania", label: "Kwa Watanzania" },
  { to: "/itinerary", label: "Itinerary" },
  { to: "/zanzibar-leo", label: "Zanzibar Leo" },
  { to: "/find-host", label: "Find My Local Host" },
  { to: "/photo-spots", label: "Photo Spot Guide" },
  { to: "/sustainable", label: "Sustainable Zanzibar" },
  { to: "/#advertise", label: "Advertise" },
];

const SITE_CONTACT_NUMBER = "255635442732";

// Builds a context-aware pre-filled WhatsApp message for the navbar's
// global "Chat with a Zanzibar Expert" button - flagged in the re-audit
// for always sending the exact same blank message regardless of what page
// the visitor is actually on. This can't know a specific listing's name
// (the navbar renders above/outside the routed page), but it can at least
// tell the team what part of the site the visitor was looking at, which is
// far better than a contact with zero context.
function buildNavbarExpertMessage(pathname) {
  const base = "Habari Zanzibar Expert, naomba msaada kuhusu safari yangu Zanzibar.";
  if (pathname.startsWith("/area/")) {
    const key = pathname.split("/")[2];
    const area = getAreaConfig(key);
    if (area) return `${base}\n\nNina interest na eneo la ${area.name}.`;
  }
  if (pathname.startsWith("/itinerary")) {
    return `${base}\n\nNinatafuta msaada wa kupanga itinerary yangu.`;
  }
  if (pathname.startsWith("/collections/")) {
    return `${base}\n\nNiko naangalia collection: ${pathname.split("/")[2]?.replace(/-/g, " ")}.`;
  }
  const KNOWN_SECTIONS = ["hotels", "tours", "restaurants", "beaches", "attractions", "heritage", "things-to-do"];
  const firstSegment = pathname.split("/")[1];
  if (KNOWN_SECTIONS.includes(firstSegment)) {
    return `${base}\n\nNiko naangalia sehemu ya ${firstSegment.replace(/-/g, " ")}.`;
  }
  return base;
}

function buildNavbarExpertLink(pathname) {
  return `https://wa.me/${SITE_CONTACT_NUMBER}?text=${encodeURIComponent(buildNavbarExpertMessage(pathname))}`;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const { language, setLanguage } = useLanguage();
  const t = useT();
  const location = useLocation();
  const expertLink = buildNavbarExpertLink(location.pathname);

  // Funga menu ya simu ukurasa ukibadilika (mfano kitufe cha "back").
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <Link to="/" translate="no" className="flex items-center gap-2 shrink-0" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-4 text-sm font-medium text-slate-700 whitespace-nowrap">
          {MAIN_LINKS.map((l) => (
            <Link key={l.to} to={l.to} className="inline-block py-1 hover:text-teal-700">
              {t(l.label)}
            </Link>
          ))}

          <div className="relative" onMouseEnter={() => setMoreOpen(true)} onMouseLeave={() => setMoreOpen(false)}>
            <button className="flex items-center gap-1 py-1 hover:text-teal-700">
              {t("Explore More")} <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {moreOpen && (
              <div className="absolute top-full left-0 bg-white border border-slate-200 rounded-xl shadow-lg py-2 min-w-[160px]">
                {MORE_LINKS.map((l) => (
                  <Link key={l.to} to={l.to} className="block px-4 py-2 hover:bg-slate-50 hover:text-teal-700">
                    {t(l.label)}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Select language"
            translate="no"
            className="hidden sm:block text-xs font-semibold text-slate-600 border border-slate-200 rounded-full px-2.5 py-1.5 bg-white hover:border-teal-400 focus:outline-none focus:ring-1 focus:ring-teal-500"
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code} translate="no">
                {l.label}
              </option>
            ))}
          </select>
          <Link
            to="/partner/login"
            className="hidden lg:block text-sm font-semibold text-teal-700 hover:underline whitespace-nowrap"
          >
            {t("Own a business? Log in")}
          </Link>
          <a
            href={expertLink}
            target="_blank"
            rel="noreferrer"
            className="bg-teal-700 text-white text-xs sm:text-sm font-semibold px-3 sm:px-4 py-2 rounded-full hover:bg-teal-800 transition whitespace-nowrap"
          >
            <span className="sm:hidden">{t("Chat Now")}</span>
            <span className="hidden sm:inline">{t("Talk to a Local Expert")}</span>
          </a>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="md:hidden flex h-11 w-11 items-center justify-center -mr-2 text-slate-700"
            aria-label="Open menu"
            aria-expanded={open}
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Menu mpya ya simu (vitu 6 + More) - iko kwenye MobileMenu.jsx */}
      <MobileMenu
        open={open}
        onClose={() => setOpen(false)}
        expertLink={expertLink}
        language={language}
        setLanguage={setLanguage}
      />
    </header>
  );
}

