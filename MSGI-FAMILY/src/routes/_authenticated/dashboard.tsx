import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
const logo = "/images/college-crest.png";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "My Dashboard — MSGI Family" },
      { name: "description", content: "Your MSGI Family dashboard." },
      { property: "og:title", content: "My Dashboard — MSGI Family" },
      {
        property: "og:description",
        content: "Your personalised MSGI Family membership dashboard.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: p } = useQuery({
    queryKey: ["my-profile"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", u.user!.id)
        .maybeSingle();
      return data;
    },
  });
  const logout = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };
  return (
    <main className="relative min-h-screen overflow-hidden bg-navy-deep px-5 py-10 text-ivory">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 0%, oklch(0.74 0.13 80 / 0.14) 0%, transparent 55%)",
        }}
      />
      <div className="relative z-10 mx-auto max-w-2xl">
        <header className="animate-rise flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="animate-crest-in rounded-xl bg-[#fcfbf7] p-1 shadow-glow ring-1 ring-gold/50">
              <img src={logo} alt="MSGI logo" className="h-10 w-10 object-contain" />
            </div>
            <span className="font-display text-lg tracking-[0.22em] text-gold-soft">
              MSGI FAMILY
            </span>
          </div>
          <button
            onClick={logout}
            className="rounded-full border border-gold/45 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-gold-soft transition duration-300 hover:border-gold hover:bg-gold/15"
          >
            Log out
          </button>
        </header>

        <h1
          className="animate-rise mt-10 text-4xl font-semibold md:text-5xl"
          style={{ animationDelay: "0.12s" }}
        >
          Welcome, <span className="text-gold-gradient">{p?.full_name || "member"}</span>
        </h1>
        <p className="animate-rise mt-2 text-sm text-ivory/75" style={{ animationDelay: "0.22s" }}>
          {p?.college} · {p?.department} · {p?.category}
        </p>
        {p && p.status !== "verified" && (
          <div
            className="animate-card-rise mt-7 flex items-start gap-3.5 rounded-2xl border border-gold/35 bg-navy/45 p-5 text-sm shadow-glow backdrop-blur-md"
            style={{ animationDelay: "0.32s" }}
          >
            <span className="mt-1.5 h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-gold" />
            <div>
              Your membership is <b className="text-gold-soft">{p.status.replace("_", " ")}</b>. An
              administrator will verify your college identity soon.
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
