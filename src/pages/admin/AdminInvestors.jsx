import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext } from '../../components/ui/pagination';
import { Modal } from '../../components/ui/modal';
import { adminService } from '../../services';
import { KYC_STATUS, PAGINATION } from '../../constants';
import { useToast } from '../../components/ui/toast';
import { Search, Filter, Users, Eye, MoreVertical, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export default function AdminInvestors() {
  const [page, setPage] = useState(PAGINATION.DEFAULT_PAGE);
  const [search, setSearch] = useState('');
  const [kycStatus, setKycStatus] = useState('');
  const [selectedInvestor, setSelectedInvestor] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const queryClient = useQueryClient();
  const { success, error: toastError } = useToast();

  const { data, isLoading, error } = useQuery({
    queryKey: ['adminInvestors', { page, search, kycStatus }],
    queryFn: () => adminService.getInvestors({
      page,
      limit: PAGINATION.DEFAULT_LIMIT,
      search,
      kycStatus,
    }),
  });

  const investors = data?.data?.investors || [];
  const pagination = data?.data?.pagination || {};
  const totalPages = pagination.totalPages || 1;

  const getKYCStatusBadge = (status) => {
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

  const getKYCStatusIcon = (status) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="w-4 h-4 text-success-600" />;
      case 'rejected':
      case 'resubmission_required':
        return <XCircle className="w-4 h-4 text-danger-600" />;
      case 'pending':
      case 'under_review':
        return <AlertCircle className="w-4 h-4 text-warning-600" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Investors</h1>
        <p className="text-gray-600 mt-1">Manage investor accounts and KYC verification</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  placeholder="Search investors..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={kycStatus} onChange={(e) => setKycStatus(e.target.value)} className="w-48">
                <option value="">All KYC Status</option>
                {Object.values(KYC_STATUS).map((s) => (
                  <option key={s} value={s}>{s.replace('_', ' ')}</option>
                ))}
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Investors Table */}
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
              <p className="text-danger-600">Failed to load investors. Please try again.</p>
            </div>
          ) : investors.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left p-4 font-medium text-gray-500">Investor</th>
                    <th className="text-left p-4 font-medium text-gray-500">Email</th>
                    <th className="text-left p-4 font-medium text-gray-500">Phone</th>
                    <th className="text-left p-4 font-medium text-gray-500">KYC Status</th>
                    <th className="text-left p-4 font-medium text-gray-500">Joined</th>
                    <th className="text-left p-4 font-medium text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {investors.map((investor) => (
                    <tr key={investor._id} className="border-b hover:bg-gray-50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                            <span className="text-primary-700 font-semibold text-sm">
                              {investor.name?.charAt(0)?.toUpperCase() || 'U'}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{investor.name}</p>
                            <p className="text-sm text-gray-500">{investor.profession || 'N/A'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-gray-600">{investor.email}</td>
                      <td className="p-4 text-sm text-gray-600">{investor.phone}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          {getKYCStatusIcon(investor.kycStatus)}
                          {getKYCStatusBadge(investor.kycStatus)}
                        </div>
                      </td>
                      <td className="p-4 text-sm text-gray-600">
                        {new Date(investor.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedInvestor(investor);
                              setShowViewModal(true);
                            }}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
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
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No investors found</h3>
              <p className="text-gray-500">Investors will appear here once they register.</p>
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

      {/* View Investor Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Investor Details"
        footer={
          <Button variant="outline" onClick={() => setShowViewModal(false)}>Close</Button>
        }
      >
        {selectedInvestor && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center">
                <span className="text-primary-700 font-bold text-xl">
                  {selectedInvestor.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div>
                <h3 className="text-lg font-semibold">{selectedInvestor.name}</h3>
                <p className="text-gray-500">{selectedInvestor.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <p className="font-medium">{selectedInvestor.phone}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Profession</p>
                <p className="font-medium">{selectedInvestor.profession || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">NID</p>
                <p className="font-medium">{selectedInvestor.nidNumber || selectedInvestor.nid || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Address</p>
                <p className="font-medium">{selectedInvestor.address || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">KYC Status</p>
                <div className="flex items-center gap-2">
                  {getKYCStatusIcon(selectedInvestor.kycStatus)}
                  {getKYCStatusBadge(selectedInvestor.kycStatus)}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500">Joined</p>
                <p className="font-medium">{new Date(selectedInvestor.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
