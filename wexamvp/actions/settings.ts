'use server';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { z } from 'zod';

const settingsSchema = z.object({
  defaultLowStockThreshold: z.coerce.number().int().min(1, 'Threshold must be at least 1'),
});

export async function getOrganizationSettings() {
  const session = await getSession();
  
  if (!session) {
    redirect('/login');
  }

  const organization = await prisma.organization.findUnique({
    where: { id: session.organizationId },
  });

  return organization;
}

export async function updateOrganizationSettings(formData: FormData) {
  const session = await getSession();
  
  if (!session) {
    redirect('/login');
  }

  const validatedFields = settingsSchema.safeParse({
    defaultLowStockThreshold: formData.get('defaultLowStockThreshold'),
  });

  if (!validatedFields.success) {
    return { error: 'Validation failed', details: validatedFields.error.flatten() };
  }

  const data = validatedFields.data;

  try {
    const organization = await prisma.organization.update({
      where: { id: session.organizationId },
      data: {
        defaultLowStockThreshold: data.defaultLowStockThreshold,
      },
    });

    return { success: true, organization };
  } catch (error) {
    console.error('Update settings error:', error);
    return { error: 'An error occurred while updating settings' };
  }
}
