import CartStatusBanner from "./CartStatusBanner";

export default function CartOrderSummary({
  items = [],
  availableBalance = 0,
  onFindMore,
}) {
  const piecesCount = items.length;
  const subtotal = items.reduce(
    (sum, entry) => sum + (entry?.item?.pointsValue ?? 0),
    0,
  );
  const remainingAfterAll = availableBalance - subtotal;
  const isCovered = remainingAfterAll >= 0;

  return (
    <div className="rounded-3xl border border-[#e7e4d6] bg-[#f4f1e6] p-6 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#707d73] uppercase">
            Points checkout
          </p>
          <h2 className="mt-1 text-2xl font-bold text-[#17422d]">
            Order summary
          </h2>
          <p className="mt-0.5 text-sm text-[#637067]">
            Your saved pieces, at a glance.
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e6ebe2] text-[#194732]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-5 w-5"
          >
            <path d="M6 7h12l-1 12H7L6 7Zm3-3a3 3 0 0 1 6 0v3H9V4Z" />
          </svg>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-[#ece9dc] bg-[#faf8f2] p-4">
        <p className="text-xs text-[#69776d]">Available balance</p>
        <p className="mt-1 text-2xl font-bold text-[#17422d]">
          {availableBalance}{" "}
          <span className="text-sm font-medium text-[#5c6a60]">pts</span>
        </p>

        <dl className="mt-4 space-y-2.5 border-t border-[#ece9dc] pt-3 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-[#5c6a60]">Pieces in cart</dt>
            <dd className="font-semibold text-[#17422d]">{piecesCount}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-[#5c6a60]">Points subtotal</dt>
            <dd className="font-semibold text-[#17422d]">{subtotal} pts</dd>
          </div>
          <div className="flex items-center justify-between border-t border-[#ece9dc] pt-2.5 text-base font-bold text-[#17422d]">
            <dt>Total points</dt>
            <dd>{subtotal} pts</dd>
          </div>
        </dl>
      </div>

      <div className="mt-4">
        <CartStatusBanner
          isCovered={isCovered}
          remainingPoints={Math.abs(remainingAfterAll)}
        />
      </div>

      <p className="mt-4 text-xs leading-relaxed text-[#6b786f]">
        Redeem pieces one at a time from the list. You can redeem any item that
        fits your current balance—no cash checkout.
      </p>

      <button
        type="button"
        onClick={onFindMore}
        className="mt-5 flex w-full items-center justify-between rounded-xl border border-[#dcd9cc] bg-[#faf8f2] px-4 py-3 text-sm font-medium text-[#17422d] transition hover:bg-white"
      >
        <span>Find more pre-loved pieces</span>
        <span aria-hidden="true">-&gt;</span>
      </button>
    </div>
  );
}
