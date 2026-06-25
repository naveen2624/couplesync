import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: { signIn: "/" },
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/room/:path*",
    "/playlists/:path*",
    "/favorites/:path*",
    "/memories/:path*",
    "/timeline/:path*",
    "/stats/:path*",
    "/settings/:path*",
    "/admin/:path*",
    "/pair/:path*",
  ],
};
