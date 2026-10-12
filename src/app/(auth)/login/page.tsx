'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Mail, Lock, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from '@/presentation/stores/auth.store';
import { container } from '@/infrastructure/container';
import { Input } from '@/presentation/components/ui/input';
import { Button } from '@/presentation/components/ui/button';
import { toast } from 'sonner';

export default function LoginPage() {
  const router = useRouter();
  const { signIn } = useAuthStore();

  const [mode, setMode] = useState<'password' | 'magiclink'>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (mode === 'password') {
        await signIn(email, password);
        toast.success('¡Bienvenido de vuelta!');
        router.push('/app');
      } else {
        await container.auth.requestRecoveryLink(email);
        setMagicLinkSent(true);
        toast.success('Enlace de acceso enviado a tu correo');
      }
    } catch (err: any) {
      toast.error(err.message || 'Error al iniciar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-gray-50 via-gray-100 to-brand-50/30 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-xl border border-gray-200/80 dark:border-gray-800 p-8">
        {/* Brand Logo & Header */}
        <div className="text-center mb-8">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 text-white items-center justify-center font-extrabold text-xl shadow-lg shadow-brand-500/25 mb-3">
            AF
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
            Iniciar sesión en AppFlowy
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Tu espacio de trabajo colaborativo todo en uno
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl mb-6 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMode('password')}
            className={`flex-1 py-2 rounded-lg transition-all ${
              mode === 'password'
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm'
                : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            Contraseña
          </button>
          <button
            type="button"
            onClick={() => setMode('magiclink')}
            className={`flex-1 py-2 rounded-lg transition-all ${
              mode === 'magiclink'
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm'
                : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            Magic Link
          </button>
        </div>

        {magicLinkSent ? (
          <div className="p-6 bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200 dark:border-emerald-800 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-100">
              ¡Enlace enviado a tu correo!
            </h3>
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              Revisa tu bandeja de entrada en <strong>{email}</strong> (o la consola del backend si estás en modo dev) para iniciar sesión directamente.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMagicLinkSent(false)}
              className="mt-2 text-xs"
            >
              Volver a intentar
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              id="email"
              label="Correo electrónico"
              type="email"
              placeholder="tu@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />

            {mode === 'password' && (
              <div>
                <Input
                  id="password"
                  label="Contraseña"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <div className="flex justify-end mt-1.5">
                  <Link
                    href="/recover"
                    className="text-[11px] text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    ¿Olvidaste tu contraseña?
                  </Link>
                </div>
              </div>
            )}

            <Button type="submit" className="w-full mt-2" isLoading={isLoading}>
              {mode === 'password' ? 'Iniciar Sesión' : 'Enviar Magic Link'}
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </form>
        )}

        {/* Footer Link */}
        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            ¿No tienes una cuenta aún?{' '}
            <Link
              href="/signup"
              className="font-semibold text-brand-600 dark:text-brand-400 hover:underline"
            >
              Regístrate gratis
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
