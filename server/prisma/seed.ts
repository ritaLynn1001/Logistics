import prisma from "../src/db/prismaClient.js";
import bcrypt from "bcryptjs";

async function main() {
  const email = "admin@gmail.com";
  const password = "Admin@12345";

  // Check whether admin already exists
  const existingAdmin = await prisma.admin.findUnique({
    where: { email },
  });

  if (existingAdmin) {
    console.log("Admin already exists!");
    return;
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create default admin
  const admin = await prisma.admin.create({
    data: {
      name: "System Admin",
      email,
      password: hashedPassword,
    },
  });

  console.log("Default Admin created:", admin.email);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });