/**
 * Promotes any user listed in ADMIN_EMAILS (.env, comma-separated) to admin.
 * Run after at least one sign-in: `npm run db:seed`
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const emails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);

  if (emails.length === 0) {
    console.log("No ADMIN_EMAILS configured in .env — nothing to do.");
    return;
  }

  for (const email of emails) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      console.log(`Skipping ${email} — sign in at least once first.`);
      continue;
    }
    await prisma.user.update({ where: { email }, data: { isAdmin: true } });
    console.log(`✓ ${email} is now an admin`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
