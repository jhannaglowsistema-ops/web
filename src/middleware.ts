import { defineMiddleware } from "astro:middleware";
import { getAuthUser } from "@/lib/auth";

const PROTECTED_PREFIX = "/admin";
const PUBLIC_ADMIN_PATHS = ["/admin", "/admin/"];

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;

  if (
    pathname.startsWith(PROTECTED_PREFIX) &&
    !PUBLIC_ADMIN_PATHS.includes(pathname)
  ) {
    const user = getAuthUser(context.cookies);
    if (!user) {
      return context.redirect("/admin");
    }
  }

  if (pathname === "/admin" || pathname === "/admin/") {
    const user = getAuthUser(context.cookies);
    if (user) {
      return context.redirect("/admin/dashboard");
    }
  }

  return next();
});
