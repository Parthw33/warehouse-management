'use client';

import { ScrollProgress } from '@/components/magicui/scroll-progress';
import RotatingText from '@/src/blocks/TextAnimations/RotatingText/RotatingText';
import { Button } from '@/components/ui/button';

import {
  Package,
  BarChart3,
  Users,
  Shield,
  ArrowRight,
  CheckCircle,
  Truck,
  ClipboardList,
  LogIn,
  UserPlus,
  Award,
  Clock,
  Globe,
  Menu,
  X,
  Star,
  ChevronRight,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { toast } from 'sonner';

export default function Home() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAccessDenied, setShowAccessDenied] = useState(false);
  const { data: session, status } = useSession();

  // Auto-redirect logged-in users to dashboard
  useEffect(() => {
    if (status === 'authenticated' && session?.user?.role && session.user.role !== 'viewer') {
      router.push('/dashboard');
    }
  }, [status, session, router]);

  const handleLogin = () => {
    router.push('/auth');
  };

  const handleRequestAccess = async () => {
    if (!session?.user) {
      router.push('/auth');
      return;
    }

    // Send access request to admin
    try {
      const response = await fetch('/api/access-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.ok) {
        toast.success(
          'Access request sent to administrators. You will be notified once approved.',
          {
            duration: 5000,
          }
        );
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to send access request. Please try again.', {
          duration: 5000,
        });
      }
    } catch (error) {
      console.error('Error sending access request:', error);
      toast.error('An error occurred. Please try again later.', {
        duration: 5000,
      });
    }
  };

  const handleSignUp = () => {
    // Navigate to signup
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const getCurrentYear = () => {
    return new Date().getFullYear();
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Access Denied Flash Message */}
      {showAccessDenied && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-[9999] bg-red-50 border border-red-200 rounded-lg shadow-lg p-4 max-w-md">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-red-800">Access Denied</h3>
              <div className="mt-1 text-sm text-red-700">
                <p>
                  You don't have access to the dashboard. Your account is currently in viewer mode.
                  Contact an administrator to get dashboard access.
                </p>
              </div>
            </div>
            <div className="flex-shrink-0">
              <Button
                onClick={() => setShowAccessDenied(false)}
                variant="ghost"
                className="bg-red-50 p-1 text-red-500 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-red-50 focus:ring-red-600"
              >
                <span className="sr-only">Dismiss</span>
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Header with Mobile Menu */}
      <header className="border-b border-gray-100 bg-white/95 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-3 sm:py-4">
            {/* Logo */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="p-1.5 sm:p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-sm">
                <Package className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  WarehousePro
                </span>
                {session?.user?.role === 'viewer' && (
                  <span className="text-xs text-blue-600 font-medium">
                    Welcome, {session.user.name || 'Viewer'}!
                  </span>
                )}
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-4">
              {session ? (
                <div className="flex items-center space-x-3">
                  <Button
                    onClick={() => signOut({ callbackUrl: '/' })}
                    variant="ghost"
                    className="items-center px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors duration-200"
                  >
                    Sign Out
                  </Button>
                  {session.user.role === 'viewer' && (
                    <Button
                      onClick={handleRequestAccess}
                      className="items-center px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                      <UserPlus className="mr-2 h-4 w-4" />
                      Request Access
                    </Button>
                  )}
                </div>
              ) : (
                <Button
                  onClick={handleLogin}
                  className="items-center px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  <LogIn className="mr-2 h-4 w-4" />
                  Sign In to Request
                </Button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <Button
              onClick={toggleMobileMenu}
              variant="ghost"
              className="md:hidden p-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-gray-100 bg-white">
              <div className="flex flex-col space-y-3">
                {session ? (
                  <>
                    <Button
                      onClick={() => signOut({ callbackUrl: '/' })}
                      variant="ghost"
                      className="items-center px-4 py-3 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      Sign Out
                    </Button>
                    {session.user.role === 'viewer' && (
                      <Button
                        onClick={handleRequestAccess}
                        className="items-center justify-center px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium rounded-lg"
                      >
                        <UserPlus className="mr-2 h-4 w-4" />
                        Request Access
                      </Button>
                    )}
                  </>
                ) : (
                  <Button
                    onClick={handleLogin}
                    className="items-center justify-center px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium rounded-lg"
                  >
                    <LogIn className="mr-2 h-4 w-4" />
                    Sign In to Request
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </header>
      <ScrollProgress className="top-[65px]" />

      {/* Enhanced Hero Section */}
      <section className="relative py-16 sm:py-20 lg:py-28 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-white to-gray-50/30"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.05),transparent_70%)]"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            {/* Trust Badge */}
            <div className="mb-6 sm:mb-8">
              <span className="inline-flex items-center px-3 sm:px-4 py-2 rounded-full bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 text-xs sm:text-sm font-medium border border-blue-200 shadow-sm">
                <Award className="mr-1.5 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                Trusted by 500+ Companies Worldwide
                <Star className="ml-1.5 sm:ml-2 h-3 w-3 sm:h-4 sm:w-4 fill-current" />
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-4 sm:mb-6 leading-tight">
              Streamline Your Warehouse
              <br className="hidden sm:block" />
              <div className="inline-block bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 bg-clip-text text-transparent font-extrabold ml-2">
                <RotatingText
                  texts={['Operations', 'Management', 'Auditing', 'Everything!']}
                  mainClassName="px-2 sm:px-2 md:px-3 bg-blue-600 text-white overflow-hidden py-0.5 sm:py-1 md:py-2 justify-center rounded-lg"
                  staggerFrom={'last'}
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '-120%' }}
                  staggerDuration={0.025}
                  splitLevelClassName="overflow-hidden pb-0.5 sm:pb-1 md:pb-1"
                  transition={{ type: 'spring', damping: 30, stiffness: 400 }}
                  rotationInterval={2500}
                />
              </div>
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-gray-600 mb-8 sm:mb-10 max-w-3xl mx-auto leading-relaxed px-4 sm:px-0">
              Professional warehouse management system that optimizes inventory, automates
              workflows, and provides actionable insights to boost operational efficiency.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center mb-10 sm:mb-12 px-4 sm:px-0">
              {!session && (
                <Button
                  onClick={handleLogin}
                  className="items-center justify-center px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white text-base sm:text-lg font-medium rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  <LogIn className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                  Sign In to Request Access
                  <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
                </Button>
              )}
              {session?.user?.role === 'viewer' && (
                <Button
                  onClick={handleRequestAccess}
                  className="items-center justify-center px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white text-base sm:text-lg font-medium rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  <UserPlus className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                  Request Dashboard Access
                  <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
                </Button>
              )}

              <Button
                variant="outline"
                className="items-center justify-center px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg font-medium border-2 border-gray-300 hover:border-gray-400 hover:bg-gray-50 text-gray-700 rounded-lg transition-all duration-200"
              >
                Schedule Demo
                <ChevronRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
            </div>

            {/* Enhanced Trust Indicators */}
            <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-8 text-xs sm:text-sm text-gray-600 px-4 sm:px-0">
              <div className="flex items-center gap-1.5 sm:gap-2 bg-white rounded-full px-3 sm:px-4 py-2 shadow-sm border border-gray-100">
                <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-green-600" />
                <span className="font-medium">99.9% Uptime SLA</span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 bg-white rounded-full px-3 sm:px-4 py-2 shadow-sm border border-gray-100">
                <Shield className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600" />
                <span className="font-medium">SOC 2 Compliant</span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 bg-white rounded-full px-3 sm:px-4 py-2 shadow-sm border border-gray-100">
                <Globe className="h-3 w-3 sm:h-4 sm:w-4 text-purple-600" />
                <span className="font-medium">Global Support</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Features Section */}
      <section className="py-16 sm:py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
              Everything You Need to Manage Your Warehouse
            </h2>
            <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto px-4 sm:px-0">
              Comprehensive features designed for modern warehouse operations
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                icon: Package,
                title: 'Inventory Management',
                description:
                  'Real-time inventory tracking with automated alerts and predictive analytics for optimal stock levels.',
                color: 'blue',
              },
              {
                icon: BarChart3,
                title: 'Analytics & Reporting',
                description:
                  'Comprehensive dashboards with customizable reports and key performance indicators.',
                color: 'green',
              },
              {
                icon: Truck,
                title: 'Shipping & Receiving',
                description:
                  'Streamlined logistics with automated tracking, notifications, and carrier integration.',
                color: 'purple',
              },
              {
                icon: Users,
                title: 'Team Management',
                description:
                  'Role-based access control with performance tracking and workflow management tools.',
                color: 'orange',
              },
              {
                icon: Shield,
                title: 'Security & Compliance',
                description:
                  'Enterprise-grade security with audit trails and compliance management features.',
                color: 'red',
              },
              {
                icon: ClipboardList,
                title: 'Order Processing',
                description:
                  'Automated order workflows with multi-channel integration and real-time status updates.',
                color: 'teal',
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="group bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg hover:border-gray-200 transition-all duration-300 hover:-translate-y-1"
              >
                <div
                  className={`w-12 h-12 bg-${feature.color}-100 rounded-xl flex items-center justify-center mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300`}
                >
                  <feature.icon className={`h-6 w-6 text-${feature.color}-600`} />
                </div>
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 sm:mb-3">
                  {feature.title}
                </h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced Stats Section */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-12">
            {[
              {
                number: '500+',
                label: 'Active Companies',
                sublabel: 'Trusted worldwide',
                color: 'blue',
              },
              { number: '99.9%', label: 'Uptime', sublabel: 'Reliable service', color: 'green' },
              { number: '24/7', label: 'Support', sublabel: 'Always available', color: 'purple' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="text-center p-6 sm:p-8 bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-100"
              >
                <div
                  className={`text-3xl sm:text-4xl lg:text-5xl font-bold text-${stat.color}-600 mb-2`}
                >
                  {stat.number}
                </div>
                <div className="text-base sm:text-lg font-semibold text-gray-900 mb-1">
                  {stat.label}
                </div>
                <div className="text-sm sm:text-base text-gray-600">{stat.sublabel}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced CTA Section */}
      <section className="py-16 sm:py-20 bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.1),transparent_70%)]"></div>

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-4 sm:mb-6">
            Ready to Optimize Your Warehouse?
          </h2>
          <p className="text-lg sm:text-xl text-blue-100 mb-6 sm:mb-8 max-w-2xl mx-auto leading-relaxed">
            Join hundreds of warehouse managers who have streamlined their operations with
            WarehousePro.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            {session ? (
              session.user.role === 'viewer' && (
                <button
                  onClick={handleRequestAccess}
                  className="inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-4 bg-white text-blue-600 hover:bg-gray-50 text-base sm:text-lg font-medium rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  <UserPlus className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                  Request Access
                </button>
              )
            ) : (
              <button
                onClick={handleLogin}
                className="inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-4 bg-white text-blue-600 hover:bg-gray-50 text-base sm:text-lg font-medium rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                <LogIn className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                Sign In to Request
              </button>
            )}

            <button
              onClick={handleSignUp}
              className="inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-4 border-2 border-white text-white hover:bg-white hover:text-blue-600 text-base sm:text-lg font-medium rounded-lg transition-all duration-200 transform hover:-translate-y-0.5"
            >
              <Clock className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
              Schedule Demo
            </button>
          </div>
        </div>
      </section>

      {/* Enhanced Footer */}
      <footer className="bg-gray-900 text-white py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            {/* Logo */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="p-1.5 sm:p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
                <Package className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
              </div>
              <span className="text-lg sm:text-xl font-bold">WarehousePro</span>
            </div>

            {/* Footer Links */}
            <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-xs sm:text-sm text-gray-400">
              <button className="hover:text-white transition-colors font-medium">
                Privacy Policy
              </button>
              <button className="hover:text-white transition-colors font-medium">
                Terms of Service
              </button>
              <a
                href="mailto:support@warehousepro.com"
                className="hover:text-white transition-colors font-medium"
              >
                Contact Support
              </a>
            </div>
          </div>

          {/* Copyright */}
          <div className="mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-gray-800 text-center text-xs sm:text-sm text-gray-400">
            <p>&copy; {getCurrentYear()} DataElegance Solutions. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
