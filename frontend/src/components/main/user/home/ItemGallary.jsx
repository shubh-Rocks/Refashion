"use client";

import { useState } from "react";

function getImageUrl(img) {
  return typeof img === "string" ? img : img?.url || null;
}

export default function ItemGallery({ images = [], title = "Item image" }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeImages = Array.isArray(images)
    ? images.map(getImageUrl).filter(Boolean)
    : [];
  const currentImage = safeImages[activeIndex] || null;

  return (
    <div className="space-y-3">
      <div className="aspect-square w-full overflow-hidden rounded-2xl bg-[#efeae1]">
        {currentImage ? (
          <img
            src={currentImage}
            alt={`${title} - photo ${activeIndex + 1}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-[#5c6b63]">
            No photo available
          </div>
        )}
      </div>

      {safeImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {safeImages.map((src, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                  isActive
                    ? "border-[#14532d]"
                    : "border-transparent opacity-75 hover:opacity-100"
                }`}
              >
                <img
                  src={src}
                  alt={`${title} thumbnail ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
