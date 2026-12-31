export default function CartItemCard({
  cartItem,
  isRedeeming = false,
  isRemoving = false,
  onRedeem,
  onRemove,
}) {
  const item = cartItem?.item || {};
  const imageUrl = item.images?.[0] || "";

  return (
    <article className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e4e8e3] bg-white p-4 shadow-xs sm:flex-row sm:items-center">
      <div className="flex items-start gap-4">
        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#f1f2ed]">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={item.title || ""}
              className="h-full w-full object-cover"
            />
          ) : null}
        </div>

        <div className="space-y-1.5">
          {item.condition && (
            <span className="inline-block rounded-md bg-[#f1f2ed] px-2.5 py-0.5 text-xs font-medium text-[#4a574e]">
              {item.condition}
            </span>
          )}

          <h3 className="text-base font-semibold text-[#17422d]">
            {item.title}
          </h3>

          <p className="text-sm text-[#617066]">
            {[item.brandOrMaker, item.size].filter(Boolean).join(" · ")}
          </p>

          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#f3eedc] px-2.5 py-1 text-xs font-semibold text-[#3f4d2d]">
            {item.pointsValue ?? 0} pts
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:flex-col sm:items-center sm:self-center">
        <button
          type="button"
          disabled={isRedeeming}
          onClick={() => onRedeem?.(item.id)}
          className="rounded-lg bg-[#194732] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#123525] disabled:opacity-50"
        >
          {isRedeeming ? "Redeeming..." : "Redeem"}
        </button>

        <button
          type="button"
          disabled={isRemoving}
          onClick={() => onRemove?.(cartItem.id)}
          aria-label="Remove item"
          className="rounded-lg p-2 text-[#6b7870] transition hover:bg-[#f3f5f3] hover:text-[#1d3b2b] disabled:opacity-50"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-4 w-4"
          >
            <path d="M3 6h18M8 6V4h8v2m-9 0v14h10V6" />
          </svg>
        </button>
      </div>
    </article>
  );
}
