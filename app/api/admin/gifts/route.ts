import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { isAdminAuthenticated } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("gifts")
      .select(
        "id, category, name, link, image_url, selected, selected_by, selected_at, created_at"
      )
      .order("category", { ascending: true })
      .order("name", { ascending: true });

    if (error) throw error;
    return NextResponse.json(
      { gifts: data ?? [] },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Erro ao buscar presentes" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  try {
    const body = await request.json();
    const { category, name, link, image_url } = body;

    if (!category || !name || !link) {
      return NextResponse.json(
        { error: "Categoria, nome e link são obrigatórios." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("gifts")
      .insert({
        category,
        name,
        link,
        image_url: image_url || null,
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ gift: data });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Erro ao adicionar presente" },
      { status: 500 }
    );
  }
}
