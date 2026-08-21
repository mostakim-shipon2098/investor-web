import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Progress } from '../../components/ui/progress';
import { Skeleton } from '../../components/ui/skeleton';
import { projectService } from '../../services';
import {
  TrendingUp,
  Users,
  DollarSign,
  ArrowRight,
  CheckCircle,
  Shield,
  Clock,
  BarChart3,
  Briefcase,
} from 'lucide-react';

export default function Home() {
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalInvestors: 0,
    totalInvestment: 0,
    totalReturns: 0,
  });

  const { data: projectsData, isLoading: projectsLoading } = useQuery({
    queryKey: ['runningProjects'],
    queryFn: () => projectService.getRunningProjects(),
  });

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['projectStats'],
    queryFn: () => projectService.getProjectStats(),
  });

  useEffect(() => {
    if (statsData?.data) {
      setStats(statsData.data);
    }
  }, [statsData]);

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

  const runningProjects = projectsData?.data?.projects?.slice(0, 3) || [];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent_50%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32 relative">
          <div className="max-w-3xl">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Invest in High-Quality Projects with Confidence
            </h1>
            <p className="text-xl text-primary-100 mb-8 max-w-2xl">
              Connect with verified investment opportunities. Diversify your portfolio, 
              track performance, and grow your wealth with our premium platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/projects">
                <Button size="lg" className="w-full sm:w-auto bg-white text-primary-700 hover:bg-gray-100">
                  Explore Projects
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link to="/how-it-works">
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-white text-white hover:bg-white/10">
                  How It Works
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-100 text-primary-600 mb-4">
                <Briefcase className="w-6 h-6" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {statsLoading ? <Skeleton className="h-8 w-20 mx-auto" /> : formatNumber(stats.totalProjects)}
              </div>
              <div className="text-sm text-gray-500">Total Projects</div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-success-100 text-success-600 mb-4">
                <Users className="w-6 h-6" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {statsLoading ? <Skeleton className="h-8 w-20 mx-auto" /> : formatNumber(stats.totalInvestors)}
              </div>
              <div className="text-sm text-gray-500">Total Investors</div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-warning-100 text-warning-600 mb-4">
                <DollarSign className="w-6 h-6" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {statsLoading ? <Skeleton className="h-8 w-24 mx-auto" /> : formatCurrency(stats.totalInvestment)}
              </div>
              <div className="text-sm text-gray-500">Total Investment</div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-100 text-primary-600 mb-4">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {statsLoading ? <Skeleton className="h-8 w-24 mx-auto" /> : formatCurrency(stats.totalReturns)}
              </div>
              <div className="text-sm text-gray-500">Total Returns Distributed</div>
            </div>
          </div>
        </div>
      </section>

      {/* Running Projects Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Running Projects</h2>
              <p className="text-gray-600">Discover active investment opportunities</p>
            </div>
            <Link to="/projects">
              <Button variant="outline">
                View All
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>

          {projectsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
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
          ) : runningProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {runningProjects.map((project) => (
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
                      <Badge variant="success" className="capitalize">{project.status?.replace('_', ' ')}</Badge>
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
                        <span className="font-medium">{formatNumber(project.availableShares)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Projected Return</span>
                        <span className="font-medium text-success-600">{project.projectedReturn}%</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Link to={`/projects/${project._id}`} className="flex-1">
                        <Button variant="outline" className="w-full">View Details</Button>
                      </Link>
                      <Link to={`/invest?projectId=${project._id}`} className="flex-1">
                        <Button className="w-full">Invest Now</Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">No running projects available at the moment.</p>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose InvestPro?</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              We provide a secure, transparent, and professional platform for investment opportunities.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 text-primary-600 mb-6">
                <Shield className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Secure & Verified</h3>
              <p className="text-gray-600">
                All projects are thoroughly vetted. Your investments are protected with industry-standard security.
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-success-100 text-success-600 mb-6">
                <BarChart3 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Transparent Tracking</h3>
              <p className="text-gray-600">
                Monitor your investments in real-time with detailed analytics and performance metrics.
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-warning-100 text-warning-600 mb-6">
                <Clock className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Quick & Easy</h3>
              <p className="text-gray-600">
                Start investing in minutes. Our streamlined process makes it simple to build your portfolio.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Start Investing?</h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Join thousands of investors who trust InvestPro for their investment needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button size="lg" className="w-full sm:w-auto bg-white text-primary-700 hover:bg-gray-100">
                Create Account
              </Button>
            </Link>
            <Link to="/projects">
              <Button size="lg" variant="outline" className="w-full sm:w-auto border-white text-white hover:bg-white/10">
                Browse Projects
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
