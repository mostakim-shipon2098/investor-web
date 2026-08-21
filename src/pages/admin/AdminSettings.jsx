import { useState, useEffect } from 'react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Skeleton } from '../../components/ui/skeleton';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../services';
import { useToast } from '../../components/ui/toast';
import { Landmark, Plus, Trash2, Save, AlertCircle } from 'lucide-react';

const emptyAccount = {
  type: 'bank',
  bankName: '',
  accountName: '',
  accountNumber: '',
  branch: '',
  routingNumber: '',
};

export default function AdminSettings() {
  const { success, error: toastError } = useToast();
  const queryClient = useQueryClient();
  const [accounts, setAccounts] = useState([]);

  const { data, isLoading } = useQuery({
    queryKey: ['adminPaymentMethods'],
    queryFn: () => adminService.getPaymentMethods(),
  });

  useEffect(() => {
    if (data?.data) {
      setAccounts(data.data.map((m) => ({ ...emptyAccount, ...m })));
    }
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: () => adminService.updatePaymentMethods(accounts),
    onSuccess: () => success('ব্যাংক একাউন্ট সংরক্ষণ হয়েছে'),
    onError: (err) => toastError(err.response?.data?.message || 'সংরক্ষণ ব্যর্থ হয়েছে'),
  });

  const handleAccountChange = (index, field, value) => {
    setAccounts((prev) =>
      prev.map((acc, i) => (i === index ? { ...acc, [field]: value } : acc))
    );
  };

  const addAccount = () => setAccounts((prev) => [...prev, { ...emptyAccount }]);
  const removeAccount = (index) => setAccounts((prev) => prev.filter((_, i) => i !== index));

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">
          বিনিয়োগকারীরা টাকা পাঠানোর জন্য যে একাউন্টগুলো দেখতে পাবেন
        </p>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          এখানে যোগ করা একাউন্টগুলো Invest Now ফর্মের "টাকা পাঠান" ধাপে বিনিয়োগকারীদের দেখানো হয়।
        </AlertDescription>
      </Alert>

      {/* Bank Accounts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Landmark className="w-5 h-5" />
            ব্যাংক / মোবাইল একাউন্ট
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {accounts.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-4">
              কোনো একাউন্ট যোগ করা হয়নি।
            </p>
          )}
          {accounts.map((account, index) => (
            <div key={index} className="p-4 border rounded-lg space-y-3 relative">
              <button
                type="button"
                onClick={() => removeAccount(index)}
                className="absolute top-3 right-3 text-danger-600 hover:text-danger-700"
                title="Remove"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
                <div>
                  <Label>ব্যাংক / মাধ্যমের নাম</Label>
                  <Input
                    value={account.bankName}
                    onChange={(e) => handleAccountChange(index, 'bankName', e.target.value)}
                    placeholder="Dutch-Bangla Bank / bKash"
                  />
                </div>
                <div>
                  <Label>একাউন্টের নাম</Label>
                  <Input
                    value={account.accountName}
                    onChange={(e) => handleAccountChange(index, 'accountName', e.target.value)}
                    placeholder="Abdul Qadir Investments"
                  />
                </div>
                <div>
                  <Label>একাউন্ট নম্বর</Label>
                  <Input
                    value={account.accountNumber}
                    onChange={(e) => handleAccountChange(index, 'accountNumber', e.target.value)}
                  />
                </div>
                <div>
                  <Label>শাখা</Label>
                  <Input
                    value={account.branch}
                    onChange={(e) => handleAccountChange(index, 'branch', e.target.value)}
                  />
                </div>
                <div>
                  <Label>রাউটিং নম্বর (ঐচ্ছিক)</Label>
                  <Input
                    value={account.routingNumber}
                    onChange={(e) => handleAccountChange(index, 'routingNumber', e.target.value)}
                  />
                </div>
              </div>
            </div>
          ))}
          <div className="flex justify-between">
            <Button type="button" variant="outline" onClick={addAccount}>
              <Plus className="w-4 h-4 mr-2" />
              একাউন্ট যোগ করুন
            </Button>
            <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
              <Save className="w-4 h-4 mr-2" />
              {saveMutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
