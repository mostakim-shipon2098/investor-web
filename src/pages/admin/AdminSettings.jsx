import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Switch } from '../../components/ui/switch';
import { Skeleton } from '../../components/ui/skeleton';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { adminService } from '../../services';
import { useToast } from '../../components/ui/toast';
import { Settings, Bell, Shield, CreditCard, Save, AlertCircle } from 'lucide-react';

const settingsSchema = z.object({
  platformName: z.string().min(2, 'Platform name is required'),
  supportEmail: z.string().email('Valid email is required'),
  enableNotifications: z.boolean(),
  enableEmailVerification: z.boolean(),
  enableKYC: z.boolean(),
  minInvestmentAmount: z.coerce.number().min(1, 'Minimum investment is required'),
  maxInvestmentAmount: z.coerce.number().min(1, 'Maximum investment is required'),
  investmentChargePercentage: z.coerce.number().min(0).max(100, 'Cannot exceed 100%'),
});

export default function AdminSettings() {
  const [isSaving, setIsSaving] = useState(false);
  const { success, error: toastError } = useToast();

  const form = useForm({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      platformName: 'InvestPro',
      supportEmail: 'support@investpro.com',
      enableNotifications: true,
      enableEmailVerification: true,
      enableKYC: true,
      minInvestmentAmount: 100,
      maxInvestmentAmount: 100000,
      investmentChargePercentage: 2,
    },
  });

  const onSubmit = async (data) => {
    try {
      setIsSaving(true);
      await adminService.updateSettings(data);
      success('Settings saved successfully');
    } catch (err) {
      toastError(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">Manage platform configuration and preferences</p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* General Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              General Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="platformName">Platform Name</Label>
              <Input id="platformName" {...form.register('platformName')} />
              {form.formState.errors.platformName && (
                <p className="text-sm text-danger-600 mt-1">{form.formState.errors.platformName.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="supportEmail">Support Email</Label>
              <Input id="supportEmail" type="email" {...form.register('supportEmail')} />
              {form.formState.errors.supportEmail && (
                <p className="text-sm text-danger-600 mt-1">{form.formState.errors.supportEmail.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Feature Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Features
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Enable Notifications</p>
                <p className="text-sm text-gray-500">Send notifications to investors</p>
              </div>
              <Switch
                checked={form.watch('enableNotifications')}
                onCheckedChange={(checked) => form.setValue('enableNotifications', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Enable Email Verification</p>
                <p className="text-sm text-gray-500">Require email verification for new accounts</p>
              </div>
              <Switch
                checked={form.watch('enableEmailVerification')}
                onCheckedChange={(checked) => form.setValue('enableEmailVerification', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Enable KYC</p>
                <p className="text-sm text-gray-500">Require KYC verification for investments</p>
              </div>
              <Switch
                checked={form.watch('enableKYC')}
                onCheckedChange={(checked) => form.setValue('enableKYC', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Investment Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Investment Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="minInvestmentAmount">Minimum Investment ($)</Label>
                <Input id="minInvestmentAmount" type="number" {...form.register('minInvestmentAmount')} />
                {form.formState.errors.minInvestmentAmount && (
                  <p className="text-sm text-danger-600 mt-1">{form.formState.errors.minInvestmentAmount.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="maxInvestmentAmount">Maximum Investment ($)</Label>
                <Input id="maxInvestmentAmount" type="number" {...form.register('maxInvestmentAmount')} />
                {form.formState.errors.maxInvestmentAmount && (
                  <p className="text-sm text-danger-600 mt-1">{form.formState.errors.maxInvestmentAmount.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="investmentChargePercentage">Investment Charge (%)</Label>
                <Input id="investmentChargePercentage" type="number" {...form.register('investmentChargePercentage')} />
                {form.formState.errors.investmentChargePercentage && (
                  <p className="text-sm text-danger-600 mt-1">{form.formState.errors.investmentChargePercentage.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Security
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Security settings are managed at the server level. Contact your system administrator for changes.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button type="submit" disabled={isSaving}>
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </form>
    </div>
  );
}
