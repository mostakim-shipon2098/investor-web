import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent } from '../../components/ui/card';
import { Checkbox } from '../../components/ui/checkbox';
import { FileUpload } from '../../components/ui/file-upload';
import { Skeleton } from '../../components/ui/skeleton';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { Modal } from '../../components/ui/modal';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectService, investmentService, paymentService } from '../../services';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../components/ui/toast';
import {
  User,
  Wallet,
  CreditCard,
  Upload,
  CheckCircle,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  Info,
} from 'lucide-react';

const formatBDT = (amount) =>
  `৳${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

const steps = [
  { id: 1, name: 'বিনিয়োগকারী', icon: User },
  { id: 2, name: 'পরিমাণ', icon: Wallet },
  { id: 3, name: 'টাকা পাঠান', icon: CreditCard },
  { id: 4, name: 'প্রমাণ জমা', icon: Upload },
  { id: 5, name: 'নিশ্চিত', icon: CheckCircle },
];

const investorInfoSchema = z.object({
  fullName: z.string().min(2, 'সম্পূর্ণ নাম দিন'),
  email: z.string().email('সঠিক ইমেইল দিন'),
  phone: z.string().min(10, 'সঠিক ফোন নম্বর দিন'),
  nid: z.string().min(5, 'NID নম্বর দিন'),
});

const paymentProofSchema = z.object({
  paymentMethod: z.string().min(1, 'পেমেন্ট মাধ্যম নির্বাচন করুন'),
  transactionId: z.string().min(1, 'Transaction ID দিন'),
  paymentDate: z.string().min(1, 'তারিখ দিন'),
});

const reviewSchema = z.object({
  termsAccepted: z.boolean().refine((val) => val === true, 'শর্তাবলী মেনে নিন'),
  riskAccepted: z.boolean().refine((val) => val === true, 'ঝুঁকির বিবৃতি মেনে নিন'),
  declarationAccepted: z.boolean().refine((val) => val === true, 'ঘোষণাটি মেনে নিন'),
});

export default function InvestmentFlow() {
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('projectId');
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { success, error: toastError } = useToast();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedFile, setSelectedFile] = useState(null);
  const [receiptDataUrl, setReceiptDataUrl] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const [formData, setFormData] = useState({
    amount: '',
    calculation: null,
    investorInfo: {},
    paymentProof: {},
    review: {},
  });

  const { data: project, isLoading: projectLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => projectService.getProject(projectId),
    enabled: !!projectId,
  });

  const { data: paymentMethodsData } = useQuery({
    queryKey: ['paymentMethods'],
    queryFn: () => paymentService.getPaymentMethods(),
    enabled: currentStep >= 3,
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(`/invest?projectId=${projectId || ''}`)}`, {
        replace: true,
      });
    }
  }, [isAuthenticated, navigate, projectId]);

  const paymentMethods = paymentMethodsData?.data || [];

  const investorInfoForm = useForm({
    resolver: zodResolver(investorInfoSchema),
    defaultValues: {
      fullName: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      nid: user?.nidNumber || '',
    },
  });

  const paymentProofForm = useForm({
    resolver: zodResolver(paymentProofSchema),
  });

  const reviewForm = useForm({
    resolver: zodResolver(reviewSchema),
  });

  const calculateMutation = useMutation({
    mutationFn: (amount) => investmentService.calculateInvestment(projectId, amount),
    onSuccess: (response, amount) => {
      setFormData((prev) => ({ ...prev, amount, calculation: response.data }));
    },
    onError: (err) => {
      toastError(err.response?.data?.message || 'হিসাব করা ব্যর্থ হয়েছে।');
    },
  });

  const submitMutation = useMutation({
    mutationFn: (data) => investmentService.createInvestment(data),
    onSuccess: () => {
      success('আপনার বিনিয়োগ সফলভাবে জমা হয়েছে! ভেরিফিকেশনের জন্য অপেক্ষা করুন।');
      queryClient.invalidateQueries(['investments']);
      navigate('/investments');
    },
    onError: (err) => {
      toastError(err.response?.data?.message || 'বিনিয়োগ জমা দেওয়া ব্যর্থ হয়েছে।');
    },
  });

  const handleNext = async () => {
    if (currentStep === 1) {
      const valid = await investorInfoForm.trigger();
      if (valid) {
        setFormData((prev) => ({ ...prev, investorInfo: investorInfoForm.getValues() }));
        setCurrentStep(2);
      }
    } else if (currentStep === 2) {
      const amt = parseInt(formData.amount);
      if (!amt || amt <= 0) {
        toastError('সঠিক পরিমাণ লিখুন।');
        return;
      }
      try {
        const res = await investmentService.calculateInvestment(projectId, amt);
        setFormData((prev) => ({ ...prev, calculation: res.data }));
        setCurrentStep(3);
      } catch (err) {
        toastError(err.response?.data?.message || 'হিসাব করা ব্যর্থ হয়েছে।');
      }
    } else if (currentStep === 3) {
      setCurrentStep(4);
    } else if (currentStep === 4) {
      const valid = await paymentProofForm.trigger();
      if (valid) {
        if (!receiptDataUrl) {
          toastError('টাকা পাঠানোর স্ক্রিনশট/রসিদ আপলোড করুন।');
          return;
        }
        setFormData((prev) => ({ ...prev, paymentProof: paymentProofForm.getValues() }));
        setCurrentStep(5);
      }
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = async () => {
    const valid = await reviewForm.trigger();
    if (valid) {
      setFormData((prev) => ({ ...prev, review: reviewForm.getValues() }));
      setShowConfirmModal(true);
    }
  };

  const confirmSubmit = () => {
    const file = selectedFile;
    submitMutation.mutate({
      projectId,
      amount: parseInt(formData.amount),
      ...formData.investorInfo,
      ...formData.paymentProof,
      receipt: file ? { name: file.name, type: file.type } : null,
      receiptDataUrl,
      termsAccepted: formData.review.termsAccepted,
      riskAccepted: formData.review.riskAccepted,
      declarationAccepted: formData.review.declarationAccepted,
    });
    setShowConfirmModal(false);
  };

  const handleFileChange = (file) => {
    setSelectedFile(file);
    setReceiptDataUrl(null);
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setReceiptDataUrl(reader.result);
      reader.readAsDataURL(file);
    }
  };

  if (projectLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!projectId || !project?.data) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">কোনো প্রজেক্ট নির্বাচিত হয়নি</h2>
        <p className="text-gray-500 mb-4">বিনিয়োগ করতে একটি প্রজেক্ট নির্বাচন করুন।</p>
        <Button onClick={() => navigate('/projects')}>প্রজেক্ট দেখুন</Button>
      </div>
    );
  }

  const projectData = project.data;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">বিনিয়োগ: {projectData.name}</h1>
        <p className="text-gray-600 mt-1">নিচের ধাপগুলো সম্পন্ন করে আপনার বিনিয়োগ জমা দিন।</p>
      </div>

      {/* Progress Steps */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      currentStep >= step.id
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {currentStep > step.id ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <step.icon className="w-5 h-5" />
                    )}
                  </div>
                  <span className="text-xs mt-1 text-gray-600 hidden sm:block">{step.name}</span>
                </div>
                {index < steps.length - 1 && (
                  <div className="w-8 sm:w-16 h-1 mx-1 sm:mx-2 bg-gray-200">
                    <div
                      className={`h-full ${currentStep > step.id ? 'bg-primary-600' : 'bg-gray-200'}`}
                      style={{ width: currentStep > step.id ? '100%' : '0%' }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Step Content */}
      <Card>
        <CardContent className="p-6">
          {currentStep === 1 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold mb-4">বিনিয়োগকারীর তথ্য</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="fullName">সম্পূর্ণ নাম</Label>
                  <Input id="fullName" {...investorInfoForm.register('fullName')} />
                  {investorInfoForm.formState.errors.fullName && (
                    <p className="text-sm text-danger-600 mt-1">{investorInfoForm.formState.errors.fullName.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="email">ইমেইল</Label>
                  <Input id="email" type="email" {...investorInfoForm.register('email')} />
                  {investorInfoForm.formState.errors.email && (
                    <p className="text-sm text-danger-600 mt-1">{investorInfoForm.formState.errors.email.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="phone">ফোন নম্বর</Label>
                  <Input id="phone" {...investorInfoForm.register('phone')} />
                  {investorInfoForm.formState.errors.phone && (
                    <p className="text-sm text-danger-600 mt-1">{investorInfoForm.formState.errors.phone.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="nid">এনআইডি নম্বর</Label>
                  <Input id="nid" {...investorInfoForm.register('nid')} />
                  {investorInfoForm.formState.errors.nid && (
                    <p className="text-sm text-danger-600 mt-1">{investorInfoForm.formState.errors.nid.message}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold mb-4">বিনিয়োগের পরিমাণ</h2>
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  পদ্ধতি: {projectData.method} — লাভ ক্ষতি অংশীদারিতে। সার্ভিস চার্জ কেবল লাভের উপর {projectData.serviceChargePercent}%।
                </AlertDescription>
              </Alert>
              <div>
                <Label htmlFor="amount">পরিমাণ (৳)</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder={`সর্বনিম্ন ${formatBDT(projectData.minimumInvestment)}`}
                  value={formData.amount}
                  onChange={(e) => setFormData((prev) => ({ ...prev, amount: e.target.value }))}
                  min={projectData.minimumInvestment}
                />
                <p className="text-xs text-gray-500 mt-1">
                  ন্যূনতম বিনিয়োগ: {formatBDT(projectData.minimumInvestment)} | মেয়াদ: {projectData.durationMonths} মাস | ROI: {projectData.roiMin}-{projectData.roiMax}%
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {[5000, 25000, 50000, 100000].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, amount: String(chip) }))}
                    className={`px-3 py-1.5 rounded-full border text-sm transition-colors ${
                      parseInt(formData.amount) === chip
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-primary-400'
                    }`}
                  >
                    {formatBDT(chip)}
                  </button>
                ))}
              </div>
              {formData.calculation && parseInt(formData.amount) === formData.calculation.investmentAmount && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">বিনিয়োগের পরিমাণ</span>
                    <span className="font-medium">{formatBDT(formData.calculation.investmentAmount)}</span>
                  </div>
                  <div className="flex justify-between text-success-600">
                    <span>সম্ভাব্য লাভ ({formData.calculation.roiMin}-{formData.calculation.roiMax}%)</span>
                    <span className="font-medium">
                      {formatBDT(formData.calculation.minProjectedProfit)} - {formatBDT(formData.calculation.projectedProfit)}
                    </span>
                  </div>
                  <div className="flex justify-between text-warning-600">
                    <span>সার্ভিস চার্জ ({projectData.serviceChargePercent}% of max profit)</span>
                    <span className="font-medium">- {formatBDT(formData.calculation.serviceCharge)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                    <span>টাকা পাঠাবেন</span>
                    <span className="text-primary-600">{formatBDT(formData.calculation.totalPayable)}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold mb-4">টাকা পাঠান</h2>
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  নিচের যেকোনো একাউন্টে <strong>{formatBDT(formData.calculation?.totalPayable || formData.amount)}</strong> পাঠান এবং Transaction ID সংরক্ষণ করুন।
                </AlertDescription>
              </Alert>
              <div className="space-y-4">
                {paymentMethods.map((method, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <h3 className="font-semibold mb-2">{method.bankName || method.type}</h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-gray-500">একাউন্টের নাম</p>
                        <p className="font-medium">{method.accountName}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">একাউন্ট নম্বর</p>
                        <p className="font-medium select-all">{method.accountNumber}</p>
                      </div>
                      {method.branch && (
                        <div>
                          <p className="text-gray-500">শাখা</p>
                          <p className="font-medium">{method.branch}</p>
                        </div>
                      )}
                      {method.routingNumber && (
                        <div>
                          <p className="text-gray-500">রাউটিং নম্বর</p>
                          <p className="font-medium">{method.routingNumber}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold mb-4">পেমেন্ট প্রমাণ জমা দিন</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="paymentMethod">পেমেন্ট মাধ্যম</Label>
                  <select
                    id="paymentMethod"
                    className="input"
                    {...paymentProofForm.register('paymentMethod')}
                  >
                    <option value="">মাধ্যম নির্বাচন করুন</option>
                    {paymentMethods.map((method, index) => (
                      <option key={index} value={method.bankName || method.type}>
                        {method.bankName || method.type}
                      </option>
                    ))}
                  </select>
                  {paymentProofForm.formState.errors.paymentMethod && (
                    <p className="text-sm text-danger-600 mt-1">{paymentProofForm.formState.errors.paymentMethod.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="transactionId">Transaction ID</Label>
                  <Input id="transactionId" {...paymentProofForm.register('transactionId')} />
                  {paymentProofForm.formState.errors.transactionId && (
                    <p className="text-sm text-danger-600 mt-1">{paymentProofForm.formState.errors.transactionId.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="paymentDate">টাকা পাঠানোর তারিখ</Label>
                  <Input id="paymentDate" type="date" {...paymentProofForm.register('paymentDate')} />
                  {paymentProofForm.formState.errors.paymentDate && (
                    <p className="text-sm text-danger-600 mt-1">{paymentProofForm.formState.errors.paymentDate.message}</p>
                  )}
                </div>
                <div>
                  <Label>পাঠানো পরিমাণ</Label>
                  <Input value={formatBDT(formData.calculation?.totalPayable || formData.amount)} disabled />
                </div>
              </div>
              <div>
                <Label>রসিদ / স্ক্রিনশট আপলোড করুন</Label>
                <FileUpload
                  accept="image/*,.pdf"
                  maxSize={5 * 1024 * 1024}
                  onChange={handleFileChange}
                />
                {selectedFile && (
                  <p className="text-sm text-success-600 mt-2">নির্বাচিত: {selectedFile.name}</p>
                )}
              </div>
            </div>
          )}

          {currentStep === 5 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold mb-4">পুনরায় দেখে নিন</h2>
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold mb-2">বিনিয়োগকারীর তথ্য</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="text-gray-500">নাম:</span> {formData.investorInfo.fullName}</div>
                    <div><span className="text-gray-500">ইমেইল:</span> {formData.investorInfo.email}</div>
                    <div><span className="text-gray-500">ফোন:</span> {formData.investorInfo.phone}</div>
                    <div><span className="text-gray-500">NID:</span> {formData.investorInfo.nid}</div>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold mb-2">বিনিয়োগের বিবরণ</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="text-gray-500">প্রজেক্ট:</span> {projectData.name}</div>
                    <div><span className="text-gray-500">পদ্ধতি:</span> {projectData.method}</div>
                    <div><span className="text-gray-500">পরিমাণ:</span> {formatBDT(formData.calculation?.totalPayable || formData.amount)}</div>
                    <div className="text-success-600">
                      সম্ভাব্য লাভ: {formatBDT(formData.calculation?.minProjectedProfit || 0)} - {formatBDT(formData.calculation?.projectedProfit || 0)}
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold mb-2">পেমেন্ট তথ্য</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="text-gray-500">মাধ্যম:</span> {formData.paymentProof.paymentMethod}</div>
                    <div><span className="text-gray-500">Transaction ID:</span> {formData.paymentProof.transactionId}</div>
                    <div><span className="text-gray-500">তারিখ:</span> {formData.paymentProof.paymentDate}</div>
                    <div><span className="text-gray-500">রসিদ:</span> {selectedFile ? selectedFile.name : '-'}</div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-start gap-2">
                    <Checkbox
                      id="terms"
                      checked={reviewForm.watch('termsAccepted')}
                      onCheckedChange={(checked) => reviewForm.setValue('termsAccepted', checked)}
                    />
                    <Label htmlFor="terms" className="text-sm">
                      আমি শর্তাবলী মেনে নিচ্ছি
                    </Label>
                  </div>
                  {reviewForm.formState.errors.termsAccepted && (
                    <p className="text-sm text-danger-600">{reviewForm.formState.errors.termsAccepted.message}</p>
                  )}
                  <div className="flex items-start gap-2">
                    <Checkbox
                      id="risk"
                      checked={reviewForm.watch('riskAccepted')}
                      onCheckedChange={(checked) => reviewForm.setValue('riskAccepted', checked)}
                    />
                    <Label htmlFor="risk" className="text-sm">
                      আমি ঝুঁকির বিবৃতি মেনে নিচ্ছি — মুদ্বারাবায় আর্থিক ক্ষতি বিনিয়োগকারী বহন করেন
                    </Label>
                  </div>
                  {reviewForm.formState.errors.riskAccepted && (
                    <p className="text-sm text-danger-600">{reviewForm.formState.errors.riskAccepted.message}</p>
                  )}
                  <div className="flex items-start gap-2">
                    <Checkbox
                      id="declaration"
                      checked={reviewForm.watch('declarationAccepted')}
                      onCheckedChange={(checked) => reviewForm.setValue('declarationAccepted', checked)}
                    />
                    <Label htmlFor="declaration" className="text-sm">
                      আমি ঘোষণা করছি যে প্রদত্ত সকল তথ্য সঠিক
                    </Label>
                  </div>
                  {reviewForm.formState.errors.declarationAccepted && (
                    <p className="text-sm text-danger-600">{reviewForm.formState.errors.declarationAccepted.message}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-6 pt-6 border-t">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 1}
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              পেছনে
            </Button>
            {currentStep < 5 ? (
              <Button onClick={handleNext} disabled={calculateMutation.isPending}>
                পরবর্তী
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={submitMutation.isPending}>
                {submitMutation.isPending ? 'জমা হচ্ছে...' : 'বিনিয়োগ জমা দিন'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Confirmation Modal */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        title="বিনিয়োগ নিশ্চিত করুন"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowConfirmModal(false)}>বাতিল</Button>
            <Button onClick={confirmSubmit} disabled={submitMutation.isPending}>
              {submitMutation.isPending ? 'জমা হচ্ছে...' : 'নিশ্চিত ও জমা দিন'}
            </Button>
          </>
        }
      >
        <p className="text-gray-600">
          আপনি কি এই বিনিয়োগটি জমা দিতে চান? নিশ্চিত করার আগে সব তথ্য দেখে নিন।
        </p>
      </Modal>
    </div>
  );
}
