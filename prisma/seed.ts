import { PrismaClient } from "@prisma/client";
import data from "./seed-data.json";

const prisma = new PrismaClient();

type ProductRow = {
  id: string; name: string; description: string; price: number;
  condition: string; category: string; processor: string | null;
  ram: string | null; storage: string | null; year: string | null;
  imageUrl: string | null; available: boolean;
  createdAt: string; updatedAt: string;
};
type CategoryRow = { id: string; name: string; sortOrder: number; createdAt: string };
type PromoRow = {
  id: string; code: string; discountPercent: number; active: boolean;
  usedCount: number; maxUses: number; expiresAt: string | null; createdAt: string;
};
type SettingRow = { id: string; key: string; value: string; updatedAt: string };
type ReviewRow = { id: string; name: string; text: string; rating: number; approved: boolean; createdAt: string };

async function main() {
  console.log("Seeding MirTech data to PostgreSQL...");

  for (const c of data.categories as CategoryRow[]) {
    await prisma.category.upsert({
      where: { name: c.name },
      update: { sortOrder: c.sortOrder },
      create: { id: c.id, name: c.name, sortOrder: c.sortOrder, createdAt: new Date(c.createdAt) },
    });
  }
  console.log(`Categories: ${data.categories.length}`);

  for (const p of data.products as ProductRow[]) {
    await prisma.product.upsert({
      where: { id: p.id },
      update: {
        name: p.name, description: p.description, price: p.price,
        condition: p.condition, category: p.category, processor: p.processor,
        ram: p.ram, storage: p.storage, year: p.year, imageUrl: p.imageUrl,
        available: p.available,
      },
      create: {
        id: p.id, name: p.name, description: p.description, price: p.price,
        condition: p.condition, category: p.category, processor: p.processor,
        ram: p.ram, storage: p.storage, year: p.year, imageUrl: p.imageUrl,
        available: p.available, createdAt: new Date(p.createdAt),
      },
    });
  }
  console.log(`Products: ${data.products.length}`);

  for (const s of data.siteSettings as SettingRow[]) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: { id: s.id, key: s.key, value: s.value },
    });
  }
  console.log(`Site settings: ${data.siteSettings.length}`);

  for (const pc of data.promoCodes as PromoRow[]) {
    await prisma.promoCode.upsert({
      where: { code: pc.code },
      update: { discountPercent: pc.discountPercent, active: pc.active, maxUses: pc.maxUses },
      create: {
        id: pc.id, code: pc.code, discountPercent: pc.discountPercent,
        active: pc.active, usedCount: pc.usedCount, maxUses: pc.maxUses,
        expiresAt: pc.expiresAt ? new Date(pc.expiresAt) : null,
        createdAt: new Date(pc.createdAt),
      },
    });
  }
  console.log(`Promo codes: ${data.promoCodes.length}`);

  for (const r of data.reviews as ReviewRow[]) {
    await prisma.review.upsert({
      where: { id: r.id },
      update: { name: r.name, text: r.text, rating: r.rating, approved: r.approved },
      create: {
        id: r.id, name: r.name, text: r.text, rating: r.rating,
        approved: r.approved, createdAt: new Date(r.createdAt),
      },
    });
  }
  console.log(`Reviews: ${data.reviews.length}`);

  console.log("Seed completed!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
