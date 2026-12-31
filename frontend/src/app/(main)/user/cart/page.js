"use client";

import CartHeader from "@/components/main/user/cart/CartHeader";
import CartItemList from "@/components/main/user/cart/CartItemList";
import CartOrderSummary from "@/components/main/user/cart/CartOrderSummary";
import { useGetCartItem } from "@/hooks/useCartData";
import { useWalletData } from "@/hooks/useWalletData";

export default function CartPage() {
  const cartQuery = useGetCartItem();
  const { query } = useWalletData();
  const items = cartQuery.data?.response?.cartItems ?? [];
  const availableBalance = query?.data?.balance;
  const isLoading = cartQuery.isLoading;
  const isError = cartQuery.isError;
  const redeemingItemId = null;
  const removingItemId = null;

  const handleKeepBrowsing = () => {};
  const handleFindMore = () => {};
  const handleRedeem = (itemId) => {};
  const handleRemove = (cartItemId) => {};

  return (
    <main className="min-h-screen bg-[#f8f7f2] px-4 py-8 text-[#1d3b2b] sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <CartHeader onKeepBrowsing={handleKeepBrowsing} />

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <section className="lg:col-span-8">
            <CartItemList
              items={items}
              isLoading={isLoading}
              isError={isError}
              redeemingItemId={redeemingItemId}
              removingItemId={removingItemId}
              onRedeem={handleRedeem}
              onRemove={handleRemove}
              onFindMore={handleFindMore}
            />
          </section>

          <aside className="lg:col-span-4">
            <CartOrderSummary
              items={items}
              availableBalance={availableBalance}
              onFindMore={handleFindMore}
            />
          </aside>
        </div>
      </div>
    </main>
  );
}
