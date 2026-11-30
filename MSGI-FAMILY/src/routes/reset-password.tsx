import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password — MSGI Family" },
      { name: "description", content: "Choose a new password for your MSGI Family account." },
      { property: "og:title", content: "Reset password — MSGI Family" },
      { property: "og:description", content: "Choose a new password for your MSGI Family account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (pw.length < 8 || !/\d/.test(pw) || !/[A-Za-z]/.test(pw)) { toast.error("Use 8+ characters with a letter and a number"); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Password updated");
    navigate({ to: "/dashboard" });
  };
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy-deep px-5 text-ivory">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 20%, oklch(0.74 0.13 80 / 0.15) 0%, transparent 55%)",
        }}
      />
      <form
        onSubmit={submit}
        className="animate-card-rise relative z-10 w-full max-w-sm space-y-5 rounded-3xl border border-gold/30 bg-navy-deep/80 p-8 shadow-glow backdrop-blur-xl"
      >
        <div className="animate-crest-in mx-auto flex w-fit rounded-2xl bg-[#fcfbf7] p-1.5 shadow-glow ring-1 ring-gold/50">
          <img src="/images/college-crest.png" alt="MSGI crest" className="h-12 w-12 object-contain" />
        </div>
        <h1 className="text-center text-3xl font-semibold">New password</h1>
        <input
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          placeholder="New password"
          className="w-full rounded-xl border border-gold/30 bg-navy-deep/70 px-4 py-3 text-sm outline-none transition duration-300 focus:border-gold focus:shadow-glow"
        />
        <button
          disabled={busy}
          className="btn-shimmer w-full rounded-xl bg-gold-gradient py-3 font-bold uppercase tracking-[0.2em] text-navy-deep transition duration-300 hover:scale-[1.015] disabled:opacity-60"
        >
          Save
        </button>
      </form>
    </main>
  );
}
