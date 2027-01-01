"use client";

import { useEffect, useState } from "react";
import { userService } from "@/services/user.service";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowLeftRight,
  Coins,
  ShoppingBag,
  MessageCircle,
  Heart,
  Flag,
} from "lucide-react";
import { useItemsById } from "@/hooks/useItemByIdData";
import { useStartConversation } from "@/hooks/useChatQueries";
import { useAuthStore } from "@/store/authStore";
import { useChatStore } from "@/store/useChatStore";
import ItemGallery from "@/components/main/user/home/ItemGallary";
import { useAddToCart } from "@/hooks/useCartData";
import { useWishlistItem } from "@/hooks/useWishlistData";
export default function ItemDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [reportStatus, setReportStatus] = useState("");
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const currentUser = useAuthStore((state) => state.user);
  const setActiveConversationId = useChatStore(
    (state) => state.setActiveConversationId,
  );
  const startConversation = useStartConversation();
  const [chatError, setChatError] = useState("");

  const { data, isPending, isError, error } = useItemsById(id);

  const raw = data?.result ?? data?.data ?? data;
  const item = raw?.item ?? raw;

  const addToCart = useAddToCart();
  const wishlistMutation = useWishlistItem();
  const liked = Boolean(item?.isWishlisted);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  function handleAddToCart() {
    if (!id) return;

    addToCart.mutate(id, {
      onSuccess: () => {
        setToast({ type: "success", message: "Added to cart" });
      },
      onError: (err) => {
        setToast({
          type: "error",
          message:
            err?.response?.data?.message || err.message || "Failed to add",
        });
      },
    });
  }

  const submitReport = async (event) => {
    event.preventDefault();
    setIsSubmittingReport(true);
    setReportStatus("");
    try {
      await userService.createReport({
        itemId: item.id ?? id,
        reason,
        description,
      });
      setReportStatus("Report submitted successfully.");
      setReason("");
      setDescription("");
      setReportOpen(false);
    } catch (err) {
      setReportStatus(
        err?.response?.data?.message || "Could not submit report.",
      );
    } finally {
      setIsSubmittingReport(false);
    }
  };

  const messageOwner = async () => {
    setChatError("");
    if (!item?.user?.id) {
      setChatError(
        "Could not find this item's owner. Reload the page and try again.",
      );
      return;
    }
    if (item.user.id === currentUser?.id) {
      setChatError("You cannot message yourself about your own item.");
      return;
    }
    try {
      const response = await startConversation.mutateAsync({
        receiverId: item.user.id,
        itemId: item.id ?? id,
      });
      setActiveConversationId(response.conversation.id);
      router.push("/user/messages");
    } catch (err) {
      setChatError(
        err?.response?.data?.message || "Could not open this conversation.",
      );
    }
  };

  if (!id || isPending) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="aspect-[4/5] animate-pulse rounded-2xl bg-[#efeae1] lg:col-span-6" />
          <div className="space-y-4 lg:col-span-6">
            <div className="h-8 w-2/3 animate-pulse rounded bg-[#efeae1]" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-[#efeae1]" />
            <div className="h-24 animate-pulse rounded-2xl bg-[#efeae1]" />
          </div>
        </div>
      </main>
    );
  }

  if (isError || !item) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p className="font-medium text-red-600">
          {error?.message || "Item not found"}
        </p>
        <button
          type="button"
          onClick={() => router.back()}
          className="mt-4 rounded-xl border px-4 py-2 text-sm"
        >
          Back to feed
        </button>
      </main>
    );
  }

  const initials = (item.user?.fullname || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <button
        type="button"
        onClick={() => router.back()}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#3f5247] hover:text-[#14532d]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to feed
      </button>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ItemGallery
            key={item.id ?? id}
            images={item.images}
            title={item.title}
          />
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[#e7f0ea] px-2.5 py-1 text-xs font-semibold uppercase text-[#14532d]">
              {item.status || "APPROVED"}
            </span>
            {item.condition && (
              <span className="rounded-md bg-[#eef2ec] px-2.5 py-1 text-xs font-semibold uppercase text-[#2d4a3a]">
                {item.condition}
              </span>
            )}
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-[#14532d] sm:text-4xl">
              {item.title}
            </h1>
            <div className="flex items-center gap-2 text-2xl font-bold text-[#14532d]">
              <Coins className="h-6 w-6 text-[#c58b32]" />
              <span>{item.pointsValue ?? item.points ?? 0} pts</span>
            </div>
          </div>

          {item.description && (
            <p className="leading-relaxed text-[#4b5550]">{item.description}</p>
          )}

          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-[#e5e7e2] bg-white p-5 sm:grid-cols-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#6b726e]">
                Category
              </p>
              <p className="mt-1 font-semibold text-[#14532d]">
                {item.category || "-"}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#6b726e]">
                Type
              </p>
              <p className="mt-1 font-semibold text-[#14532d]">
                {item.type || "-"}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#6b726e]">
                Size
              </p>
              <p className="mt-1 font-semibold text-[#14532d]">
                {item.size || "-"}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#6b726e]">
                Condition
              </p>
              <p className="mt-1 font-semibold text-[#14532d]">
                {item.condition || "-"}
              </p>
            </div>
          </div>

          {Array.isArray(item.tags) && item.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[#e2e5df] bg-[#faf9f6] px-3 py-1 text-xs text-[#4b5550]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-3 rounded-2xl bg-[#f5f3ea] p-4">
            {item.user?.avatar ? (
              <img
                src={item.user.avatar}
                alt={item.user.fullname}
                className="h-11 w-11 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#14532d] text-sm font-semibold text-white">
                {initials}
              </div>
            )}
            <div>
              <p className="font-semibold text-[#1f2924]">
                {item.user?.fullname || "Member"}
              </p>
              <p className="text-sm text-[#6b726e]">
                @{item.user?.username || "member"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              className="flex items-center justify-center gap-2 rounded-xl bg-[#14532d] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0f3f22]"
            >
              <ArrowLeftRight className="h-4 w-4" />
              Request swap
            </button>
            <button
              type="button"
              className="flex items-center justify-center gap-2 rounded-xl bg-[#e6eedf] px-5 py-3 text-sm font-semibold text-[#14532d] hover:bg-[#d8e5cc]"
            >
              <Coins className="h-4 w-4" />
              Redeem with points
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleAddToCart}
              type="button"
              className="inline-flex items-center gap-2 rounded-xl border border-[#dfe3dc] bg-white px-4 py-2.5 text-sm font-medium text-[#1f2924] hover:bg-[#f7f7f4]"
            >
              <ShoppingBag className="h-4 w-4" />
              {addToCart.isPending ? "Adding..." : "Add to cart"}
            </button>
            {toast && (
              <div
                role="status"
                className={`fixed right-5 bottom-5 z-50 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-md ${
                  toast.type === "success"
                    ? "border-[#c7dbc9] bg-[#e3ecdc] text-[#17422d]"
                    : "border-[#e8c5be] bg-[#f3e4df] text-[#7a2e22]"
                }`}
              >
                <span>{toast.message}</span>
                <button
                  type="button"
                  onClick={() => setToast(null)}
                  className="text-xs opacity-70 hover:opacity-100"
                >
                  ✕
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={messageOwner}
              disabled={startConversation.isPending}
              className="inline-flex items-center gap-2 rounded-xl border border-[#dfe3dc] bg-white px-4 py-2.5 text-sm font-medium text-[#1f2924] hover:bg-[#f7f7f4]"
            >
              <MessageCircle className="h-4 w-4" />
              {startConversation.isPending ? "Opening..." : "Message owner"}
            </button>
            {item.user?.id !== currentUser?.id && (
              <button
                type="button"
                onClick={() =>
                  wishlistMutation.mutate({
                    itemId: item.id ?? id,
                    isWishlisted: liked,
                  })
                }
                disabled={wishlistMutation.isPending}
                aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#dfe3dc] bg-white text-[#1f2924] hover:bg-[#f7f7f4] disabled:opacity-60"
              >
                <Heart
                  className={`h-4 w-4 ${
                    liked ? "fill-[#14532d] text-[#14532d]" : ""
                  }`}
                />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setReportOpen((open) => !open);
                setReportStatus("");
              }}
              className="inline-flex items-center gap-1.5 px-2 py-2 text-sm text-[#5c6560] hover:text-[#1f2924]"
            >
              <Flag className="h-4 w-4" />
              Report
            </button>
          </div>
          {wishlistMutation.isError && (
            <p role="status" className="text-sm text-red-700">
              {wishlistMutation.error?.response?.data?.message ||
                "Could not update wishlist."}
            </p>
          )}
          {chatError && <p className="text-sm text-red-600">{chatError}</p>}
          {reportOpen && (
            <form
              onSubmit={submitReport}
              className="space-y-3 rounded-xl border border-[#dfe3dc] bg-white p-4"
            >
              <h2 className="font-semibold text-[#14532d]">
                Report {item.title}
              </h2>
              <input
                required
                minLength={3}
                maxLength={100}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Complaint reason"
                className="w-full rounded-lg border border-[#dfe3dc] px-3 py-2 text-sm"
              />
              <textarea
                required
                minLength={10}
                maxLength={2000}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe your complaint"
                rows={4}
                className="w-full rounded-lg border border-[#dfe3dc] px-3 py-2 text-sm"
              />
              <button
                disabled={isSubmittingReport}
                className="rounded-lg bg-[#14532d] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {isSubmittingReport ? "Sending..." : "Send report"}
              </button>
            </form>
          )}
          {reportStatus && (
            <p className="text-sm text-[#14532d]">{reportStatus}</p>
          )}
        </div>
      </div>
    </main>
  );
}
