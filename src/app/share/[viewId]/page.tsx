'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { FileText, Globe, ArrowRight, Share2, Eye } from 'lucide-react';
import { Button } from '@/presentation/components/ui/button';

export default function PublicSharedDocumentPage() {
  const params = useParams();
  const viewId = params?.viewId as string;

  return (
    <div className="min-h-screen w-full bg-white dark:bg-[#191919] text-[#21232a] dark:text-[#e9e9e7] flex flex-col">
      {/* Public Header */}
      <header className="h-14 border-b border-[#1F232914] dark:border-[#373737] bg-white/90 dark:bg-[#191919]/90 backdrop-blur-md px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <Link href="/login" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#144ac7] flex items-center justify-center p-1.5 shadow-sm">
              <img src="/worksabero-icon.png" alt="WorkSabero" className="w-full h-full object-contain" />
            </div>
            <span className="text-xs font-bold text-[#333333] dark:text-[#e9e9e7]">
              WorkSabero
            </span>
          </Link>
          <span className="text-xs text-[#828282] dark:text-[#9b9b9b]">/</span>
          <div className="flex items-center gap-1.5 text-xs text-[#4d4d4d] dark:text-[#9b9b9b]">
            <Globe className="w-3.5 h-3.5 text-[#144ac7]" />
            <span>Documento Público</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] bg-gray-100 dark:bg-gray-800 text-gray-500 px-2 py-0.5 rounded-full font-medium">
            <Eye className="w-3 h-3" />
            Solo lectura
          </span>
          <Link href="/login">
            <Button size="sm" className="text-xs">
              Iniciar Sesión
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </Link>
        </div>
      </header>

      {/* Document View Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-12">
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <span className="text-4xl">📄</span>
            <div>
              <h1 className="text-3xl font-extrabold text-[#333333] dark:text-[#e9e9e7] tracking-tight">
                Documento Compartido
              </h1>
              <p className="text-xs text-[#828282] dark:text-[#9b9b9b] mt-1 font-mono">
                ID: {viewId}
              </p>
            </div>
          </div>

          <div className="border-t border-[#1F232914] dark:border-[#373737] pt-6 space-y-4 leading-relaxed text-sm text-[#333333] dark:text-[#e9e9e7]">
            <p>
              Este documento fue publicado y compartido públicamente desde <strong>WorkSabero</strong>.
            </p>
            <div className="p-4 bg-[#F7F8FC] dark:bg-[#202020] rounded-xl border border-[#1F232914] dark:border-[#373737] space-y-2 text-xs">
              <h4 className="font-bold text-[#113fa9] dark:text-[#5179d6]">Colaboración en tiempo real y privacidad total</h4>
              <p className="text-[#828282] dark:text-[#9b9b9b]">
                WorkSabero te permite crear notas, wikis, bases de datos y colaborar con tu equipo manteniendo el control de tus datos sobre PostgreSQL, MinIO y sincronización CRDT.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-[#1F232914] dark:border-[#373737] text-center text-xs text-[#828282] dark:text-[#9b9b9b]">
        Desarrollado con <span className="text-[#144ac7] font-semibold">WorkSabero</span> · Alternativa Open Source a Notion
      </footer>
    </div>
  );
}
