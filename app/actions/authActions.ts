'use server';

import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { sendVerificationOTP } from '@/lib/email';

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function registerUser(formData: FormData) {
  try {
    const firstName = formData.get('firstName') as string;
    const lastName = formData.get('lastName') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    // Validate required fields
    if (!firstName || !lastName || !email || !password) {
      return { error: 'All fields are required' };
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { error: 'Invalid email format' };
    }

    // Validate password strength
    if (password.length < 8) {
      return { error: 'Password must be at least 8 characters long' };
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      return { error: 'User with this email already exists' };
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Generate OTP
    const verificationCode = generateOTP();

    // Create user in database
    const user = await prisma.user.create({
      data: {
        // firstName,
        // lastName,
        name: `${firstName} ${lastName}`,
        email: email.toLowerCase(),
        // company,
        // phone,
        password: hashedPassword,
        role: 'viewer', // default role for new users
        verificationToken: verificationCode,
      },
    });

    // Send verification email
    const emailResult = await sendVerificationOTP({
      to: user.email,
      otp: verificationCode,
    });

    if (!emailResult.success) {
      console.error('Failed to send verification email:', emailResult.error);
      // Note: We still return success because user is created, they can request a new code
    }

    return {
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  } catch (error) {
    console.error('Registration error:', error);
    return { error: 'Failed to create account. Please try again.' };
  }
}

export async function verifyEmail(email: string, otp: string) {
  try {
    console.log('[verifyEmail] Attempting to verify email:', email);
    const user = await prisma.user.findFirst({
      where: {
        email: email.toLowerCase(),
        verificationToken: otp,
      },
    });

    if (!user) {
      console.log('[verifyEmail] Invalid verification code for email:', email);
      return { error: 'Invalid verification code' };
    }

    // Update user verification status
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: new Date(),
        isEmailVerified: true,
        verificationToken: null,
      },
    });

    console.log('[verifyEmail] Email verified successfully for:', email, 'isEmailVerified:', updatedUser.isEmailVerified);
    return { success: true, email: updatedUser.email };
  } catch (error) {
    console.error('[verifyEmail] Email verification error:', error);
    return { error: 'Failed to verify email' };
  }
}

export async function verifyCredentials({ email, password }: { email: string; password: string }) {
  try {
    if (!email || !password) {
      console.log('[verifyCredentials] Missing email or password');
      return null;
    }

    // Find user in database
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        image: true,
        password: true,
        isEmailVerified: true,
        preferredLanguage: true,
      },
    });

    if (!user || !user.password) {
      console.log('[verifyCredentials] User not found or no password for:', email);
      return null;
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      console.log('[verifyCredentials] Invalid password for:', email);
      return null;
    }

    console.log('[verifyCredentials] Login successful for:', email, 'isEmailVerified:', user.isEmailVerified);

    // Return user data (without password)
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      image: user.image,
      isEmailVerified: user.isEmailVerified,
      preferredLanguage: user.preferredLanguage, // Added for session update
    };
  } catch (error) {
    console.error('[verifyCredentials] Credential verification error:', error);
    return null;
  }
}

export async function checkEmailVerification(email: string) {
  try {
    // Checking email verification
    
    if (!email) {
      console.error('No email provided to checkEmailVerification');
      return { error: 'Email is required' };
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: {
        isEmailVerified: true,
        emailVerified: true,
      }
    });

    if (!user) {
      // User not found for email
      return { error: 'User not found' };
    }

    const isVerified = user.isEmailVerified || !!user.emailVerified;
          // Email verification status checked

    return {
      isEmailVerified: isVerified
    };
  } catch (error) {
    console.error('Email verification check error:', error);
    return { error: 'Failed to check email verification status' };
  }
}

export async function resendVerificationCode(email: string) {
  try {
    if (!email) {
      return { error: 'Email is required' };
    }

    // Find user and check if already verified
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: {
        id: true,
        email: true,
        isEmailVerified: true,
        emailVerified: true,
      },
    });

    if (!user) {
      return { error: 'User not found' };
    }

    if (user.isEmailVerified || user.emailVerified) {
      return { error: 'Email is already verified' };
    }

    // Generate new OTP
    const verificationCode = generateOTP();

    // Update user with new verification token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        verificationToken: verificationCode,
      },
    });

    // Send verification email
    const emailResult = await sendVerificationOTP({
      to: user.email,
      otp: verificationCode,
    });

    if (!emailResult.success) {
      console.error('Failed to send verification email:', emailResult.error);
      return { error: 'Failed to send verification email. Please try again.' };
    }

    return { success: true, message: 'Verification code sent successfully' };
  } catch (error) {
    console.error('Resend verification code error:', error);
    return { error: 'Failed to resend verification code' };
  }
}
