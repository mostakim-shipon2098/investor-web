import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Progress } from '../../components/ui/progress';
import { Skeleton } from '../../components/ui/skeleton';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext } from '../../components/ui/pagination';
import { projectService } from '../../services';
import { PROJECT_CATEGORIES, PAGINATION } from '../../constants';
import { Search, Filter, Briefcase, Clock } from 'lucide-react';

const formatBDT = (amount) =>
  `৳${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

const STATUS_LABELS = {
  upcoming: 'শীঘ্রই আসছে',
  funding: 'টাকা উঠানো চলছে',
  fully_funded: 'ফান্ডিং সম্পন্ন',
  running: 'রানিং',
  completed: 'ম্যাচিওর',
  closed: 'বন্ধ',
};

const STATUS_VARIANTS = {
  upcoming: 'secondary',
  funding: 'warning',
  fully_funded: 'success',
  running: 'success',
  completed: 'secondary',
  closed: 'destructive',
};

export default function Projects() {
  const [page, setPage] = useState(PAGINATION.DEFAULT_PAGE);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['projects', { page, search, category, status }],
    queryFn: () => projectService.getProjects({
      page,
      limit: PAGINATION.DEFAULT_LIMIT,
      search,
      category,
      status,
    }),
  });

  const projects = data?.data?.projects || [];
  const pagination = data?.data?.pagination || {};
  const totalPages = pagination.totalPages || 1;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">বিনিয়োগ প্রজেক্টসমূহ</h1>
          <p className="text-gray-600">
            সুদমুক্ত হালাল প্রজেক্টগুলো দেখুন — প্রতিটি প্রজেক্টের সব বিস্তারিত আকারে দেওয়া আছে
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  placeholder="প্রজেক্ট খুঁজুন..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden"
              >
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className={`${showFilters ? 'block' : 'hidden'} lg:block mt-4 pt-4 border-t border-gray-200`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="">All Categories</option>
                  {PROJECT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="">All Statuses</option>
                  {Object.entries(STATUS_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </Select>
              </div>
            </div>
          </div>
        </div>

        {/* Projects Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="h-32 w-full" />
                <CardContent className="p-6">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-4" />
                  <Skeleton className="h-20 w-full mb-4" />
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-danger-600">প্রজেক্ট লোড করা ব্যর্থ হয়েছে। আবার চেষ্টা করুন।</p>
          </div>
        ) : projects.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <Card key={project._id} className="overflow-hidden hover:shadow-lg transition-shadow flex flex-col">
                  <div className="h-24 bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-between px-6">
                    <Briefcase className="w-10 h-10 text-primary-400" />
                    <Badge variant={STATUS_VARIANTS[project.status] || 'default'}>
                      {STATUS_LABELS[project.status] || project.status}
                    </Badge>
                  </div>
                  <CardContent className="p-6 flex flex-col flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">{project.name}</h3>
                    <p className="text-sm text-gray-500 mb-1">{project.category}</p>
                    <p className="text-sm text-gray-600 mb-4">{project.method}</p>

                    <div className="space-y-2 mb-4 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">মেয়াদ</span>
                        <span className="font-medium">{project.durationMonths} মাস</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">আনুমানিক ROI</span>
                        <span className="font-medium text-success-600">{project.roiMin}-{project.roiMax}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">সার্ভিস চার্জ</span>
                        <span className="font-medium">লাভের {project.serviceChargePercent}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">ন্যূনতম বিনিয়োগ</span>
                        <span className="font-medium">{formatBDT(project.minimumInvestment)}</span>
                      </div>
                    </div>

                    {(project.status === 'funding' || project.status === 'running') && (
                      <div className="mb-4">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">ফান্ডিং অগ্রগতি</span>
                          <span className="font-medium">{project.fundingPercentage?.toFixed(0)}%</span>
                        </div>
                        <Progress value={project.fundingPercentage || 0} />
                      </div>
                    )}

                    {project.status === 'funding' && project.fundingDeadline && (
                      <p className="flex items-center gap-1 text-xs text-warning-600 mb-4">
                        <Clock className="w-3.5 h-3.5" />
                        বিনিয়োগের শেষ তারিখ: {new Date(project.fundingDeadline).toLocaleDateString('bn-BD')}
                      </p>
                    )}

                    <div className="flex gap-2 mt-auto">
                      <Link to={`/projects/${project._id}`} className="flex-1">
                        <Button variant="outline" className="w-full">বিস্তারিত</Button>
                      </Link>
                      {project.status === 'funding' && (
                        <Link to={`/invest?projectId=${project._id}`} className="flex-1">
                          <Button className="w-full">Invest Now</Button>
                        </Link>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8">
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
          </>
        ) : (
          <div className="text-center py-12">
            <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">কোনো প্রজেক্ট পাওয়া যায়নি</h3>
            <p className="text-gray-500">ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।</p>
          </div>
        )}
      </div>
    </div>
  );
}
