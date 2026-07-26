import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { PublicGift } from "@/lib/types";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("gifts")
      .select("id, category, name, link, image_url, selected")
      .order("name", { ascending: true });

    if (error) throw error;

    const gifts: PublicGift[] = data ?? [];
    return NextResponse.json(
      { gifts },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Erro ao buscar presentes" },
      { status: 500 }
    );
  }
}
