import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Progress } from '../../components/ui/progress';
import { Checkbox } from '../../components/ui/checkbox';
import { FileUpload } from '../../components/ui/file-upload';
import { Skeleton } from '../../components/ui/skeleton';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { Modal } from '../../components/ui/modal';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectService, investmentService, paymentService, kycService } from '../../services';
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

const steps = [
  { id: 1, name: 'Investor Info', icon: User },
  { id: 2, name: 'Select Shares', icon: Wallet },
  { id: 3, name: 'Payment', icon: CreditCard },
  { id: 4, name: 'Payment Proof', icon: Upload },
  { id: 5, name: 'Review', icon: CheckCircle },
];

const investorInfoSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
  profession: z.string().min(2, 'Profession is required'),
  nid: z.string().min(5, 'NID is required'),
  address: z.string().min(5, 'Address is required'),
  dateOfBirth: z.string().optional(),
});

const paymentProofSchema = z.object({
  paymentMethod: z.string().min(1, 'Payment method is required'),
  transactionId: z.string().min(1, 'Transaction ID is required'),
  paymentDate: z.string().min(1, 'Payment date is required'),
  amount: z.string().min(1, 'Amount is required'),
  receipt: z.any().optional(),
});

const reviewSchema = z.object({
  termsAccepted: z.boolean().refine(val => val === true, 'You must accept the terms'),
  riskAccepted: z.boolean().refine(val => val === true, 'You must accept the risk disclosure'),
  declarationAccepted: z.boolean().refine(val => val === true, 'You must accept the declaration'),
});

export default function InvestmentFlow() {
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('projectId');
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { success, error: toastError } = useToast();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState(1);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const [formData, setFormData] = useState({
    shares: '',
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

  const { data: kycData } = useQuery({
    queryKey: ['kycStatus'],
    queryFn: () => kycService.getKYCStatus(),
    enabled: isAuthenticated,
  });

  const { data: paymentMethodsData } = useQuery({
    queryKey: ['paymentMethods'],
    queryFn: () => paymentService.getPaymentMethods(),
    enabled: currentStep === 3,
  });

  useEffect(() => {
    if (paymentMethodsData?.data) {
      setPaymentMethods(paymentMethodsData.data);
    }
  }, [paymentMethodsData]);

  const investorInfoForm = useForm({
    resolver: zodResolver(investorInfoSchema),
    defaultValues: {
      fullName: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      profession: user?.profession || '',
      nid: user?.nid || '',
      address: user?.address || '',
      dateOfBirth: user?.dateOfBirth || '',
    },
  });

  const paymentProofForm = useForm({
    resolver: zodResolver(paymentProofSchema),
  });

  const reviewForm = useForm({
    resolver: zodResolver(reviewSchema),
  });

  const calculateMutation = useMutation({
    mutationFn: (shares) => investmentService.calculateInvestment(projectId, shares),
    onSuccess: (response) => {
      setFormData(prev => ({ ...prev, shares, calculation: response.data }));
    },
  });

  const submitMutation = useMutation({
    mutationFn: (data) => investmentService.createInvestment(data),
    onSuccess: () => {
      success('Investment submitted successfully!');
      queryClient.invalidateQueries(['investments']);
      navigate('/investments');
    },
    onError: (err) => {
      toastError(err.response?.data?.message || 'Failed to submit investment. Please try again.');
    },
  });

  const handleNext = async () => {
    if (currentStep === 1) {
      const valid = await investorInfoForm.trigger();
      if (valid) {
        setFormData(prev => ({ ...prev, investorInfo: investorInfoForm.getValues() }));
        setCurrentStep(2);
      }
    } else if (currentStep === 2) {
      if (!formData.shares || parseInt(formData.shares) <= 0) {
        toastError('Please enter a valid number of shares.');
        return;
      }
      calculateMutation.mutate(parseInt(formData.shares));
      setCurrentStep(3);
    } else if (currentStep === 3) {
      setCurrentStep(4);
    } else if (currentStep === 4) {
      const valid = await paymentProofForm.trigger();
      if (valid) {
        setFormData(prev => ({ ...prev, paymentProof: paymentProofForm.getValues() }));
        setCurrentStep(5);
      }
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(1, prev - 1));
  };

  const handleSubmit = async () => {
    const valid = await reviewForm.trigger();
    if (valid) {
      setFormData(prev => ({ ...prev, review: reviewForm.getValues() }));
      setShowConfirmModal(true);
    }
  };

  const confirmSubmit = () => {
    const investmentData = {
      projectId,
      shares: parseInt(formData.shares),
      ...formData.investorInfo,
      ...formData.paymentProof,
      termsAccepted: formData.review.termsAccepted,
      riskAccepted: formData.review.riskAccepted,
      declarationAccepted: formData.review.declarationAccepted,
    };
    submitMutation.mutate(investmentData);
    setShowConfirmModal(false);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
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
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No Project Selected</h2>
        <p className="text-gray-500 mb-4">Please select a project to invest in.</p>
        <Button onClick={() => navigate('/projects')}>Browse Projects</Button>
      </div>
    );
  }

  const projectData = project.data;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Invest in {projectData.name}</h1>
        <p className="text-gray-600 mt-1">Complete the steps below to submit your investment.</p>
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
                  <span className="text-xs mt-1 text-gray-600">{step.name}</span>
                </div>
                {index < steps.length - 1 && (
                  <div className="w-16 sm:w-24 h-1 mx-2 bg-gray-200">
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
              <h2 className="text-xl font-semibold mb-4">Investor Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input id="fullName" {...investorInfoForm.register('fullName')} />
                  {investorInfoForm.formState.errors.fullName && (
                    <p className="text-sm text-danger-600 mt-1">{investorInfoForm.formState.errors.fullName.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" {...investorInfoForm.register('email')} />
                  {investorInfoForm.formState.errors.email && (
                    <p className="text-sm text-danger-600 mt-1">{investorInfoForm.formState.errors.email.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" {...investorInfoForm.register('phone')} />
                  {investorInfoForm.formState.errors.phone && (
                    <p className="text-sm text-danger-600 mt-1">{investorInfoForm.formState.errors.phone.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="profession">Profession</Label>
                  <Input id="profession" {...investorInfoForm.register('profession')} />
                  {investorInfoForm.formState.errors.profession && (
                    <p className="text-sm text-danger-600 mt-1">{investorInfoForm.formState.errors.profession.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="nid">NID</Label>
                  <Input id="nid" {...investorInfoForm.register('nid')} />
                  {investorInfoForm.formState.errors.nid && (
                    <p className="text-sm text-danger-600 mt-1">{investorInfoForm.formState.errors.nid.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="dateOfBirth">Date of Birth (Optional)</Label>
                  <Input id="dateOfBirth" type="date" {...investorInfoForm.register('dateOfBirth')} />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Input id="address" {...investorInfoForm.register('address')} />
                  {investorInfoForm.formState.errors.address && (
                    <p className="text-sm text-danger-600 mt-1">{investorInfoForm.formState.errors.address.message}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold mb-4">Select Shares</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="shares">Number of Shares</Label>
                  <Input
                    id="shares"
                    type="number"
                    placeholder="Enter shares"
                    value={formData.shares}
                    onChange={(e) => setFormData(prev => ({ ...prev, shares: e.target.value }))}
                    min={projectData.minimumShares}
                    max={projectData.availableShares}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Min: {projectData.minimumShares} | Max: {projectData.availableShares}
                  </p>
                </div>
                <div>
                  <Label>Share Price</Label>
                  <Input value={`$${projectData.sharePrice?.toFixed(2)}`} disabled />
                </div>
              </div>
              {formData.calculation && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Investment Amount</span>
                    <span className="font-medium">{formatCurrency(formData.calculation.investmentAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Investment Charge</span>
                    <span className="font-medium">{formatCurrency(formData.calculation.investmentCharge)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total Payable</span>
                    <span className="text-primary-600">{formatCurrency(formData.calculation.totalPayable)}</span>
                  </div>
                  <div className="flex justify-between text-success-600">
                    <span>Projected Profit</span>
                    <span className="font-medium">{formatCurrency(formData.calculation.projectedProfit)}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold mb-4">Payment Instructions</h2>
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Please transfer the exact amount to the account below and keep your transaction ID for reference.
                </AlertDescription>
              </Alert>
              <div className="space-y-4">
                {paymentMethods.map((method, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <h3 className="font-semibold mb-2 capitalize">{method.type?.replace('_', ' ')}</h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-gray-500">Bank Name</p>
                        <p className="font-medium">{method.bankName}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Account Name</p>
                        <p className="font-medium">{method.accountName}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Account Number</p>
                        <p className="font-medium">{method.accountNumber}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Branch</p>
                        <p className="font-medium">{method.branch}</p>
                      </div>
                      {method.routingNumber && (
                        <div>
                          <p className="text-gray-500">Routing Number</p>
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
              <h2 className="text-xl font-semibold mb-4">Payment Proof</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="paymentMethod">Payment Method</Label>
                  <select
                    id="paymentMethod"
                    className="input"
                    {...paymentProofForm.register('paymentMethod')}
                  >
                    <option value="">Select method</option>
                    {paymentMethods.map((method, index) => (
                      <option key={index} value={method.type}>{method.type?.replace('_', ' ')}</option>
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
                  <Label htmlFor="paymentDate">Payment Date</Label>
                  <Input id="paymentDate" type="date" {...paymentProofForm.register('paymentDate')} />
                  {paymentProofForm.formState.errors.paymentDate && (
                    <p className="text-sm text-danger-600 mt-1">{paymentProofForm.formState.errors.paymentDate.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="amount">Amount</Label>
                  <Input id="amount" type="number" {...paymentProofForm.register('amount')} />
                  {paymentProofForm.formState.errors.amount && (
                    <p className="text-sm text-danger-600 mt-1">{paymentProofForm.formState.errors.amount.message}</p>
                  )}
                </div>
              </div>
              <div>
                <Label>Upload Receipt/Screenshot</Label>
                <FileUpload
                  accept="image/*,.pdf"
                  maxSize={5 * 1024 * 1024}
                  onChange={(file) => setSelectedFile(file)}
                />
                {selectedFile && (
                  <p className="text-sm text-success-600 mt-2">Selected: {selectedFile.name}</p>
                )}
              </div>
            </div>
          )}

          {currentStep === 5 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold mb-4">Review & Confirm</h2>
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold mb-2">Investor Information</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="text-gray-500">Name:</span> {formData.investorInfo.fullName}</div>
                    <div><span className="text-gray-500">Email:</span> {formData.investorInfo.email}</div>
                    <div><span className="text-gray-500">Phone:</span> {formData.investorInfo.phone}</div>
                    <div><span className="text-gray-500">NID:</span> {formData.investorInfo.nid}</div>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold mb-2">Investment Details</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="text-gray-500">Project:</span> {projectData.name}</div>
                    <div><span className="text-gray-500">Shares:</span> {formData.shares}</div>
                    <div><span className="text-gray-500">Share Price:</span> ${projectData.sharePrice?.toFixed(2)}</div>
                    <div><span className="text-gray-500">Total:</span> {formatCurrency(formData.calculation?.totalPayable || 0)}</div>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold mb-2">Payment Information</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="text-gray-500">Method:</span> {formData.paymentProof.paymentMethod}</div>
                    <div><span className="text-gray-500">Transaction ID:</span> {formData.paymentProof.transactionId}</div>
                    <div><span className="text-gray-500">Date:</span> {formData.paymentProof.paymentDate}</div>
                    <div><span className="text-gray-500">Amount:</span> {formData.paymentProof.amount}</div>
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
                      I accept the <a href="#" className="text-primary-600 hover:underline">Terms of Service</a>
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
                      I accept the <a href="#" className="text-primary-600 hover:underline">Risk Disclosure</a>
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
                      I declare that the information provided is accurate and I understand the investment risks.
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
              Back
            </Button>
            {currentStep < 5 ? (
              <Button onClick={handleNext} disabled={calculateMutation.isPending}>
                Next
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={submitMutation.isPending}>
                {submitMutation.isPending ? 'Submitting...' : 'Submit Investment'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Confirmation Modal */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        title="Confirm Investment"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowConfirmModal(false)}>Cancel</Button>
            <Button onClick={confirmSubmit} disabled={submitMutation.isPending}>
              {submitMutation.isPending ? 'Submitting...' : 'Confirm & Submit'}
            </Button>
          </>
        }
      >
        <p className="text-gray-600">
          Are you sure you want to submit this investment? Please review all details before confirming.
        </p>
      </Modal>
    </div>
  );
}
