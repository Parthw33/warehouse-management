'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { signIn } from 'next-auth/react';
import toast from 'react-hot-toast';
import { registerUser, checkEmailVerification } from '@/app/actions/authActions';
import { AuthLayout } from './AuthLayout';
import { LoginForm } from './pages/LoginForm';
import { SignupForm } from './pages/SignupForm';

export default function AuthPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      // Attempt to sign in
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        // Check if it's an email verification error
        if (result.error === 'EmailNotVerified') {
          toast.error('Please verify your email before signing in');
          router.push(`/auth/verify-email?email=${encodeURIComponent(email)}`);
        } else {
          toast.error('Invalid email or password');
        }
      } else if (result?.ok) {
        // Login successful - check email verification status
        const verificationStatus = await checkEmailVerification(email);

        if (!verificationStatus?.isEmailVerified) {
          // Email not verified - redirect to verification page
          toast.error('Please verify your email to continue');
          router.push(`/auth/verify-email?email=${encodeURIComponent(email)}`);
        } else {
          // Email verified - proceed to dashboard
          toast.success('Logged in successfully');
          // Small delay to ensure session is set before redirect
          await new Promise(resolve => setTimeout(resolve, 500));
          window.location.href = '/dashboard';
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    // Client-side validation
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      setIsLoading(false);
      return;
    }

    if (password.length < 8) {
      toast.error('Password must be at least 8 characters long');
      setIsLoading(false);
      return;
    }

    try {
      const result = await registerUser(formData);

      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success('Account created successfully! Please verify your email.');
        const email = formData.get('email');
        router.push(`/auth/verify-email?email=${encodeURIComponent(email as string)}`);
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast.error('Registration failed. Please try again.');
    }
    setIsLoading(false);
  };

  const handleGoogleSignIn = async () => {
    try {
      // Google sign in will automatically mark email as verified
      await signIn('google', {
        callbackUrl: '/dashboard', // Direct to dashboard as Google accounts are pre-verified
        redirect: true,
      });
    } catch (error) {
      console.error('Google sign-in error:', error);
      toast.error('Google sign-in failed');
    }
  };

  return (
    <AuthLayout>
      <Tabs defaultValue="login" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="login" className="text-sm font-medium">
            Sign In
          </TabsTrigger>
          <TabsTrigger value="signup" className="text-sm font-medium">
            Create Account
          </TabsTrigger>
        </TabsList>

        <TabsContent value="login">
          <LoginForm
            onSubmit={handleLogin}
            onGoogleSignIn={handleGoogleSignIn}
            isLoading={isLoading}
          />
        </TabsContent>

        <TabsContent value="signup">
          <SignupForm
            onSubmit={handleSignup}
            onGoogleSignIn={handleGoogleSignIn}
            isLoading={isLoading}
          />
        </TabsContent>
      </Tabs>
    </AuthLayout>
  );
}
