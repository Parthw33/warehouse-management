'use client';

import React from 'react';
import { useState } from 'react';
import { FormInput } from '../components/FormInput';
import { PasswordInput } from '../components/PasswordInput';
import { LoadingButton } from '../components/LoadingButton';
import { SocialDivider } from '../components/SocialDivider';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { Mail, Phone, User } from 'lucide-react';

interface SignupFormProps {
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  onGoogleSignIn: () => void;
  isLoading: boolean;
}

export function SignupForm({ onSubmit, onGoogleSignIn, isLoading }: SignupFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const passwordMatch = password === confirmPassword;
  const isFormValid = 
    firstName.trim() !== '' &&
    lastName.trim() !== '' &&
    email.trim() !== '' &&
    password.length >= 8 &&
    passwordMatch;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(e);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold">Create an account</h1>
        <p className="text-gray-500">Enter your details to create your account</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <FormInput
            id="firstName"
            name="firstName"
            type="text"
            label="First Name"
            placeholder="John"
            icon={User}
            required
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
          <FormInput
            id="lastName"
            name="lastName"
            type="text"
            label="Last Name"
            placeholder="Doe"
            required
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </div>

        <FormInput
          id="signupEmail"
          name="email"
          type="email"
          label="Email Address"
          placeholder="john@company.com"
          icon={Mail}
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <PasswordInput
          id="signupPassword"
          name="password"
          label="Password"
          placeholder="Create a strong password"
          minLength={8}
          showHint
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm Password"
          placeholder="Confirm your password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />

        {!passwordMatch && confirmPassword.length > 0 && (
          <p className="text-sm text-red-500">Passwords do not match</p>
        )}

        <LoadingButton
          type="submit"
          isLoading={isLoading}
          loadingText="Creating account..."
          className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium"
          disabled={!isFormValid}
        >
          Create Account
        </LoadingButton>
      </form>

      <SocialDivider text="Or sign up with" />
      <GoogleSignInButton onClick={onGoogleSignIn} text="Continue with Google" />
    </div>
  );
}

export default SignupForm;
