import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import {
  UserPlus,
  Search,
  Wallet,
  TrendingUp,
  CheckCircle,
  ArrowRight,
  Shield,
  Lock,
  Eye,
} from 'lucide-react';

const steps = [
  {
    icon: UserPlus,
    title: 'Create Account',
    description: 'Sign up and complete your KYC verification to start investing.',
    color: 'bg-primary-100 text-primary-600',
  },
  {
    icon: Search,
    title: 'Browse Projects',
    description: 'Explore verified investment opportunities with detailed information.',
    color: 'bg-success-100 text-success-600',
  },
  {
    icon: Wallet,
    title: 'Make Investment',
    description: 'Select shares, make payment, and submit proof for verification.',
    color: 'bg-warning-100 text-warning-600',
  },
  {
    icon: TrendingUp,
    title: 'Track Returns',
    description: 'Monitor your investments and receive returns as projects complete.',
    color: 'bg-primary-100 text-primary-600',
  },
];

const features = [
  {
    icon: Shield,
    title: 'Secure Platform',
    description: 'Bank-level security with encrypted transactions and data protection.',
  },
  {
    icon: Lock,
    title: 'Verified Projects',
    description: 'All projects undergo rigorous due diligence before listing.',
  },
  {
    icon: Eye,
    title: 'Transparent Tracking',
    description: 'Real-time updates on project progress and investment performance.',
  },
  {
    icon: CheckCircle,
    title: 'Professional Support',
    description: 'Dedicated support team to assist you throughout your investment journey.',
  },
];

export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-900 to-primary-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold mb-6">How It Works</h1>
          <p className="text-xl text-primary-100 max-w-2xl mx-auto">
            Start your investment journey in four simple steps. Our platform makes it easy to diversify your portfolio.
          </p>
        </div>
      </section>

      {/* Steps */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Your Investment Journey</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Follow these simple steps to start investing in high-quality projects.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                <Card className="h-full border-2 hover:border-primary-200 transition-colors">
                  <CardContent className="p-6 text-center">
                    <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${step.color} mb-4`}>
                      <step.icon className="w-8 h-8" />
                    </div>
                    <div className="text-sm font-medium text-primary-600 mb-2">Step {index + 1}</div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-3">{step.title}</h3>
                    <p className="text-gray-600">{step.description}</p>
                  </CardContent>
                </Card>
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                    <ArrowRight className="w-8 h-8 text-gray-300" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Invest With Us?</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              We provide a secure, transparent, and professional platform for all your investment needs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 text-primary-600 mb-6">
                  <feature.icon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-primary-600">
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
