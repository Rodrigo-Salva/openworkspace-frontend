'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { container } from '@/infrastructure/container';
import { Input } from '@/presentation/components/ui/input';
import { Button } from '@/presentation/components/ui/button';
import { toast } from 'sonner';

export default function RecoverPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await container.auth.requestRecoveryLink(email);
      setIsSent(true);
      toast.success('Enlace de recuperación enviado');
    } catch {
      toast.error('Error al enviar el enlace');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-gray-50 via-gray-100 to-brand-50/30 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-xl border border-gray-200/80 dark:border-gray-800 p-8">
        <Link
          href="/login"
          className="inline-flex items-center text-xs text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 mb-6 font-medium gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver al inicio de sesión</span>
        </Link>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
          Recuperar acceso
        </h1>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 mb-6">
          Te enviaremos un enlace seguro a tu correo para restablecer tu cuenta.
        </p>

        {isSent ? (
          <div className="p-6 bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200 dark:border-emerald-800 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-100">
              ¡Enlace enviado!
            </h3>
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              Si tu correo está registrado, recibirás un Magic Link para iniciar sesión al instante.
            </p>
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

            <Button type="submit" className="w-full mt-2" isLoading={isLoading}>
              Enviar Enlace
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
