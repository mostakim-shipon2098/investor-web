import { useState } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../components/ui/toast';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import BrandMark from '../../components/BrandMark';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const { login, isLoginLoading } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const requested =
    searchParams.get('redirect') ||
    (location.state?.from?.pathname
      ? `${location.state.from.pathname}${location.state.from.search || ''}`
      : null);

  // Admins land on /admin, investors on /dashboard. A requested page is honoured only
  // when it is a local path that this role is allowed to open.
  const resolveDestination = (user) => {
    const home = user?.role === 'admin' ? '/admin' : '/dashboard';
    if (!requested || !requested.startsWith('/') || requested.startsWith('//')) return home;
    const isAdminPath = requested === '/admin' || requested.startsWith('/admin/');
    if (isAdminPath !== (user?.role === 'admin')) return home;
    return requested;
  };

  const onSubmit = async (data) => {
    try {
      setError('');
      const { user } = await login(data);
      success('Login successful! Welcome back.');
      navigate(resolveDestination(user), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <BrandMark className="mx-auto mb-4 h-14 w-14" />
          <CardTitle className="text-2xl">স্বাগতম</CardTitle>
          <CardDescription>Abdul Qadir Investments - Halal and Safe</CardDescription>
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
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                {...register('email')}
              />
              {errors.email && (
                <p className="text-sm text-danger-600 mt-1">{errors.email.message}</p>
              )}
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
              {errors.password && (
                <p className="text-sm text-danger-600 mt-1">{errors.password.message}</p>
              )}
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                  Remember me
                </label>
              </div>
              <Link to="/forgot-password" className="text-sm text-primary-600 hover:text-primary-500">
                Forgot password?
              </Link>
            </div>
            <Button type="submit" className="w-full" disabled={isLoginLoading}>
              {isLoginLoading ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>
          <div className="mt-4 p-3 bg-primary-50 rounded-lg text-xs text-primary-800 space-y-1">
            <p><strong>Demo Investor:</strong> investor@demo.com / demo123</p>
            <p><strong>Demo Admin:</strong> admin@abdulqadir.com / admin123</p>
          </div>
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              একাউন্ট নেই?{' '}
              <Link to="/register" className="text-primary-600 hover:text-primary-500 font-medium">
                রেজিস্টার করুন
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
