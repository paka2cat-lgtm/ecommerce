// Seed script for Prisma (JavaScript)
// Run with: npm run db:seed

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Categories
  const cats = await prisma.$transaction([
    prisma.category.upsert({ where: { slug: 'fashion' }, update: {}, create: { slug: 'fashion', name: 'Fashion' } }),
    prisma.category.upsert({ where: { slug: 'electronics' }, update: {}, create: { slug: 'electronics', name: 'Electronics' } }),
    prisma.category.upsert({ where: { slug: 'home' }, update: {}, create: { slug: 'home', name: 'Home & Living' } }),
  ]);

  // Products
  await prisma.product.upsert({
    where: { slug: 'nairobitee' },
    update: {},
    create: {
      slug: 'nairobitee',
      title: 'Nairobi Heritage Tee',
      subtitle: 'Soft cotton, local print',
      description: 'Celebrate Nairobi with this premium tee. Breathable cotton and a timeless silhouette.',
      brand: 'Ecom Luxe',
      active: true,
      categories: { connect: [{ slug: 'fashion' }] },
      images: { create: [{ url: '/window.svg', alt: 'Tee' }] },
      variants: {
        create: [
          { sku: 'TEE-NAI-S', title: 'S', price: 2500_00, inventory: 12 },
          { sku: 'TEE-NAI-M', title: 'M', price: 2500_00, inventory: 23 },
          { sku: 'TEE-NAI-L', title: 'L', price: 2500_00, inventory: 8 },
        ],
      },
    },
  });

  await prisma.product.upsert({
    where: { slug: 'safari-sound' },
    update: {},
    create: {
      slug: 'safari-sound',
      title: 'Safari Sound Headphones',
      subtitle: 'Wireless ANC over-ears',
      description: 'Crisp audio with active noise cancelling. Long battery life for daily commutes.',
      brand: 'Ecom Luxe',
      active: true,
      categories: { connect: [{ slug: 'electronics' }] },
      images: { create: [{ url: '/window.svg', alt: 'Headphones' }] },
      variants: {
        create: [{ sku: 'HEAD-ANC-1', title: 'Default', price: 12999_00, inventory: 15 }],
      },
    },
  });

  await prisma.product.upsert({
    where: { slug: 'karibu-mug' },
    update: {},
    create: {
      slug: 'karibu-mug',
      title: 'Karibu Ceramic Mug',
      subtitle: 'Hand-glazed stoneware',
      description: 'Warm mornings, warmer coffee. Hand-glazed ceramic with a comfortable handle.',
      brand: 'Ecom Luxe',
      active: true,
      categories: { connect: [{ slug: 'home' }] },
      images: { create: [{ url: '/window.svg', alt: 'Mug' }] },
      variants: {
        create: [{ sku: 'MUG-KAR-1', title: 'Default', price: 1499_00, inventory: 40 }],
      },
    },
  });

  // Coupons
  await prisma.coupon.upsert({
    where: { code: 'WELCOME10' },
    update: {},
    create: {
      code: 'WELCOME10',
      type: 'PERCENT',
      value: 10,
      active: true,
    },
  });

  console.log('Seed completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
