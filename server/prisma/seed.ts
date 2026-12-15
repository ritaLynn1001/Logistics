
import prisma from "../src/db/prismaClient.js";
import bcrypt from "bcryptjs";

async function main() {
  // 1. Create Yangon City
  const yangon = await prisma.city.upsert({
    where: {
      name: "Yangon",
    },
    update: {},
    create: {
      name: "Yangon",
    },
  });

  // 2. Create Hlaing Township
  await prisma.township.upsert({
    where: {
      name_cityId: {
        name: "Hlaing",
        cityId: yangon.id,
      },
    },
    update: {},
    create: {
      name: "Hlaing",
      cityId: yangon.id,
    },
  });

  // 3. Create Kamayut Township
  await prisma.township.upsert({
    where: {
      name_cityId: {
        name: "Kamayut",
        cityId: yangon.id,
      },
    },
    update: {},
    create: {
      name: "Kamayut",
      cityId: yangon.id,
    },
  });

  // 4. Create default Admin if not exists
  const email = "admin@gmail.com";
  const password = "Admin@12345";

  const existingAdmin = await prisma.admin.findUnique({
    where: { email },
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await prisma.admin.create({
      data: {
        name: "System Admin",
        email,
        password: hashedPassword,
      },
    });

    console.log("Default Admin created:", admin.email);
  } else {
    console.log("Admin already exists!");
  }

  console.log("Seed data added successfully");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
