import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { api } from "../services/api";
import { categories } from "../utils/constants";

const schema = z.object({ category: z.string().min(1), description: z.string().min(10).max(1000), photo: z.instanceof(FileList).optional() });

export function NewComplaintPage() {
  const navigate = useNavigate();
  const [preview, setPreview] = useState<string | null>(null);
  const { register, handleSubmit, formState, watch } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const file = watch("photo")?.[0];

  if (file && !preview) setPreview(URL.createObjectURL(file));

  return (
    <form className="mx-auto max-w-2xl space-y-4" onSubmit={handleSubmit(async (values) => {
      const data = new FormData();
      data.append("category", values.category);
      data.append("description", values.description);
      if (values.photo?.[0]) data.append("photo", values.photo[0]);
      await api.post("/complaints", data);
      navigate("/resident/complaints");
    })}>
      <h1 className="text-2xl font-semibold">New complaint</h1>
      <div className="card space-y-4">
        <div><label className="text-sm font-medium">Category</label><select className="input mt-1" {...register("category")}><option value="">Select category</option>{categories.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div><label className="text-sm font-medium">Description</label><textarea className="input mt-1 min-h-32" {...register("description")} /></div>
        <div><label className="text-sm font-medium">Photo</label><input className="input mt-1" type="file" accept="image/*" {...register("photo")} /></div>
        {preview && <img src={preview} alt="Complaint preview" className="max-h-72 rounded-lg border border-slate-200 object-cover" />}
        <button className="btn-primary" disabled={formState.isSubmitting}>{formState.isSubmitting ? "Submitting..." : "Submit complaint"}</button>
      </div>
    </form>
  );
}
