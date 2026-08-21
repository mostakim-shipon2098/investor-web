import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext } from '../../components/ui/pagination';
import { Modal } from '../../components/ui/modal';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { adminService } from '../../services';
import { INVESTMENT_STATUS, PAGINATION } from '../../constants';
import { useToast } from '../../components/ui/toast';
import { Search, Filter, Wallet, Eye, CheckCircle, XCircle, AlertCircle, MoreVertical } from 'lucide-react';

export default function AdminInvestments() {
  const [page, setPage] = useState(PAGINATION.DEFAULT_PAGE);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [selectedInvestment, setSelectedInvestment] = useState(null);
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionType, setActionType] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const queryClient = useQueryClient();
  const { success, error: toastError } = useToast();

  const { data, isLoading, error } = useQuery({
    queryKey: ['adminInvestments', { page, search, status }],
    queryFn: () => adminService.getAllInvestments({
      page,
      limit: PAGINATION.DEFAULT_LIMIT,
      search,
      status,
    }),
  });

  const approveMutation = useMutation({
    mutationFn: (id) => adminService.approveInvestment(id),
    onSuccess: () => {
      success('Investment approved successfully');
      setShowActionModal(false);
      queryClient.invalidateQueries(['adminInvestments']);
    },
    onError: (err) => {
      toastError(err.response?.data?.message || 'Failed to approve investment');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => adminService.rejectInvestment(id, reason),
    onSuccess: () => {
      success('Investment rejected');
      setShowActionModal(false);
      setRejectionReason('');
      queryClient.invalidateQueries(['adminInvestments']);
    },
    onError: (err) => {
      toastError(err.response?.data?.message || 'Failed to reject investment');
    },
  });

  const investments = data?.data?.investments || [];
  const pagination = data?.data?.pagination || {};
  const totalPages = pagination.totalPages || 1;

  const getStatusBadge = (status) => {
    const variants = {
      pending_verification: 'warning',
      payment_under_review: 'warning',
      approved: 'success',
      active: 'default',
      completed: 'success',
      rejected: 'destructive',
      cancelled: 'destructive',
    };
    return <Badge variant={variants[status] || 'default'} className="capitalize">{status?.replace('_', ' ')}</Badge>;
  };

  const handleAction = (investment, action) => {
    setSelectedInvestment(investment);
    setActionType(action);
    setShowActionModal(true);
  };

  const confirmAction = () => {
    if (actionType === 'approve') {
      approveMutation.mutate(selectedInvestment._id);
    } else if (actionType === 'reject') {
      if (!rejectionReason) {
        toastError('Please provide a rejection reason');
        return;
      }
      rejectMutation.mutate({ id: selectedInvestment._id, reason: rejectionReason });
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Investments</h1>
        <p className="text-gray-600 mt-1">Manage and review investment submissions</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  placeholder="Search investments..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-48">
                <option value="">All Statuses</option>
                {Object.values(INVESTMENT_STATUS).map((s) => (
                  <option key={s} value={s}>{s.replace('_', ' ')}</option>
                ))}
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Investments Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center justify-between py-4 border-b">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div>
                      <Skeleton className="h-5 w-48 mb-2" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                  </div>
                  <Skeleton className="h-6 w-20" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="p-12 text-center">
              <p className="text-danger-600">Failed to load investments. Please try again.</p>
            </div>
          ) : investments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left p-4 font-medium text-gray-500">Investor</th>
                    <th className="text-left p-4 font-medium text-gray-500">Project</th>
                    <th className="text-left p-4 font-medium text-gray-500">Shares</th>
                    <th className="text-left p-4 font-medium text-gray-500">Amount</th>
                    <th className="text-left p-4 font-medium text-gray-500">Status</th>
                    <th className="text-left p-4 font-medium text-gray-500">Date</th>
                    <th className="text-left p-4 font-medium text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {investments.map((investment) => (
                    <tr key={investment._id} className="border-b hover:bg-gray-50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                            <span className="text-primary-700 font-semibold text-sm">
                              {investment.investor?.name?.charAt(0)?.toUpperCase() || 'U'}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{investment.investor?.name}</p>
                            <p className="text-sm text-gray-500">{investment.investor?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-gray-600">{investment.project?.name}</td>
                      <td className="p-4 text-sm text-gray-600">{investment.shares}</td>
                      <td className="p-4 text-sm font-medium">{formatCurrency(investment.amount)}</td>
                      <td className="p-4">{getStatusBadge(investment.status)}</td>
                      <td className="p-4 text-sm text-gray-600">
                        {new Date(investment.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          {(investment.status === 'pending_verification' || investment.status === 'payment_under_review') && (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleAction(investment, 'approve')}
                                title="Approve"
                              >
                                <CheckCircle className="w-4 h-4 text-success-600" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleAction(investment, 'reject')}
                                title="Reject"
                              >
                                <XCircle className="w-4 h-4 text-danger-600" />
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center">
              <Wallet className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No investments found</h3>
              <p className="text-gray-500">Investments will appear here once investors submit them.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  className={page === 1 ? 'pointer-events-none opacity-50' : ''}
                />
              </PaginationItem>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <PaginationItem key={pageNum}>
                  <PaginationLink
                    onClick={() => setPage(pageNum)}
                    isActive={page === pageNum}
                  >
                    {pageNum}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  className={page === totalPages ? 'pointer-events-none opacity-50' : ''}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {/* Action Modal */}
      <Modal
        isOpen={showActionModal}
        onClose={() => {
          setShowActionModal(false);
          setRejectionReason('');
        }}
        title={actionType === 'approve' ? 'Approve Investment' : 'Reject Investment'}
        footer={
          <>
            <Button variant="outline" onClick={() => setShowActionModal(false)}>Cancel</Button>
            <Button
              variant={actionType === 'approve' ? 'default' : 'destructive'}
              onClick={confirmAction}
              disabled={approveMutation.isPending || rejectMutation.isPending}
            >
              {approveMutation.isPending || rejectMutation.isPending ? 'Processing...' : actionType === 'approve' ? 'Approve' : 'Reject'}
            </Button>
          </>
        }
      >
        {actionType === 'approve' ? (
          <p className="text-gray-600">
            Are you sure you want to approve this investment? This will confirm the investor's payment and activate their investment.
          </p>
        ) : (
          <div className="space-y-4">
            <p className="text-gray-600">
              Are you sure you want to reject this investment? Please provide a reason for the rejection.
            </p>
            <div>
              <Label htmlFor="reason">Rejection Reason</Label>
              <Textarea
                id="reason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter rejection reason..."
                rows={3}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
