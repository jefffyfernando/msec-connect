import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const schema = z.object({ mobile: z.string().trim().min(10).max(16), password: z.string().min(1).max(200) });

// Sign in with mobile + password. The email is resolved server-side and never returned.
export const loginWithMobile = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => schema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin.from("profiles").select("email").eq("mobile", data.mobile).maybeSingle();
    const fail = { ok: false as const, error: "Invalid mobile number or password" };
    if (!row?.email) return fail;
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
    const client = createClient(process.env["SUPABASE_URL"]!, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const h = new Headers(init?.headers);
          if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
          h.set("apikey", key);
          return fetch(input, { ...init, headers: h });
        },
      },
    });
    const { data: s, error } = await client.auth.signInWithPassword({ email: row.email, password: data.password });
    if (error || !s.session) {
      return { ok: false as const, error: error?.message?.includes("confirm") ? "Please verify your email first" : fail.error };
    }
    return { ok: true as const, access_token: s.session.access_token, refresh_token: s.session.refresh_token };
  });
