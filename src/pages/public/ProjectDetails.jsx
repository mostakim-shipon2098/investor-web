import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Progress } from '../../components/ui/progress';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/tabs';
import { Skeleton } from '../../components/ui/skeleton';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { projectService, investmentService } from '../../services';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../components/ui/toast';
import {
  Briefcase,
  MapPin,
  User,
  DollarSign,
  TrendingUp,
  Clock,
  Shield,
  FileText,
  Download,
  ExternalLink,
  AlertCircle,
  CheckCircle,
  Calendar,
  Users,
  BarChart3,
} from 'lucide-react';

export default function ProjectDetails() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const { success, error: toastError } = useToast();
  const queryClient = useQueryClient();
  const [shares, setShares] = useState('');
  const [calculation, setCalculation] = useState(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectService.getProject(id),
    enabled: !!id,
  });

  const project = data?.data;

  const calculateMutation = useMutation({
    mutationFn: (shares) => investmentService.calculateInvestment(id, shares),
    onSuccess: (response) => {
      setCalculation(response.data);
    },
    onError: () => {
      toastError('Failed to calculate investment. Please try again.');
    },
  });

  const handleCalculate = () => {
    if (shares && parseInt(shares) > 0) {
      calculateMutation.mutate(parseInt(shares));
    }
  };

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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="h-96 w-full mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-48 w-full" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-64 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Project Not Found</h2>
          <p className="text-gray-500 mb-4">The project you're looking for doesn't exist or has been removed.</p>
          <Link to="/projects">
            <Button>Browse Projects</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                {getStatusBadge(project.status)}
                {getRiskBadge(project.riskLevel)}
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{project.name}</h1>
              <div className="flex items-center gap-4 text-gray-600">
                <span className="flex items-center gap-1">
                  <Briefcase className="w-4 h-4" />
                  {project.category}
                </span>
                {project.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {project.location}
                  </span>
                )}
              </div>
            </div>
            {isAuthenticated && project.status === 'funding' && (
              <Link to={`/invest?projectId=${project._id}`}>
                <Button size="lg">Invest Now</Button>
              </Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Images */}
            <Card>
              <div className="h-96 bg-gradient-to-br from-primary-100 to-primary-200 rounded-t-lg flex items-center justify-center">
                {project.images?.[0] ? (
                  <img
                    src={project.images[0]}
                    alt={project.name}
                    className="w-full h-full object-cover rounded-t-lg"
                  />
                ) : (
                  <Briefcase className="w-24 h-24 text-primary-400" />
                )}
              </div>
            </Card>

            {/* Tabs */}
            <Tabs defaultValue="overview">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="financial">Financial Summary</TabsTrigger>
                <TabsTrigger value="timeline">Timeline</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
              </TabsList>

              <TabsContent value="overview">
                <Card>
                  <CardHeader>
                    <CardTitle>Project Overview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 whitespace-pre-wrap">{project.description}</p>
                    <div className="grid grid-cols-2 gap-4 mt-6">
                      <div>
                        <p className="text-sm text-gray-500">Project Owner</p>
                        <p className="font-medium">{project.owner?.name || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Category</p>
                        <p className="font-medium">{project.category}</p>
                      </div>
                      {project.location && (
                        <div>
                          <p className="text-sm text-gray-500">Location</p>
                          <p className="font-medium">{project.location}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-sm text-gray-500">Duration</p>
                        <p className="font-medium">{project.duration} months</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="financial">
                <Card>
                  <CardHeader>
                    <CardTitle>Investment Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <p className="text-sm text-gray-500">Total Project Value</p>
                        <p className="text-2xl font-bold text-gray-900">{formatCurrency(project.totalValue)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Required Funding</p>
                        <p className="text-2xl font-bold text-gray-900">{formatCurrency(project.requiredFunding)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Amount Funded</p>
                        <p className="text-2xl font-bold text-success-600">{formatCurrency(project.amountFunded)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Funding Progress</p>
                        <p className="text-2xl font-bold text-gray-900">{project.fundingPercentage?.toFixed(1)}%</p>
                        <Progress value={project.fundingPercentage || 0} className="mt-2" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Share Price</p>
                        <p className="text-2xl font-bold text-gray-900">${project.sharePrice?.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Available Shares</p>
                        <p className="text-2xl font-bold text-gray-900">{project.availableShares?.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Minimum Investment</p>
                        <p className="text-2xl font-bold text-gray-900">{formatCurrency(project.minimumInvestment)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Projected Return</p>
                        <p className="text-2xl font-bold text-success-600">{project.projectedReturn}%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="timeline">
                <Card>
                  <CardHeader>
                    <CardTitle>Project Timeline</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {project.timeline?.map((event, index) => (
                        <div key={index} className="flex items-start gap-4">
                          <div className="w-2 h-2 rounded-full bg-primary-600 mt-2" />
                          <div>
                            <p className="font-medium text-gray-900">{event.title}</p>
                            <p className="text-sm text-gray-500">{event.date}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="documents">
                <Card>
                  <CardHeader>
                    <CardTitle>Project Documents</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {project.documents?.length > 0 ? (
                      <div className="space-y-3">
                        {project.documents.map((doc, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <FileText className="w-5 h-5 text-gray-400" />
                              <div>
                                <p className="font-medium text-gray-900">{doc.name}</p>
                                <p className="text-sm text-gray-500">{doc.type}</p>
                              </div>
                            </div>
                            <Button variant="ghost" size="sm">
                              <Download className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-8">No documents available for this project.</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Investment Calculator */}
            {project.status === 'funding' && (
              <Card>
                <CardHeader>
                  <CardTitle>Investment Calculator</CardTitle>
                </CardHeader>
                <CardContent>
                  <Alert className="mb-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Projected returns are estimates only and not guaranteed. Final calculations are confirmed by the backend.
                    </AlertDescription>
                  </Alert>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Number of Shares</label>
                      <Input
                        type="number"
                        placeholder="Enter shares"
                        value={shares}
                        onChange={(e) => setShares(e.target.value)}
                        min={project.minimumShares}
                        max={project.availableShares}
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Min: {project.minimumShares} | Max: {project.availableShares}
                      </p>
                    </div>
                    <Button
                      onClick={handleCalculate}
                      disabled={!shares || parseInt(shares) <= 0}
                      className="w-full"
                    >
                      Calculate
                    </Button>
                    {calculation && (
                      <div className="space-y-2 pt-4 border-t">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Investment Amount</span>
                          <span className="font-medium">{formatCurrency(calculation.investmentAmount)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Investment Charge</span>
                          <span className="font-medium">{formatCurrency(calculation.investmentCharge)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Total Payable</span>
                          <span className="font-bold text-lg">{formatCurrency(calculation.totalPayable)}</span>
                        </div>
                        <div className="flex justify-between text-success-600">
                          <span>Projected Profit</span>
                          <span className="font-medium">{formatCurrency(calculation.projectedProfit)}</span>
                        </div>
                        <div className="flex justify-between text-success-600">
                          <span>Projected Total Payout</span>
                          <span className="font-medium">{formatCurrency(calculation.projectedTotalPayout)}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Project Info */}
            <Card>
              <CardHeader>
                <CardTitle>Project Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <DollarSign className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Share Price</p>
                      <p className="font-medium">${project.sharePrice?.toFixed(2)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <TrendingUp className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Projected Return</p>
                      <p className="font-medium text-success-600">{project.projectedReturn}%</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Duration</p>
                      <p className="font-medium">{project.duration} months</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Risk Level</p>
                      {getRiskBadge(project.riskLevel)}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
