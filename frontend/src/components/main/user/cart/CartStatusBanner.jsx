export default function CartStatusBanner({
  isCovered = true,
  remainingPoints = 0,
}) {
  if (isCovered) {
    return (
      <div className="rounded-xl bg-[#e3ecdc] px-4 py-3 text-sm">
        <p className="font-semibold text-[#194732]">You&apos;re covered</p>
        <p className="mt-0.5 text-xs text-[#3b5744]">
          You&apos;ll have {remainingPoints} pts left if you redeem every piece.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-[#f3e4df] px-4 py-3 text-sm">
      <p className="font-semibold text-[#7a2e22]">Insufficient points</p>
      <p className="mt-0.5 text-xs text-[#8b453a]">
        You need {remainingPoints} more pts to redeem every piece.
      </p>
    </div>
  );
}
