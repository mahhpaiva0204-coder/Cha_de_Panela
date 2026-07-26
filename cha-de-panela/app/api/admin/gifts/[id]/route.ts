import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { isAdminAuthenticated } from "@/lib/adminAuth";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  try {
    const body = await request.json();
    const updates: Record<string, any> = {};

    if (typeof body.category === "string") updates.category = body.category;
    if (typeof body.name === "string") updates.name = body.name;
    if (typeof body.link === "string") updates.link = body.link;
    if ("image_url" in body) updates.image_url = body.image_url || null;

    // Ação especial: "deselecionar" o item, liberando-o de novo
    if (body.deselect === true) {
      updates.selected = false;
      updates.selected_by = null;
      updates.selected_at = null;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "Nenhuma alteração enviada." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("gifts")
      .update(updates)
      .eq("id", params.id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ gift: data });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Erro ao atualizar presente" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("gifts").delete().eq("id", params.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Erro ao excluir presente" },
      { status: 500 }
    );
  }
}
