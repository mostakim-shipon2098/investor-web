import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Skeleton } from '../../components/ui/skeleton';
import { projectService } from '../../services';
import {
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  Briefcase,
  CheckCircle,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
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

const COLORS = ['#0ea5e9', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Statistics() {
  const { data, isLoading } = useQuery({
    queryKey: ['projectStats'],
    queryFn: () => projectService.getProjectStats(),
  });

  const stats = data?.data || {};

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  // Mock data for charts
  const monthlyData = [
    { month: 'Jan', investments: 4000, returns: 2400 },
    { month: 'Feb', investments: 3000, returns: 1398 },
    { month: 'Mar', investments: 2000, returns: 9800 },
    { month: 'Apr', investments: 2780, returns: 3908 },
    { month: 'May', investments: 1890, returns: 4800 },
    { month: 'Jun', investments: 2390, returns: 3800 },
  ];

  const categoryData = [
    { name: 'Real Estate', value: 400 },
    { name: 'Technology', value: 300 },
    { name: 'Agriculture', value: 200 },
    { name: 'Energy', value: 150 },
    { name: 'Healthcare', value: 100 },
  ];

  const investorGrowthData = [
    { month: 'Jan', investors: 100 },
    { month: 'Feb', investors: 150 },
    { month: 'Mar', investors: 200 },
    { month: 'Apr', investors: 280 },
    { month: 'May', investors: 350 },
    { month: 'Jun', investors: 420 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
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
                  <p className="text-sm text-success-600 flex items-center mt-1">
                    <ArrowUpRight className="w-4 h-4 mr-1" />
                    +12% from last month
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
                  <p className="text-sm text-success-600 flex items-center mt-1">
                    <ArrowUpRight className="w-4 h-4 mr-1" />
                    +5% from last month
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
                  <p className="text-sm text-success-600 flex items-center mt-1">
                    <ArrowUpRight className="w-4 h-4 mr-1" />
                    +18% from last month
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
                  <p className="text-sm text-success-600 flex items-center mt-1">
                    <ArrowUpRight className="w-4 h-4 mr-1" />
                    +24% from last month
                  </p>
                </div>
                <div className="p-3 rounded-full bg-primary-100 text-primary-600">
                  <DollarSign className="w-6 h-6" />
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
                  <Tooltip />
                  <Bar dataKey="investments" fill="#0ea5e9" name="Investments" />
                  <Bar dataKey="returns" fill="#22c55e" name="Returns" />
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
                    fill="#8884d8"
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
                <Line type="monotone" dataKey="investors" stroke="#0ea5e9" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
