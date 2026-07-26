import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const id = String(body.id || "").trim();
    const name = String(body.name || "").trim();

    if (!id || !name) {
      return NextResponse.json(
        { error: "Informe seu nome para confirmar a escolha." },
        { status: 400 }
      );
    }
    if (name.length > 80) {
      return NextResponse.json(
        { error: "Nome muito longo." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();

    // Update condicional: só marca como selecionado se ainda não estiver.
    // Isso evita que duas pessoas "ganhem a corrida" pelo mesmo item.
    const { data, error } = await supabase
      .from("gifts")
      .update({
        selected: true,
        selected_by: name,
        selected_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("selected", false)
      .select("id")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return NextResponse.json(
        { error: "Esse presente já foi selecionado por outra pessoa." },
        { status: 409 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Erro ao selecionar o presente" },
      { status: 500 }
    );
  }
}
