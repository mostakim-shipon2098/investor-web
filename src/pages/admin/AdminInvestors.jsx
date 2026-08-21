import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select } from '../../components/ui/select';
import { Textarea } from '../../components/ui/textarea';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext } from '../../components/ui/pagination';
import { Modal } from '../../components/ui/modal';
import { FileUpload } from '../../components/ui/file-upload';
import { adminService } from '../../services';
import { KYC_STATUS, PAGINATION } from '../../constants';
import { useToast } from '../../components/ui/toast';
import {
  Search,
  Users,
  Eye,
  UserPlus,
  Pencil,
  Send,
  Ban,
  Unlock,
  CheckCircle,
  XCircle,
  AlertCircle,
} from 'lucide-react';

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  password: '',
  profession: '',
  nidNumber: '',
  address: '',
  emergencyContact: '',
  kycStatus: 'not_submitted',
};

export default function AdminInvestors() {
  const [page, setPage] = useState(PAGINATION.DEFAULT_PAGE);
  const [search, setSearch] = useState('');
  const [kycStatus, setKycStatus] = useState('');
  const [selectedInvestor, setSelectedInvestor] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDocModal, setShowDocModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [docForm, setDocForm] = useState({ title: '', note: '' });
  const [docFile, setDocFile] = useState(null);
  const [docDataUrl, setDocDataUrl] = useState(null);
  const queryClient = useQueryClient();
  const { success, error: toastError } = useToast();

  const { data, isLoading, error } = useQuery({
    queryKey: ['adminInvestors', { page, search, kycStatus }],
    queryFn: () =>
      adminService.getInvestors({
        page,
        limit: PAGINATION.DEFAULT_LIMIT,
        search,
        kycStatus,
      }),
  });

  const invalidate = () => queryClient.invalidateQueries(['adminInvestors']);

  const createMutation = useMutation({
    mutationFn: (data) => adminService.createInvestor(data),
    onSuccess: () => {
      success(`Investor created. Password: ${form.password || 'investor123'}`);
      setShowAddModal(false);
      setForm(emptyForm);
      invalidate();
    },
    onError: (err) => toastError(err.response?.data?.message || 'Failed to create investor'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => adminService.updateInvestor(id, data),
    onSuccess: () => {
      success('Investor updated');
      setShowEditModal(false);
      invalidate();
    },
    onError: (err) => toastError(err.response?.data?.message || 'Failed to update investor'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => adminService.setInvestorStatus(id, status),
    onSuccess: (res) => {
      success(res.data.status === 'blocked' ? 'Investor blocked' : 'Investor unblocked');
      invalidate();
    },
    onError: (err) => toastError(err.response?.data?.message || 'Failed to change status'),
  });

  const sendDocMutation = useMutation({
    mutationFn: ({ id, payload }) => adminService.sendDocument(id, payload),
    onSuccess: () => {
      success('Document sent to investor');
      setShowDocModal(false);
      setDocForm({ title: '', note: '' });
      setDocFile(null);
      setDocDataUrl(null);
    },
    onError: (err) => toastError(err.response?.data?.message || 'Failed to send document'),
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
    return <Badge variant={variants[status] || 'default'}>{status?.replace('_', ' ')}</Badge>;
  };

  const getStatusBadge = (status) =>
    status === 'blocked' ? (
      <Badge variant="destructive">Blocked</Badge>
    ) : (
      <Badge variant="success">Active</Badge>
    );

  const openEdit = (investor) => {
    setSelectedInvestor(investor);
    setForm({
      name: investor.name || '',
      email: investor.email || '',
      phone: investor.phone || '',
      password: '',
      profession: investor.profession || '',
      nidNumber: investor.nidNumber || '',
      address: investor.address || '',
      emergencyContact: investor.emergencyContact || '',
      kycStatus: investor.kycStatus || 'not_submitted',
    });
    setShowEditModal(true);
  };

  const openSendDoc = (investor) => {
    setSelectedInvestor(investor);
    setDocForm({ title: '', note: '' });
    setDocFile(null);
    setDocDataUrl(null);
    setShowDocModal(true);
  };

  const handleDocFile = (file) => {
    setDocFile(file);
    setDocDataUrl(null);
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setDocDataUrl(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const submitAdd = (e) => {
    e.preventDefault();
    createMutation.mutate(form);
  };

  const submitEdit = (e) => {
    e.preventDefault();
    const payload = { ...form };
    if (!payload.password) delete payload.password;
    delete payload.kycStatus;
    updateMutation.mutate({ id: selectedInvestor._id, data: payload });
  };

  const submitDoc = (e) => {
    e.preventDefault();
    sendDocMutation.mutate({
      id: selectedInvestor._id,
      payload: {
        title: docForm.title,
        note: docForm.note,
        fileName: docFile?.name,
        fileType: docFile?.type,
        dataUrl: docDataUrl,
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Investors</h1>
          <p className="text-gray-600 mt-1">Manage investor accounts and KYC verification</p>
        </div>
        <Button
          onClick={() => {
            setForm(emptyForm);
            setShowAddModal(true);
          }}
        >
          <UserPlus className="w-4 h-4 mr-2" />
          Add Investor
        </Button>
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
                    <th className="text-left p-4 font-medium text-gray-500">Phone</th>
                    <th className="text-left p-4 font-medium text-gray-500">KYC Status</th>
                    <th className="text-left p-4 font-medium text-gray-500">Account</th>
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
                            <p className="text-sm text-gray-500">{investor.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-gray-600">{investor.phone}</td>
                      <td className="p-4">{getKYCStatusBadge(investor.kycStatus)}</td>
                      <td className="p-4">{getStatusBadge(investor.status)}</td>
                      <td className="p-4 text-sm text-gray-600">
                        {new Date(investor.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            title="View"
                            onClick={() => {
                              setSelectedInvestor(investor);
                              setShowViewModal(true);
                            }}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Edit"
                            onClick={() => openEdit(investor)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Send Document"
                            onClick={() => openSendDoc(investor)}
                          >
                            <Send className="w-4 h-4" />
                          </Button>
                          {investor.status === 'blocked' ? (
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Unblock"
                              onClick={() =>
                                statusMutation.mutate({ id: investor._id, status: 'active' })
                              }
                            >
                              <Unlock className="w-4 h-4 text-success-600" />
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Block"
                              onClick={() =>
                                statusMutation.mutate({ id: investor._id, status: 'blocked' })
                              }
                            >
                              <Ban className="w-4 h-4 text-danger-600" />
                            </Button>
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
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className={page === 1 ? 'pointer-events-none opacity-50' : ''}
                />
              </PaginationItem>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <PaginationItem key={pageNum}>
                  <PaginationLink onClick={() => setPage(pageNum)} isActive={page === pageNum}>
                    {pageNum}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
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
        footer={<Button variant="outline" onClick={() => setShowViewModal(false)}>Close</Button>}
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
                <p className="text-sm text-gray-500">Emergency Contact</p>
                <p className="font-medium">{selectedInvestor.emergencyContact || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Address</p>
                <p className="font-medium">{selectedInvestor.address || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">KYC Status</p>
                <div className="flex items-center gap-2">
                  {getKYCStatusBadge(selectedInvestor.kycStatus)}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500">Account Status</p>
                {getStatusBadge(selectedInvestor.status)}
              </div>
              <div>
                <p className="text-sm text-gray-500">Joined</p>
                <p className="font-medium">{new Date(selectedInvestor.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Investor Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Investor Manually">
        <form onSubmit={submitAdd} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label>Full Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <Label>Email *</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <Label>Phone *</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
            </div>
            <div>
              <Label>Password (default: investor123)</Label>
              <Input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="investor123" />
            </div>
            <div>
              <Label>Profession</Label>
              <Input value={form.profession} onChange={(e) => setForm({ ...form, profession: e.target.value })} />
            </div>
            <div>
              <Label>NID Number</Label>
              <Input value={form.nidNumber} onChange={(e) => setForm({ ...form, nidNumber: e.target.value })} />
            </div>
            <div>
              <Label>Emergency Contact</Label>
              <Input value={form.emergencyContact} onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })} />
            </div>
            <div>
              <Label>KYC Status</Label>
              <Select value={form.kycStatus} onChange={(e) => setForm({ ...form, kycStatus: e.target.value })}>
                {Object.values(KYC_STATUS).map((s) => (
                  <option key={s} value={s}>{s.replace('_', ' ')}</option>
                ))}
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label>Address</Label>
              <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating...' : 'Create Investor'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Investor Modal */}
      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title={`Edit ${selectedInvestor?.name || ''}`}>
        <form onSubmit={submitEdit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label>Full Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
            </div>
            <div>
              <Label>Reset Password (optional)</Label>
              <Input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Leave blank to keep current" />
            </div>
            <div>
              <Label>Profession</Label>
              <Input value={form.profession} onChange={(e) => setForm({ ...form, profession: e.target.value })} />
            </div>
            <div>
              <Label>NID Number</Label>
              <Input value={form.nidNumber} onChange={(e) => setForm({ ...form, nidNumber: e.target.value })} />
            </div>
            <div>
              <Label>Emergency Contact</Label>
              <Input value={form.emergencyContact} onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })} />
            </div>
            <div>
              <Label>KYC Status</Label>
              <Select
                value={form.kycStatus}
                onChange={(e) => setForm({ ...form, kycStatus: e.target.value })}
                disabled
              >
                {Object.values(KYC_STATUS).map((s) => (
                  <option key={s} value={s}>{s.replace('_', ' ')}</option>
                ))}
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label>Address</Label>
              <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setShowEditModal(false)}>Cancel</Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Send Document Modal */}
      <Modal isOpen={showDocModal} onClose={() => setShowDocModal(false)} title={`Send Document to ${selectedInvestor?.name || ''}`}>
        <form onSubmit={submitDoc} className="space-y-3">
          <div>
            <Label>Document Title *</Label>
            <Input
              value={docForm.title}
              onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
              placeholder="e.g. Investment Agreement, Profit Receipt"
              required
            />
          </div>
          <div>
            <Label>Note (optional)</Label>
            <Textarea
              rows={2}
              value={docForm.note}
              onChange={(e) => setDocForm({ ...docForm, note: e.target.value })}
            />
          </div>
          <div>
            <Label>Attach File * (PDF, image, doc)</Label>
            <FileUpload accept=".pdf,image/*,.doc,.docx" maxSize={5 * 1024 * 1024} onChange={handleDocFile} />
            {docFile && <p className="text-sm text-success-600 mt-1">Selected: {docFile.name}</p>}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setShowDocModal(false)}>Cancel</Button>
            <Button type="submit" disabled={sendDocMutation.isPending}>
              {sendDocMutation.isPending ? 'Sending...' : 'Send Document'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
