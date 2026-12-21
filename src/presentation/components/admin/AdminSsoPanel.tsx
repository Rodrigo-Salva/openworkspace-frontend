'use client';

import React, { useState } from 'react';
import { KeyRound, Plus, Trash2, Shield, Globe } from 'lucide-react';
import { AdminSSOProvider } from '@/domain/entities/admin.entity';
import { container } from '@/infrastructure/container';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Modal } from '../ui/modal';
import { toast } from 'sonner';

interface AdminSsoPanelProps {
  initialProviders: AdminSSOProvider[];
}

export function AdminSsoPanel({ initialProviders }: AdminSsoPanelProps) {
  const safeInitial = Array.isArray(initialProviders)
    ? initialProviders
    : (initialProviders as any)?.providers && Array.isArray((initialProviders as any).providers)
    ? (initialProviders as any).providers
    : [];
  const [providers, setProviders] = useState<AdminSSOProvider[]>(safeInitial);
  const [isModalOpen, setModalOpen] = useState(false);
  const [isSaving, setSaving] = useState(false);

  const [providerType, setProviderType] = useState('saml');
  const [name, setName] = useState('');
  const [domain, setDomain] = useState('');
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    try {
      const created = await container.admin.createSsoProvider({
        provider_type: providerType,
        name: name.trim(),
        domain: domain.trim() || undefined,
        client_id: clientId.trim() || undefined,
        client_secret: clientSecret.trim() || undefined,
      });
      setProviders([...providers, created]);
      setModalOpen(false);
      setName('');
      setDomain('');
      setClientId('');
      setClientSecret('');
      toast.success('Proveedor SSO configurado con éxito');
    } catch {
      toast.error('Error al configurar proveedor SSO');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Seguro que deseas eliminar este proveedor SSO?')) return;
    try {
      await container.admin.deleteSsoProvider(id);
      setProviders(providers.filter((p) => p.provider_id !== id));
      toast.success('Proveedor eliminado');
    } catch {
      toast.error('Error al eliminar');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-[#828282] dark:text-[#9b9b9b]">
          Configura autenticación empresarial delegada con Okta, Google Workspace, Azure AD o proveedores SAML 2.0.
        </p>
        <Button size="sm" onClick={() => setModalOpen(true)} className="text-xs">
          <Plus className="w-3.5 h-3.5 mr-1.5" />
          Añadir Proveedor
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(!Array.isArray(providers) || providers.length === 0) ? (
          <div className="col-span-2 p-8 text-center bg-white dark:bg-[#191919] rounded-xl border border-[#1F232918] dark:border-[#373737] text-gray-400 text-xs">
            <Shield className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p>No hay proveedores SSO configurados aún.</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(true)}
              className="mt-3 text-xs"
            >
              + Configurar el primero
            </Button>
          </div>
        ) : (
          providers.map((p) => (
            <div
              key={p.provider_id}
              className="p-5 bg-white dark:bg-[#202020] rounded-xl border border-[#1F232918] dark:border-[#373737] shadow-xs flex items-start justify-between"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-[#e0e7f8] text-[#113fa9] dark:bg-[#0a2667]/40 dark:text-[#5179d6] shrink-0">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#333333] dark:text-[#e9e9e7]">
                    {p.name}
                  </h4>
                  <span className="inline-block mt-1 text-[10px] font-semibold uppercase tracking-wider bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded">
                    {p.provider_type}
                  </span>
                  {p.domain && (
                    <div className="flex items-center gap-1 mt-2 text-[11px] text-gray-500">
                      <Globe className="w-3 h-3" />
                      <span>{p.domain}</span>
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={() => handleDelete(p.provider_id)}
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                title="Eliminar proveedor"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        title="Configurar Proveedor SSO"
        description="Conecta un protocolo de identidad federada para tu organización."
      >
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1.5">
              Tipo de Protocolo
            </label>
            <select
              value={providerType}
              onChange={(e) => setProviderType(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#191919] border border-[#1F232918] dark:border-[#373737] rounded-lg outline-none focus:ring-2 focus:ring-[#144ac7]"
            >
              <option value="saml">SAML 2.0 (Okta, Azure AD)</option>
              <option value="oidc">OpenID Connect (OIDC)</option>
              <option value="google">Google Workspace SSO</option>
              <option value="github">GitHub Enterprise</option>
            </select>
          </div>

          <Input
            label="Nombre del Proveedor"
            placeholder="Ej: Okta Corporativo"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Input
            label="Dominio de Correo (Opcional)"
            placeholder="ej: miempresa.com"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
          />

          <Input
            label="Client ID / Entity ID"
            placeholder="Id del cliente proporcionado por el IDP"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
          />

          <Input
            label="Client Secret / Certificado"
            type="password"
            placeholder="••••••••••••"
            value={clientSecret}
            onChange={(e) => setClientSecret(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSaving}>
              Guardar Proveedor
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
