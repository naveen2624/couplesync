import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Sets the couple's anniversary date (drives the "Together for N Days" counter). */
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;

  const { anniversaryDate } = await req.json().catch(() => ({}));
  const couple = await prisma.couple.findFirst({ where: { OR: [{ userAId: userId }, { userBId: userId }] } });
  if (!couple) return NextResponse.json({ error: "No couple found" }, { status: 404 });

  const updated = await prisma.couple.update({
    where: { id: couple.id },
    data: { anniversaryDate: anniversaryDate ? new Date(anniversaryDate) : null },
  });

  if (anniversaryDate) {
    await prisma.timelineEvent
      .create({ data: { coupleId: couple.id, type: "ANNIVERSARY", title: "Anniversary set", occurredAt: new Date(anniversaryDate) } })
      .catch(() => {});
  }

  return NextResponse.json({ couple: updated });
}
