"use client";

import { useWalletData } from "@/hooks/useWalletData";
import { amountAdd } from "@/validations/amountAdd.validaton";
import { useState, useEffect } from "react";

const QUICK_AMOUNTS = [100, 250, 500, 1000, 2500];

export default function PaymentPopup({
  isOpen = true,
  onClose,
  onSubmit,
  isSubmitting = false,
}) {
  const { addPointsMutation } = useWalletData();
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const val = e.target.value;
    if (val === "" || /^\d+$/.test(val)) {
      setAmount(val);
      if (error) setError("");
    }
  };

  const handleQuickSelect = (preset) => {
    setAmount(String(preset));
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const parsed = amountAdd.safeParse({ amount: Number(amount) });
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message || "Enter amount between 10 and 10,000",
      );
      return;
    }

    setError("");

    addPointsMutation.mutate(parsed.data.amount, {
      onSuccess: (status) => {
        // status yahan "PAID" ya "PENDING" aayega (useWalletData ke resolve se)
        onSubmit?.(status);
        setAmount("");
        onClose?.();
      },
      onError: (err) => {
        // Payment cancelled, failed, ya script/API error yahan pakda jayega
        setError(
          err?.response?.data?.message || err?.message || "Payment failed",
        );
      },
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-popup-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-amber-500/20 bg-green-900/70 p-6 text-zinc-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-wider text-amber-400 uppercase">
              Wallet Top-Up
            </p>
            <h2
              id="payment-popup-title"
              className="mt-1 text-xl font-semibold text-white"
            >
              Add Payment Amount
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onClose?.()}
            aria-label="Close popup"
            className="rounded-lg  px-2.5 py-1.5 text-xl text-zinc-100 transition hover:border-zinc-700 hover:text-white cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="topup-amount"
              className="block text-sm font-medium text-zinc-300"
            >
              Enter Amount (₹)
            </label>
            <div className="relative mt-1.5 flex items-center">
              <span className="pointer-events-none absolute left-3.5 text-base font-semibold text-gray-600">
                ₹
              </span>
              <input
                id="topup-amount"
                name="amount"
                type="text"
                inputMode="numeric"
                autoFocus
                placeholder="10 – 10,000"
                value={amount}
                onChange={handleChange}
                className={`w-full rounded-xl border bg-cream py-2.5 pr-4 pl-8 text-base font-semibold text-zinc-900 placeholder-zinc-500 transition outline-none ${
                  error
                    ? "border-red-700 focus:border-red-700"
                    : "border-zinc-800 focus:border-emerald-500"
                }`}
              />
            </div>
            <p className="mt-1.5 text-xs font-medium text-red-400">{error}</p>
          </div>

          {/* Quick Amount Chips */}
          <div>
            <span className="block text-xs font-medium text-zinc-400">
              Quick Select
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {QUICK_AMOUNTS.map((preset) => {
                const isSelected = Number(amount) === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleQuickSelect(preset)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      isSelected
                        ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                        : "border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-amber-500/40 hover:text-amber-300"
                    }`}
                  >
                    +₹{preset.toLocaleString("en-IN")}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 ">
            <button
              type="button"
              onClick={() => onClose?.()}
              disabled={isSubmitting}
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || addPointsMutation.isPending}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-950/60 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting || addPointsMutation.isPending
                ? "Processing..."
                : "Proceed to Pay"}
            </button>
          </div>                  
        </form>
      </div>
    </div>
  );
}
