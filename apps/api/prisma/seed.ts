import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const SAMPLE_KOC = [
  { handle: "bundarasyaf", displayName: "Bunda Rasya 💕", cluster: "parent_mom", tier: "nano", followersCount: 3500, bio: "Ibu 2 anak | Suka jajanan sehat buat si kecil | BSD" },
  { handle: "dimaspratama_22", displayName: "Dimas Pratama", cluster: "parent_dad", tier: "micro", followersCount: 12000, bio: "Papa baru | coffee addict | bekal anak anti ribet" },
  { handle: "tyo.snack", displayName: "Tyo •", cluster: "foodie", tier: "nano", followersCount: 5800, bio: "ngemil lover | review jajanan | jakarta" },
  { handle: "annisakp_", displayName: "Annisakp ✨", cluster: "parent_mom", tier: "nano", followersCount: 2100, bio: "homemom | bekal sekolah | testi makmin" },
  { handle: "aril_putra", displayName: "aril_p", cluster: "gen_z", tier: "nano", followersCount: 4200, bio: "anak rantau | senja-senja | gabut productif" },
  { handle: "bundamitha", displayName: "Bunda Mitha 🌸", cluster: "parent_mom", tier: "micro", followersCount: 18500, bio: "Mom of 3 | BSD | suka jalan-jalan" },
  { handle: "papagalang", displayName: "Papa Galang", cluster: "parent_dad", tier: "nano", followersCount: 6800, bio: "ayah muda | Bandung | food & family" },
  { handle: "makanmana", displayName: "MakanMana 🍜", cluster: "foodie", tier: "micro", followersCount: 24000, bio: "ulasan jajanan lokal & luar | jogja-jakarta" },
  { handle: "siti_kece", displayName: "Siti Kece", cluster: "gen_z", tier: "nano", followersCount: 3200, bio: "mahasiswi | suka ngemil | Tugas numpuk" },
  { handle: "komunitassd", displayName: "Komunitas Sekolah Dasar", cluster: "community_mod", tier: "mid", followersCount: 78000, bio: "Admin komunitas ortu SD se-Indonesia | info sekolah & parenting" },
];

async function main() {
  console.log("Seeding...");

  const adminHash = await bcrypt.hash("changeme123", 10);
  await prisma.user.upsert({
    where: { email: "admin@threadwave.local" },
    update: {},
    create: {
      email: "admin@threadwave.local",
      name: "Admin",
      passwordHash: adminHash,
      role: "admin",
      active: true,
    },
  });

  for (const k of SAMPLE_KOC) {
    await prisma.koc.upsert({
      where: { handle: k.handle },
      update: {},
      create: { ...k, verified: true, active: true },
    });
  }

  console.log(`Seeded ${SAMPLE_KOC.length} KOC + 1 admin user.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
