const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();
(async () => {
  const email = (process.env.ADMIN_EMAIL || '').toLowerCase();
  if (!email || !process.env.ADMIN_PASSWORD) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD');
  const passHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
  await prisma.user.upsert({
    where: { email },
    update: { role: 'ADMIN', passHash },
    create: { email, name: 'Admin', passHash, role: 'ADMIN', recoveryQ: 'n/a', recoveryA: await bcrypt.hash('n/a', 10) },
  });
  console.log('Admin ready:', email);
})().finally(() => prisma.$disconnect());
