import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;

  const { name, bio, favoriteGenre, favoriteArtist, image } = await req.json().catch(() => ({}));

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      name: name ?? undefined,
      bio: bio ?? undefined,
      favoriteGenre: favoriteGenre ?? undefined,
      favoriteArtist: favoriteArtist ?? undefined,
      image: image ?? undefined,
    },
  });

  return NextResponse.json({ user });
}
