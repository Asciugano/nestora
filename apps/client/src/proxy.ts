import { NextRequest, NextResponse } from "next/server";

const SIGN_IN_PAGE = process.env.NEXT_PUBLIC_SIGN_IN_PAGE ?? "/auth/sign-in";

const SIGN_UP_PAGE = process.env.NEXT_PUBLIC_SIGN_UP_PAGE ?? "/auth/sign-up";

const AUTH_URL = process.env.NEXT_PUBLIC_AUTH_URL!;

const publicRoutes = [SIGN_IN_PAGE, SIGN_UP_PAGE];
const privateRoutes: string[] = [];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isPublicRoute = publicRoutes.includes(pathname);
  const isPrivateRoute = privateRoutes.includes(pathname);

  // Legge il cookie Better Auth
  const cookie = req.headers.get("cookie");

  let isAuthenticated = false;

  if (cookie) {
    try {
      const response = await fetch(`${AUTH_URL}/api/auth/get-session`, {
        headers: {
          cookie,
        },
        cache: "no-store",
      });

      if (response.ok) {
        const session = await response.json();
        isAuthenticated = Boolean(session?.user && session?.session);
      }
    } catch {
      isAuthenticated = false;
    }
  }

  // Utente autenticato: evita login e registrazione
  if (isAuthenticated && isPublicRoute) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  // Dashboard protetta
  if (!isAuthenticated && isPrivateRoute) {
    const url = new URL(SIGN_IN_PAGE, req.url);
    url.searchParams.set("callbackUrl", pathname);

    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
