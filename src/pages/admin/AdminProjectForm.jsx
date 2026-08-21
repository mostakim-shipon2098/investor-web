import { useState, useEffect } from 'react';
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
import { PROJECT_STATUS, PROJECT_CATEGORIES, RISK_LEVEL } from '../../constants';
import { ArrowLeft, Save, Eye, AlertCircle } from 'lucide-react';

const projectSchema = z.object({
  name: z.string().min(2, 'Project name is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.string().min(1, 'Category is required'),
  location: z.string().optional(),
  totalValue: z.coerce.number().min(1, 'Total value is required'),
  requiredFunding: z.coerce.number().min(1, 'Required funding is required'),
  sharePrice: z.coerce.number().min(1, 'Share price is required'),
  totalShares: z.coerce.number().min(1, 'Total shares is required'),
  minimumShares: z.coerce.number().min(1, 'Minimum shares is required'),
  maximumShares: z.coerce.number().min(1, 'Maximum shares is required'),
  minimumInvestment: z.coerce.number().min(1, 'Minimum investment is required'),
  projectedReturn: z.coerce.number().min(0, 'Projected return is required'),
  duration: z.coerce.number().min(1, 'Duration is required'),
  riskLevel: z.string().min(1, 'Risk level is required'),
  status: z.string().min(1, 'Status is required'),
  fundingDeadline: z.string().min(1, 'Funding deadline is required'),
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
      description: '',
      category: '',
      location: '',
      totalValue: 0,
      requiredFunding: 0,
      sharePrice: 0,
      totalShares: 0,
      minimumShares: 1,
      maximumShares: 100,
      minimumInvestment: 0,
      projectedReturn: 0,
      duration: 12,
      riskLevel: 'medium',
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
      success('Project created successfully');
      queryClient.invalidateQueries(['adminProjects']);
      navigate('/admin/projects');
    },
    onError: (err) => {
      toastError(err.response?.data?.message || 'Failed to create project');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data) => adminService.updateProject(id, data),
    onSuccess: () => {
      success('Project updated successfully');
      queryClient.invalidateQueries(['adminProjects']);
      navigate('/admin/projects');
    },
    onError: (err) => {
      toastError(err.response?.data?.message || 'Failed to update project');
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
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" rows={4} {...form.register('description')} />
                  {form.formState.errors.description && (
                    <p className="text-sm text-danger-600 mt-1">{form.formState.errors.description.message}</p>
                  )}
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
                    <Label htmlFor="location">Location</Label>
                    <Input id="location" {...form.register('location')} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Financial Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="totalValue">Total Project Value ($)</Label>
                    <Input id="totalValue" type="number" {...form.register('totalValue')} />
                    {form.formState.errors.totalValue && (
                      <p className="text-sm text-danger-600 mt-1">{form.formState.errors.totalValue.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="requiredFunding">Required Funding ($)</Label>
                    <Input id="requiredFunding" type="number" {...form.register('requiredFunding')} />
                    {form.formState.errors.requiredFunding && (
                      <p className="text-sm text-danger-600 mt-1">{form.formState.errors.requiredFunding.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="sharePrice">Share Price ($)</Label>
                    <Input id="sharePrice" type="number" step="0.01" {...form.register('sharePrice')} />
                    {form.formState.errors.sharePrice && (
                      <p className="text-sm text-danger-600 mt-1">{form.formState.errors.sharePrice.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="totalShares">Total Shares</Label>
                    <Input id="totalShares" type="number" {...form.register('totalShares')} />
                    {form.formState.errors.totalShares && (
                      <p className="text-sm text-danger-600 mt-1">{form.formState.errors.totalShares.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="minimumShares">Minimum Shares</Label>
                    <Input id="minimumShares" type="number" {...form.register('minimumShares')} />
                    {form.formState.errors.minimumShares && (
                      <p className="text-sm text-danger-600 mt-1">{form.formState.errors.minimumShares.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="maximumShares">Maximum Shares</Label>
                    <Input id="maximumShares" type="number" {...form.register('maximumShares')} />
                    {form.formState.errors.maximumShares && (
                      <p className="text-sm text-danger-600 mt-1">{form.formState.errors.maximumShares.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="minimumInvestment">Minimum Investment ($)</Label>
                    <Input id="minimumInvestment" type="number" {...form.register('minimumInvestment')} />
                    {form.formState.errors.minimumInvestment && (
                      <p className="text-sm text-danger-600 mt-1">{form.formState.errors.minimumInvestment.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="projectedReturn">Projected Return (%)</Label>
                    <Input id="projectedReturn" type="number" {...form.register('projectedReturn')} />
                    {form.formState.errors.projectedReturn && (
                      <p className="text-sm text-danger-600 mt-1">{form.formState.errors.projectedReturn.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="duration">Duration (months)</Label>
                    <Input id="duration" type="number" {...form.register('duration')} />
                    {form.formState.errors.duration && (
                      <p className="text-sm text-danger-600 mt-1">{form.formState.errors.duration.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="riskLevel">Risk Level</Label>
                    <Select id="riskLevel" {...form.register('riskLevel')}>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </Select>
                    {form.formState.errors.riskLevel && (
                      <p className="text-sm text-danger-600 mt-1">{form.formState.errors.riskLevel.message}</p>
                    )}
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
                  <Label htmlFor="fundingDeadline">Funding Deadline</Label>
                  <Input id="fundingDeadline" type="date" {...form.register('fundingDeadline')} />
                  {form.formState.errors.fundingDeadline && (
                    <p className="text-sm text-danger-600 mt-1">{form.formState.errors.fundingDeadline.message}</p>
                  )}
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
                All financial values are validated by the backend. Ensure all values are accurate before saving.
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </form>
    </div>
  );
}
