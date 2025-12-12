import { db } from "./db";
import { officers } from "@shared/schema";

async function seed() {
  console.log("Seeding database...");
  
  // إنشاء عنصر أمني واحد افتراضي
  const [officer] = await db.insert(officers).values({
    name: "الرقيب: فهد السالم",
    badge: "TWQ-8842",
    bloodType: "O+",
    age: 34,
    yearsOfService: 8,
    unit: "وحدة التدخل السريع",
    status: "normal",
  }).returning();

  console.log("Officer created:", officer);
  console.log("Seeding completed!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Error seeding database:", error);
  process.exit(1);
});
