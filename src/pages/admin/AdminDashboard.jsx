import { useQuery } from '@tanstack/react-query';

import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';

import { Skeleton } from '../../components/ui/skeleton';

import { adminService } from '../../services';

import {
  Users,
  UserCheck,
  Briefcase,
  CheckCircle,
  Wallet,
  TrendingUp,
  Clock,
} from 'lucide-react';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

import { formatCurrency, formatNumber } from '../../utils/format';


const COLORS = ['#b98f35', '#2b2a28', '#e0c277', '#8f6a1f', '#6f6c66', '#ecd9a0'];

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['adminDashboard'],
    queryFn: () => adminService.getDashboardStats(),
  });

  const stats = data?.data || {};

  // Real figures computed from stored investments, users and projects
  const monthlyInvestmentData = stats.monthly || [];
  const projectDistributionData = stats.categories || [];
  const investorGrowthData = stats.investorGrowth || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Overview of your investment platform</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Investors</p>
                <p className="text-2xl font-bold text-gray-900">
                  {isLoading ? <Skeleton className="h-8 w-20" /> : formatNumber(stats.totalInvestors || 0)}
                </p>
              </div>
              <div className="p-3 rounded-full bg-primary-100 text-primary-600">
                <Users className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Pending KYC</p>
                <p className="text-2xl font-bold text-gray-900">
                  {isLoading ? <Skeleton className="h-8 w-20" /> : formatNumber(stats.pendingKYC || 0)}
                </p>
                <p className="text-sm text-warning-600 flex items-center mt-1">
                  <Clock className="w-4 h-4 mr-1" />
                  Needs attention
                </p>
              </div>
              <div className="p-3 rounded-full bg-warning-100 text-warning-600">
                <UserCheck className="w-6 h-6" />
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
                  {isLoading ? <Skeleton className="h-8 w-20" /> : formatNumber(stats.totalProjects || 0)}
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
                <p className="text-sm text-gray-500 mb-1">Active Projects</p>
                <p className="text-2xl font-bold text-gray-900">
                  {isLoading ? <Skeleton className="h-8 w-20" /> : formatNumber(stats.activeProjects || 0)}
                </p>
                <p className="text-sm text-primary-600 flex items-center mt-1">
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Running smoothly
                </p>
              </div>
              <div className="p-3 rounded-full bg-primary-100 text-primary-600">
                <CheckCircle className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Pending Investments</p>
                <p className="text-2xl font-bold text-gray-900">
                  {isLoading ? <Skeleton className="h-8 w-20" /> : formatNumber(stats.pendingInvestments || 0)}
                </p>
                <p className="text-sm text-warning-600 flex items-center mt-1">
                  <Clock className="w-4 h-4 mr-1" />
                  Awaiting review
                </p>
              </div>
              <div className="p-3 rounded-full bg-warning-100 text-warning-600">
                <Wallet className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Investment</p>
                <p className="text-2xl font-bold text-gray-900">
                  {isLoading ? <Skeleton className="h-8 w-24" /> : formatCurrency(stats.totalInvestment || 0)}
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
                <p className="text-sm text-gray-500 mb-1">Total Returns</p>
                <p className="text-2xl font-bold text-gray-900">
                  {isLoading ? <Skeleton className="h-8 w-24" /> : formatCurrency(stats.totalReturns || 0)}
                </p>
                <p className="text-sm text-success-600 flex items-center mt-1">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  Distributed
                </p>
              </div>
              <div className="p-3 rounded-full bg-success-100 text-success-600">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Pending Payments</p>
                <p className="text-2xl font-bold text-gray-900">
                  {isLoading ? <Skeleton className="h-8 w-20" /> : formatNumber(stats.pendingPayments || 0)}
                </p>
                <p className="text-sm text-warning-600 flex items-center mt-1">
                  <Clock className="w-4 h-4 mr-1" />
                  Under review
                </p>
              </div>
              <div className="p-3 rounded-full bg-warning-100 text-warning-600">
                <Clock className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Investment (last 6 months)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyInvestmentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Bar dataKey="investments" name="Invested" fill="#b98f35" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Project Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={projectDistributionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#b98f35"
                  dataKey="value"
                >
                  {projectDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Investor Growth */}
      <Card>
        <CardHeader>
          <CardTitle>Investor Growth</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={investorGrowthData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#b98f35" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
