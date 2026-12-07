import { useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, BadgeCheck, MessageCircle, Clock, Star, Tag, Heart, Scale } from "lucide-react";
import { useLanguage } from "../lib/LanguageContext";
import { useT } from "../lib/i18n";
import { TAG_OPTIONS } from "../lib/tags";
import { SUITABILITY_OPTIONS } from "../lib/suitability";
import { buildWhatsAppLink } from "../lib/whatsapp";
import { normalizePhone } from "../lib/phone";
import { trackEvent } from "../lib/analytics";
import { formatLocation } from "../lib/locations";
import { useSavedList } from "../lib/SavedListContext";
import { useCompareList } from "../lib/CompareContext";
import ImageWithFallback from "./ImageWithFallback";
import TravelersChoiceBadge from "./TravelersChoiceBadge";
import { isTravelersChoice } from "../lib/travelersChoice";
import { listingPath } from "../lib/slug";

export default function GenericCard({ item, sectionKey, distanceKm }) {
  const { language } = useLanguage();
  const t = useT();
  const { isSaved, toggleSaved } = useSavedList();
  const saved = isSaved(item.id);
  const { isComparing, toggleCompare, compareIds, sectionKey: compareSectionKey, maxCompare } = useCompareList();
  const comparing = isComparing(item.id, sectionKey);
  const compareFull = compareSectionKey === sectionKey && compareIds.length >= maxCompare && !comparing;
  const [toast, setToast] = useState(null); // "saved" | "removed" | null
  const description = (language !== "en" && item[`description_${language}`]) || item.description;
  const itemTags = TAG_OPTIONS.filter((t) => (item.tags || []).includes(t.key));
  const goodForChips = SUITABILITY_OPTIONS.filter((s) => (item.good_for || []).includes(s.key)).slice(0, 2);

  const ownerNumber = normalizePhone(item.whatsapp_number);
  const whatsappUrl = ownerNumber
    ? buildWhatsAppLink(item.title, item.location, ownerNumber)
    : null;

  return (
    // Note: this was previously a single <Link> wrapping the whole card.
    // It's now a <div> so the small "Ask on WhatsApp" button below can be
    // a real <a> without nesting inside another link (invalid HTML).
    // Image/content still opens the detail page; only the footer row
    // changed.
    <div className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow border border-slate-100">
      <div className="relative">
        <Link to={listingPath(item, sectionKey)} className="block">
          <div className="relative h-48 overflow-hidden">
            <ImageWithFallback
              src={item.image_url}
              alt={item.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
            {(item.is_verified || isTravelersChoice(item)) && (
              <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
                {isTravelersChoice(item) && <TravelersChoiceBadge size="sm" />}
                {item.is_verified && (
                  <span className="inline-flex items-center gap-1 bg-white/95 text-teal-700 text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm">
                    <BadgeCheck className="w-3.5 h-3.5" />
                    {t("Verified")}
                  </span>
                )}
              </div>
            )}
          </div>
        </Link>
        {/* Save button lives as a sibling of the <Link>, not inside it -
            a <button> nested inside an <a> is invalid HTML (same reason
            the WhatsApp button below is outside the link too). */}
        <button
          type="button"
          onClick={() => {
            const wasSaved = saved;
            toggleSaved(item.id);
            trackEvent(wasSaved ? "unsave_listing" : "save_listing", { listing_id: item.id, listing_name: item.title });
            setToast(wasSaved ? "removed" : "saved");
            window.setTimeout(() => setToast(null), 3000);
          }}
          aria-label={saved ? t("Remove from My Zanzibar") : t("Save to My Zanzibar")}
          aria-pressed={saved}
          className="absolute top-3 right-3 flex items-center justify-center w-8 h-8 rounded-full bg-white/95 shadow-sm hover:scale-105 transition"
        >
          <Heart className={"w-4 h-4 " + (saved ? "fill-rose-500 text-rose-500" : "text-slate-500")} />
        </button>
        {/* Compare checkbox (Priority 3 - Compare Before You Choose). Sits
            below the Save heart, same visual weight. Disabled once 3 items
            from this category are already selected, rather than hiding it -
            a visitor should see the cap exists, not wonder why it stopped
            responding. */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            if (compareFull) return;
            toggleCompare(item.id, sectionKey);
            trackEvent(comparing ? "compare_remove" : "compare_add", {
              listing_id: item.id,
              listing_name: item.title,
              listing_category: sectionKey,
            });
          }}
          disabled={compareFull}
          aria-label={comparing ? "Remove from compare" : "Add to compare"}
          aria-pressed={comparing}
          title={compareFull ? `You can compare up to ${maxCompare} at a time` : undefined}
          className={
            "absolute top-14 right-3 flex items-center justify-center w-8 h-8 rounded-full shadow-sm transition " +
            (comparing
              ? "bg-teal-700 text-white"
              : compareFull
              ? "bg-white/70 text-slate-300 cursor-not-allowed"
              : "bg-white/95 text-slate-500 hover:scale-105")
          }
        >
          <Scale className="w-4 h-4" />
        </button>
        {toast && (
          <div className="absolute top-12 right-3 z-10 flex items-center gap-2 bg-slate-900/95 text-white text-[11px] font-semibold px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap">
            {toast === "saved" ? "Saved to My Zanzibar" : "Removed from My Zanzibar"}
            {toast === "removed" && (
              <button
                type="button"
                onClick={() => {
                  toggleSaved(item.id);
                  setToast(null);
                }}
                className="underline decoration-white/60 hover:decoration-white"
              >
                Undo
              </button>
            )}
          </div>
        )}
      </div>
      <Link to={listingPath(item, sectionKey)} className="block">
        <div className="p-5 pb-3">
          {item.location && (
            <div className="flex items-center gap-1 text-xs text-slate-500 mb-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>{formatLocation(item.location)}</span>
              {typeof distanceKm === "number" && (
                <span className="ml-1 font-semibold text-teal-700">
                  · {distanceKm < 1 ? "under 1 km" : `${distanceKm.toFixed(1)} km`} away
                </span>
              )}
            </div>
          )}
          <h3 className="font-bold text-lg text-slate-900 mb-2">{item.title}</h3>
          {(item.price_range || item.duration || item.review_count > 0) && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 mb-2">
              {item.price_range && (
                <span className="inline-flex items-center gap-1 font-semibold text-teal-700">
                  <Tag className="w-3.5 h-3.5" />
                  {item.price_range}
                </span>
              )}
              {item.duration && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {item.duration}
                </span>
              )}
              {item.review_count > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  <span className="font-semibold text-slate-800">{item.review_avg}</span>
                  <span>({item.review_count})</span>
                </span>
              )}
            </div>
          )}
          {itemTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {itemTags.map((tag) => (
                <span
                  key={tag.key}
                  className="inline-flex items-center gap-1 bg-teal-50 text-teal-700 text-[11px] font-medium px-2 py-0.5 rounded-full"
                >
                  <tag.icon className="w-3 h-3" strokeWidth={2} />
                  {tag.label}
                </span>
              ))}
            </div>
          )}
          <p className="text-sm text-slate-600 line-clamp-2">{description}</p>
          {item.lens_local_tip && (
            <p className="text-xs text-teal-700 mt-2 line-clamp-2">
              <span className="font-semibold">Why this place:</span> {item.lens_local_tip}
            </p>
          )}
          {goodForChips.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {goodForChips.map((s) => (
                <span
                  key={s.key}
                  className="inline-flex items-center gap-1 bg-slate-50 text-slate-500 text-[11px] font-medium px-2 py-0.5 rounded-full"
                >
                  <s.icon className="w-3 h-3" strokeWidth={2} />
                  {s.label}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>

      {/* Footer row: small WhatsApp shortcut (only if the listing has a
          number) + View Details. Kept small/secondary on purpose so cards
          don't get taller - the full 4-button action area lives on the
          detail page. */}
      <div className="px-5 pb-5 flex items-center gap-2">
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t("Ask on WhatsApp")}: ${item.title}`}
            className="inline-flex items-center gap-1.5 border border-slate-300 hover:border-teal-600 hover:text-teal-700 text-slate-600 text-xs font-semibold px-3 py-1.5 rounded-full transition"
            onClick={() =>
              trackEvent("click_whatsapp_owner", {
                listing_id: item.id,
                listing_name: item.title,
                listing_category: sectionKey,
                listing_location: item.location,
              })
            }
          >
            <MessageCircle className="w-3.5 h-3.5" /> {t("Ask on WhatsApp")}
          </a>
        )}
        <Link
          to={listingPath(item, sectionKey)}
          className="inline-flex items-center gap-1.5 bg-teal-700 group-hover:bg-teal-800 transition text-white text-xs font-semibold px-3.5 py-1.5 rounded-full ml-auto"
        >
          {t("View Details")} →
        </Link>
      </div>
    </div>
  );
}
