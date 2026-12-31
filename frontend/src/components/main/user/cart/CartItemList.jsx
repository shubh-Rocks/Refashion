import CartItemCard from "./CartItemCard";

export default function CartItemList({
  items = [],
  isLoading = false,
  isError = false,
  redeemingItemId = null,
  removingItemId = null,
  onRedeem,
  onRemove,
  onFindMore,
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-[#17422d]">Saved pieces</h2>
        <span className="rounded-full bg-[#e5ece2] px-3 py-1 text-xs font-medium text-[#2c4a38]">
          {items.length} {items.length === 1 ? "item" : "items"}
        </span>
      </div>

      {isLoading && (
        <div className="space-y-3">
          <div className="h-32 animate-pulse rounded-2xl border border-[#e3e7e2] bg-white" />
          <div className="h-32 animate-pulse rounded-2xl border border-[#e3e7e2] bg-white" />
        </div>
      )}

      {!isLoading && isError && (
        <div className="rounded-2xl border border-[#e3e7e2] bg-white p-6 text-sm text-[#4f5d54]">
          Could not load your cart items.
        </div>
      )}

      {!isLoading && !isError && items.length === 0 && (
        <div className="rounded-2xl border border-[#e3e7e2] bg-white p-8 text-center">
          <p className="text-sm font-medium text-[#1d3b2b]">
            Your cart is empty.
          </p>
          <button
            type="button"
            onClick={onFindMore}
            className="mt-4 rounded-lg border border-[#d6ddd6] px-4 py-2 text-sm font-medium text-[#17422d] hover:bg-[#f2f5f2]"
          >
            Find more pre-loved pieces
          </button>
        </div>
      )}

      {!isLoading && !isError && items.length > 0 && (
        <div className="space-y-4">
          {items.map((cartItem) => (
            <CartItemCard
              key={cartItem.id}
              cartItem={cartItem}
              isRedeeming={redeemingItemId === cartItem.item?.id}
              isRemoving={removingItemId === cartItem.id}
              onRedeem={onRedeem}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}
    </div>
  );
}
