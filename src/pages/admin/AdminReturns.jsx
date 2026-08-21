import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';
import { Modal } from '../../components/ui/modal';
import { adminService } from '../../services';
import { useToast } from '../../components/ui/toast';
import { TrendingUp, DollarSign, Eye, CheckCircle, AlertCircle } from 'lucide-react';

export default function AdminReturns() {
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [showDistributeModal, setShowDistributeModal] = useState(false);
  const queryClient = useQueryClient();
  const { success, error: toastError } = useToast();

  const { data, isLoading, error } = useQuery({
    queryKey: ['adminReturns'],
    queryFn: () => adminService.getReturns({ page: 1, limit: 50 }),
  });

  const distributeMutation = useMutation({
    mutationFn: (id) => adminService.markReturnDistributed(id),
    onSuccess: () => {
      success('Return marked as distributed');
      setShowDistributeModal(false);
      queryClient.invalidateQueries(['adminReturns']);
    },
    onError: (err) => {
      toastError(err.response?.data?.message || 'Failed to mark return as distributed');
    },
  });

  const returns = data?.data?.returns || [];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: 'warning',
      processing: 'default',
      distributed: 'success',
    };
    return <Badge variant={variants[status] || 'default'} className="capitalize">{status}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Return Management</h1>
        <p className="text-gray-600 mt-1">Manage project returns and distributions</p>
      </div>

      {/* Returns List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div>
                      <Skeleton className="h-5 w-48 mb-2" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                  </div>
                  <Skeleton className="h-6 w-24" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : error ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-danger-600">Failed to load returns. Please try again.</p>
          </CardContent>
        </Card>
      ) : returns.length > 0 ? (
        <div className="space-y-4">
          {returns.map((returnItem) => (
            <Card key={returnItem._id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-success-100 flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-success-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{returnItem.project?.name}</h3>
                      <p className="text-sm text-gray-500">
                        {returnItem.investor?.name} • {returnItem.shares} shares
                      </p>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-sm text-gray-600">
                          Projected: {formatCurrency(returnItem.projectedReturn)}
                        </span>
                        <span className="text-sm text-success-600">
                          Actual: {formatCurrency(returnItem.actualReturn)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    {getStatusBadge(returnItem.status)}
                    {returnItem.status !== 'distributed' && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-2"
                        onClick={() => {
                          setSelectedReturn(returnItem);
                          setShowDistributeModal(true);
                        }}
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Mark Distributed
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No returns yet</h3>
            <p className="text-gray-500">Returns will appear here once projects are completed.</p>
          </CardContent>
        </Card>
      )}

      {/* Distribute Modal */}
      <Modal
        isOpen={showDistributeModal}
        onClose={() => setShowDistributeModal(false)}
        title="Mark Return as Distributed"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowDistributeModal(false)}>Cancel</Button>
            <Button onClick={() => distributeMutation.mutate(selectedReturn?._id)} disabled={distributeMutation.isPending}>
              {distributeMutation.isPending ? 'Processing...' : 'Confirm Distribution'}
            </Button>
          </>
        }
      >
        {selectedReturn && (
          <div className="space-y-4">
            <p className="text-gray-600">
              Are you sure you want to mark this return as distributed?
            </p>
            <div className="p-4 bg-gray-50 rounded-lg space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Project</span>
                <span className="font-medium">{selectedReturn.project?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Investor</span>
                <span className="font-medium">{selectedReturn.investor?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Projected Return</span>
                <span className="font-medium">{formatCurrency(selectedReturn.projectedReturn)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Actual Return</span>
                <span className="font-medium text-success-600">{formatCurrency(selectedReturn.actualReturn)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
