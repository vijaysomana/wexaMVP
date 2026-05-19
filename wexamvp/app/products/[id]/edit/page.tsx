'use client';

import { useState, useEffect } from 'react';
import { getProductById, updateProduct } from '@/actions/products';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import DashboardLayout from '@/components/dashboard-layout';

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const { addToast } = useToast();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState<any>(null);

  useEffect(() => {
    async function loadProduct() {
      try {
        const data = await getProductById(params.id as string);
        if (!data) {
          addToast('Product not found', 'error');
          router.push('/products');
          return;
        }
        setProduct(data);
      } catch (error) {
        addToast('Failed to load product', 'error');
        router.push('/products');
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [params.id, router, addToast]);

  async function handleSubmit(formData: FormData) {
    setErrors({});
    const result = await updateProduct(params.id as string, formData);
    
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
      addToast('Product updated successfully', 'success');
      router.push('/products');
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-8">
          <div className="text-center py-16">Loading...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (!product) {
    return null;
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
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Edit Product</h1>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Product Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input id="name" name="name" required defaultValue={product.name} />
              {errors.name && <p className="text-red-500 text-sm">{errors.name}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="sku">SKU *</Label>
              <Input id="sku" name="sku" required defaultValue={product.sku} />
              {errors.sku && <p className="text-red-500 text-sm">{errors.sku}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input id="description" name="description" defaultValue={product.description || ''} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantityOnHand">Quantity on Hand *</Label>
              <Input id="quantityOnHand" name="quantityOnHand" type="number" min="0" required defaultValue={product.quantityOnHand} />
              {errors.quantityOnHand && <p className="text-red-500 text-sm">{errors.quantityOnHand}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="costPrice">Cost Price</Label>
                <Input id="costPrice" name="costPrice" type="number" min="0" step="0.01" defaultValue={product.costPrice || ''} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sellingPrice">Selling Price</Label>
                <Input id="sellingPrice" name="sellingPrice" type="number" min="0" step="0.01" defaultValue={product.sellingPrice || ''} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="lowStockThreshold">Low Stock Threshold</Label>
              <Input id="lowStockThreshold" name="lowStockThreshold" type="number" min="0" defaultValue={product.lowStockThreshold || ''} />
              <p className="text-sm text-zinc-500">Leave empty to use organization default</p>
            </div>

            <div className="flex gap-4">
              <Button type="submit">Update Product</Button>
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
