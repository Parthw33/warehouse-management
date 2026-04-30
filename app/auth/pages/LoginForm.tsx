'use client';

import React from 'react';
import { FormInput } from '../components/FormInput';
import { PasswordInput } from '../components/PasswordInput';
import { LoadingButton } from '../components/LoadingButton';
import { SocialDivider } from '../components/SocialDivider';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { Mail } from 'lucide-react';
interface LoginFormProps {
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  onGoogleSignIn: () => void;
  isLoading: boolean;
}

export function LoginForm({ onSubmit, onGoogleSignIn, isLoading }: LoginFormProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(e);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold">Welcome back</h1>
        <p className="text-gray-500">Enter your credentials to access your account</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <FormInput
          id="email"
          name="email"
          type="email"
          label="Email Address"
          placeholder="john@company.com"
          icon={Mail}
          required
        />

        <PasswordInput
          id="password"
          name="password"
          label="Password"
          placeholder="Enter your password"
          required
        />

        <LoadingButton
          type="submit"
          isLoading={isLoading}
          loadingText="Signing in..."
          className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium"
        >
          Sign In
        </LoadingButton>
      </form>

      <SocialDivider text="Or continue with" />
      <GoogleSignInButton onClick={onGoogleSignIn} text="Continue with Google" />
    </div>
  );
}
