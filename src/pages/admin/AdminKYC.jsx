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
import { adminService } from '../../services';
import { KYC_STATUS, PAGINATION } from '../../constants';
import { useToast } from '../../components/ui/toast';
import { Search, Filter, Users, Eye, CheckCircle, XCircle, AlertCircle, FileText } from 'lucide-react';

export default function AdminKYC() {
  const [page, setPage] = useState(PAGINATION.DEFAULT_PAGE);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [selectedKYC, setSelectedKYC] = useState(null);
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionType, setActionType] = useState('');
  const [reason, setReason] = useState('');
  const queryClient = useQueryClient();
  const { success, error: toastError } = useToast();

  const { data, isLoading, error } = useQuery({
    queryKey: ['adminKYC', { page, search, status }],
    queryFn: () => adminService.getAllKYC({
      page,
      limit: PAGINATION.DEFAULT_LIMIT,
      search,
      status,
    }),
  });

  const approveMutation = useMutation({
    mutationFn: (id) => adminService.approveKYC(id),
    onSuccess: () => {
      success('KYC approved successfully');
      setShowActionModal(false);
      queryClient.invalidateQueries(['adminKYC']);
    },
    onError: (err) => {
      toastError(err.response?.data?.message || 'Failed to approve KYC');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => adminService.rejectKYC(id, reason),
    onSuccess: () => {
      success('KYC rejected');
      setShowActionModal(false);
      setReason('');
      queryClient.invalidateQueries(['adminKYC']);
    },
    onError: (err) => {
      toastError(err.response?.data?.message || 'Failed to reject KYC');
    },
  });

  const kycSubmissions = data?.data?.kyc || [];
  const pagination = data?.data?.pagination || {};
  const totalPages = pagination.totalPages || 1;

  const getStatusBadge = (status) => {
    const variants = {
      not_submitted: 'secondary',
      pending: 'warning',
      under_review: 'warning',
      verified: 'success',
      rejected: 'destructive',
      resubmission_required: 'destructive',
    };
    return <Badge variant={variants[status] || 'default'} className="capitalize">{status?.replace('_', ' ')}</Badge>;
  };

  const handleAction = (kyc, action) => {
    setSelectedKYC(kyc);
    setActionType(action);
    setShowActionModal(true);
  };

  const confirmAction = () => {
    if (actionType === 'approve') {
      approveMutation.mutate(selectedKYC._id);
    } else if (actionType === 'reject') {
      if (!reason) {
        toastError('Please provide a reason');
        return;
      }
      rejectMutation.mutate({ id: selectedKYC._id, reason });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">KYC Management</h1>
        <p className="text-gray-600 mt-1">Review and manage KYC submissions</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  placeholder="Search KYC submissions..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-48">
                <option value="">All Statuses</option>
                {Object.values(KYC_STATUS).map((s) => (
                  <option key={s} value={s}>{s.replace('_', ' ')}</option>
                ))}
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KYC Table */}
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
                  <Skeleton className="h-6 w-24" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="p-12 text-center">
              <p className="text-danger-600">Failed to load KYC submissions. Please try again.</p>
            </div>
          ) : kycSubmissions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left p-4 font-medium text-gray-500">Investor</th>
                    <th className="text-left p-4 font-medium text-gray-500">Documents</th>
                    <th className="text-left p-4 font-medium text-gray-500">Status</th>
                    <th className="text-left p-4 font-medium text-gray-500">Submitted</th>
                    <th className="text-left p-4 font-medium text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {kycSubmissions.map((kyc) => (
                    <tr key={kyc._id} className="border-b hover:bg-gray-50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                            <span className="text-primary-700 font-semibold text-sm">
                              {kyc.investor?.name?.charAt(0)?.toUpperCase() || 'U'}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{kyc.investor?.name}</p>
                            <p className="text-sm text-gray-500">{kyc.investor?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <FileText className="w-4 h-4" />
                          {kyc.documents?.length || 0} documents
                        </div>
                      </td>
                      <td className="p-4">{getStatusBadge(kyc.status)}</td>
                      <td className="p-4 text-sm text-gray-600">
                        {new Date(kyc.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          {(kyc.status === 'pending' || kyc.status === 'under_review') && (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleAction(kyc, 'approve')}
                                title="Approve"
                              >
                                <CheckCircle className="w-4 h-4 text-success-600" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleAction(kyc, 'reject')}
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
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No KYC submissions</h3>
              <p className="text-gray-500">KYC submissions will appear here once investors submit them.</p>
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
          setReason('');
        }}
        title={actionType === 'approve' ? 'Approve KYC' : 'Reject KYC'}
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
            Are you sure you want to approve this KYC submission? This will verify the investor's identity.
          </p>
        ) : (
          <div className="space-y-4">
            <p className="text-gray-600">
              Are you sure you want to reject this KYC submission? Please provide a reason for the rejection.
            </p>
            <div>
              <Label htmlFor="reason">Rejection Reason</Label>
              <textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter rejection reason..."
                className="input mt-1"
                rows={3}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
