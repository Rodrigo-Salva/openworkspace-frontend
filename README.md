# ⚡ AppFlowy Frontend (Next.js & Clean Architecture)

> **Reescritura completa y modular del frontend de AppFlowy Web en Next.js (App Router) implementando una Clean Architecture estricta y desacoplada, con sincronización CRDT Yjs en tiempo real vía WebSockets, vistas dinámicas (Documento, Kanban, Grid) y asistente de IA integrado, conectado directamente al backend en NestJS.**

![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-5.0-brown?style=for-the-badge)
![Yjs CRDT](https://img.shields.io/badge/Yjs-CRDT_Sync-FF6B6B?style=for-the-badge)

---

## 🏛 Arquitectura Limpia (Clean Architecture)

El proyecto está diseñado bajo 4 capas concéntricas con estricta regla de dependencias unidireccional:

```text
src/
├── domain/                         # CAPA 1: Dominio Puro
│   ├── entities/                   # User, Workspace, View, CollabDocument, QuickNote, Chat
│   ├── value-objects/              # ViewLayout (Document=0, Grid=1, Board=2, Calendar=3)
│   └── repositories/               # Interfaces de repositorios abstractas
│
├── application/                    # CAPA 2: Casos de Uso
│   └── use-cases/                  # AuthUseCases, WorkspaceUseCases, ViewUseCases,
│                                   # CollabUseCases, ChatUseCases, SearchUseCases, QuickNoteUseCases
│
├── infrastructure/                 # CAPA 3: Adaptadores
│   ├── http/                       # ApiClient con Axios, Bearer tokens y envelope canónico
│   ├── storage/                    # TokenStorage para localStorage y Cookies
│   ├── repositories/               # Implementaciones HTTP y WebSocket (/ws/v2)
│   └── container.ts                # Inyección de Dependencias (DI Container)
│
├── presentation/                   # CAPA 4: UI & Estado
│   ├── stores/                     # useAuthStore, useWorkspaceStore, useViewStore, useUiStore (Zustand)
│   └── components/
│       ├── ui/                     # Button, Input, Modal, Avatar, Spinner
│       ├── sidebar/                # Sidebar interactivo, Workspace Switcher, PageTreeItem recursivo
│       ├── header/                 # Breadcrumbs, búsqueda rápida, toggle IA
│       ├── editor/                 # DocumentEditor colaborativo por bloques con Yjs CRDT
│       ├── database/               # KanbanBoard (columnas de estado) y GridTable (hoja de cálculo)
│       ├── chat-ai/                # AiChatPanel deslizable conectado a IA
│       ├── search/                 # SearchModal modal global con atajo ⌘K
│       └── quick-notes/            # QuickNotesModal para notas rápidas
│
└── app/                            # CAPA 4: Next.js App Router
    ├── layout.tsx                  # Root layout
    ├── page.tsx                    # Redirección inteligente
    ├── (auth)/                     # /login, /signup, /recover
    └── (dashboard)/                # /app, /app/[workspaceId], /app/[workspaceId]/[viewId], /trash
```

---

## 🚀 Instalación y Puesta en Marcha

### Prerrequisitos
* Node.js v20+
* pnpm 10+
* Backend NestJS corriendo en `http://localhost:3001`

### Ejecución
```bash
# 1. Instalar dependencias
pnpm install

# 2. Compilar para producción
pnpm run build

# 3. Iniciar el servidor
pnpm start   # http://localhost:3000
```
