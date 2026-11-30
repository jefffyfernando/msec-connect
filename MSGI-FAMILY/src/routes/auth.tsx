import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Eye, EyeOff, Camera, Loader2, ArrowLeft, MailCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { loginWithMobile } from "@/lib/auth.functions";
import { CATEGORY_LABEL, COLLEGES, DEPARTMENTS, isCategory, isCollege, normalizeMobile, type Category, type College } from "@/lib/msgi";
const logo = "/images/college-crest.png";
const campus = "/images/eng-campus.jpg";
const women = "/images/womens-college.jpg";

type Search = { college?: College; role?: Category; mode?: "login" | "join" };

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const out: Search = {};
    if (isCollege(s["college"])) out.college = s["college"];
    if (isCategory(s["role"])) out.role = s["role"];
    if (s["mode"] === "login" || s["mode"] === "join") out.mode = s["mode"];
    return out;
  },
  head: () => ({
    meta: [
      { title: "Join or Sign in — MSGI Family" },
      { name: "description", content: "Register as a student, alumni or faculty member of MSEC or MCW, or sign in to MSGI Family." },
      { property: "og:title", content: "Join MSGI Family" },
      { property: "og:description", content: "Request your MSGI Family membership or sign in." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 50 }, (_, i) => currentYear + 5 - i);

const registerSchema = z
  .object({
    full_name: z.string().trim().min(2, "Enter your full name").max(100),
    mobile: z.string().regex(/^\+\d{10,15}$/, "Enter a valid 10-digit mobile number"),
    email: z.string().trim().email("Enter a valid email").max(255),
    college: z.enum(["MSEC", "MCW"]),
    department: z.string().min(1, "Choose your department"),
    admission_year: z.number().int().min(1950).max(currentYear + 1),
    graduation_year: z.number().int().min(1950).max(currentYear + 6).nullable(),
    roll_number: z.string().trim().max(30),
    username: z.string().trim().toLowerCase().regex(/^[a-z0-9_.]{3,20}$/, "3–20 letters, numbers, _ or ."),
    password: z.string().min(8, "At least 8 characters").max(72).regex(/[A-Za-z]/, "Include a letter").regex(/\d/, "Include a number"),
    category: z.enum(["student", "alumni", "faculty"]),
  })
  .refine((d) => d.graduation_year === null || d.graduation_year >= d.admission_year, {
    path: ["graduation_year"],
    message: "Graduation must be after admission",
  });

function Field({ label, error, children }: { label: string; error?: string | undefined; children: ReactNode }) {
  return (
    <label className="block text-left">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.15em] text-gold-soft">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-rose">{error}</span>}
    </label>
  );
}

const inputCls = "w-full rounded-xl border border-gold/30 bg-navy-deep/60 px-4 py-3 text-sm text-ivory placeholder:text-ivory/40 outline-none transition duration-300 focus:border-gold focus:shadow-glow";

function PasswordInput({ value, onChange, placeholder, autoComplete }: { value: string; onChange: (v: string) => void; placeholder: string; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete={autoComplete} className={`${inputCls} pr-12`} />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-gold-soft hover:text-gold">
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "join">(search.mode ?? (search.role ? "join" : "login"));
  const college: College = search.college ?? "MSEC";

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: "/dashboard", replace: true });
    });
  }, [navigate]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-navy-deep text-ivory">
      <img src={college === "MSEC" ? campus : women} alt="" className="animate-kenburns fixed inset-0 h-full w-full object-cover will-change-transform" />
      <div className="fixed inset-0 bg-navy-deep/80 backdrop-blur-sm" />
      <div className="relative z-10 mx-auto flex min-h-screen max-w-xl flex-col items-center px-5 py-10">
        <Link to="/" className="animate-rise mb-6 flex items-center gap-2 self-start text-xs uppercase tracking-[0.25em] text-gold-soft transition hover:text-gold hover:underline">
          <ArrowLeft className="h-3 w-3 transition-transform duration-300 hover:-translate-x-0.5" /> Campus
        </Link>
        <div className="animate-crest-in rounded-2xl bg-[#fcfbf7] p-1.5 shadow-glow ring-1 ring-gold/50">
          <img src={logo} alt="MSGI logo" className="h-14 w-14 object-contain" />
        </div>
        <h1 className="animate-rise mt-4 text-center text-4xl font-semibold md:text-5xl" style={{ animationDelay: ".1s" }}>
          Welcome to <span className="text-gold-gradient">MSGI Family</span>
        </h1>
        <p className="animate-rise mt-1 text-center text-sm text-ivory/70" style={{ animationDelay: ".2s" }}>Your College. Your People. Your Memories.</p>

        <div className="animate-rise relative mt-8 grid w-full grid-cols-2 rounded-2xl border border-gold/30 bg-navy-deep/60 p-1.5 backdrop-blur-md" style={{ animationDelay: ".3s" }}>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-1.5 left-1.5 w-[calc(50%-0.375rem)] rounded-xl bg-gold-gradient shadow-glow transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ transform: mode === "join" ? "translateX(0%)" : "translateX(100%)" }}
          />
          {([["join", "New member? Join"], ["login", "Already a member? Login"]] as const).map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`relative z-10 rounded-xl px-3 py-3 text-xs font-bold uppercase tracking-[0.12em] transition-colors duration-300 md:text-sm ${
                mode === m ? "text-navy-deep" : "text-ivory/80 hover:text-ivory"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div key={mode} className="animate-card-rise mt-6 w-full rounded-3xl border border-gold/30 bg-navy-deep/75 p-6 shadow-glow backdrop-blur-xl md:p-8">
          {mode === "login" ? <LoginForm /> : <RegisterForm initialCollege={college} initialRole={search.role ?? "student"} />}
        </div>
      </div>
    </main>
  );
}

function LoginForm() {
  const navigate = useNavigate();
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!id.trim() || !password) { toast.error("Enter your email or mobile and password"); return; }
    setBusy(true);
    try {
      if (id.includes("@")) {
        const { error } = await supabase.auth.signInWithPassword({ email: id.trim(), password });
        if (error) throw new Error(error.message.includes("confirm") ? "Please verify your email first — check your inbox." : "Invalid email or password");
      } else {
        const r = await loginWithMobile({ data: { mobile: normalizeMobile(id), password } });
        if (!r.ok) throw new Error(r.error);
        const { error } = await supabase.auth.setSession({ access_token: r.access_token, refresh_token: r.refresh_token });
        if (error) throw error;
      }
      if (remember) localStorage.removeItem("msgi-ephemeral");
      else { localStorage.setItem("msgi-ephemeral", "1"); sessionStorage.setItem("msgi-alive", "1"); }
      toast.success("Welcome back to MSGI Family!");
      navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setBusy(false);
    }
  };

  if (forgot) return <ForgotForm onBack={() => setForgot(false)} />;

  return (
    <form onSubmit={submit} className="space-y-4">
      <h2 className="text-3xl font-semibold">Member login</h2>
      <Field label="Email or mobile number">
        <input value={id} onChange={(e) => setId(e.target.value)} placeholder="you@email.com or 98765 43210" autoComplete="username" className={inputCls} />
      </Field>
      <Field label="Password">
        <PasswordInput value={password} onChange={setPassword} placeholder="Your password" autoComplete="current-password" />
      </Field>
      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2 text-ivory/80">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-gold" /> Remember me
        </label>
        <button type="button" onClick={() => setForgot(true)} className="text-gold-soft hover:underline">Forgot password?</button>
      </div>
      <button disabled={busy} className="btn-shimmer flex w-full items-center justify-center gap-2 rounded-xl bg-gold-gradient py-3 font-bold uppercase tracking-[0.2em] text-navy-deep transition duration-300 hover:scale-[1.015] disabled:opacity-60">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Login
      </button>
    </form>
  );
}

function ForgotForm({ onBack }: { onBack: () => void }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = z.string().trim().email().safeParse(email);
    if (!parsed.success) { toast.error("Enter a valid email"); return; }
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, { redirectTo: `${window.location.origin}/reset-password` });
    setBusy(false);
    if (error) toast.error(error.message); else setSent(true);
  };
  if (sent) return <Done title="Check your email" text="We've sent you a link to set a new password." onBack={onBack} />;
  return (
    <form onSubmit={submit} className="animate-rise space-y-4">
      <h2 className="text-3xl font-semibold">Reset password</h2>
      <Field label="Registered email"><input value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="you@email.com" /></Field>
      <button disabled={busy} className="btn-shimmer w-full rounded-xl bg-gold-gradient py-3 font-bold uppercase tracking-[0.2em] text-navy-deep transition duration-300 hover:scale-[1.015] disabled:opacity-60">Send reset link</button>
      <button type="button" onClick={onBack} className="w-full text-sm text-gold-soft hover:underline">Back to login</button>
    </form>
  );
}

function Done({ title, text, onBack }: { title: string; text: string; onBack?: () => void }) {
  return (
    <div className="animate-card-rise space-y-3 text-center">
      <MailCheck className="animate-crest-in mx-auto h-14 w-14 text-gold" />
      <h2 className="text-3xl font-semibold">{title}</h2>
      <p className="text-sm text-ivory/80">{text}</p>
      {onBack && <button onClick={onBack} className="text-sm text-gold-soft hover:underline">Back to login</button>}
    </div>
  );
}

function RegisterForm({ initialCollege, initialRole }: { initialCollege: College; initialRole: Category }) {
  const [f, setF] = useState({
    full_name: "", mobile: "", email: "", college: initialCollege, department: "", admission_year: "", graduation_year: "",
    roll_number: "", username: "", password: "", confirm: "", category: initialRole,
  });
  const [photo, setPhoto] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v, ...(k === "college" ? { department: "" } : {}) }));

  const onPhoto = (file: File | undefined) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { toast.error("Use a JPG, PNG or WEBP photo"); return; }
    if (file.size > 2 * 1024 * 1024) { toast.error("Photo must be under 2 MB"); return; }
    const r = new FileReader();
    r.onload = () => setPhoto(String(r.result));
    r.readAsDataURL(file);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = registerSchema.safeParse({
      ...f,
      mobile: normalizeMobile(f.mobile),
      admission_year: Number(f.admission_year) || 0,
      graduation_year: f.graduation_year ? Number(f.graduation_year) : null,
    });
    const errs: Record<string, string> = {};
    if (!parsed.success) for (const i of parsed.error.issues) errs[String(i.path[0])] ??= i.message;
    if (f.password !== f.confirm) errs["confirm"] = "Passwords don't match";
    if (!photo) errs["photo"] = "Add a profile photograph";
    if (f.category === "alumni" && !f.graduation_year) errs["graduation_year"] = "Alumni need a graduation year";
    setErrors(errs);
    if (Object.keys(errs).length || !parsed.success) { toast.error("Please fix the highlighted fields"); return; }
    const d = parsed.data;
    setBusy(true);
    try {
      const { data: taken } = await supabase.rpc("is_identifier_taken", { _username: d.username, _mobile: d.mobile });
      const t = taken as { username?: boolean; mobile?: boolean } | null;
      if (t?.username || t?.mobile) {
        setErrors({ ...(t.username ? { username: "This username is taken" } : {}), ...(t.mobile ? { mobile: "This mobile number is already registered" } : {}) });
        throw new Error("Some details are already in use");
      }
      const { error } = await supabase.auth.signUp({
        email: d.email,
        password: d.password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
          data: {
            full_name: d.full_name, mobile: d.mobile, college: d.college, department: d.department,
            admission_year: String(d.admission_year), graduation_year: d.graduation_year ? String(d.graduation_year) : "",
            roll_number: d.roll_number, username: d.username, category: d.category,
          },
        },
      });
      if (error) throw new Error(error.message);
      try { if (photo) localStorage.setItem(`msgi-pending-avatar:${d.email.toLowerCase()}`, photo); } catch { /* storage full */ }
      setDone(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setBusy(false);
    }
  };

  if (done) return <Done title="Request submitted!" text={`Your MSGI FAMILY membership request has been submitted! Confirm your email from the link we sent to ${f.email}. An administrator will then verify your college identity.`} />;

  const isFaculty = f.category === "faculty";
  const categories = Object.keys(CATEGORY_LABEL) as Category[];
  const categoryIdx = Math.max(0, categories.indexOf(f.category));
  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <h2 className="text-3xl font-semibold">Join MSGI Family</h2>
      <div className="relative grid grid-cols-3 rounded-xl border border-gold/25 bg-navy-deep/50 p-1">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-1 left-1 w-[calc(33.3333%-0.1667rem)] rounded-lg border border-gold/70 bg-gold/20 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ transform: `translateX(${categoryIdx * 100}%)` }}
        />
        {categories.map((c) => (
          <button
            type="button"
            key={c}
            onClick={() => set("category", c)}
            className={`relative z-10 rounded-lg py-2 text-xs font-semibold transition-colors duration-300 ${
              f.category === c ? "text-gold-soft" : "text-ivory/70 hover:text-ivory"
            }`}
          >
            {CATEGORY_LABEL[c]}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <label className="group relative flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-gold/60 transition duration-300 hover:scale-105 hover:border-gold">
          {photo ? <img src={photo} alt="Your photo" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <Camera className="h-6 w-6 text-gold transition-transform duration-300 group-hover:scale-110" />}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
        </label>
        <div className="text-sm text-ivory/70">Profile photograph<br /><span className="text-xs">JPG/PNG, under 2 MB</span>{errors["photo"] && <span className="block text-xs text-rose">{errors["photo"]}</span>}</div>
      </div>

      <Field label="Full name" error={errors["full_name"]}><input value={f.full_name} onChange={(e) => set("full_name", e.target.value)} className={inputCls} autoComplete="name" /></Field>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Mobile number" error={errors["mobile"]}><input value={f.mobile} onChange={(e) => set("mobile", e.target.value)} className={inputCls} placeholder="98765 43210" inputMode="tel" autoComplete="tel" /></Field>
        <Field label="Email" error={errors["email"]}><input value={f.email} onChange={(e) => set("email", e.target.value)} className={inputCls} type="email" autoComplete="email" /></Field>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="College" error={errors["college"]}>
          <select value={f.college} onChange={(e) => set("college", e.target.value)} className={inputCls}>
            {(Object.keys(COLLEGES) as College[]).map((c) => <option key={c} value={c}>{c} — {COLLEGES[c]}</option>)}
          </select>
        </Field>
        <Field label="Department" error={errors["department"]}>
          <select value={f.department} onChange={(e) => set("department", e.target.value)} className={inputCls}>
            <option value="">Choose…</option>
            {DEPARTMENTS[f.college].map((d) => <option key={d}>{d}</option>)}
          </select>
        </Field>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Field label={isFaculty ? "Joining year" : "Admission year"} error={errors["admission_year"]}>
          <select value={f.admission_year} onChange={(e) => set("admission_year", e.target.value)} className={inputCls}>
            <option value="">Year</option>{YEARS.map((y) => <option key={y}>{y}</option>)}
          </select>
        </Field>
        <Field label={f.category === "student" ? "Expected graduation" : "Graduation year"} error={errors["graduation_year"]}>
          <select value={f.graduation_year} onChange={(e) => set("graduation_year", e.target.value)} className={inputCls}>
            <option value="">{isFaculty ? "N/A" : "Year"}</option>{YEARS.map((y) => <option key={y}>{y}</option>)}
          </select>
        </Field>
        <Field label={isFaculty ? "Staff ID" : "Roll number"} error={errors["roll_number"]}><input value={f.roll_number} onChange={(e) => set("roll_number", e.target.value)} className={inputCls} /></Field>
      </div>
      <Field label="Unique username" error={errors["username"]}><input value={f.username} onChange={(e) => set("username", e.target.value)} className={inputCls} placeholder="e.g. priya_aids26" autoComplete="off" /></Field>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Password" error={errors["password"]}><PasswordInput value={f.password} onChange={(v) => set("password", v)} placeholder="8+ chars, letter & number" autoComplete="new-password" /></Field>
        <Field label="Confirm password" error={errors["confirm"]}><PasswordInput value={f.confirm} onChange={(v) => set("confirm", v)} placeholder="Repeat password" autoComplete="new-password" /></Field>
      </div>
      <button disabled={busy} className="btn-shimmer flex w-full items-center justify-center gap-2 rounded-xl bg-gold-gradient py-3 font-bold uppercase tracking-[0.2em] text-navy-deep transition duration-300 hover:scale-[1.015] disabled:opacity-60">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Request membership
      </button>
    </form>
  );
}
