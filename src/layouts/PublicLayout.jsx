import { Outlet } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Button } from '../components/ui/button';
import { useAuth } from '../contexts/AuthContext';
import { Menu, X } from 'lucide-react';
import BrandMark from '../components/BrandMark';

export default function PublicLayout() {
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-gray-950 border-b border-primary-500/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center space-x-2">
                <BrandMark className="h-10 w-10" />
                <div className="leading-tight">
                  <span className="font-display gold-text text-xl font-bold block">Abdul Qadir Investments</span>
                  <span className="text-[0.65rem] uppercase tracking-[0.3em] text-gray-400">Halal and Safe</span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <Link to="/projects" className="text-gray-300 hover:text-primary-300 font-medium">
                Projects
              </Link>
              <Link to="/statistics" className="text-gray-300 hover:text-primary-300 font-medium">
                Statistics
              </Link>
              <Link to="/how-it-works" className="text-gray-300 hover:text-primary-300 font-medium">
                How It Works
              </Link>
            </div>

            <div className="hidden md:flex items-center space-x-4">
              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'}>
                    <Button variant="ghost" className="text-gray-200 hover:bg-white/10 hover:text-white">Dashboard</Button>
                  </Link>
                  <Button variant="outline" onClick={logout} className="border-primary-400/60 bg-transparent text-primary-200 hover:bg-primary-400/10 hover:text-primary-100">Logout</Button>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link to="/login">
                    <Button variant="ghost" className="text-gray-200 hover:bg-white/10 hover:text-white">Login</Button>
                  </Link>
                  <Link to="/register">
                    <Button>Get Started</Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-md text-gray-300 hover:text-white" aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10">
            <div className="px-2 pt-2 pb-3 space-y-1" onClick={() => setMobileMenuOpen(false)}>
              <Link to="/projects" className="block px-3 py-2 text-gray-300 hover:text-primary-300 font-medium">
                Projects
              </Link>
              <Link to="/statistics" className="block px-3 py-2 text-gray-300 hover:text-primary-300 font-medium">
                Statistics
              </Link>
              <Link to="/how-it-works" className="block px-3 py-2 text-gray-300 hover:text-primary-300 font-medium">
                How It Works
              </Link>
              {isAuthenticated ? (
                <>
                  <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'} className="block px-3 py-2 text-gray-300 hover:text-primary-300 font-medium">
                    Dashboard
                  </Link>
                  <button onClick={logout} className="block w-full text-left px-3 py-2 text-gray-300 hover:text-primary-300 font-medium">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="block px-3 py-2 text-gray-300 hover:text-primary-300 font-medium">
                    Login
                  </Link>
                  <Link to="/register" className="block px-3 py-2 text-primary-300 font-medium">
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gray-950 text-white border-t border-primary-500/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <BrandMark className="h-10 w-10" />
                <span className="font-display gold-text text-2xl font-bold">Abdul Qadir Investments</span>
              </div>
              <p className="text-gray-400 max-w-md">
                এটি একটি সুদমুক্ত হালাল ও নিরাপদ মিউচুয়াল ইনভেস্টমেন্ট গ্রুপ।
                একেকটি প্রজেক্টের ধরন একেকরকম — সব চুক্তি শরিয়াহ অনুযায়ী পরীক্ষিত।
                <span className="block mt-2 text-primary-300 font-medium">Halal and Safe</span>
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4 text-primary-200">Platform</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/projects" className="hover:text-white">Projects</Link></li>
                <li><Link to="/statistics" className="hover:text-white">Statistics</Link></li>
                <li><Link to="/how-it-works" className="hover:text-white">How It Works</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4 text-primary-200">Legal</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white">Risk Disclosure</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 mt-8 pt-8 text-center text-gray-400">
            <p>© {new Date().getFullYear()} Abdul Qadir Investments. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
