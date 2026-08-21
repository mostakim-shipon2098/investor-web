import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';
import { investmentService } from '../../services';
import { useAuth } from '../../contexts/AuthContext';
import {
  Wallet,
  TrendingUp,
  Briefcase,
  Users,
  ArrowUpRight,
  Clock,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['investorDashboard'],
    queryFn: () => investmentService.getInvestments({ page: 1, limit: 5 }),
  });

  const investments = data?.data?.investments || [];
  const stats = data?.data?.stats || {};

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

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name?.split(' ')[0]}</h1>
        <p className="text-gray-600 mt-1">Here's an overview of your investment portfolio.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Invested</p>
                <p className="text-2xl font-bold text-gray-900">
                  {isLoading ? <Skeleton className="h-8 w-24" /> : formatCurrency(stats.totalInvested || 0)}
                </p>
              </div>
              <div className="p-3 rounded-full bg-primary-100 text-primary-600">
                <Wallet className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Active Investments</p>
                <p className="text-2xl font-bold text-gray-900">
                  {isLoading ? <Skeleton className="h-8 w-16" /> : stats.activeInvestments || 0}
                </p>
              </div>
              <div className="p-3 rounded-full bg-success-100 text-success-600">
                <Briefcase className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Projected Returns</p>
                <p className="text-2xl font-bold text-gray-900">
                  {isLoading ? <Skeleton className="h-8 w-24" /> : formatCurrency(stats.projectedReturns || 0)}
                </p>
              </div>
              <div className="p-3 rounded-full bg-warning-100 text-warning-600">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Projects</p>
                <p className="text-2xl font-bold text-gray-900">
                  {isLoading ? <Skeleton className="h-8 w-16" /> : stats.totalProjects || 0}
                </p>
              </div>
              <div className="p-3 rounded-full bg-primary-100 text-primary-600">
                <Users className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Investments */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Investments</CardTitle>
          <Link to="/investments">
            <Button variant="ghost" size="sm">View All</Button>
          </Link>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div>
                      <Skeleton className="h-4 w-32 mb-1" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                  <Skeleton className="h-6 w-20" />
                </div>
              ))}
            </div>
          ) : investments.length > 0 ? (
            <div className="space-y-4">
              {investments.map((investment) => (
                <Link
                  key={investment._id}
                  to={`/investments/${investment._id}`}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                      <Briefcase className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{investment.project?.name}</p>
                      <p className="text-sm text-gray-500">
                        {investment.shares} shares • {formatCurrency(investment.amount)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    {getStatusBadge(investment.status)}
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(investment.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No investments yet</h3>
              <p className="text-gray-500 mb-4">Start investing in projects to see them here.</p>
              <Link to="/projects">
                <Button>Browse Projects</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
