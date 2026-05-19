'use client';

import { useState, useEffect } from 'react';
import { getOrganizationSettings, updateOrganizationSettings } from '@/actions/settings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import DashboardLayout from '@/components/dashboard-layout';

export default function SettingsPage() {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({ defaultLowStockThreshold: 5 });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadSettings() {
      try {
        const data = await getOrganizationSettings();
        if (data) {
          setSettings({ defaultLowStockThreshold: data.defaultLowStockThreshold });
        }
      } catch (err) {
        addToast('Failed to load settings', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, [addToast]);

  async function handleSubmit(formData: FormData) {
    setSaving(true);
    setError(null);
    
    try {
      const result = await updateOrganizationSettings(formData);
      if (result.error) {
        setError(result.error);
        addToast(result.error, 'error');
      } else {
        addToast('Settings updated successfully', 'success');
        setSettings({ defaultLowStockThreshold: result.organization?.defaultLowStockThreshold ?? 5 });
      }
    } catch (err) {
      setError('Failed to update settings');
      addToast('Failed to update settings', 'error');
    } finally {
      setSaving(false);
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

  return (
    <DashboardLayout>
      <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Settings</h1>
        <p className="text-zinc-600 dark:text-zinc-400 mt-2">
          Manage your organization settings.
        </p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Organization Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-2 rounded-md text-sm">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="defaultLowStockThreshold">Default Low Stock Threshold</Label>
              <Input
                id="defaultLowStockThreshold"
                name="defaultLowStockThreshold"
                type="number"
                min="1"
                required
                defaultValue={settings.defaultLowStockThreshold}
              />
              <p className="text-sm text-zinc-500">
                Products with quantity at or below this value will be marked as low stock.
                Individual products can override this setting.
              </p>
            </div>

            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </form>
        </CardContent>
      </Card>
      </div>
    </DashboardLayout>
  );
}
