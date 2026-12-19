import { useQuery } from '@tanstack/react-query';

import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';

import { Skeleton } from '../../components/ui/skeleton';

import { projectService } from '../../services';

import { Users, Wallet, Briefcase, CheckCircle } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';

import { formatCurrency, formatNumber } from '../../utils/format';


const COLORS = ['#b98f35', '#2b2a28', '#e0c277', '#8f6a1f', '#6f6c66', '#ecd9a0'];

export default function Statistics() {
  const { data, isLoading } = useQuery({
    queryKey: ['projectStats'],
    queryFn: () => projectService.getProjectStats(),
  });

  const stats = data?.data || {};

  // Real figures computed from stored investments, returns, users and projects
  const monthlyData = stats.monthly || [];
  const categoryData = stats.categories || [];
  const investorGrowthData = stats.investorGrowth || [];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Platform Statistics</h1>
          <p className="text-gray-600">Comprehensive overview of our investment platform</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Total Projects</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {isLoading ? <Skeleton className="h-8 w-20" /> : formatNumber(stats.totalProjects || 0)}
                  </p>
                </div>
                <div className="p-3 rounded-full bg-primary-100 text-primary-600">
                  <Briefcase className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Running Projects</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {isLoading ? <Skeleton className="h-8 w-20" /> : formatNumber(stats.runningProjects || 0)}
                  </p>
                </div>
                <div className="p-3 rounded-full bg-success-100 text-success-600">
                  <CheckCircle className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Total Investors</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {isLoading ? <Skeleton className="h-8 w-20" /> : formatNumber(stats.totalInvestors || 0)}
                  </p>
                </div>
                <div className="p-3 rounded-full bg-warning-100 text-warning-600">
                  <Users className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Total Invested</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {isLoading ? <Skeleton className="h-8 w-24" /> : formatCurrency(stats.totalInvestment || 0)}
                  </p>
                </div>
                <div className="p-3 rounded-full bg-primary-100 text-primary-600">
                  <Wallet className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Monthly Investment Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Investment & Returns</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(v) => formatCurrency(v)} />
                  <Bar dataKey="investments" fill="#b98f35" name="Investments" />
                  <Bar dataKey="returns" fill="#2b2a28" name="Returns" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Project Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Project Distribution by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#b98f35"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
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
                <Line type="monotone" dataKey="investors" stroke="#b98f35" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
