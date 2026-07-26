import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { PublicGift } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("gifts")
      .select("id, category, name, link, image_url, selected")
      .order("name", { ascending: true });

    if (error) throw error;

    const gifts: PublicGift[] = data ?? [];
    return NextResponse.json({ gifts });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Erro ao buscar presentes" },
      { status: 500 }
    );
  }
}
