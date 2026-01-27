import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "../generated/prisma/client";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);
const prisma = new (PrismaClient as any)({ adapter });

async function main() {
  // Clear existing places
  await prisma.place.deleteMany();

  // Seed places from MockPlaceAdapter data with PUBLIC visibility
  const places = [
    {
      id: "teide-1",
      name: "Teide",
      description:
        "Spain's highest peak at 3,718 meters. A UNESCO World Heritage Site with stunning volcanic landscapes and clear night skies perfect for stargazing.",
      status: "ACTIVE",
      latitude: 28.2722,
      longitude: -16.6431,
      visibility: "PUBLIC" as const,
    },
    {
      id: "puerto-colon-1",
      name: "Puerto Colón",
      description:
        "A picturesque fishing village on the southern coast of Tenerife known for its beautiful harbor, fresh seafood restaurants, and marina facilities.",
      status: "ACTIVE",
      latitude: 28.0422,
      longitude: -16.7544,
      visibility: "PUBLIC" as const,
    },
    {
      id: "anaga-1",
      name: "Anaga",
      description:
        "Ancient laurel forests and dramatic cliffs in the northeast part of the island. A biodiverse region with several hiking trails and coastal views.",
      status: "ACTIVE",
      latitude: 28.5506,
      longitude: -16.1917,
      visibility: "PUBLIC" as const,
    },
    {
      id: "los-cristianos-1",
      name: "Los Cristianos",
      description:
        "Popular sandy beach on the southern coast with calm waters, beachfront restaurants, and water sports facilities.",
      status: "WARNING",
      latitude: 28.0342,
      longitude: -16.7331,
      visibility: "PUBLIC" as const,
    },
    {
      id: "masca-1",
      name: "Masca",
      description:
        "Charming village nestled in a ravine with traditional Canarian architecture, scenic mountain views, and a famous hiking trail to the beach.",
      status: "INACTIVE",
      latitude: 28.35,
      longitude: -16.8358,
      visibility: "PUBLIC" as const,
    },
  ];

  for (const place of places) {
    await prisma.place.create({
      data: place,
    });
  }

  console.log("Database seeded successfully with 5 places");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
