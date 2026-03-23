import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useBusinessProfile, useUpdateProfile } from "../hooks/useReviews";
import { useEffect } from "react";

const schema = z.object({
  businessName: z.string().min(1),
  city: z.string().optional(),
  category: z.string().optional(),
  tonePreference: z.enum(["friendly", "formal", "apologetic", "brief"]),
  autoPostEnabled: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

export default function Settings() {
  const { data: profile } = useBusinessProfile();
  const update = useUpdateProfile();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { tonePreference: "friendly", autoPostEnabled: false },
  });

  useEffect(() => {
    if (profile) reset({
      businessName: profile.businessName,
      city: profile.city ?? "",
      category: profile.category ?? "",
      tonePreference: profile.tonePreference as FormValues["tonePreference"] ?? "friendly",
      autoPostEnabled: profile.autoPostEnabled ?? false,
    });
  }, [profile]);

  const onSubmit = (data: FormValues) => update.mutate(data);

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-xl font-semibold text-gray-900">Settings</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <h2 className="text-sm font-medium text-gray-700">Business profile</h2>

        {[
          { id: "businessName", label: "Business name" },
          { id: "city",         label: "City" },
          { id: "category",     label: "Category (e.g. Restaurant)" },
        ].map(({ id, label }) => (
          <div key={id}>
            <label className="block text-xs text-gray-500 mb-1">{label}</label>
            <input
              {...register(id as keyof FormValues)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        ))}

        <div>
          <label className="block text-xs text-gray-500 mb-1">Reply tone</label>
          <select
            {...register("tonePreference")}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="friendly">Friendly</option>
            <option value="formal">Formal</option>
            <option value="apologetic">Apologetic</option>
            <option value="brief">Brief</option>
          </select>
        </div>

        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" {...register("autoPostEnabled")} className="rounded" />
          <span className="text-sm text-gray-600">Auto-post approved replies to Google</span>
        </label>

        <button
          type="submit"
          disabled={update.isPending}
          className="w-full py-2 text-sm bg-brand-500 text-white rounded-lg hover:bg-brand-600 disabled:opacity-50 transition-colors"
        >
          {update.isPending ? "Saving..." : "Save changes"}
        </button>

        {update.isSuccess && (
          <p className="text-xs text-green-600 text-center">Saved successfully</p>
        )}
      </form>
    </div>
  );
}
