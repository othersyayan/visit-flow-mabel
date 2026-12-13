'use client';

import { FormEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/use-auth';

const DEMO_EMAIL = 'sales.demo@visitflow.local';
const DEMO_PASSWORD = 'VisitFlow#2026';

export function LoginCard() {
  const { login, isLoggingIn, loginError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidationError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setValidationError('Email dan password wajib diisi.');
      return;
    }

    try {
      await login({ email: trimmedEmail, password });
    } catch {
      setValidationError('Email atau password salah.');
    }
  };

  const handleFillDemo = () => {
    setValidationError(null);
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
  };

  const displayError = validationError ?? loginError;

  return (
    <Card className="w-full max-w-md shadow-sm">
      <CardHeader className="space-y-1">
        <CardTitle className="text-xl font-bold tracking-tight">
          Masuk ke Visit Flow
        </CardTitle>
        <CardDescription>
          Gunakan akun sales demo untuk mengelola rencana dan status kunjungan
          B2G / B2B.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4 pb-6">
          <div className="space-y-1.5">
            <Label htmlFor="login-email">Email</Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="sales.demo@visitflow.local"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoggingIn}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="login-password">Password</Label>
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoggingIn}
              required
            />
          </div>

          {displayError && (
            <div
              role="alert"
              className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {displayError}
            </div>
          )}
        </CardContent>

        <CardFooter className="flex flex-col gap-2 sm:flex-row sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            size="lg"
            onClick={handleFillDemo}
            disabled={isLoggingIn}
          >
            Isi Akun Demo
          </Button>
          <Button
            size="lg"
            type="submit"
            disabled={isLoggingIn}
            className="w-full sm:w-auto"
          >
            {isLoggingIn ? 'Memverifikasi...' : 'Masuk'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
