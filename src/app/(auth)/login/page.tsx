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
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#F7F8FC] dark:bg-[#1a202c]">
      <div className="w-full max-w-[380px] bg-white dark:bg-[#232b38] rounded-2xl shadow-lg border border-[#1F232918] dark:border-[#384967] p-8">
        {/* Brand Logo & Header */}
        <div className="text-center mb-6">
          <div className="inline-flex w-12 h-12 rounded-xl bg-transparent items-center justify-center mb-2">
            <img src="/openworkspace.svg" alt="OpenWorkspace Logo" className="w-10 h-10 object-contain" />
          </div>
          <h1 className="text-xl font-bold text-[#333333] dark:text-[#e2e9f2] tracking-tight">
            Welcome to OpenWorkspace
          </h1>
          <p className="text-xs text-[#828282] dark:text-[#87a0bf] mt-1">
            Tu espacio de trabajo colaborativo seguro y privado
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
                    className="text-[11px] text-[#0092d6] dark:text-[#52d1f4] hover:underline"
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
        <div className="mt-8 pt-6 border-t border-[#1F232914] dark:border-[#384967] text-center">
          <p className="text-xs text-[#828282] dark:text-[#87a0bf]">
            ¿No tienes una cuenta aún?{' '}
            <Link
              href="/signup"
              className="font-semibold text-[#0092d6] dark:text-[#52d1f4] hover:underline"
            >
              Regístrate gratis
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
