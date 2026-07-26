import { createClient } from "@supabase/supabase-js";

// Este cliente só deve ser importado dentro de rotas de servidor (app/api/**/route.ts)
// Ele usa a service role key, que ignora RLS e nunca pode chegar ao navegador.
export function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY não configuradas nas variáveis de ambiente."
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false },
  });
}
