import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Construction, Home, ArrowLeft, RefreshCw } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 bg-gray-50 dark:bg-gray-900">
      <div className="relative max-w-lg w-full mx-auto rounded-xl overflow-hidden shadow-xl">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-blue-500/10 backdrop-blur-sm" />
        <div className="relative p-8 text-center">
          <div className="relative">
            <div className="absolute inset-0 bg-[radial-gradient(40rem_40rem_at_center,theme(colors.indigo.100),transparent)] dark:bg-[radial-gradient(40rem_40rem_at_center,theme(colors.indigo.900/20),transparent)] -z-10" />

            <div className="mx-auto flex items-center justify-center border-2 border-indigo-500/50 dark:border-indigo-400/30 rounded-full h-24 w-24 mb-6 bg-white/50 dark:bg-gray-900/50 shadow-inner">
              <Construction className="h-12 w-12 text-indigo-500 dark:text-indigo-400 animate-pulse" />
            </div>

            <div className="flex justify-center mb-4 space-x-1">
              <span className="text-5xl">🚧</span>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl gradient-text">
                Under Construction
              </h1>
              <span className="text-5xl">🚧</span>
            </div>

            <div className="relative">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
              <p className="py-6 text-lg text-muted-foreground">
                We&apos;re working hard to build this page for you.
                <br />
                Please check back soon!
              </p>
              <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              variant="ghost"
              className="w-full sm:w-auto border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/50 gap-2"
              asChild
            >
              <Link href="/">
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Link>
            </Button>
            <Button
              size="lg"
              className="w-full sm:w-auto bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 gap-2"
              asChild
            >
              <Link href="/form">
                <RefreshCw className="h-4 w-4" />
                Try Another Page
              </Link>
            </Button>
          </div>

          <div className="mt-8 text-sm text-muted-foreground">
            Lost? Contact{' '}
            <a href="#" className="text-indigo-500 dark:text-indigo-400 hover:underline">
              support-dataelegance@gmail.com
            </a>{' '}
            for assistance
          </div>
        </div>
      </div>
    </div>
  );
}
