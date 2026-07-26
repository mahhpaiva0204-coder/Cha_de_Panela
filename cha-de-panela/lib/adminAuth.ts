import { cookies } from "next/headers";
import crypto from "crypto";

const COOKIE_NAME = "cdp_admin_session";

function expectedToken() {
  const secret = process.env.ADMIN_SESSION_SECRET || "dev-secret";
  return crypto.createHash("sha256").update(secret).digest("hex");
}

export function isAdminAuthenticated(): boolean {
  const cookieStore = cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return !!token && token === expectedToken();
}

export function adminSessionCookie() {
  return {
    name: COOKIE_NAME,
    value: expectedToken(),
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      path: "/",
      maxAge: 60 * 60 * 8, // 8 horas
    },
  };
}

export function clearedAdminCookie() {
  return {
    name: COOKIE_NAME,
    value: "",
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      path: "/",
      maxAge: 0,
    },
  };
}
