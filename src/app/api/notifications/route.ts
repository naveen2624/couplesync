import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;

  const notifications = await prisma.notification.findMany({
    where: { recipientId: userId },
    include: { actor: true },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  return NextResponse.json({ notifications });
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id, all } = await req.json().catch(() => ({}));
  const userId = (session.user as any).id as string;

  if (all) {
    await prisma.notification.updateMany({ where: { recipientId: userId, read: false }, data: { read: true } });
  } else if (id) {
    await prisma.notification.update({ where: { id }, data: { read: true } });
  }
  return NextResponse.json({ ok: true });
}
