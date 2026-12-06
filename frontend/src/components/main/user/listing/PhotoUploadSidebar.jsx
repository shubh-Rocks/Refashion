"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, X, Loader2 } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { validateImageFile } from "@/validations/listing.validation";
import imageCompression from "browser-image-compression";
import { useImageKitUpload } from "@/hooks/useCreateListing";

const COMPRESSION_OPTION = {
  maxSizeMB: 1,
  maxWidthOrHeight: 1600,
  useWebWorker: true,
};

// to store the hahes and generate the hases of the new image are going to upload

const HASH_STORAGE_KEY = "imagekit_uploaded_hashes";

async function getfileHash(file) {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

function readHashCache() {
  try {
    const raw = sessionStorage.getItem(HASH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeHashCache(cache) {
  try {
    sessionStorage.setItem(HASH_STORAGE_KEY, JSON.stringify(cache));
  } catch {
    return {};
  }
}

export default function PhotoUploadSidebar({ isSubmitting, onResetForm }) {
  const fileInputRef = useRef(null);
  const router = useRouter();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const {
    register,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext();

  const { mutateAsync: uploadPhoto, isPending, error } = useImageKitUpload();
  const photos = watch("photos") || [];
  const isBusy = isSubmitting || isUploading;

  useEffect(() => {
    register("photos");
  }, [register]);

  const handleFileChange = async (e) => {
    setUploadError("");
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files);

      for (const file of selectedFiles) {
        const errorMsg = validateImageFile(file);
        if (errorMsg) {
          setUploadError(errorMsg);
          e.target.value = "";
          return;
        }
      }
      setIsUploading(true);
      try {
        const existingHashes = new Set(
          photos.map((p) => p?.hash).filter(Boolean),
        );

        const batchHashes = new Set();
        const cache = readHashCache();
        let cacheUpdated = false;
        let skippedCount = 0;

        const results = await Promise.all(
          selectedFiles.map(async (file) => {
            const compressedFile = await imageCompression(
              file,
              COMPRESSION_OPTION,
            );

            const hash = await getfileHash(compressedFile);
            if (existingHashes.has(hash) || batchHashes.has(hash)) {
              skippedCount += 1;
              return null;
            }
            batchHashes.add(hash);
            const previewUrl = URL.createObjectURL(compressedFile);
            if (cache[hash]) {
              return { ...cache[hash], hash, previewUrl };
            }

            const uploaded = await uploadPhoto(compressedFile);

            const record = {
              ...uploaded,
              hash,
            };

            cache[hash] = {
              url: uploaded.url,
              fileId: uploaded.fileId,
              name: uploaded.name,
              hash,
            };

            cacheUpdated = true;

            return { ...record, previewUrl };
          }),
        );
        if (cacheUpdated) {
          writeHashCache(cache);
        }
        const newPhotos = results.filter(Boolean);
        if (newPhotos.length > 0) {
          setValue("photos", [...photos, ...newPhotos], {
            shouldValidate: true,
            shouldDirty: true,
          });
        }

        if (skippedCount > 0) {
          setUploadError(
            skippedCount === 1
              ? "1 duplicate photo was already added or skipped."
              : `${skippedCount} duplicate photos were already added and skipped`,
          );
        }
      } catch (err) {
        setUploadError(err?.message || "Failed to compress or upload photos");
      } finally {
        setIsUploading(false);
        e.target.value = "";
      }
    }
  };

  const handleRemovePhoto = (index) => {
    const updated = [...photos];
    if (updated[index]?.previewUrl) {
      URL.revokeObjectURL(updated[index].previewUrl);
    }
    updated.splice(index, 1);
    setValue("photos", updated, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const handleCancel = () => {
    photos.forEach((photo) => {
      if (photo?.previewUrl) {
        URL.revokeObjectURL(photo.previewUrl);
      }
    });
    onResetForm();
    router.back();
  };

  return (
    <div className="flex flex-col space-y-5">
      {/* Photos Upload Card */}
      <div className="rounded-xl border border-[#E5E2D9] bg-[#FAF9F5] p-6 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
        <label className="block text-[13px] font-semibold text-[#184E2D] mb-2.5">
          Photos <span className="text-[#184E2D]">*</span>
        </label>

        <input
          ref={fileInputRef}
          disabled={isBusy}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Dropzone Box */}
        <div
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ")
              fileInputRef.current?.click();
          }}
          className="flex flex-col items-center justify-center h-[168px] rounded-lg border border-dashed border-[#DCDAD2] bg-[#F3F0E4] hover:bg-[#ECE8D9] transition-colors cursor-pointer px-4 text-center"
        >
          <ImagePlus className="h-7 w-7 text-[#184E2D] mb-2.5 stroke-[1.75]" />
          <span className="text-[13px] font-medium text-[#5C665E]">
            Click to upload images
          </span>
        </div>

        {errors.photos && (
          <p className="mt-2 text-[12px] font-medium text-red-600">
            {errors.photos.message}
          </p>
        )}
        {uploadError && (
          <p className="mt-2 text-[12px] font-medium text-red-600">
            {uploadError}
          </p>
        )}

        {/* Uploaded Image Previews */}
        {photos.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {photos.map((photo, idx) => (
              <div
                key={photo.previewUrl}
                className="relative group aspect-square rounded-md overflow-hidden border border-[#DCDAD2]"
              >
                <img
                  src={photo.previewUrl}
                  alt={`Preview ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleRemovePhoto(idx)}
                  className="absolute top-1 right-1 rounded-full bg-black/65 p-1 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Remove image"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Primary Submit Button */}
      <button
        type="submit"
        disabled={isBusy}
        className="w-full flex items-center justify-center rounded-lg bg-[#14532D] hover:bg-[#0F4223] disabled:opacity-60 text-white font-semibold text-[14px] py-3.5 px-4 shadow-sm transition-colors cursor-pointer"
      >
        {isBusy ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {isUploading ? "Uploading photo..." : "Submitting..."}
          </>
        ) : (
          "Submit for approval"
        )}
      </button>

      {/* Cancel Action */}
      <button
        type="button"
        onClick={handleCancel}
        disabled={isSubmitting}
        className="w-full text-center text-[13px] font-semibold text-[#184E2D] hover:underline py-1 transition-all cursor-pointer"
      >
        Cancel
      </button>
    </div>
  );
}
