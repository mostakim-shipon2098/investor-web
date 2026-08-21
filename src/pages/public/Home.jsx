import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Progress } from '../../components/ui/progress';
import { Skeleton } from '../../components/ui/skeleton';
import { projectService } from '../../services';
import {
  TrendingUp,
  Users,
  Wallet,
  ArrowRight,
  ShieldCheck,
  Clock,
  Briefcase,
  BadgeCheck,
  Handshake,
} from 'lucide-react';

const formatBDT = (amount) =>
  `৳${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

const ABOUT_BN = `এটি একটি সুদমুক্ত হালাল ও নিরাপদ মিউচুয়াল ইনভেস্টমেন্ট গ্রুপ। কোনো একটি প্রজেক্টে বিনিয়োগের জন্য এখানে সম্মিলিতভাবে অর্থ বিনিয়োগ করা হয়। একেকটি প্রজেক্টের ধরন একেকরকম। কোনো একটি প্রজেক্টের জন্য টাকা উঠানোর সময় সব বিস্তারিত আকারে পোস্ট করা হয়।

আমাদের গ্রুপে এ পর্যন্ত ৭টি প্রজেক্ট নিয়ে কাজ করা হয়েছে। ৩টি সফলভাবে ম্যাচিওর হয়েছে, ৪টি বর্তমানে রানিং আছে এবং ১টির জন্য টাকা উঠানো চলছে।

এই গ্রুপটি আপনাদের পরিচিতদেরকে যুক্ত করার মাধ্যমেই বড়ো হচ্ছে। কেউ আপন কাউকে যুক্ত করতে চাইলে অনুগ্রহ করে অ্যাডমিনকে তার ব্যাপারে জানিয়ে রাখবেন। আমরা চাই এখানে সৎপথে উপার্জন করা সরল-সোজা মানুষরা থাকুক। একটি সুদমুক্ত পৃথিবী গড়া আমাদের লক্ষ্য।`;

export default function Home() {
  const { data: projectsData, isLoading: projectsLoading } = useQuery({
    queryKey: ['runningProjects'],
    queryFn: () => projectService.getRunningProjects(),
  });

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['projectStats'],
    queryFn: () => projectService.getProjectStats(),
  });

  const stats = statsData?.data || {};
  const runningProjects = projectsData?.data?.projects?.slice(0, 3) || [];

  const statusLabel = {
    funding: 'টাকা উঠানো চলছে',
    running: 'রানিং',
    completed: 'ম্যাচিওর',
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent_50%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 relative">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm font-medium mb-6">
              <ShieldCheck className="w-4 h-4" />
              Halal and Safe — সুদমুক্ত ইনভেস্টমেন্ট
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Abdul Qadir Investments
            </h1>
            <p className="text-xl text-primary-100 mb-8 max-w-2xl">
              হালাল ও নিরাপদ মিউচুয়াল ইনভেস্টমেন্ট গ্রুপ — ইসলামি শরিয়াহ অনুযায়ী
              মুদ্বারাবা পদ্ধতিতে সম্মিলিতভাবে বিনিয়োগ। একটি সুদমুক্ত পৃথিবী গড়া আমাদের লক্ষ্য।
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/projects">
                <Button size="lg" className="w-full sm:w-auto bg-white text-primary-700 hover:bg-gray-100">
                  প্রজেক্ট দেখুন
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link to="/how-it-works">
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-white text-white hover:bg-white/10">
                  কীভাবে কাজ করে
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-100 text-primary-600 mb-4">
                <Briefcase className="w-6 h-6" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {statsLoading ? <Skeleton className="h-8 w-20 mx-auto" /> : stats.totalProjects}
              </div>
              <div className="text-sm text-gray-500">মোট প্রজেক্ট</div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-success-100 text-success-600 mb-4">
                <BadgeCheck className="w-6 h-6" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {statsLoading ? <Skeleton className="h-8 w-20 mx-auto" /> : stats.completedProjects}
              </div>
              <div className="text-sm text-gray-500">সফলভাবে ম্যাচিওর</div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-warning-100 text-warning-600 mb-4">
                <Clock className="w-6 h-6" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {statsLoading ? <Skeleton className="h-8 w-24 mx-auto" /> : stats.runningProjects}
              </div>
              <div className="text-sm text-gray-500">বর্তমানে রানিং</div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-100 text-primary-600 mb-4">
                <Users className="w-6 h-6" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {statsLoading ? <Skeleton className="h-8 w-24 mx-auto" /> : stats.totalInvestors}
              </div>
              <div className="text-sm text-gray-500">বিনিয়োগকারী</div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-50 border border-primary-100 text-primary-700 text-sm font-medium mb-4">
                <Handshake className="w-4 h-4" />
                আমাদের সম্পর্কে
              </span>
              <h2 className="text-3xl font-bold text-gray-900">একটি সুদমুক্ত পৃথিবী গড়া আমাদের লক্ষ্য</h2>
            </div>
            <Card>
              <CardContent className="p-8">
                <div className="space-y-4 text-gray-700 leading-relaxed whitespace-pre-line text-[15px]">
                  {ABOUT_BN}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Running Projects Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">চলমান প্রজেক্টসমূহ</h2>
              <p className="text-gray-600">বর্তমানে বিনিয়োগের সুযোগ ও রানিং প্রজেক্টগুলো</p>
            </div>
            <Link to="/projects">
              <Button variant="outline">
                সব দেখুন
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>

          {projectsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="h-40 w-full" />
                  <CardContent className="p-6">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2 mb-4" />
                    <Skeleton className="h-20 w-full mb-4" />
                    <Skeleton className="h-10 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : runningProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {runningProjects.map((project) => (
                <Card key={project._id} className="overflow-hidden hover:shadow-lg transition-shadow flex flex-col">
                  <div className="h-32 bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-between px-6">
                    <Briefcase className="w-12 h-12 text-primary-400" />
                    <Badge variant={project.status === 'funding' ? 'warning' : 'success'}>
                      {statusLabel[project.status] || project.status}
                    </Badge>
                  </div>
                  <CardContent className="p-6 flex flex-col flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{project.name}</h3>
                    <p className="text-sm text-gray-500 mb-3">{project.category} • {project.method}</p>

                    <div className="space-y-2 mb-4 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">মেয়াদ</span>
                        <span className="font-medium">{project.durationMonths} মাস</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">আনুমানিক ROI</span>
                        <span className="font-medium text-success-600">{project.roiMin}-{project.roiMax}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">ন্যূনতম বিনিয়োগ</span>
                        <span className="font-medium">{formatBDT(project.minimumInvestment)}</span>
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">ফান্ডিং অগ্রগতি</span>
                        <span className="font-medium">{project.fundingPercentage?.toFixed(0)}%</span>
                      </div>
                      <Progress value={project.fundingPercentage || 0} />
                    </div>

                    <div className="flex gap-2 mt-auto">
                      <Link to={`/projects/${project._id}`} className="flex-1">
                        <Button variant="outline" className="w-full">বিস্তারিত</Button>
                      </Link>
                      {project.status === 'funding' && (
                        <Link to={`/invest?projectId=${project._id}`} className="flex-1">
                          <Button className="w-full">Invest Now</Button>
                        </Link>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">বর্তমানে কোনো প্রজেক্ট খোলা নেই।</p>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">কেন Abdul Qadir Investments?</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              শরিয়াহ-সম্মত, স্বচ্ছ ও নিরাপদ বিনিয়োগের জন্য আমাদের প্ল্যাটফর্ম।
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 text-primary-600 mb-6">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">১০০% হালাল ও শরিয়াহ-সম্মত</h3>
              <p className="text-gray-600">
                প্রত্যেকটি চুক্তি মুফতি আবুল হাসানাত কাসিম পরিচালিত Manzil Institute - মানযিল ইনস্টিটিউট দ্বারা পরীক্ষিত।
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-success-100 text-success-600 mb-6">
                <TrendingUp className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">সুদমুক্ত মুদ্বারাবা</h3>
              <p className="text-gray-600">
                মূলধন দেন বিনিয়োগকারী, ব্যবসা করেন ব্যবসায়ী — সম্ভাব্য লাভ শরিয়াহ অনুযায়ী ভাগ হয়।
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-warning-100 text-warning-600 mb-6">
                <Wallet className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">স্বল্প পুঁজিতে শুরু</h3>
              <p className="text-gray-600">
                মাত্র ৳৫,০০০ থেকে বিনিয়োগ শুরু করার সুযোগ — প্রতিটি প্রজেক্টের সব বিস্তারিত আগে জানুন।
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">আজই বিনিয়োগ শুরু করুন</h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            সৎপথে উপার্জনের লক্ষ্যে আমাদের সুদমুক্ত গ্রুপে যুক্ত হোন।
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button size="lg" className="w-full sm:w-auto bg-white text-primary-700 hover:bg-gray-100">
                অ্যাকাউন্ট খুলুন
              </Button>
            </Link>
            <Link to="/projects">
              <Button size="lg" variant="outline" className="w-full sm:w-auto border-white text-white hover:bg-white/10">
                প্রজেক্ট দেখুন
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
