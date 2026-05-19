'use client';

import { useState } from 'react';
import { createProduct } from '@/actions/products';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import DashboardLayout from '@/components/dashboard-layout';

export default function NewProductPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(formData: FormData) {
    setErrors({});
    const result = await createProduct(formData);
    
    if (result.error) {
      if (result.details) {
        const fieldErrors: Record<string, string> = {};
        Object.entries(result.details).forEach(([key, value]) => {
          if (Array.isArray(value) && value.length > 0) {
            fieldErrors[key] = value[0];
          }
        });
        setErrors(fieldErrors);
      }
      addToast(result.error, 'error');
    } else {
      addToast('Product created successfully', 'success');
      router.push('/products');
    }
  }

  return (
    <DashboardLayout>
      <div className="p-8">
      <div className="mb-6">
        <Link href="/products">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Products
          </Button>
        </Link>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Add New Product</h1>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Product Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input id="name" name="name" required />
              {errors.name && <p className="text-red-500 text-sm">{errors.name}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="sku">SKU *</Label>
              <Input id="sku" name="sku" required />
              {errors.sku && <p className="text-red-500 text-sm">{errors.sku}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input id="description" name="description" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantityOnHand">Quantity on Hand *</Label>
              <Input id="quantityOnHand" name="quantityOnHand" type="number" min="0" required defaultValue="0" />
              {errors.quantityOnHand && <p className="text-red-500 text-sm">{errors.quantityOnHand}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="costPrice">Cost Price</Label>
                <Input id="costPrice" name="costPrice" type="number" min="0" step="0.01" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sellingPrice">Selling Price</Label>
                <Input id="sellingPrice" name="sellingPrice" type="number" min="0" step="0.01" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="lowStockThreshold">Low Stock Threshold</Label>
              <Input id="lowStockThreshold" name="lowStockThreshold" type="number" min="0" />
              <p className="text-sm text-zinc-500">Leave empty to use organization default</p>
            </div>

            <div className="flex gap-4">
              <Button type="submit">Create Product</Button>
              <Link href="/products">
                <Button type="button" variant="outline">Cancel</Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
      </div>
    </DashboardLayout>
  );
}
