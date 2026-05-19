import { prisma } from '../lib/prisma';
import bcrypt from 'bcryptjs';

async function main() {
  console.log('Starting seed...');

  // Find or create organization
  let organization = await prisma.organization.findFirst({
    where: { name: 'Demo Organization' },
  });

  if (!organization) {
    organization = await prisma.organization.create({
      data: {
        name: 'Demo Organization',
        defaultLowStockThreshold: 5,
      },
    });
    console.log('Created organization:', organization.name);
  } else {
    console.log('Organization already exists:', organization.name);
  }

  // Find or create user
  let user = await prisma.user.findUnique({
    where: { email: 'demo@example.com' },
  });

  if (!user) {
    const passwordHash = await bcrypt.hash('password123', 10);
    user = await prisma.user.create({
      data: {
        email: 'demo@example.com',
        passwordHash,
        organizationId: organization.id,
      },
    });
    console.log('Created user:', user.email);
  } else {
    console.log('User already exists:', user.email);
  }

  // Create sample products
  const products = [
    {
      name: 'Laptop',
      sku: 'LAP-001',
      description: 'High-performance laptop',
      quantityOnHand: 10,
      costPrice: 800,
      sellingPrice: 1200,
      lowStockThreshold: 5,
    },
    {
      name: 'Wireless Mouse',
      sku: 'MOU-001',
      description: 'Ergonomic wireless mouse',
      quantityOnHand: 25,
      costPrice: 15,
      sellingPrice: 30,
      lowStockThreshold: 10,
    },
    {
      name: 'USB-C Cable',
      sku: 'CBL-001',
      description: '6ft USB-C charging cable',
      quantityOnHand: 3,
      costPrice: 5,
      sellingPrice: 12,
      lowStockThreshold: 5,
    },
    {
      name: 'Monitor Stand',
      sku: 'STN-001',
      description: 'Adjustable monitor stand',
      quantityOnHand: 8,
      costPrice: 40,
      sellingPrice: 75,
      lowStockThreshold: 5,
    },
    {
      name: 'Keyboard',
      sku: 'KEY-001',
      description: 'Mechanical keyboard',
      quantityOnHand: 15,
      costPrice: 60,
      sellingPrice: 100,
      lowStockThreshold: 8,
    },
  ];

  for (const product of products) {
    const existingProduct = await prisma.product.findFirst({
      where: {
        sku: product.sku,
        organizationId: organization.id,
      },
    });

    if (!existingProduct) {
      await prisma.product.create({
        data: {
          ...product,
          organizationId: organization.id,
          costPrice: product.costPrice.toString(),
          sellingPrice: product.sellingPrice.toString(),
        },
      });
      console.log('Created product:', product.name);
    } else {
      console.log('Product already exists:', product.name);
    }
  }

  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
