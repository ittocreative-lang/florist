
import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";

async function main() {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error("Konfigurasi ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD wajib diisi.");
  }

  if (password.length < 8) {
    throw new Error("Password admin minimal 12 karakter.");
  }

  const hashedPassword = await bcrypt.hash(password, 8);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      name,
      password: hashedPassword,
      role: "ADMIN",
      isActive: true,
    },
    create: {
      name,
      email,
      password: hashedPassword,
      role: "ADMIN",
      isActive: true,
    },
  });

  console.log("Admin pusat berhasil disiapkan!");
  console.log("Nama:", admin.name);
  console.log("Email:", admin.email);
}

main()
  .catch((error) => {
    console.error("Gagal membuat admin:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
