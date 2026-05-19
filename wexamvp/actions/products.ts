'use server';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { z } from 'zod';

const productSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  sku: z.string().min(1, 'SKU is required'),
  description: z.string().optional(),
  quantityOnHand: z.coerce.number().int().min(0, 'Quantity must be at least 0'),
  costPrice: z.coerce.number().min(0, 'Cost price must be at least 0').optional(),
  sellingPrice: z.coerce.number().min(0, 'Selling price must be at least 0').optional(),
  lowStockThreshold: z.coerce.number().int().min(0, 'Low stock threshold must be at least 0').optional(),
});

export async function getProducts(searchQuery?: string) {
  const session = await getSession();
  
  if (!session) {
    redirect('/login');
  }

  const where = {
    organizationId: session.organizationId,
    ...(searchQuery && {
      OR: [
        { name: { contains: searchQuery, mode: 'insensitive' as const } },
        { sku: { contains: searchQuery, mode: 'insensitive' as const } },
      ],
    }),
  };

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });

  return products;
}

export async function getProductById(id: string) {
  const session = await getSession();
  
  if (!session) {
    redirect('/login');
  }

  const product = await prisma.product.findFirst({
    where: {
      id,
      organizationId: session.organizationId,
    },
  });

  return product;
}

export async function createProduct(formData: FormData) {
  const session = await getSession();
  
  if (!session) {
    redirect('/login');
  }

  const validatedFields = productSchema.safeParse({
    name: formData.get('name'),
    sku: formData.get('sku'),
    description: formData.get('description'),
    quantityOnHand: formData.get('quantityOnHand'),
    costPrice: formData.get('costPrice'),
    sellingPrice: formData.get('sellingPrice'),
    lowStockThreshold: formData.get('lowStockThreshold'),
  });

  if (!validatedFields.success) {
    return { error: 'Validation failed', details: validatedFields.error.flatten() };
  }

  const data = validatedFields.data;

  try {
    // Check if SKU already exists in the organization
    const existingProduct = await prisma.product.findFirst({
      where: {
        sku: data.sku,
        organizationId: session.organizationId,
      },
    });

    if (existingProduct) {
      return { error: 'SKU already exists in your organization' };
    }

    const product = await prisma.product.create({
      data: {
        ...data,
        organizationId: session.organizationId,
        costPrice: data.costPrice ? data.costPrice.toString() : null,
        sellingPrice: data.sellingPrice ? data.sellingPrice.toString() : null,
      },
    });

    return { success: true, product };
  } catch (error) {
    console.error('Create product error:', error);
    return { error: 'An error occurred while creating the product' };
  }
}

export async function updateProduct(id: string, formData: FormData) {
  const session = await getSession();
  
  if (!session) {
    redirect('/login');
  }

  const validatedFields = productSchema.safeParse({
    name: formData.get('name'),
    sku: formData.get('sku'),
    description: formData.get('description'),
    quantityOnHand: formData.get('quantityOnHand'),
    costPrice: formData.get('costPrice'),
    sellingPrice: formData.get('sellingPrice'),
    lowStockThreshold: formData.get('lowStockThreshold'),
  });

  if (!validatedFields.success) {
    return { error: 'Validation failed', details: validatedFields.error.flatten() };
  }

  const data = validatedFields.data;

  try {
    // Check if product belongs to the organization
    const existingProduct = await prisma.product.findFirst({
      where: {
        id,
        organizationId: session.organizationId,
      },
    });

    if (!existingProduct) {
      return { error: 'Product not found' };
    }

    // Check if SKU already exists in the organization (excluding current product)
    const skuConflict = await prisma.product.findFirst({
      where: {
        sku: data.sku,
        organizationId: session.organizationId,
        id: { not: id },
      },
    });

    if (skuConflict) {
      return { error: 'SKU already exists in your organization' };
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...data,
        costPrice: data.costPrice ? data.costPrice.toString() : null,
        sellingPrice: data.sellingPrice ? data.sellingPrice.toString() : null,
      },
    });

    return { success: true, product };
  } catch (error) {
    console.error('Update product error:', error);
    return { error: 'An error occurred while updating the product' };
  }
}

export async function deleteProduct(id: string) {
  const session = await getSession();
  
  if (!session) {
    redirect('/login');
  }

  try {
    // Check if product belongs to the organization
    const existingProduct = await prisma.product.findFirst({
      where: {
        id,
        organizationId: session.organizationId,
      },
    });

    if (!existingProduct) {
      return { error: 'Product not found' };
    }

    await prisma.product.delete({
      where: { id },
    });

    return { success: true };
  } catch (error) {
    console.error('Delete product error:', error);
    return { error: 'An error occurred while deleting the product' };
  }
}
