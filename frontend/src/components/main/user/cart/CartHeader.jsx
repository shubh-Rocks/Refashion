export default function CartHeader({ onKeepBrowsing }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-xs font-medium tracking-[0.16em] text-[#6d7a70] uppercase">
          Saved for later
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#17422d]">
          Your cart
        </h1>
      </div>

      <button
        type="button"
        onClick={onKeepBrowsing}
        className="rounded-lg border border-[#d6ddd6] bg-white px-4 py-2 text-sm font-medium text-[#1d3b2b] transition hover:bg-[#f2f5f2]"
      >
        + Keep browsing
      </button>
    </header>
  );
}
