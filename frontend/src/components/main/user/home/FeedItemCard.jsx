"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { useWishlistItem } from "@/hooks/useWishlistData";

export default function FeedItemCard({ item, currentUserId }) {
  const wishlistMutation = useWishlistItem();
  const liked = Boolean(item.isWishlisted);

  const sellerId = item.sellerId || item.userId || item.seller?.id;
  const isOwner = Boolean(
    currentUserId && sellerId && sellerId === currentUserId,
  );
  const sellerLabel = item.seller?.handle || item.seller?.name || "member";
  const firstImage = item.images?.[0];
  
  const imageSrc =
    (typeof firstImage === "string" ? firstImage : firstImage?.url) ||
    item.imageUrl ||
    "/placeholder-item.png";

  const detailHrf = `/user/items/${item.id}`;
  return (
    <article className="flex flex-col min-w-0 p-3">
      <Link
        href={detailHrf}
        className="relative aspect-[4/4.6] w-full rounded-xl overflow-hidden bg-[#eae5dc] mb-3 group block"
      >
        <img
          src={imageSrc}
          alt={item.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {item.condition && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white/95 text-[#115035] text-[11px] font-bold uppercase">
            {item.condition}
          </span>
        )}

        {isOwner && (
          <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-[#e6c473] text-[#115035] text-[11px] font-bold uppercase">
            Your item
          </span>
        )}

        {item.points !== undefined && (
          <span className="absolute bottom-3 right-3 px-3 py-1 rounded-md bg-[#115035] text-white text-xs font-bold">
            {item.points} pts
          </span>
        )}
      </Link>

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-[#115035] truncate">
            {item.title}
          </h3>
          <p className="text-xs text-[#6b7268] mt-0.5 truncate">
            {item.size ? `Size ${item.size} · ` : ""}Listed by {sellerLabel}
          </p>
        </div>

        {!isOwner && (
          <button
            type="button"
            onClick={() =>
              wishlistMutation.mutate({
                itemId: item.id,
                isWishlisted: liked,
              })
            }
            disabled={wishlistMutation.isPending}
            aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
            className="w-9 h-9 rounded-lg border border-[#dcdad2] bg-white flex items-center justify-center shrink-0 cursor-pointer hover:bg-[#faf9f5] disabled:cursor-wait disabled:opacity-60"
          >
            <Heart
              size={16}
              className={
                liked ? "fill-[#115035] text-[#115035]" : "text-[#115035]"
              }
            />
          </button>
        )}
      </div>
      {wishlistMutation.isError && (
        <p role="status" className="mt-1 text-xs text-red-700">
          {wishlistMutation.error?.response?.data?.message ||
            "Could not update wishlist."}
        </p>
      )}
    </article>
  );
}
