'use client';

import { useState, useEffect } from 'react';
import { getProducts, deleteProduct } from '@/actions/products';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast';
import { Plus, Pencil, Trash2, Search, Package } from 'lucide-react';
import Link from 'next/link';
import DashboardLayout from '@/components/dashboard-layout';

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    loadProducts();
  }, [searchQuery]);

  async function loadProducts() {
    setLoading(true);
    try {
      const data = await getProducts(searchQuery);
      setProducts(data);
    } catch (error) {
      addToast('Failed to load products', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    setProductToDelete(id);
    setDeleteDialogOpen(true);
  }

  async function confirmDelete() {
    if (!productToDelete) return;

    try {
      const result = await deleteProduct(productToDelete);
      if (result.error) {
        addToast(result.error, 'error');
      } else {
        addToast('Product deleted successfully', 'success');
        await loadProducts();
      }
    } catch (error) {
      addToast('Failed to delete product', 'error');
    } finally {
      setDeleteDialogOpen(false);
      setProductToDelete(null);
    }
  }

  return (
    <DashboardLayout>
      <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Products</h1>
        <p className="text-zinc-600 dark:text-zinc-400 mt-2">
          Manage your product inventory.
        </p>
      </div>

      <div className="mb-6 flex justify-between items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <Input
            placeholder="Search by name or SKU..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Link href="/products/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-8 text-zinc-500">Loading...</div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-zinc-200 rounded-lg">
          <Package className="h-12 w-12 mx-auto text-zinc-400 mb-4" />
          <p className="text-zinc-500 mb-4">No products found</p>
          <Link href="/products/new">
            <Button>Add your first product</Button>
          </Link>
        </div>
      ) : (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Selling Price</TableHead>
                <TableHead>Low Stock</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>{product.sku}</TableCell>
                  <TableCell>{product.quantityOnHand}</TableCell>
                  <TableCell>${product.sellingPrice || 'N/A'}</TableCell>
                  <TableCell>
                    {product.quantityOnHand <= (product.lowStockThreshold || 5) ? (
                      <span className="text-orange-500 font-semibold">Yes</span>
                    ) : (
                      <span className="text-green-500">No</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={`/products/${product.id}/edit`}>
                        <Button variant="ghost" size="sm">
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(product.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
          </DialogHeader>
          <p>Are you sure you want to delete this product? This action cannot be undone.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </DashboardLayout>
  );
}
