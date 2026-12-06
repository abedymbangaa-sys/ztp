import { Link, useLocation } from "react-router-dom";
import Icon from "./Icon";
import { useSavedList } from "../lib/SavedListContext";
import { useT } from "../lib/i18n";
import { trackEvent } from "../lib/analytics";

const SITE_CONTACT_NUMBER = "255635442732";
const WHATSAPP_HREF = `https://wa.me/${SITE_CONTACT_NUMBER}?text=${encodeURIComponent(
  "Habari Zanzibar Expert, naomba msaada kuhusu safari yangu Zanzibar."
)}`;

// Kurasa ambazo "Explore" inaonekana kuwa active.
const EXPLORE_PREFIXES = [
  "/things-to-do",
  "/tours",
  "/hotels",
  "/beaches",
  "/restaurants",
  "/attractions",
  "/heritage",
  "/area",
  "/collections",
  "/near-me",
];

function matches(pathname, prefixes) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

const baseTab = "relative flex w-16 flex-col items-center gap-[3px] text-xs";
const activeTab = "font-semibold text-teal-700";
const idleTab = "font-medium text-slate-500";

// Inaonekana kwenye simu tu (md:hidden). Imefichwa kwenye kurasa za admin na partner.
export default function BottomNav() {
  const { pathname } = useLocation();
  const { savedIds } = useSavedList();
  const t = useT();

  if (pathname.startsWith("/admin") || pathname.startsWith("/partner")) return null;

  const homeActive = pathname === "/";
  const exploreActive = matches(pathname, EXPLORE_PREFIXES);
  const savedActive = matches(pathname, ["/my-zanzibar"]);
  const planActive = matches(pathname, ["/trip-builder"]);
  const savedCount = Array.isArray(savedIds) ? savedIds.length : 0;

  return (
    <nav
      aria-label="Bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 flex h-[76px] items-center justify-around border-t border-slate-200 bg-white px-1.5 md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <Link to="/" className={`${baseTab} ${homeActive ? activeTab : idleTab}`} aria-current={homeActive ? "page" : undefined}>
        <Icon name="home" />
        {t("Home")}
      </Link>

      <Link
        to="/things-to-do"
        className={`${baseTab} ${exploreActive ? activeTab : idleTab}`}
        aria-current={exploreActive ? "page" : undefined}
      >
        <Icon name="compass" />
        {t("Explore")}
      </Link>

      <Link
        to="/trip-builder"
        aria-label={t("Plan My Trip")}
        aria-current={planActive ? "page" : undefined}
        className="-mt-[30px] flex h-16 w-16 items-center justify-center rounded-full border-4 border-slate-50 bg-teal-700 text-white shadow-[0_6px_16px_rgba(15,118,110,0.4)] hover:bg-teal-800"
      >
        <Icon name="spark" size={26} />
      </Link>

      <Link
        to="/my-zanzibar"
        className={`${baseTab} ${savedActive ? activeTab : idleTab}`}
        aria-current={savedActive ? "page" : undefined}
      >
        <span className="relative">
          <Icon name="heart" />
          {savedCount > 0 && (
            <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
              {savedCount}
            </span>
          )}
        </span>
        {t("Saved")}
      </Link>

      <a
        href={WHATSAPP_HREF}
        target="_blank"
        rel="noreferrer"
        className={`${baseTab} ${idleTab}`}
        onClick={() => trackEvent("click_whatsapp_bottom_nav", { page: pathname })}
      >
        <Icon name="chat" />
        WhatsApp
      </a>
    </nav>
  );
}
