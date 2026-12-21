import z from "zod";

export const amountAdd = z.object({
  amount: z.preprocess(
    (val) =>
      val === "" || val === null || val === undefined ? undefined : Number(val),
    z
      .number({
        required_error: "Amount is requried",
        invalid_type_error: "Amount must be valid number",
      })
      .int("Point vlalues are not Allowed ")
      .min(10, "Enter an amount at least 10")
      .max(10000, "Amount cannot exceed 10,000"),
  ),
});
