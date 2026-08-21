import { Outlet } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Button } from '../components/ui/button';
import { useAuth } from '../contexts/AuthContext';
import { Menu, X, ChevronDown } from 'lucide-react';

export default function PublicLayout() {
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">AQ</span>
                </div>
                <div className="leading-tight">
                  <span className="text-lg font-bold text-gray-900 block">Abdul Qadir Investments</span>
                  <span className="text-xs text-primary-600 font-medium">Halal and Safe</span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <Link to="/projects" className="text-gray-600 hover:text-gray-900 font-medium">
                Projects
              </Link>
              <Link to="/statistics" className="text-gray-600 hover:text-gray-900 font-medium">
                Statistics
              </Link>
              <Link to="/how-it-works" className="text-gray-600 hover:text-gray-900 font-medium">
                How It Works
              </Link>
            </div>

            <div className="hidden md:flex items-center space-x-4">
              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'}>
                    <Button variant="ghost">Dashboard</Button>
                  </Link>
                  <Button variant="outline" onClick={logout}>Logout</Button>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link to="/login">
                    <Button variant="ghost">Login</Button>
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
                className="p-2 rounded-md text-gray-600 hover:text-gray-900"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link to="/projects" className="block px-3 py-2 text-gray-600 hover:text-gray-900 font-medium">
                Projects
              </Link>
              <Link to="/statistics" className="block px-3 py-2 text-gray-600 hover:text-gray-900 font-medium">
                Statistics
              </Link>
              <Link to="/how-it-works" className="block px-3 py-2 text-gray-600 hover:text-gray-900 font-medium">
                How It Works
              </Link>
              {isAuthenticated ? (
                <>
                  <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'} className="block px-3 py-2 text-gray-600 hover:text-gray-900 font-medium">
                    Dashboard
                  </Link>
                  <button onClick={logout} className="block w-full text-left px-3 py-2 text-gray-600 hover:text-gray-900 font-medium">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="block px-3 py-2 text-gray-600 hover:text-gray-900 font-medium">
                    Login
                  </Link>
                  <Link to="/register" className="block px-3 py-2 text-primary-600 font-medium">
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
      <footer className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">AQ</span>
                </div>
                <span className="text-xl font-bold">Abdul Qadir Investments</span>
              </div>
              <p className="text-gray-400 max-w-md">
                এটি একটি সুদমুক্ত হালাল ও নিরাপদ মিউচুয়াল ইনভেস্টমেন্ট গ্রুপ।
                একেকটি প্রজেক্টের ধরন একেকরকম — সব চুক্তি শরিয়াহ অনুযায়ী পরীক্ষিত।
                <span className="block mt-2 text-primary-300 font-medium">Halal and Safe</span>
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Platform</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/projects" className="hover:text-white">Projects</Link></li>
                <li><Link to="/statistics" className="hover:text-white">Statistics</Link></li>
                <li><Link to="/how-it-works" className="hover:text-white">How It Works</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Legal</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white">Risk Disclosure</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>© {new Date().getFullYear()} Abdul Qadir Investments. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
