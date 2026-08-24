import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { useAuth } from "../context/AuthContext";

const schema = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(8) });

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const { register, handleSubmit, formState } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-sm" onSubmit={handleSubmit(async (values) => {
        try {
          await registerUser(values.name, values.email, values.password);
          navigate("/resident/dashboard");
        } catch {
          setError("Could not create account");
        }
      })}>
        <h1 className="text-2xl font-semibold">Resident registration</h1>
        <label className="mt-6 block text-sm font-medium">Name</label>
        <input className="input mt-1" {...register("name")} />
        <label className="mt-4 block text-sm font-medium">Email</label>
        <input className="input mt-1" {...register("email")} />
        <label className="mt-4 block text-sm font-medium">Password</label>
        <input className="input mt-1" type="password" {...register("password")} />
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <button className="btn-primary mt-5 w-full" disabled={formState.isSubmitting}>Create account</button>
        <p className="mt-4 text-center text-sm text-slate-500">Already registered? <Link className="text-brand" to="/login">Sign in</Link></p>
      </form>
    </div>
  );
}
