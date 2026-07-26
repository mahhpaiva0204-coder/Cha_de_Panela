import { NextResponse } from "next/server";
import { clearedAdminCookie } from "@/lib/adminAuth";

export async function POST() {
  const cookie = clearedAdminCookie();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(cookie.name, cookie.value, cookie.options);
  return res;
}
