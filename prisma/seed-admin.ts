// prisma/seed-admin.ts
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Change these values as needed
  const email = 'admin@example.com';
  const password = 'admin123'; // This will be hashed
  const name = 'Admin User';

  // Hash the password
  const hashedPassword = await bcrypt.hash(password, 12);

  // Upsert ensures you don't create duplicates
  const admin = await prisma.user.upsert({
    where: { email },
    update: { role: 'admin', name, password: hashedPassword },
    create: {
      email,
      name,
      password: hashedPassword, // Store hashed password
      role: 'admin',
      isEmailVerified: true,
    },
  });

  // Admin user created successfully
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });