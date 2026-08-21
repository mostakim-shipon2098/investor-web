import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/tabs';
import { investmentService } from '../../services';
import {
  Wallet,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  Download,
  User,
  DollarSign,
  TrendingUp,
} from 'lucide-react';

export default function InvestmentDetails() {
  const { id } = useParams();

  const { data, isLoading, error } = useQuery({
    queryKey: ['investment', id],
    queryFn: () => investmentService.getInvestment(id),
    enabled: !!id,
  });

  const investment = data?.data;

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

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !investment) {
    return (
      <div className="text-center py-12">
        <p className="text-danger-600">Investment not found.</p>
        <Link to="/investments">
          <Button className="mt-4">Back to Investments</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            {getStatusBadge(investment.status)}
          </div>
          <h1 className="text-3xl font-bold text-gray-900">{investment.project?.name}</h1>
          <p className="text-gray-600 mt-1">Investment ID: {investment._id}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="details">
            <TabsList>
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="payment">Payment</TabsTrigger>
              <TabsTrigger value="timeline">Timeline</TabsTrigger>
            </TabsList>

            <TabsContent value="details">
              <Card>
                <CardHeader>
                  <CardTitle>Investment Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm text-gray-500">Shares</p>
                      <p className="text-2xl font-bold text-gray-900">{investment.shares}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Share Price</p>
                      <p className="text-2xl font-bold text-gray-900">${investment.sharePrice?.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Investment Amount</p>
                      <p className="text-2xl font-bold text-gray-900">{formatCurrency(investment.amount)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Investment Charge</p>
                      <p className="text-2xl font-bold text-gray-900">{formatCurrency(investment.charge)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Payment</p>
                      <p className="text-2xl font-bold text-primary-600">{formatCurrency(investment.totalPayment)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Projected Return</p>
                      <p className="text-2xl font-bold text-success-600">{investment.projectedReturn}%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="payment">
              <Card>
                <CardHeader>
                  <CardTitle>Payment Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-500">Payment Method</p>
                      <p className="font-medium capitalize">{investment.paymentMethod?.replace('_', ' ')}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Transaction ID</p>
                      <p className="font-medium">{investment.transactionId}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Payment Date</p>
                      <p className="font-medium">{new Date(investment.paymentDate).toLocaleDateString()}</p>
                    </div>
                    {investment.paymentProof && (
                      <div>
                        <p className="text-sm text-gray-500 mb-2">Payment Proof</p>
                        <img
                          src={investment.paymentProof}
                          alt="Payment proof"
                          className="max-w-full h-auto rounded-lg border"
                        />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="timeline">
              <Card>
                <CardHeader>
                  <CardTitle>Investment Timeline</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {investment.timeline?.map((event, index) => (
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
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Project Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Project</p>
                  <Link to={`/projects/${investment.project?._id}`} className="font-medium text-primary-600 hover:underline">
                    {investment.project?.name}
                  </Link>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Category</p>
                  <p className="font-medium">{investment.project?.category}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Projected Return</p>
                  <p className="font-medium text-success-600">{investment.project?.projectedReturn}%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {investment.actualReturn && (
            <Card>
              <CardHeader>
                <CardTitle>Returns</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-500">Projected Return</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(investment.projectedReturnAmount)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Actual Return</p>
                    <p className="text-2xl font-bold text-success-600">{formatCurrency(investment.actualReturn)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
