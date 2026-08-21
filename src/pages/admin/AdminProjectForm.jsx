import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Textarea } from '../../components/ui/textarea';
import { Select } from '../../components/ui/select';
import { Skeleton } from '../../components/ui/skeleton';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService, projectService } from '../../services';
import { useToast } from '../../components/ui/toast';
import { PROJECT_STATUS, PROJECT_CATEGORIES } from '../../constants';
import { ArrowLeft, Save, Eye, AlertCircle } from 'lucide-react';

const projectSchema = z.object({
  name: z.string().min(2, 'প্রজেক্টের নাম দিন'),
  descriptionBn: z.string().min(10, 'বাংলা বিবরণ দিন (কমপক্ষে ১০ অক্ষর)'),
  description: z.string().optional(),
  category: z.string().min(1, 'ক্যাটাগরি নির্বাচন করুন'),
  method: z.string().min(1, 'পদ্ধতি দিন'),
  totalValue: z.coerce.number().min(1, 'মোট মূল্য দিন'),
  requiredFunding: z.coerce.number().min(1, 'প্রয়োজনীয় তহবিল দিন'),
  minimumInvestment: z.coerce.number().min(1, 'ন্যূনতম বিনিয়োগ দিন'),
  roiMin: z.coerce.number().min(0).max(100, 'ROI 0-100 এর মধ্যে দিন'),
  roiMax: z.coerce.number().min(0).max(100, 'ROI 0-100 এর মধ্যে দিন'),
  serviceChargePercent: z.coerce.number().min(0).max(100, 'সার্ভিস চার্জ 0-100 এর মধ্যে দিন'),
  durationMonths: z.coerce.number().min(1, 'মেয়াদ দিন'),
  installmentNote: z.string().optional(),
  shariahReview: z.string().optional(),
  status: z.string().min(1, 'স্ট্যাটাস নির্বাচন করুন'),
  fundingDeadline: z.string().min(1, 'শেষ তারিখ দিন'),
});

export default function AdminProjectForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { success, error: toastError } = useToast();
  const isEditing = !!id;

  const { data: project, isLoading: projectLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectService.getProject(id),
    enabled: isEditing,
  });

  const form = useForm({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: '',
      descriptionBn: '',
      description: '',
      category: '',
      method: 'মুদ্বারাবা (Mudaraba)',
      totalValue: 0,
      requiredFunding: 0,
      minimumInvestment: 5000,
      roiMin: 10,
      roiMax: 12,
      serviceChargePercent: 10,
      durationMonths: 6,
      installmentNote: '',
      shariahReview: 'Manzil Institute - মানযিল ইনস্টিটিউট',
      status: 'upcoming',
      fundingDeadline: '',
    },
  });

  useEffect(() => {
    if (project?.data) {
      form.reset({
        ...project.data,
        fundingDeadline: project.data.fundingDeadline?.split('T')[0] || '',
      });
    }
  }, [project, form]);

  const createMutation = useMutation({
    mutationFn: (data) => adminService.createProject(data),
    onSuccess: () => {
      success('প্রজেক্ট তৈরি হয়েছে');
      queryClient.invalidateQueries(['adminProjects']);
      navigate('/admin/projects');
    },
    onError: (err) => {
      toastError(err.response?.data?.message || 'প্রজেক্ট তৈরি ব্যর্থ হয়েছে');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data) => adminService.updateProject(id, data),
    onSuccess: () => {
      success('প্রজেক্ট আপডেট হয়েছে');
      queryClient.invalidateQueries(['adminProjects']);
      navigate('/admin/projects');
    },
    onError: (err) => {
      toastError(err.response?.data?.message || 'আপডেট ব্যর্থ হয়েছে');
    },
  });

  const onSubmit = (data) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  if (isEditing && projectLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/admin/projects')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditing ? 'Edit Project' : 'Create Project'}
          </h1>
          <p className="text-gray-600 mt-1">
            {isEditing ? 'Update project details' : 'Set up a new investment project'}
          </p>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name">Project Name</Label>
                  <Input id="name" {...form.register('name')} />
                  {form.formState.errors.name && (
                    <p className="text-sm text-danger-600 mt-1">{form.formState.errors.name.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="descriptionBn">বিস্তারিত বিবরণ (বাংলা)</Label>
                  <Textarea id="descriptionBn" rows={8} {...form.register('descriptionBn')} />
                  {form.formState.errors.descriptionBn && (
                    <p className="text-sm text-danger-600 mt-1">{form.formState.errors.descriptionBn.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="description">Description (English, optional)</Label>
                  <Textarea id="description" rows={3} {...form.register('description')} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select id="category" {...form.register('category')}>
                      <option value="">Select category</option>
                      {PROJECT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </Select>
                    {form.formState.errors.category && (
                      <p className="text-sm text-danger-600 mt-1">{form.formState.errors.category.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="method">চুক্তির পদ্ধতি</Label>
                    <Input id="method" {...form.register('method')} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Financial Configuration (৳ BDT)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="totalValue">মোট প্রজেক্টের মূল্য (৳)</Label>
                    <Input id="totalValue" type="number" {...form.register('totalValue')} />
                    {form.formState.errors.totalValue && (
                      <p className="text-sm text-danger-600 mt-1">{form.formState.errors.totalValue.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="requiredFunding">প্রয়োজনীয় তহবিল (৳)</Label>
                    <Input id="requiredFunding" type="number" {...form.register('requiredFunding')} />
                    {form.formState.errors.requiredFunding && (
                      <p className="text-sm text-danger-600 mt-1">{form.formState.errors.requiredFunding.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="minimumInvestment">ন্যূনতম বিনিয়োগ (৳)</Label>
                    <Input id="minimumInvestment" type="number" {...form.register('minimumInvestment')} />
                    {form.formState.errors.minimumInvestment && (
                      <p className="text-sm text-danger-600 mt-1">{form.formState.errors.minimumInvestment.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="durationMonths">মেয়াদ (মাস)</Label>
                    <Input id="durationMonths" type="number" {...form.register('durationMonths')} />
                    {form.formState.errors.durationMonths && (
                      <p className="text-sm text-danger-600 mt-1">{form.formState.errors.durationMonths.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="roiMin">সর্বনিম্ন ROI (%)</Label>
                    <Input id="roiMin" type="number" step="0.1" {...form.register('roiMin')} />
                    {form.formState.errors.roiMin && (
                      <p className="text-sm text-danger-600 mt-1">{form.formState.errors.roiMin.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="roiMax">সর্বোচ্চ ROI (%)</Label>
                    <Input id="roiMax" type="number" step="0.1" {...form.register('roiMax')} />
                    {form.formState.errors.roiMax && (
                      <p className="text-sm text-danger-600 mt-1">{form.formState.errors.roiMax.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="serviceChargePercent">সার্ভিস চার্জ (লাভের %)</Label>
                    <Input id="serviceChargePercent" type="number" step="0.1" {...form.register('serviceChargePercent')} />
                    {form.formState.errors.serviceChargePercent && (
                      <p className="text-sm text-danger-600 mt-1">{form.formState.errors.serviceChargePercent.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="installmentNote">কিস্তির শর্ত</Label>
                    <Input id="installmentNote" placeholder="যেমন: এক কিস্তিতে" {...form.register('installmentNote')} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Status & Timeline</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select id="status" {...form.register('status')}>
                    {Object.values(PROJECT_STATUS).map((s) => (
                      <option key={s} value={s}>{s.replace('_', ' ')}</option>
                    ))}
                  </Select>
                  {form.formState.errors.status && (
                    <p className="text-sm text-danger-600 mt-1">{form.formState.errors.status.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="fundingDeadline">বিনিয়োগের শেষ তারিখ</Label>
                  <Input id="fundingDeadline" type="date" {...form.register('fundingDeadline')} />
                  {form.formState.errors.fundingDeadline && (
                    <p className="text-sm text-danger-600 mt-1">{form.formState.errors.fundingDeadline.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="shariahReview">শরিয়াহ যাচাইকরণ</Label>
                  <Textarea id="shariahReview" rows={2} {...form.register('shariahReview')} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button type="submit" className="w-full" disabled={createMutation.isPending || updateMutation.isPending}>
                  <Save className="w-4 h-4 mr-2" />
                  {isEditing ? 'Update Project' : 'Create Project'}
                </Button>
                {isEditing && (
                  <Button type="button" variant="outline" className="w-full" onClick={() => navigate(`/projects/${id}`)}>
                    <Eye className="w-4 h-4 mr-2" />
                    View Project
                  </Button>
                )}
              </CardContent>
            </Card>

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                সব আর্থিক তথ্য সঠিকভাবে পূরণ করুন — বিনিয়োগকারীরা এই তথ্যের ভিত্তিতে বিনিয়োগ করবেন।
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </form>
    </div>
  );
}
