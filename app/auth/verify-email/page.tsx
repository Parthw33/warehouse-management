'use client';

import { useState, useEffect, Suspense } from 'react';
import { getSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthLayout } from '../AuthLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { InlineLoader } from '@/components/ui/global-loader';
import toast from 'react-hot-toast';
import { verifyEmail, resendVerificationCode } from '@/app/actions/authActions';

function VerifyEmailContent() {
  const [otp, setOtp] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email');

  if (!email) {
    router.push('/auth');
    return null;
  }

  // Check if user is already verified
  useEffect(() => {
    const checkVerification = async () => {
      try {
        const session = await getSession();
        if (session?.user?.isEmailVerified) {
          toast.success('Email already verified');
          router.push('/dashboard');
        }
      } catch (error) {
        console.error('Session check error:', error);
      }
    };

    checkVerification();
  }, [router]);

  const handleVerify = async () => {
    if (otp.length !== 6) {
      toast.error('Please enter a valid verification code');
      return;
    }

    setIsVerifying(true);
    try {
      const result = await verifyEmail(email, otp);

      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success('Email verified successfully! Please sign in to continue.');
        // Redirect to login page after successful verification
        router.push('/auth');
      }
    } catch (error) {
      console.error('Verification error:', error);
      toast.error('Failed to verify email. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    try {
      const result = await resendVerificationCode(email);
      
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success('Verification code sent successfully');
        setOtp(''); // Clear the current OTP input
      }
    } catch (error) {
      console.error('Resend error:', error);
      toast.error('Failed to resend verification code');
    }
  };

  return (
    <AuthLayout>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Verify your email</CardTitle>
          <CardDescription>
            We&apos;ve sent a verification code to {email}. Please enter it below to verify your
            email address.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            <div className="flex justify-center">
              <InputOTP maxLength={6} value={otp} onChange={(value) => setOtp(value)}>
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                </InputOTPGroup>
                <InputOTPSeparator />
                <InputOTPGroup>
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            </div>
            <Button
              onClick={handleVerify}
              disabled={otp.length !== 6 || isVerifying}
              className="w-full flex items-center justify-center gap-2"
            >
              {isVerifying ? (
                <>
                  <InlineLoader size="sm" />
                  <span>Verifying...</span>
                </>
              ) : (
                'Verify Email'
              )}
            </Button>
            <Button variant="ghost" onClick={handleResend} disabled={isVerifying}>
              Resend verification code
            </Button>
          </div>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}

function LoadingFallback() {
  return (
    <AuthLayout>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center justify-center gap-2">
            <InlineLoader size="md" />
            <span>Loading Verification</span>
          </CardTitle>
          <CardDescription className="text-center">Please wait while we load the verification form.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            <div className="flex justify-center py-8">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-blue-100 rounded-full"></div>
                <div className="absolute inset-0 w-16 h-16 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <VerifyEmailContent />
    </Suspense>
  );
}
