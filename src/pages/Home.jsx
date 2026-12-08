import { useEffect, useState, Suspense, lazy } from "react";
import { Link, useLocation } from "react-router-dom";
import { useListings, useCategories, useSettings } from "../data/hooks";
import GenericCard from "../components/GenericCard";
import ImageWithFallback from "../components/ImageWithFallback";
import { listingPath } from "../lib/slug";
import { formatLocation } from "../lib/locations";
import { getRecentlyViewed } from "../lib/recentlyViewed";
import { supabase } from "../lib/supabase";
import StatsCounter from "../components/StatsCounter";
import WebsiteReviews from "../components/WebsiteReviews";
import TravelerStories from "../components/TravelerStories";
import DealsSection from "../components/DealsSection";
import SearchAutocomplete from "../components/SearchAutocomplete";
import TripBuilderModal from "../components/TripBuilderModal";
import LocalPulse from "../components/LocalPulse";
import { AREAS } from "../data/areas";
import { STAMP_TYPES } from "../lib/stamps";
import StampSeal from "../components/StampSeal";
import { ShieldCheck, MapPin, MessageCircle, BadgeCheck, Compass } from "lucide-react";
import { useT } from "../lib/i18n";
// Leaflet + react-leaflet is a heavy library (~150kB). Lazy-loading it
// means visitors who never scroll down to the map never download it.
const ZanzibarMap = lazy(() => import("../components/ZanzibarMap"));
import AdvertiseSection from "../components/AdvertiseSection";
import AdvertiseFormModal from "../components/AdvertiseFormModal";
import PaymentInstructions from "../components/PaymentInstructions";
import { COLLECTIONS, filterListingsForCollection } from "../data/collections";
import { getCategoryImage } from "../lib/categoryImages";

const DEFAULT_HERO_IMAGE =
  "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=2400&q=85&auto=format&fit=crop";

export default function Home() {
  const location = useLocation();
  const t = useT();
  const { categories } = useCategories();
  const { listings: hotels, loading: hotelsLoading } = useListings("hotels");
  const { listings: tours, loading: toursLoading } = useListings("tours");
  const { listings: allApproved, loading: listingsLoading } = useListings();
  const { settings, loading: settingsLoading } = useSettings();
  const adPrice = Number(settings.ad_price_usd) || 15;

  // While settings are still loading, we don't know yet whether the admin
  // has set a custom hero image — so we deliberately show NO image (just
  // the gradient background already on the section) rather than flashing
  // the generic Unsplash default first and then swapping to the real one
  // a few seconds later. Once settings have loaded, we show the admin's
  // image if set, or fall back to the default only then.
  const heroImageUrl = settingsLoading ? null : settings.hero_image_url || DEFAULT_HERO_IMAGE;
  const topHotels = hotels.slice(0, 6);
  const dayTripTours = tours.slice(0, 6);

  // "Recently Viewed" - pulled from this visitor's own device (no login),
  // so someone who was browsing listings yesterday can pick up where they
  // left off instead of having to search again or losing the listing.
  const [recentListings, setRecentListings] = useState([]);
  useEffect(() => {
    const saved = getRecentlyViewed();
    if (saved.length === 0) {
      setRecentListings([]);
      return;
    }
    let mounted = true;
    supabase
      .from("listings")
      .select("*")
      .in(
        "id",
        saved.map((s) => s.id)
      )
      .eq("status", "approved")
      .then(({ data }) => {
        if (!mounted || !data) return;
        // Keep the visitor's own most-recent-first order, not whatever
        // order the database happened to return rows in.
        const byId = Object.fromEntries(data.map((row) => [row.id, row]));
        setRecentListings(saved.map((s) => byId[s.id]).filter(Boolean));
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Lets a visitor wipe their own history (it only lives on their device).
  function clearRecent() {
    try {
      localStorage.removeItem("ztp_recently_viewed");
    } catch {
      // private browsing etc. - nothing to clear
    }
    setRecentListings([]);
  }

  // The hero background rotates through whatever photos the admin has
  // uploaded in Admin Dashboard -> Homepage -> "Hero Rotation". If the admin
  // hasn't set any rotation photos, we fall back to the single Hero Image
  // (or the default) with no rotation at all - never hardcoded file paths,
  // so a bad/mismatched photo is always something the admin can fix
  // themselves without needing a code change.
  let adminHeroImages = [];
  try {
    const parsed = settings.hero_images ? JSON.parse(settings.hero_images) : [];
    if (Array.isArray(parsed)) adminHeroImages = parsed.filter(Boolean);
  } catch {
    adminHeroImages = [];
  }
  const heroImages = adminHeroImages.length > 0 ? adminHeroImages : heroImageUrl ? [heroImageUrl] : [];
  const [heroIndex, setHeroIndex] = useState(0);
  useEffect(() => {
    if (heroImages.length <= 1) return;
    const id = setInterval(() => {
      setHeroIndex((i) => (i + 1) % heroImages.length);
    }, 6000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heroImages.length]);

  // Fixes a real polish issue: on slower connections, a plain <img> paints
  // progressively (visibly blocky/incomplete) while text is already
  // sitting on top of it. Rather than fade the <img> in immediately on
  // mount (which finishes before slow image bytes even arrive), we only
  // reveal it once the browser reports the image fully loaded - until
  // then, visitors see the clean solid gradient behind it with fully
  // readable text, never a half-loaded photo. This is the same pattern
  // TripAdvisor/Booking.com use for hero images.
  const [heroLoaded, setHeroLoaded] = useState(false);

  const [adFormOpen, setAdFormOpen] = useState(false);
  const [pendingAd, setPendingAd] = useState(null); // ad row awaiting payment confirmation
  const [tripBuilderOpen, setTripBuilderOpen] = useState(false);

  // Trust strip shows a real "Verified on [date]" - the most recent
  // last_verified_at across all approved listings - never a fabricated or
  // hardcoded date. If nothing has a verification date yet, the strip
  // simply omits that item rather than showing something untrue.
  const mostRecentVerifiedDate = allApproved.reduce((latest, item) => {
    if (!item.last_verified_at) return latest;
    const d = new Date(item.last_verified_at);
    return !latest || d > latest ? d : latest;
  }, null);
  const verifiedDateLabel = mostRecentVerifiedDate
    ? mostRecentVerifiedDate.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : null;

  useEffect(() => {
    if (location.hash === "#advertise") {
      const el = document.getElementById("advertise");
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 100);
      }
    }
  }, [location]);

  return (
    <div>
      {/* Hero */}
      <section className="relative text-white overflow-hidden min-h-[640px] flex items-center bg-gradient-to-br from-teal-900 via-teal-800 to-slate-900">
        {!settingsLoading &&
          heroImages.map((src, i) => {
            // Only the first hero photo is fetched on initial page load. The
            // rotation photos mount after that photo has finished, so a slow
            // connection paints the hero quickly instead of downloading every
            // rotation photo (previously ~1 MB) before anything appears.
            if (i > 0 && !heroLoaded) return null;
            return (
              <img
                key={src}
                src={src}
                alt="Zanzibar coastline"
                fetchpriority={i === 0 ? "high" : "low"}
                decoding="async"
                onLoad={() => i === 0 && setHeroLoaded(true)}
                className={
                  "absolute inset-0 w-full h-full object-cover scale-105 transition-opacity duration-[1500ms] ease-in-out " +
                  (heroLoaded && i === heroIndex ? "opacity-100" : "opacity-0")
                }
                onError={(e) => {
                  e.target.style.display = "none";
                  if (i === 0) setHeroLoaded(true);
                }}
              />
            );
          })}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-teal-950/45 to-slate-950/85" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-slate-950/90 to-transparent" />

        <div className="relative max-w-6xl mx-auto px-4 py-24 sm:py-32 text-center w-full">
          <p className="uppercase tracking-[0.35em] text-amber-300 text-xs sm:text-sm font-semibold mb-5">
            Welcome to Zanzibar
          </p>
          <h1 className="font-serif text-5xl sm:text-6xl md:text-8xl font-bold mb-6 leading-[0.98] tracking-tight drop-shadow-2xl">
            {t("Find Your")}
            <br />
            <span className="italic text-amber-200">{t("Zanzibar")}</span>
          </h1>
          <p className="max-w-2xl mx-auto text-slate-100/90 text-base sm:text-xl mb-10 px-2 font-light">
            {t("Hotels, experiences and local places — curated by people who know the island.")}
          </p>

          <SearchAutocomplete
            listings={allApproved}
            placeholder={t("Where do you want to go in Zanzibar?")}
            className="max-w-xl mx-auto mb-4"
          />

          {/* Quick intent chips: one tap to a popular area/section, or to
              the AI planner with the question already typed in. */}
          <div className="flex flex-wrap justify-center gap-2 max-w-xl mx-auto mb-10 px-2">
            {[
              { label: "Paje", to: "/area/east" },
              { label: "Stone Town", to: "/area/stone-town" },
              { label: "Nungwi", to: "/area/north" },
              { label: "Best beaches", to: "/beaches" },
            ].map((chip) => (
              <Link
                key={chip.label}
                to={chip.to}
                className="rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/25"
              >
                {chip.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("zpt:open-agent", {
                    detail: { prompt: "Build me a 3-day Zanzibar itinerary", source: "hero_chip" },
                  })
                )
              }
              className="rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/25"
            >
              3-day itinerary
            </button>
          </div>

          {/* CTA hierarchy: one primary action, one browsing path, one
              direct-help path — instead of 3-4 competing equal buttons,
              so a first-time visitor has one obvious next step. */}
          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 px-4 sm:px-0">
            <button
              onClick={() => {
                // Close the AI chat first so the two panels never overlap.
                window.dispatchEvent(new Event("zpt:close-agent"));
                setTripBuilderOpen(true);
              }}
              className="bg-amber-500 hover:bg-amber-400 transition text-slate-900 font-bold px-7 py-3.5 rounded-full shadow-lg inline-flex items-center justify-center gap-2"
            >
              <Compass className="w-5 h-5" /> Plan My Zanzibar Trip
            </button>
            <Link
              to="/things-to-do"
              className="bg-white text-teal-900 font-bold px-7 py-3.5 rounded-full hover:bg-amber-50 transition shadow-lg"
            >
              {t("Explore Zanzibar")}
            </Link>
          </div>

          {/* Third path is a quiet text link, so the two buttons above stay
              the clear choices (same wording as the header button). */}
          <p className="mt-5 text-sm">
            <a
              href="https://wa.me/255635442732"
              target="_blank"
              rel="noreferrer"
              className="text-slate-100/90 underline underline-offset-4 decoration-white/40 hover:text-white hover:decoration-white"
            >
              Talk to a Local Expert on WhatsApp
            </a>
          </p>

          {/* Trust strip - every claim here is either a fixed, true fact
              (local team, direct contact, no fees) or computed live from
              the database (verified date), never a static "trust us"
              placeholder. Wraps to 2 lines on small screens instead of
              overflowing. */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-200/90">
            {verifiedDateLabel && (
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="w-4 h-4 text-amber-300" /> Verified on {verifiedDateLabel}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-amber-300" /> Local team
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4 text-amber-300" /> Direct contact
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-300" /> Free for travelers, always
            </span>
          </div>
        </div>
      </section>

      <TripBuilderModal open={tripBuilderOpen} onClose={() => setTripBuilderOpen(false)} />

      {recentListings.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 pt-8">
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-lg font-bold text-slate-900">Pick Up Where You Left Off</h2>
            <button
              type="button"
              onClick={clearRecent}
              className="text-xs font-semibold text-slate-500 hover:text-slate-700 underline py-1"
            >
              Clear
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 snap-x snap-mandatory scrollbar-thin">
            {recentListings.map((l) => (
              <RecentCard key={l.id} item={l} />
            ))}
          </div>
        </section>
      )}

      {/* LocalPulse pulls itself up (-mt-8) to overlap the hero. When the
          "Pick Up" strip sits between them that would cover its cards, so
          give it matching room in that case. */}
      <div className={recentListings.length > 0 ? "pt-10" : ""}>
        <LocalPulse />
      </div>

      {/* Choose Your Zanzibar Story - homepage packaging around the same
          5 categories used by the My Zanzibar Passport stamps (see
          src/lib/stamps.js), so the whole site tells one consistent
          story instead of two separate systems. */}
      <section className="max-w-6xl mx-auto px-4 py-10 sm:py-16">
        <div className="mb-5 sm:mb-8 text-center">
          <p className="text-teal-700 font-semibold text-xs sm:text-sm uppercase tracking-wide">Where do you start?</p>
          <h2 className="text-xl sm:text-3xl font-bold text-slate-900">What Kind of Zanzibar Are You Looking For?</h2>
          <p className="text-slate-500 mt-1 max-w-xl mx-auto text-sm sm:text-base">
            Beach days, Stone Town heritage, island flavours, wild nature, or experiences that bring you closer to
            local life — save places along the way and earn the matching Passport stamp.
          </p>
        </div>
        <div className="flex gap-3 overflow-x-auto snap-x -mx-4 px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-3 lg:grid-cols-5 sm:gap-4 sm:overflow-visible">
          {["beach", "heritage", "food", "nature", "local"].map((key) => {
            const meta = STAMP_TYPES[key];
            return (
              <Link
                key={key}
                to={meta.route}
                className="group shrink-0 w-28 sm:w-auto snap-start rounded-2xl border p-3 sm:p-5 flex flex-col items-center text-center gap-1.5 sm:gap-2 bg-white hover:shadow-lg transition"
                style={{ borderColor: `${meta.color}33` }}
              >
                <span
                  className="flex items-center justify-center w-11 h-11 sm:w-14 sm:h-14 rounded-full sm:mb-1 group-hover:scale-105 transition"
                  style={{ backgroundColor: `${meta.color}14` }}
                >
                  <StampSeal stampKey={key} color={meta.color} size={30} />
                </span>
                <p className="font-bold text-slate-900 text-sm">{meta.label.replace(" Stamp", "")}</p>
                <p className="hidden sm:block text-xs text-slate-500 leading-snug">{meta.description}</p>
                <span className="text-xs font-semibold mt-1" style={{ color: meta.color }}>
                  <span className="sm:hidden">Explore →</span>
                  <span className="hidden sm:inline">Start this story →</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Explore by area - internal links for visitors comparing where to
          stay, and a crawl path search engines can follow to each area's
          indexable landing page. */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="mb-8">
          <p className="text-teal-700 font-semibold text-sm uppercase tracking-wide">Trending in Zanzibar</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Must-Dos in Every Corner of the Island</h2>
          <p className="text-slate-500 mt-1">
            Not sure where to stay?{" "}
            <Link to="/where-should-i-stay" className="text-teal-700 font-semibold underline hover:text-teal-800">
              Answer 2 quick questions
            </Link>{" "}
            and we'll point you to the right one.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {AREAS.map((a) => (
            <Link
              key={a.key}
              to={`/area/${a.key}`}
              className="group bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-lg hover:border-teal-300 transition"
            >
              <div className="relative h-36 sm:h-40 overflow-hidden">
                <img
                  src={a.heroImage}
                  alt={a.name}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <span className="absolute bottom-3 left-4 text-white font-bold text-lg">{a.name}</span>
              </div>
              {a.mustDos?.length > 0 && (
                <div className="p-4 flex flex-wrap gap-1.5">
                  {a.mustDos.map((item) => (
                    <span
                      key={item}
                      className="bg-teal-50 text-teal-700 text-xs font-medium px-2.5 py-1 rounded-full"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              )}
            </Link>
          ))}
        </div>
      </section>

      <StatsCounter />

      <WebsiteReviews />

      <TravelerStories />

      <DealsSection />

      {/* Local collections teaser - report section 5 asks the homepage to
          surface curated lists, not just raw categories. Shows the first
          3; the full set lives at /collections. */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-teal-700 font-semibold text-sm uppercase tracking-wide">Curated by us</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Zanzibar Collections</h2>
          </div>
          <Link to="/collections" className="text-teal-700 font-semibold hover:underline hidden md:block">
            View All →
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {COLLECTIONS.map((c) => ({ ...c, count: filterListingsForCollection(allApproved, c.match).length }))
            .filter((c) => c.count > 0)
            .slice(0, 3)
            .map((c) => {
              const count = c.count;
              return (
              <Link
                key={c.key}
                to={`/collections/${c.key}`}
                className="group block bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-lg hover:border-teal-300 transition"
              >
                {c.coverImage && (
                  <div className="h-36 overflow-hidden">
                    <img
                      src={c.coverImage}
                      alt={c.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                )}
                <div className="p-6">
                  <h3 className="font-bold text-lg text-slate-900 mb-1">{c.title}</h3>
                  <p className="text-teal-700 text-sm font-semibold mb-3">{c.tagline}</p>
                  <p className="text-slate-500 text-sm leading-relaxed mb-3">{c.description}</p>
                  <p className="text-xs font-semibold text-slate-500">
                    {count} place{count === 1 ? "" : "s"}
                    {c.estimatedTime ? ` · ${c.estimatedTime}` : ""}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <AdvertiseSection />

      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-teal-700 font-semibold text-sm uppercase tracking-wide">Top Hotels</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Handpicked For You</h2>
          </div>
          <Link to="/hotels" className="text-teal-700 font-semibold hover:underline hidden md:block">
            View All →
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {hotelsLoading && topHotels.length === 0
            ? // Skeleton cards while the first load is in flight, so this
              // section never sits empty/blank before data arrives.
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-white border border-slate-200 rounded-2xl overflow-hidden animate-pulse">
                  <div className="w-full h-44 bg-slate-200" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                    <div className="h-3 bg-slate-200 rounded w-1/2" />
                  </div>
                </div>
              ))
            : topHotels.map((h) => <GenericCard key={h.id} item={h} sectionKey="hotels" />)}
        </div>
      </section>

      {/* Explore by Category - visual grid (photo + label) so browsing by
          interest is a one-glance, one-tap action, same pattern as the
          area cards above. */}
      <section className="max-w-6xl mx-auto px-4 py-4 pb-16">
        <div className="mb-8">
          <p className="text-teal-700 font-semibold text-sm uppercase tracking-wide">Explore More</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Explore by Category</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {categories.map((c) => (
            <Link
              key={c.key}
              to={`/${c.key}`}
              className="group relative rounded-2xl overflow-hidden h-36 sm:h-44"
            >
              <img
                src={getCategoryImage(c.key)}
                alt={c.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <p className="text-white font-bold text-lg leading-tight">{c.title}</p>
                <p className="text-white/80 text-xs">{c.tag}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Day Trips from Stone Town - most visitors base themselves in Stone
          Town or a coastal hotel, so a short list of nearby tours they can
          do in a single day (no overnight stay needed) helps them plan
          without leaving the homepage. Pulled straight from the "tours"
          category so it's never out of sync with what's actually listed. */}
      {(toursLoading || dayTripTours.length > 0) && (
        <section className="max-w-6xl mx-auto px-4 py-4 pb-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-teal-700 font-semibold text-sm uppercase tracking-wide">Plan Your Day</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Day Trips from Stone Town</h2>
            </div>
            <Link to="/tours" className="text-teal-700 font-semibold hover:underline hidden md:block">
              View All →
            </Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4 snap-x snap-mandatory scrollbar-thin">
            {toursLoading && dayTripTours.length === 0
              ? Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="shrink-0 w-64 bg-white border border-slate-200 rounded-2xl overflow-hidden animate-pulse"
                  >
                    <div className="w-full h-36 bg-slate-200" />
                    <div className="p-4 space-y-2">
                      <div className="h-4 bg-slate-200 rounded w-3/4" />
                      <div className="h-3 bg-slate-200 rounded w-1/2" />
                    </div>
                  </div>
                ))
              : dayTripTours.map((tourItem) => (
                  <Link
                    key={tourItem.id}
                    to={`/tours/${tourItem.id}`}
                    className="group shrink-0 w-64 snap-start bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow border border-slate-100"
                  >
                    <div className="relative h-36 overflow-hidden">
                      <img
                        src={tourItem.image_url}
                        alt={tourItem.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-2 left-2 bg-white/95 text-teal-700 text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm">
                        {tourItem.duration || "Day Trip"}
                      </span>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-sm text-slate-900 line-clamp-2">{tourItem.title}</h3>
                    </div>
                  </Link>
                ))}
          </div>
        </section>
      )}

      {/* Find My Local Host */}
      <section className="max-w-6xl mx-auto px-4 pb-4">
        <Link
          to="/find-host"
          className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-r from-teal-700 to-teal-600 text-white rounded-2xl p-6 sm:p-8 hover:from-teal-800 hover:to-teal-700 transition"
        >
          <div>
            <p className="text-teal-100 font-semibold text-sm uppercase tracking-wide">
              New
            </p>
            <h2 className="text-xl sm:text-2xl font-bold">Find My Local Host</h2>
            <p className="text-teal-50 text-sm mt-1">
              Answer a few quick questions, get matched with a real local, chat on WhatsApp.
            </p>
          </div>
          <span className="flex-shrink-0 bg-white text-teal-700 font-bold px-5 py-2.5 rounded-full">
            Start →
          </span>
        </Link>
      </section>

      {/* Photo Spot Guide */}
      <section className="max-w-6xl mx-auto px-4 pb-4">
        <Link
          to="/photo-spots"
          className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-2xl p-6 sm:p-8 hover:from-amber-600 hover:to-orange-600 transition"
        >
          <div>
            <p className="text-amber-50 font-semibold text-sm uppercase tracking-wide">New</p>
            <h2 className="text-xl sm:text-2xl font-bold">Best Instagram Spots in Zanzibar</h2>
            <p className="text-amber-50 text-sm mt-1">
              Exact locations, best time of day, and composition tips for the perfect shot.
            </p>
          </div>
          <span className="flex-shrink-0 bg-white text-amber-700 font-bold px-5 py-2.5 rounded-full">
            View Spots →
          </span>
        </Link>
      </section>

      {/* Interactive map */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="mb-8">
          <p className="text-teal-700 font-semibold text-sm uppercase tracking-wide">Map</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Explore Zanzibar on the Map</h2>
        </div>
        <Suspense
          fallback={
            <div className="h-[420px] rounded-2xl bg-slate-100 animate-pulse flex items-center justify-center text-slate-400 text-sm">
              Loading map...
            </div>
          }
        >
          <ZanzibarMap listings={allApproved} loading={listingsLoading} />
        </Suspense>
      </section>

      {/* Advertise with us */}
      <section id="advertise" className="bg-slate-50 border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-3">Do You Have a Business in Zanzibar?</h2>
          <p className="text-slate-600 mb-8">
            There are two ways to get in front of travelers here — pick whichever fits you.
          </p>

          <div className="grid sm:grid-cols-2 gap-6 text-left">
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h3 className="font-bold text-slate-900 mb-2">1. Free Directory Listing</h3>
              <p className="text-sm text-slate-600 mb-5">
                List your hotel, tour, restaurant or destination in our directory at no cost. No commissions,
                no fees — founding partners get free listings during this period.
              </p>
              <Link
                to="/partner/signup"
                className="inline-block bg-teal-700 text-white font-bold px-5 py-2.5 rounded-full hover:bg-teal-800 transition text-sm"
              >
                Sign Up Free
              </Link>
            </div>

            <div className="bg-white border border-amber-200 rounded-2xl p-6">
              <h3 className="font-bold text-slate-900 mb-2">2. Featured Advertising — ${adPrice}/month</h3>
              <p className="text-sm text-slate-600 mb-5">
                Get your business shown in the dedicated "Featured Businesses" spotlight seen by every visitor
                to the homepage — a paid extra, separate from the free listing above.
              </p>
              <button
                onClick={() => setAdFormOpen(true)}
                className="inline-block bg-amber-500 text-slate-900 font-bold px-5 py-2.5 rounded-full hover:bg-amber-600 transition text-sm"
              >
                Advertise Your Business
              </button>
            </div>
          </div>
        </div>
      </section>

      <AdvertiseFormModal
        open={adFormOpen}
        onClose={() => setAdFormOpen(false)}
        onSubmitted={(ad) => {
          setAdFormOpen(false);
          setPendingAd(ad);
        }}
      />

      {pendingAd && (
        <PaymentInstructions
          itemTitle={`Featured Ad (30 days) - ${pendingAd.business_name}`}
          price={adPrice}
          onClose={() => setPendingAd(null)}
        />
      )}
    </div>
  );
}

// Small, uniform card for the "Pick Up Where You Left Off" strip. The full
// GenericCard is built for wide listing grids; squeezed into a narrow
// scroller it wrapped its buttons and ended up with a different height for
// every card. This one is fixed-size: photo, 2-line name, one-line place,
// and the whole card is a single link to the listing.
function RecentCard({ item }) {
  const place = formatLocation(item.location || "");
  return (
    <Link
      to={listingPath(item, item.category_key)}
      className="group shrink-0 snap-start w-40 sm:w-48 bg-white rounded-xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="relative h-28 sm:h-32 overflow-hidden bg-slate-100">
        <ImageWithFallback
          src={item.image_url}
          alt={item.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {item.is_verified && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 bg-white/95 text-teal-700 text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm">
            <BadgeCheck className="w-3 h-3" />
            Verified
          </span>
        )}
      </div>
      <div className="p-3">
        <p className="text-sm font-bold text-slate-900 leading-snug line-clamp-2 min-h-[2.5rem]">{item.title}</p>
        {place && (
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="w-3 h-3 shrink-0" />
            <span className="truncate">{place}</span>
          </p>
        )}
      </div>
    </Link>
  );
}
