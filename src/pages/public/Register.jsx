import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { FileUpload } from '../../components/ui/file-upload';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../components/ui/toast';
import { Eye, EyeOff, AlertCircle, CheckCircle, IdCard } from 'lucide-react';

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB (stored as base64 in demo storage)

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  emergencyContact: z.string().min(10, 'Emergency contact number is required'),
  profession: z.string().min(2, 'Profession is required'),
  nidNumber: z.string().min(5, 'NID number is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [nidFront, setNidFront] = useState(null);
  const [nidBack, setNidBack] = useState(null);
  const [imageError, setImageError] = useState('');
  const { register: registerUser, isRegisterLoading } = useAuth();
  const { success: toastSuccess } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const handleNidImage = async (file, setter) => {
    if (!file.type.startsWith('image/')) {
      setImageError('NID images must be image files (JPG/PNG).');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setImageError('Each NID image must be under 2MB.');
      return;
    }
    setImageError('');
    const dataUrl = await fileToDataUrl(file);
    setter(dataUrl);
  };

  const onSubmit = async (data) => {
    try {
      setError('');
      if (!nidFront || !nidBack) {
        setImageError('Please upload both sides of your NID.');
        return;
      }
      await registerUser({
        name: data.name,
        email: data.email,
        phone: data.phone,
        emergencyContact: data.emergencyContact,
        profession: data.profession,
        nidNumber: data.nidNumber,
        password: data.password,
        nidFront,
        nidBack,
      });
      setSuccess(true);
      toastSuccess('Registration successful! Welcome to Abdul Qadir Investments.');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <Card className="w-full max-w-md text-center">
          <CardContent className="p-8">
            <CheckCircle className="w-16 h-16 text-success-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Registration Successful!</h2>
            <p className="text-gray-600">
              Welcome to Abdul Qadir Investments. Your NID is now under review —
              you can invest once it is verified by admin.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center mb-4">
            <span className="text-white font-bold text-lg">AQ</span>
          </div>
          <CardTitle className="text-2xl">Create an account</CardTitle>
          <CardDescription>
            Abdul Qadir Investments — Halal and Safe
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" type="text" placeholder="আপনার পূর্ণ নাম" {...register('name')} />
              {errors.name && <p className="text-sm text-danger-600 mt-1">{errors.name.message}</p>}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@example.com" {...register('email')} />
                {errors.email && <p className="text-sm text-danger-600 mt-1">{errors.email.message}</p>}
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" type="tel" placeholder="01XXXXXXXXX" {...register('phone')} />
                {errors.phone && <p className="text-sm text-danger-600 mt-1">{errors.phone.message}</p>}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="emergencyContact">Emergency Contact</Label>
                <Input id="emergencyContact" type="tel" placeholder="01XXXXXXXXX" {...register('emergencyContact')} />
                {errors.emergencyContact && (
                  <p className="text-sm text-danger-600 mt-1">{errors.emergencyContact.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="profession">Profession</Label>
                <Input id="profession" type="text" placeholder="e.g. Businessman / Teacher" {...register('profession')} />
                {errors.profession && <p className="text-sm text-danger-600 mt-1">{errors.profession.message}</p>}
              </div>
            </div>
            <div>
              <Label htmlFor="nidNumber">NID Number</Label>
              <Input id="nidNumber" type="text" placeholder="NID / Birth certificate number" {...register('nidNumber')} />
              {errors.nidNumber && <p className="text-sm text-danger-600 mt-1">{errors.nidNumber.message}</p>}
            </div>

            <div>
              <Label className="mb-2 flex items-center gap-2">
                <IdCard className="w-4 h-4" />
                NID Images (both sides required)
              </Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Front Side</p>
                  {nidFront ? (
                    <div className="border rounded-lg p-2 flex items-center gap-2">
                      <img src={nidFront} alt="NID front" className="w-14 h-10 object-cover rounded" />
                      <span className="text-xs text-success-600 font-medium">Uploaded ✓</span>
                      <button
                        type="button"
                        className="ml-auto text-xs text-danger-600 hover:underline"
                        onClick={() => setNidFront(null)}
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <FileUpload
                      accept="image/*"
                      maxSize={MAX_IMAGE_SIZE}
                      onChange={(file) => handleNidImage(file, setNidFront)}
                    />
                  )}
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Back Side</p>
                  {nidBack ? (
                    <div className="border rounded-lg p-2 flex items-center gap-2">
                      <img src={nidBack} alt="NID back" className="w-14 h-10 object-cover rounded" />
                      <span className="text-xs text-success-600 font-medium">Uploaded ✓</span>
                      <button
                        type="button"
                        className="ml-auto text-xs text-danger-600 hover:underline"
                        onClick={() => setNidBack(null)}
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <FileUpload
                      accept="image/*"
                      maxSize={MAX_IMAGE_SIZE}
                      onChange={(file) => handleNidImage(file, setNidBack)}
                    />
                  )}
                </div>
              </div>
              {imageError && <p className="text-sm text-danger-600 mt-1">{imageError}</p>}
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="text-sm text-danger-600 mt-1">{errors.password.message}</p>}
            </div>
            <div>
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input id="confirmPassword" type="password" placeholder="••••••••" {...register('confirmPassword')} />
              {errors.confirmPassword && (
                <p className="text-sm text-danger-600 mt-1">{errors.confirmPassword.message}</p>
              )}
            </div>
            <Button type="submit" className="w-full" disabled={isRegisterLoading}>
              {isRegisterLoading ? 'Creating account...' : 'Create account'}
            </Button>
          </form>
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-600 hover:text-primary-500 font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
