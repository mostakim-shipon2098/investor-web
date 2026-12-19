import { useState } from 'react';

import { Link } from 'react-router-dom';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { Button } from '../../components/ui/button';

import { Input } from '../../components/ui/input';

import { Select } from '../../components/ui/select';

import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';

import { Skeleton } from '../../components/ui/skeleton';

import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext } from '../../components/ui/pagination';

import { Modal } from '../../components/ui/modal';

import { adminService } from '../../services';

import { PROJECT_STATUS, PAGINATION } from '../../constants';

import { useToast } from '../../components/ui/toast';

import { Plus, Search, Briefcase, Edit, Trash2, Eye, Play } from 'lucide-react';
import { formatCurrency } from '../../utils/format';


export default function AdminProjects() {
  const [page, setPage] = useState(PAGINATION.DEFAULT_PAGE);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const queryClient = useQueryClient();
  const { success, error: toastError } = useToast();

  const { data, isLoading, error } = useQuery({
    queryKey: ['adminProjects', { page, search, status, category }],
    queryFn: () => adminService.getProjects({
      page,
      limit: PAGINATION.DEFAULT_LIMIT,
      search,
      status,
      category,
    }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => adminService.deleteProject(id),
    onSuccess: () => {
      success('Project deleted successfully');
      setShowDeleteModal(false);
      queryClient.invalidateQueries(['adminProjects']);
    },
    onError: (err) => {
      toastError(err.response?.data?.message || 'Failed to delete project');
    },
  });

  const publishMutation = useMutation({
    mutationFn: (id) => adminService.publishProject(id),
    onSuccess: () => {
      success('Project published successfully');
      queryClient.invalidateQueries(['adminProjects']);
    },
  });

  const projects = data?.data?.projects || [];
  const pagination = data?.data?.pagination || {};
  const totalPages = pagination.totalPages || 1;

  const getStatusBadge = (status) => {
    const variants = {
      upcoming: 'secondary',
      funding: 'default',
      fully_funded: 'success',
      running: 'success',
      completed: 'secondary',
      closed: 'destructive',
    };
    return <Badge variant={variants[status] || 'default'} className="capitalize">{status?.replace('_', ' ')}</Badge>;
  };

  const handleDelete = () => {
    if (selectedProject) {
      deleteMutation.mutate(selectedProject._id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
          <p className="text-gray-600 mt-1">Manage investment projects</p>
        </div>
        <Link to="/admin/projects/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            New Project
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  placeholder="Search projects..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-40">
                <option value="">All Statuses</option>
                {Object.values(PROJECT_STATUS).map((s) => (
                  <option key={s} value={s}>{s.replace('_', ' ')}</option>
                ))}
              </Select>
              <Select value={category} onChange={(e) => setCategory(e.target.value)} className="w-40">
                <option value="">All Categories</option>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Projects Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center justify-between py-4 border-b">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-12 w-12 rounded-lg" />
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
              <p className="text-danger-600">Failed to load projects. Please try again.</p>
            </div>
          ) : projects.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left p-4 font-medium text-gray-500">Project</th>
                    <th className="text-left p-4 font-medium text-gray-500">Category</th>
                    <th className="text-left p-4 font-medium text-gray-500">Status</th>
                    <th className="text-left p-4 font-medium text-gray-500">Funding</th>
                    <th className="text-left p-4 font-medium text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project) => (
                    <tr key={project._id} className="border-b hover:bg-gray-50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
                            <Briefcase className="w-5 h-5 text-primary-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{project.name}</p>
                            <p className="text-sm text-gray-500">{project.method || project.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-gray-600">{project.category}</td>
                      <td className="p-4">{getStatusBadge(project.status)}</td>
                      <td className="p-4">
                        <div className="text-sm">
                          <p className="font-medium">{project.fundingPercentage?.toFixed(1)}%</p>
                          <p className="text-gray-500">{formatCurrency(project.amountFunded)} / {formatCurrency(project.requiredFunding)}</p>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Link to={`/projects/${project._id}`}>
                            <Button variant="ghost" size="icon">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Link to={`/admin/projects/${project._id}/edit`}>
                            <Button variant="ghost" size="icon">
                              <Edit className="w-4 h-4" />
                            </Button>
                          </Link>
                          {project.status === 'upcoming' && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => publishMutation.mutate(project._id)}
                              title="Publish"
                            >
                              <Play className="w-4 h-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedProject(project);
                              setShowDeleteModal(true);
                            }}
                          >
                            <Trash2 className="w-4 h-4 text-danger-600" />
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
              <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No projects found</h3>
              <p className="text-gray-500">Get started by creating a new project.</p>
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

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Project"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowDeleteModal(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </>
        }
      >
        <p className="text-gray-600">
          Are you sure you want to delete "{selectedProject?.name}"? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
