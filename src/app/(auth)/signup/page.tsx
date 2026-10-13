'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/presentation/stores/auth.store';
import { Input } from '@/presentation/components/ui/input';
import { Button } from '@/presentation/components/ui/button';
import { toast } from 'sonner';

export default function SignUpPage() {
  const router = useRouter();
  const { signUp } = useAuthStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setIsLoading(true);
    try {
      await signUp(email, password, name);
      toast.success('¡Cuenta creada exitosamente!');
      router.push('/app');
    } catch (err: any) {
      toast.error(err.message || 'Error al registrar usuario');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#F7F8FC] dark:bg-[#1a202c]">
      <div className="w-full max-w-[380px] bg-white dark:bg-[#232b38] rounded-2xl shadow-lg border border-[#1F232918] dark:border-[#384967] p-8">
        <div className="text-center mb-6">
          <div className="inline-flex w-12 h-12 rounded-xl bg-transparent items-center justify-center mb-2">
            <img src="/openworkspace.svg" alt="OpenWorkspace Logo" className="w-10 h-10 object-contain" />
          </div>
          <h1 className="text-xl font-bold text-[#333333] dark:text-[#e2e9f2] tracking-tight">
            Crea tu cuenta en OpenWorkspace
          </h1>
          <p className="text-xs text-[#828282] dark:text-[#87a0bf] mt-1">
            Empieza a construir tus proyectos con total privacidad
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="name"
            label="Nombre completo"
            type="text"
            placeholder="Rodrigo Salva"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
          />

          <Input
            id="email"
            label="Correo electrónico"
            type="email"
            placeholder="tu@correo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            id="password"
            label="Contraseña"
            type="password"
            placeholder="Mínimo 6 caracteres"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button type="submit" className="w-full mt-2" isLoading={isLoading}>
            Crear Cuenta
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </form>

        <div className="mt-8 pt-6 border-t border-[#1F232914] dark:border-[#384967] text-center">
          <p className="text-xs text-[#828282] dark:text-[#87a0bf]">
            ¿Ya tienes una cuenta?{' '}
            <Link
              href="/login"
              className="font-semibold text-[#0092d6] dark:text-[#52d1f4] hover:underline"
            >
              Inicia sesión aquí
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
