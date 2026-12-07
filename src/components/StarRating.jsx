export default function StarRating({ rating, size = "w-4 h-4", interactive = false, onChange }) {
  // Rating inaweza kuwa desimali (mf. wastani 4.3) - tunaonyesha nusu-doti
  // kama TripAdvisor inavyofanya, badala ya kuzunguka tu kwenye namba nzima.
  const rounded = Math.round(rating * 2) / 2;
  const full = Math.floor(rounded);
  const hasHalf = rounded % 1 !== 0;

  const stars = [1, 2, 3, 4, 5].map((n) => {
    const isFull = n <= full;
    const isHalf = !isFull && n === full + 1 && hasHalf;
    return { n, isFull, isHalf };
  });

  const dot = ({ isFull, isHalf }) => (
    <span
      className={`${size} rounded-full inline-block border-2 ${
        isFull || isHalf ? "border-teal-700" : "border-slate-300"
      }`}
      style={{
        background: isFull
          ? "#0f766e"
          : isHalf
          ? "linear-gradient(90deg, #0f766e 50%, transparent 50%)"
          : "transparent",
      }}
    />
  );

  // Display mode: one accessible image instead of five disabled <button>s.
  // (Disabled buttons added 5 tiny 14px targets *per rating* that no screen
  // reader or finger could use, and Lighthouse counted them as tap targets.)
  if (!interactive) {
    return (
      <span
        role="img"
        aria-label={`Rated ${rating} out of 5`}
        className="flex items-center gap-1"
      >
        {stars.map((s) => (
          <span key={s.n}>{dot(s)}</span>
        ))}
      </span>
    );
  }

  // Interactive mode (review form): each star is a real button with a padded
  // hit area (~40x40px) so it clears the 24px WCAG target-size minimum while
  // keeping the visible star exactly the same size.
  return (
    <div className="flex items-center gap-1" role="group" aria-label="Rate from 1 to 5 stars">
      {stars.map(({ n, isFull, isHalf }) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className="flex items-center justify-center p-2 cursor-pointer rounded-md hover:bg-slate-100"
          aria-label={`Rate ${n} out of 5 stars`}
        >
          {dot({ isFull, isHalf })}
        </button>
      ))}
    </div>
  );
}
