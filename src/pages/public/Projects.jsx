import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Progress } from '../../components/ui/progress';
import { Skeleton } from '../../components/ui/skeleton';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext } from '../../components/ui/pagination';
import { projectService } from '../../services';
import { PROJECT_STATUS, PROJECT_CATEGORIES, SORT_OPTIONS, PAGINATION } from '../../constants';
import { Search, Filter, Briefcase, DollarSign, TrendingUp, Clock } from 'lucide-react';

export default function Projects() {
  const [page, setPage] = useState(PAGINATION.DEFAULT_PAGE);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [risk, setRisk] = useState('');
  const [sort, setSort] = useState('newest');
  const [minInvestment, setMinInvestment] = useState('');
  const [maxInvestment, setMaxInvestment] = useState('');
  const [minReturn, setMinReturn] = useState('');
  const [maxReturn, setMaxReturn] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['projects', { page, search, category, status, risk, sort, minInvestment, maxInvestment, minReturn, maxReturn }],
    queryFn: () => projectService.getProjects({
      page,
      limit: PAGINATION.DEFAULT_LIMIT,
      search,
      category,
      status,
      risk,
      sort,
      minInvestment,
      maxInvestment,
      minReturn,
      maxReturn,
    }),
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

  const getRiskBadge = (risk) => {
    const variants = {
      low: 'success',
      medium: 'warning',
      high: 'destructive',
    };
    return <Badge variant={variants[risk] || 'default'} className="capitalize">{risk}</Badge>;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Investment Projects</h1>
          <p className="text-gray-600">Discover and invest in high-quality projects</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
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
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden"
              >
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </Button>
              <Select value={sort} onChange={(e) => setSort(e.target.value)} className="w-40">
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </Select>
            </div>
          </div>

          {/* Filters */}
          <div className={`${showFilters ? 'block' : 'hidden'} lg:block mt-4 pt-4 border-t border-gray-200`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
                  {Object.values(PROJECT_STATUS).map((s) => (
                    <option key={s} value={s}>{s.replace('_', ' ')}</option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Risk Level</label>
                <Select value={risk} onChange={(e) => setRisk(e.target.value)}>
                  <option value="">All Levels</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min Investment ($)</label>
                <Input
                  type="number"
                  placeholder="Min"
                  value={minInvestment}
                  onChange={(e) => setMinInvestment(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Projects Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="h-48 w-full" />
                <CardContent className="p-6">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-4" />
                  <Skeleton className="h-20 w-full mb-4" />
                  <Skeleton className="h-2 w-full mb-2" />
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-danger-600">Failed to load projects. Please try again.</p>
          </div>
        ) : projects.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <Card key={project._id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="h-48 bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
                    {project.images?.[0] ? (
                      <img
                        src={project.images[0]}
                        alt={project.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Briefcase className="w-16 h-16 text-primary-400" />
                    )}
                  </div>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">{project.name}</h3>
                      {getStatusBadge(project.status)}
                    </div>
                    <p className="text-sm text-gray-500 mb-1">{project.category}</p>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">{project.description}</p>
                    
                    <div className="space-y-3 mb-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">Funding Progress</span>
                          <span className="font-medium">{project.fundingPercentage?.toFixed(1)}%</span>
                        </div>
                        <Progress value={project.fundingPercentage || 0} />
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Share Price</span>
                        <span className="font-medium">${project.sharePrice?.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Available Shares</span>
                        <span className="font-medium">{project.availableShares?.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Projected Return</span>
                        <span className="font-medium text-success-600">{project.projectedReturn}%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Risk Level</span>
                        {getRiskBadge(project.riskLevel)}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <a href={`/projects/${project._id}`} className="flex-1">
                        <Button variant="outline" className="w-full">View Details</Button>
                      </a>
                      <a href={`/invest?projectId=${project._id}`} className="flex-1">
                        <Button className="w-full">Invest Now</Button>
                      </a>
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
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No projects found</h3>
            <p className="text-gray-500">Try adjusting your filters or search criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}
