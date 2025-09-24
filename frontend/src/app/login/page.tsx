"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { loginUser } from '@/api/auth';
import Input from '@/components/Input';
import Button from '@/components/Button';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const data = await loginUser({ email, password });
      localStorage.setItem('token', data.token);
      router.push('/projects');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-2xl border border-gray-200">
        <h3 className="text-3xl font-extrabold text-center text-gray-900 mb-8">Welcome Back!</h3>
        <form onSubmit={handleSubmit} className="space-y-6">
          {
            error && (
              <p className="text-red-600 bg-red-50 p-3 rounded-md text-center border border-red-200">
                {error}
              </p>
            )
          }
            <Input
              label="Email Address"
              id="email"
              type="email"
              placeholder="Enter your email"
              className="w-full px-4 py-2 mt-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
            <Input
              label="Password"
              id="password"
              type="password"
              placeholder="Enter your password"
              className="w-full px-4 py-2 mt-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
            <div className="flex flex-col sm:flex-row items-center justify-between mt-6 gap-4">
              <Button
                type="submit"
                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Login
              </Button>
              <Link href="/signup" className="text-blue-600 hover:underline font-medium text-sm text-center w-full sm:w-auto">
                Don't have an account? Sign Up
              </Link>
            </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;

