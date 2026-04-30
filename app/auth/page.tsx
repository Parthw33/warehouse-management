'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getSession, signIn } from 'next-auth/react';
import toast from 'react-hot-toast';
import { registerUser } from '@/app/actions/authActions';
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

    /** Session cookie can lag one tick behind the credentials response; poll briefly. */
    const pollSessionForEmail = async (expectedEmail: string) => {
      const normalized = expectedEmail.toLowerCase();
      for (let i = 0; i < 12; i++) {
        const session = await getSession({ broadcast: i === 0 });
        if (session?.user?.email?.toLowerCase() === normalized) {
          return session;
        }
        await new Promise((r) => setTimeout(r, 80));
      }
      return null;
    };

    /** Returns true if login flow completed (verify redirect or dashboard navigation). */
    const continueAfterSuccessfulAuth = async (): Promise<boolean> => {
      // Use JWT-backed session only — avoid checkEmailVerification server action here; it can
      // fail or race right after signIn while credentials already succeeded (false "Login failed").
      const session = await pollSessionForEmail(email);
      if (!session?.user) {
        toast.error('Could not load your session. Please try signing in again.');
        return false;
      }

      const verified = session.user.isEmailVerified === true;
      if (!verified) {
        toast.error('Please verify your email to continue');
        router.push(`/auth/verify-email?email=${encodeURIComponent(email)}`);
        return true;
      }

      toast.success('Logged in successfully');
      await new Promise((resolve) => setTimeout(resolve, 400));
      window.location.href = '/dashboard';
      return true;
    };

    const tryRecoverSessionAfterSignInThrow = async (): Promise<boolean> => {
      try {
        return await continueAfterSuccessfulAuth();
      } catch (postAuthError) {
        console.error(postAuthError);
        return false;
      }
    };

    try {
      // Absolute callbackUrl so Auth.js / next-auth client never does `new URL(relative)` on the
      // credential response (that throws and surfaces as "Login failed" even when cookies are set).
      const callbackUrl =
        typeof window !== 'undefined'
          ? `${window.location.origin}/dashboard`
          : '/dashboard';

      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
        callbackUrl,
      });

      if (result?.error) {
        if (result.error === 'EmailNotVerified') {
          toast.error('Please verify your email before signing in');
          router.push(`/auth/verify-email?email=${encodeURIComponent(email)}`);
        } else {
          toast.error('Invalid email or password');
        }
        return;
      }

      if (result?.ok === true) {
        await continueAfterSuccessfulAuth();
        return;
      }

      if (await tryRecoverSessionAfterSignInThrow()) {
        return;
      }

      toast.error('Invalid email or password');
    } catch (error) {
      console.error('Login error:', error);
      const recovered = await tryRecoverSessionAfterSignInThrow();
      if (!recovered) {
        toast.error('Login failed. Please try again.');
      }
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
        callbackUrl:
          typeof window !== 'undefined'
            ? `${window.location.origin}/dashboard`
            : '/dashboard',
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
