import { NextResponse, type NextRequest } from "next/server";

/**
 * Vérification « optimiste » : sans cookie de session, on renvoie vers la connexion.
 * La vraie vérification (signature + compte existant) est faite dans chaque page et action.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/admin/login")) return NextResponse.next();
  if (!request.cookies.has("ip_admin")) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
