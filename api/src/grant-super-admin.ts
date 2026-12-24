import { PrismaService } from './infrastructure/prisma/prisma.service';

// Run on the server: no web page can create the first super admin.
async function grant(email: string): Promise<void> {
  const prisma = new PrismaService();
  const { count } = await prisma.user.updateMany({
    where: { email: email.trim().toLowerCase(), emailVerified: true },
    data: { role: 'SUPER_ADMIN' },
  });
  await prisma.$disconnect();

  process.exitCode = count > 0 ? 0 : 1;
  process.stdout.write(
    count > 0
      ? `${email} is now a super admin: sign in again.\n`
      : `No verified account for "${email}".\n`,
  );
}

void grant(process.argv[2] ?? '');
