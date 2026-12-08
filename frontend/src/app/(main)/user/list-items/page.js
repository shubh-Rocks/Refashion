"use client";

import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import ListingHeader from "@/components/main/user/listing/ListingHeader";
import ItemDetailsForm from "@/components/main/user/listing/ItemDetailsForm";
import PhotoUploadSidebar from "@/components/main/user/listing/PhotoUploadSidebar";
import { zodResolver } from "@hookform/resolvers/zod";
import { listingSchema } from "@/validations/listing.validation";
import { listItem } from "@/hooks/useCreateListing";
import { useAuthStore } from "@/store/authStore";

const DEFAULT_VALUES = {
  title: "",
  description: "",
  category: "",
  type: "",
  size: "",
  condition: "",
  tags: "",
  pointsValue: "",
  photos: [],
};

export default function ListItemPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const listTheItem = listItem();
  const { user } = useAuthStore();
  const userId = user?.id;
  const methods = useForm({
    resolver: zodResolver(listingSchema),
    defaultValues: DEFAULT_VALUES,
    mode: "onTouched",
  });

  const handleResetForm = () => {
    const currentPhotos = methods.getValues("photos") || [];
    currentPhotos.forEach((p) => {
      if (p?.previewUrl) URL.revokeObjectURL(p.previewUrl);
    });
    methods.reset(DEFAULT_VALUES);
  };

  const onSubmit = async (values) => {
    setIsSubmitting(true);

    try {
      const formattedPhotos = (values.photos || []).map(
        ({ previewUrl, ...rest }) => rest,
      );

      const payload = {
        ...values,
        userId,
        photo: formattedPhotos,
      };

      await listTheItem.mutateAsync(payload);
      handleResetForm();
    } catch (error) {
      console.error("failed to list the item:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F9F8F2] py-10 px-4 sm:px-8">
      <div className="mx-auto max-w-[1160px]">
        <ListingHeader />

        <FormProvider {...methods}>
          <form
            onSubmit={methods.handleSubmit(onSubmit)}
            noValidate
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            {/* Left Column */}
            <div className="lg:col-span-8">
              <ItemDetailsForm />
            </div>

            {/* Right Column */}
            <div className="lg:col-span-4">
              <PhotoUploadSidebar
                isSubmitting={isSubmitting}
                onResetForm={handleResetForm}
              />
            </div>
          </form>
        </FormProvider>
      </div>
    </main>
  );
}
