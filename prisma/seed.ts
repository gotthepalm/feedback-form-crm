import { PrismaClient } from "@prisma/client";
import { serviceOptions } from "../src/lib/services";

const prisma = new PrismaClient();

async function main() {
  for (const service of serviceOptions) {
    await prisma.service.upsert({
      where: { id: service.id },
      update: { name: service.name },
      create: service,
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
