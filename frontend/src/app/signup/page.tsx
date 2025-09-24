"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { registerUser } from '@/api/auth';
import Input from '@/components/Input';
import Button from '@/components/Button';

const SignupPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      await registerUser({ name, email, password });
      setSuccess('Registration successful! Please log in.');
      router.push('/login');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-2xl border border-gray-200">
        <h3 className="text-3xl font-extrabold text-center text-gray-900 mb-8">Create Your Account</h3>
        <form onSubmit={handleSubmit} className="space-y-6">
          {
            error && (
              <p className="text-red-600 bg-red-50 p-3 rounded-md text-center border border-red-200">
                {error}
              </p>
            )
          }
          {
            success && (
              <p className="text-green-600 bg-green-50 p-3 rounded-md text-center border border-green-200">
                {success}
              </p>
            )
          }
            <Input
              label="Full Name"
              id="name"
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
            />
            <Input
              label="Email Address"
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
            <Input
              label="Password"
              id="password"
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
            <Input
              label="Confirm Password"
              id="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
            <div className="flex flex-col sm:flex-row items-center justify-between mt-6 gap-4">
              <Button
                type="submit"
                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Sign Up
              </Button>
              <Link href="/login" className="text-blue-600 hover:underline font-medium text-sm text-center w-full sm:w-auto">
                Already have an account? Login
              </Link>
            </div>
        </form>
      </div>
    </div>
  );
};

export default SignupPage;
