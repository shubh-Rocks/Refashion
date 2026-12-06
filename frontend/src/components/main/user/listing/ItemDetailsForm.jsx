"use client";

import { loginSchema } from "@/validations/auth.validation";
import { ChevronDown } from "lucide-react";
import { useForm, useFormContext } from "react-hook-form";

const CATEGORIES = [
  "Outerwear",
  "Tops",
  "Bottoms",
  "Dresses",
  "Footwear",
  "Accessories",
];
const TYPES = ["Casual", "Formal", "Vintage", "Activewear", "Streetwear"];
const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "One Size"];
const CONDITIONS = ["New with tags", "Like new", "Good", "Fair"];

export default function ItemDetailsForm() {
  const {
    register,
    watch,
    formState: { errors },
  } = useFormContext();

  const categoryVal = watch("category");
  const typeVal = watch("type");
  const sizeVal = watch("size");
  const conditionVal = watch("condition");

  const labelStyle = "block text-[13px] font-semibold text-[#184E2D] mb-2";
  const inputStyle =
    "w-full rounded-lg border border-[#DCDAD2] bg-[#FAF9F5] px-3.5 py-2.5 text-[14px] text-[#1F2937] placeholder-[#7C827D] shadow-[0_1px_2px_rgba(0,0,0,0.02)] focus:border-[#14532D] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#14532D] transition-colors";
  const errorStyle = "mt-1.5 text-[12px] font-medium text-red-600";

  return (
    <div className="rounded-xl border border-[#E5E2D9] bg-[#FAF9F5] p-6 sm:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
      <div className="space-y-6">
        {/* Title */}
        <div>
          <label htmlFor="title" className={labelStyle}>
            Title <span className="text-[#184E2D]">*</span>
          </label>
          <input
            id="title"
            type="text"
            placeholder="e.g. Oversized wool blazer"
            {...register("title", {
              required: "Title is required",
              minLength: {
                value: 3,
                message: "Title must be at least 3 characters",
              },
            })}
            className={inputStyle}
          />
          {errors.title && <p className={errorStyle}>{errors.title.message}</p>}
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className={labelStyle}>
            Description <span className="text-[#184E2D]">*</span>
          </label>
          <textarea
            id="description"
            rows={4}
            placeholder="Fit, fabric, any flaws..."
            {...register("description", {
              required: "Description is required",
              minLength: {
                value: 10,
                message: "Please provide at least 10 characters",
              },
            })}
            className={`${inputStyle} min-h-[115px] resize-y`}
          />
          {errors.description && (
            <p className={errorStyle}>{errors.description.message}</p>
          )}
        </div>

        {/* Category & Type */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="category" className={labelStyle}>
              Category <span className="text-[#184E2D]">*</span>
            </label>
            <div className="relative">
              <select
                id="category"
                {...register("category", { required: "Category is required" })}
                className={`${inputStyle} appearance-none pr-10 ${
                  !categoryVal ? "text-[#6B7280]" : "text-[#1F2937]"
                }`}
              >
                <option value="" disabled>
                  Select
                </option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7C827D]" />
            </div>
            {errors.category && (
              <p className={errorStyle}>{errors.category.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="type" className={labelStyle}>
              Type <span className="text-[#184E2D]">*</span>
            </label>
            <div className="relative">
              <select
                id="type"
                {...register("type", { required: "Type is required" })}
                className={`${inputStyle} appearance-none pr-10 ${
                  !typeVal ? "text-[#6B7280]" : "text-[#1F2937]"
                }`}
              >
                <option value="" disabled>
                  Select
                </option>
                {TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7C827D]" />
            </div>
            {errors.type && <p className={errorStyle}>{errors.type.message}</p>}
          </div>
        </div>

        {/* Size & Condition */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="size" className={labelStyle}>
              Size <span className="text-[#184E2D]">*</span>
            </label>
            <div className="relative">
              <select
                id="size"
                {...register("size", { required: "Size is required" })}
                className={`${inputStyle} appearance-none pr-10 ${
                  !sizeVal ? "text-[#6B7280]" : "text-[#1F2937]"
                }`}
              >
                <option value="" disabled>
                  Select
                </option>
                {SIZES.map((sz) => (
                  <option key={sz} value={sz}>
                    {sz}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7C827D]" />
            </div>
            {errors.size && <p className={errorStyle}>{errors.size.message}</p>}
          </div>

          <div>
            <label htmlFor="condition" className={labelStyle}>
              Condition <span className="text-[#184E2D]">*</span>
            </label>
            <div className="relative">
              <select
                id="condition"
                {...register("condition", {
                  required: "Condition is required",
                })}
                className={`${inputStyle} appearance-none pr-10 ${
                  !conditionVal ? "text-[#6B7280]" : "text-[#1F2937]"
                }`}
              >
                <option value="" disabled>
                  Select
                </option>
                {CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7C827D]" />
            </div>
            {errors.condition && (
              <p className={errorStyle}>{errors.condition.message}</p>
            )}
          </div>
        </div>

        {/* Tags & Points Value */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="tags" className={labelStyle}>
              Tags
            </label>
            <input
              id="tags"
              type="text"
              placeholder="wool, vintage, green"
              {...register("tags")}
              className={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="pointsValue" className={labelStyle}>
              Points value <span className="text-[#184E2D]">*</span>
            </label>
            <input
              id="pointsValue"
              type="number"
              min="1"
              {...register("pointsValue", {
                required: "Points value is required",
                valueAsNumber: true,
                min: { value: 1, message: "Points must be at least 1" },
              })}
              className={inputStyle}
            />
            {errors.pointsValue && (
              <p className={errorStyle}>{errors.pointsValue.message}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
