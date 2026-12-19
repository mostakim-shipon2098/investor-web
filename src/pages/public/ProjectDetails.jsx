import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Progress } from '../../components/ui/progress';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/tabs';
import { Skeleton } from '../../components/ui/skeleton';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { projectService, investmentService } from '../../services';
import { useToast } from '../../components/ui/toast';
import {
  Briefcase,
  Clock,
  ShieldCheck,
  AlertCircle,
  Percent,
  Wallet,
  CalendarClock,
} from 'lucide-react';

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

export default function ProjectDetails() {
  const { id } = useParams();
  const [amount, setAmount] = useState('');
  const [calculation, setCalculation] = useState(null);
  const { error: toastError } = useToast();

  const { data, isLoading, error } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectService.getProject(id),
    enabled: !!id,
  });

  const project = data?.data;

  const calculateMutation = useMutation({
    mutationFn: (amt) => investmentService.calculateInvestment(id, amt),
    onSuccess: (response) => {
      setCalculation(response.data);
    },
    onError: (err) => {
      setCalculation(null);
      toastError(err.response?.data?.message || 'Failed to calculate investment.');
    },
  });

  const handleCalculate = () => {
    const amt = parseInt(amount);
    if (amt > 0) {
      calculateMutation.mutate(amt);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="h-96 w-full mb-8" />
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">প্রজেক্ট পাওয়া যায়নি</h2>
          <p className="text-gray-500 mb-4">আপনি যে প্রজেক্টটি খুঁজছেন তা নেই বা সরিয়ে ফেলা হয়েছে।</p>
          <Link to="/projects">
            <Button>সব প্রজেক্ট</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Badge variant={STATUS_VARIANTS[project.status] || 'default'}>
                  {STATUS_LABELS[project.status] || project.status}
                </Badge>
                <Badge variant="default">{project.method}</Badge>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{project.name}</h1>
              <div className="flex items-center gap-4 text-gray-600">
                <span className="flex items-center gap-1">
                  <Briefcase className="w-4 h-4" />
                  {project.category}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  মেয়াদ: {project.durationMonths} মাস
                </span>
              </div>
            </div>
            {project.status === 'funding' && (
              <Link to={`/invest?projectId=${project._id}`}>
                <Button size="lg">Invest Now</Button>
              </Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Key Terms */}
            <Card>
              <CardContent className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <Percent className="w-5 h-5 text-primary-600 mx-auto mb-1" />
                  <p className="text-xs text-gray-500">আনুমানিক ROI</p>
                  <p className="font-bold text-success-600">{project.roiMin}-{project.roiMax}%</p>
                </div>
                <div>
                  <Clock className="w-5 h-5 text-primary-600 mx-auto mb-1" />
                  <p className="text-xs text-gray-500">মেয়াদ</p>
                  <p className="font-bold">{project.durationMonths} মাস</p>
                </div>
                <div>
                  <Wallet className="w-5 h-5 text-primary-600 mx-auto mb-1" />
                  <p className="text-xs text-gray-500">ন্যূনতম বিনিয়োগ</p>
                  <p className="font-bold">{formatBDT(project.minimumInvestment)}</p>
                </div>
                <div>
                  <CalendarClock className="w-5 h-5 text-primary-600 mx-auto mb-1" />
                  <p className="text-xs text-gray-500">সার্ভিস চার্জ</p>
                  <p className="font-bold">লাভের {project.serviceChargePercent}%</p>
                </div>
              </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs defaultValue="details">
              <TabsList>
                <TabsTrigger value="details">বিস্তারিত</TabsTrigger>
                <TabsTrigger value="financial">আর্থিক সারসংক্ষেপ</TabsTrigger>
                <TabsTrigger value="shariah">শরিয়াহ যাচাই</TabsTrigger>
              </TabsList>

              <TabsContent value="details">
                <Card>
                  <CardHeader>
                    <CardTitle>প্রজেক্টের সম্পূর্ণ বিবরণ</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                      {project.descriptionBn || project.description}
                    </p>
                    {project.installmentNote && (
                      <div className="mt-4 p-3 bg-primary-50 rounded-lg text-sm text-primary-800">
                        <strong>কিস্তি:</strong> {project.installmentNote}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="financial">
                <Card>
                  <CardHeader>
                    <CardTitle>আর্থিক সারসংক্ষেপ</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <p className="text-sm text-gray-500">মোট প্রজেক্টের মূল্য</p>
                        <p className="text-2xl font-bold text-gray-900">{formatBDT(project.totalValue)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">প্রয়োজনীয় তহবিল</p>
                        <p className="text-2xl font-bold text-gray-900">{formatBDT(project.requiredFunding)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">সংগৃহীত তহবিল</p>
                        <p className="text-2xl font-bold text-success-600">{formatBDT(project.amountFunded)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">ফান্ডিং অগ্রগতি</p>
                        <p className="text-2xl font-bold text-gray-900">{project.fundingPercentage?.toFixed(1)}%</p>
                        <Progress value={project.fundingPercentage || 0} className="mt-2" />
                      </div>
                      {project.fundingDeadline && (
                        <div>
                          <p className="text-sm text-gray-500">বিনিয়োগের শেষ তারিখ</p>
                          <p className="text-xl font-bold text-gray-900">
                            {new Date(project.fundingDeadline).toLocaleDateString('bn-BD', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </p>
                        </div>
                      )}
                      <div>
                        <p className="text-sm text-gray-500">উদাহরণ</p>
                        <p className="text-sm font-medium text-gray-700">
                          ১ লক্ষ টাকা বিনিয়োগ করলে মেয়াদ শেষে অন্তত {formatBDT((100000 * project.roiMin) / 100)} - {formatBDT((100000 * project.roiMax) / 100)} লাভ আশা করতে পারেন ইন শা আল্লাহ
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="shariah">
                <Card>
                  <CardHeader>
                    <CardTitle>শরিয়াহ অনুসারে যাচাইকরণ</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-start gap-3">
                      <ShieldCheck className="w-10 h-10 text-success-600 shrink-0" />
                      <div>
                        <p className="font-medium text-gray-900">{project.shariahReview}</p>
                        <p className="text-sm text-gray-600 mt-2">
                          এই প্রজেক্টের চুক্তিটি ইসলামি শরিয়াহ অনুযায়ী পরীক্ষিত ও অনুমোদিত।
                          পদ্ধতি: {project.method}। ক্ষতি হলে আর্থিক ক্ষতি বিনিয়োগকারী বহন করবে,
                          আর ব্যবসায়ীর ক্ষতি হলো তার সময় ও শ্রম।
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profit Calculator */}
            {project.status === 'funding' && (
              <Card>
                <CardHeader>
                  <CardTitle>লাভ ক্যালকুলেটর</CardTitle>
                </CardHeader>
                <CardContent>
                  <Alert className="mb-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      এটি আনুমানিক হিসাব — প্রকৃত লাভ নিশ্চিত করা যায় না।
                    </AlertDescription>
                  </Alert>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        বিনিয়োগের পরিমাণ (৳)
                      </label>
                      <Input
                        type="number"
                        placeholder={`সর্বনিম্ন ${formatBDT(project.minimumInvestment)}`}
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        min={project.minimumInvestment}
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        ন্যূনতম: {formatBDT(project.minimumInvestment)}
                      </p>
                    </div>
                    <Button
                      onClick={handleCalculate}
                      disabled={!amount || parseInt(amount) <= 0 || calculateMutation.isPending}
                      className="w-full"
                    >
                      {calculateMutation.isPending ? 'Calculating...' : 'হিসাব করুন'}
                    </Button>
                    {calculation && (
                      <div className="space-y-2 pt-4 border-t text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">বিনিয়োগের পরিমাণ</span>
                          <span className="font-medium">{formatBDT(calculation.investmentAmount)}</span>
                        </div>
                        <div className="flex justify-between text-success-600">
                          <span>সম্ভাব্য লাভ ({calculation.roiMin}-{calculation.roiMax}%)</span>
                          <span className="font-medium">
                            {formatBDT(calculation.minProjectedProfit)} - {formatBDT(calculation.projectedProfit)}
                          </span>
                        </div>
                        <div className="flex justify-between text-warning-600">
                          <span>সার্ভিস চার্জ ({project.serviceChargePercent}%)</span>
                          <span className="font-medium">- {formatBDT(calculation.serviceCharge)}</span>
                        </div>
                        <div className="flex justify-between font-bold border-t pt-2">
                          <span>মেয়াদ শেষে প্রাপ্তি</span>
                          <span className="text-primary-600">
                            {formatBDT(calculation.investmentAmount + calculation.netProjectedProfit)}
                          </span>
                        </div>
                      </div>
                    )}
                    <Link to={`/invest?projectId=${project._id}`} className="block">
                      <Button className="w-full">Invest Now</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Project Info */}
            <Card>
              <CardHeader>
                <CardTitle>প্রজেক্ট তথ্য</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">পদ্ধতি</span>
                    <span className="font-medium">{project.method}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">ক্যাটাগরি</span>
                    <span className="font-medium">{project.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">মেয়াদ</span>
                    <span className="font-medium">{project.durationMonths} মাস</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">কিস্তি</span>
                    <span className="font-medium text-right max-w-[60%]">{project.installmentNote || '-'}</span>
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
