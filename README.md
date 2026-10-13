# ⚡ AppFlowy Frontend (Next.js 14 & Clean Architecture)

> **Reescritura completa, modular y orientada a Clean Architecture del frontend de AppFlowy Web en Next.js (App Router), con 100% de fidelidad al diseño, colores y tokens oficiales de AppFlowy. Integra sincronización colaborativa CRDT Yjs en tiempo real vía WebSockets, vistas de documentos, tableros Kanban, tablas Grid, Asistente con IA, Consola de Administración completa y conexión interoperable al backend en NestJS.**

![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-5.0-brown?style=for-the-badge)
![Yjs CRDT](https://img.shields.io/badge/Yjs-CRDT_Sync-FF6B6B?style=for-the-badge)
![Clean Architecture](https://img.shields.io/badge/Architecture-Clean_Architecture-4A90E2?style=for-the-badge)

---

## 📑 Tabla de Contenidos
1. [Visión General del Proyecto](#-visión-general-del-proyecto)
2. [Principios de Clean Architecture](#-principios-de-clean-architecture)
3. [Sistema de Diseño y Tokens de AppFlowy](#-sistema-de-diseño-y-tokens-de-appflowy)
4. [Módulos y Rutas de la Aplicación](#-módulos-y-rutas-de-la-aplicación)
5. [Estructura del Repositorio](#-estructura-del-repositorio)
6. [Variables de Entorno](#-variables-de-entorno)
7. [Instalación y Puesta en Marcha](#-instalación-y-puesta-en-marcha)
8. [Integración con Backend NestJS y Servicios](#-integración-con-backend-nestjs-y-servicios)
9. [Buenas Prácticas y Calidad de Código](#-buenas-prácticas-y-calidad-de-código)

---

## 🎯 Visión General del Proyecto

Este frontend sustituye por completo la implementación monolítica anterior en Vite, modernizándola bajo el **App Router de Next.js 14** y estructurándola con **Clean Architecture**. Permite gestionar documentos de texto enriquecido, bases de datos visuales, notas rápidas y tareas en equipo con soberanía absoluta sobre los datos y privacidad total.

### Aspectos Destacados
* **Desacoplamiento Absoluto:** Las reglas de negocio y entidades de dominio no dependen de React, Next.js ni librerías de UI externas.
* **Colaboración en Tiempo Real:** Motor de documentos basado en **Yjs CRDT** con persistencia binaria incremental sobre WebSockets (`/ws/v2`) y HTTP.
* **Consola de Administración Completa:** Gestión de usuarios, métricas de hardware/servidor, monitoreo de workspaces y federación de identidad SSO (SAML 2.0 y OIDC).
* **Fidelidad Visual Milimétrica:** Paleta de colores oficial de AppFlowy (`#00bcf0`, `#F7F8FC`, `#232b38`), hojas de variables CSS semánticas, logotipo oficial y modo oscuro/claro dinámico.

---

## 🏛 Principios de Clean Architecture

El proyecto implementa una arquitectura en 4 capas concéntricas con regla de dependencia unidireccional (hacia adentro):

```
       ┌─────────────────────────────────────────────────────┐
       │   Capa 4: Presentation & App Router (UI / Next.js)  │
       │   ┌─────────────────────────────────────────────┐   │
       │   │    Capa 3: Infrastructure (HTTP, WS, DI)     │   │
       │   │   ┌─────────────────────────────────────┐   │   │
       │   │   │    Capa 2: Application (Use Cases)  │   │   │
       │   │   │   ┌─────────────────────────────┐   │   │   │
       │   │   │   │    Capa 1: Domain (Core)    │   │   │   │
       │   │   │   └─────────────────────────────┘   │   │   │
       │   │   └─────────────────────────────────────┘   │   │
       │   └─────────────────────────────────────────────┘   │
       └─────────────────────────────────────────────────────┘
```

### Capa 1: Dominio (`src/domain/`)
* **Propósito:** Contiene la lógica y modelos esenciales del negocio. Es TypeScript puro sin dependencias de librerías externas o frameworks.
* **Entidades (`src/domain/entities/`):** Modelos como `User`, `Workspace`, `View`, `CollabDocument`, `Chat`, `QuickNote` y `AdminStats`.
* **Value Objects (`src/domain/value-objects/`):** Conceptos inmutables como `ViewLayout` (`Document = 0`, `Grid = 1`, `Board = 2`, `Calendar = 3`).
* **Contratos de Repositorios (`src/domain/repositories/`):** Interfaces que dictan qué operaciones de persistencia son requeridas (ej: `IAuthRepository`, `IWorkspaceRepository`, `IAdminRepository`), sin conocer cómo se implementan.

### Capa 2: Aplicación (`src/application/`)
* **Propósito:** Implementa los casos de uso del sistema coordinando las entidades del dominio con los repositorios.
* **Casos de Uso (`src/application/use-cases/`):** `AuthUseCases`, `WorkspaceUseCases`, `ViewUseCases`, `CollabUseCases`, `ChatUseCases`, `SearchUseCases`, `QuickNoteUseCases` y `AdminUseCases`.

### Capa 3: Infraestructura (`src/infrastructure/`)
* **Propósito:** Implementa los contratos definidos por el dominio conectándose a fuentes externas (APIs REST, WebSockets, Storage).
* **Cliente HTTP (`src/infrastructure/http/api-client.ts`):** Instancia configurada de Axios que adjunta automáticamente el token Bearer JWT y desempaqueta el sobre canónico de AppFlowy `{ code: 0, message: "Ok", data: ... }`.
* **Almacenamiento de Tokens (`src/infrastructure/storage/token-storage.ts`):** Gestión segura de tokens en `localStorage` y cookies para autenticación persistente.
* **Implementaciones de Repositorios (`src/infrastructure/repositories/`):** Adaptadores HTTP reales (`HttpAuthRepository`, `HttpWorkspaceRepository`, `HttpCollabRepository`, `HttpAdminRepository`, etc.).
* **Contenedor DI (`src/infrastructure/container.ts`):** Singleton de Inyección de Dependencias que instancia y suministra los casos de uso ya configurados.

### Capa 4: Presentación y Next.js (`src/presentation/` & `src/app/`)
* **Stores Reactivos (`src/presentation/stores/`):** Estado global gestionado con Zustand (`useAuthStore`, `useWorkspaceStore`, `useViewStore`, `useUiStore`).
* **Componentes UI (`src/presentation/components/`):** Componentes visuales desacoplados (Sidebar, Header, DocumentEditor, KanbanBoard, GridTable, Modales, Admin).
* **Next.js App Router (`src/app/`):** Enrutamiento declarativo con Server y Client Components optimizados para SEO y rendimiento.

---

## 🎨 Sistema de Diseño y Tokens de AppFlowy

Para asegurar que la apariencia coincida exactamente con la versión original de AppFlowy Web:

### 1. Paleta de Colores Oficial
* **Cyan Brand Primario:** `#00bcf0` (`--fill-default`, `--content-blue-400`, `brand-500`).
* **Estados Hover y Activo:** `#009fd1` (`--content-blue-600`), `#0079a5` (`--content-blue-700`), `#e0f8ff` (`--fill-active`).
* **Fondos y Superficies:**
  * **Modo Claro:** `--bg-base: #F7F8FC` (Sidebar, modales y barras de herramientas) y `--bg-body: #ffffff`.
  * **Modo Oscuro:** `--bg-base: #232b38` (Sidebar y tarjetas) y `--bg-body: #1a202c` (cuerpo de la app).
* **Bordes y Divisores:** `--line-divider: rgba(31, 35, 41, 0.08)`, `--line-border: #bdbdbd`, y en oscuro `#384967` / `#59647a`.
* **Tipografía:** `--text-title: #333333`, `--text-caption: #828282`, `--text-primary: #21232a` y en modo oscuro `#e2e9f2`.

### 2. Estructura de Estilos (`src/styles/`)
* **Tokens (`src/styles/tokens/`):** Configuración exportada para Tailwind (`colors.cjs`, `new-colors.cjs`, `box-shadow.cjs`).
* **Variables Semánticas (`src/styles/variables/`):**
  * `light.variables.css` & `dark.variables.css`: Variables base para modo claro y oscuro.
  * `semantic.light.css` & `semantic.dark.css`: Tokens semánticos de interacción, estado y contrastes.
* **Soporte Dinámico de Tema:** Alternador integrado en la cabecera que conmuta la clase `.dark` y el atributo `data-dark-mode="true"` de forma reactiva.

### 3. Recursos y Assets Oficiales (`public/`)
* **Logotipo y Favicon:** Vectorial oficial [`/appflowy.svg`](public/appflowy.svg) e ícono [`/appflowy.ico`](public/appflowy.ico).
* **Íconos Oficiales:** Catálogo completo en [`public/af_icons/`](public/af_icons/).
* **Portadas de Documento:** Colección oficial en [`public/covers/`](public/covers/).

---

## 🧭 Módulos y Rutas de la Aplicación

El proyecto compila **12 rutas estáticas y dinámicas** conectadas al backend en NestJS:

| Ruta | Componente / Funcionalidad | Conexión Backend |
|---|---|---|
| **`/`** | Redirección inteligente al workspace activo o al login | Evaluado en cliente |
| **`/login`** | Iniciar sesión (Contraseña / Magic Link) con diseño original | `POST /gotrue/token` |
| **`/signup`** | Registro de nuevas cuentas de usuario | `POST /gotrue/signup` |
| **`/recover`** | Solicitud de enlace para restablecer contraseña | `POST /gotrue/recover` |
| **`/app`** | Redirige al primer espacio de trabajo disponible | `GET /api/workspace` |
| **`/app/[workspaceId]`** | Dashboard del espacio de trabajo con accesos directos | `GET /api/workspace/:id` |
| **`/app/[workspaceId]/[viewId]`** | Editor de Docs (Yjs CRDT), Tablero Kanban y Tabla Grid | `GET/POST /api/workspace/:id/collab/*` |
| **`/app/[workspaceId]/trash`** | Papelera de reciclaje con restauración de documentos | `GET/PUT /api/workspace/:id/page-view/trash` |
| **`/app/[workspaceId]/quick-notes`** | Gestión y edición de notas rápidas | `GET/POST /api/workspace/:id/quick-note/*` |
| **`/admin`** | **Consola Admin:** Métricas de servidor, hardware y almacenamiento | `GET /api/admin/stats` |
| **`/admin/users`** | **Consola Admin:** Gestión de usuarios y generador de Magic Links | `GET/POST/DELETE /api/admin/users/*` |
| **`/admin/workspaces`** | **Consola Admin:** Monitoreo global de workspaces | `GET /api/admin/workspaces` |
| **`/admin/sso`** | **Consola Admin:** Configuración de federación SAML 2.0 / OIDC | `GET/POST/DELETE /api/admin/sso/*` |
| **`/invite/[code]`** | Aceptar invitación y unirse a un espacio colaborativo | `GET/POST /api/workspace/invite` |
| **`/share/[viewId]`** | Visualizador público de documentos de solo lectura | `GET /api/workspace/:id/publish` |

---

## 📂 Estructura del Repositorio

```text
appflowy-frontend-next/
├── public/                         # Assets estáticos oficiales (SVG, ico, af_icons, covers)
├── src/
│   ├── domain/                     # CAPA 1: Dominio Puro
│   │   ├── entities/               # user, workspace, view, collab, chat, quick-note, admin
│   │   ├── value-objects/          # view-layout
│   │   └── repositories/           # Contratos de interfaces
│   │
│   ├── application/                # CAPA 2: Casos de Uso
│   │   └── use-cases/              # auth, workspace, view, collab, chat, search, quick-note, admin
│   │
│   ├── infrastructure/             # CAPA 3: Adaptadores
│   │   ├── http/                   # apiClient con Axios y unwrapper del sobre canónico
│   │   ├── storage/                # tokenStorage para persistencia
│   │   ├── repositories/           # Implementaciones HTTP y WebSocket (/ws/v2)
│   │   └── container.ts            # Contenedor DI Singleton
│   │
│   ├── presentation/               # CAPA 4: Componentes UI y Estado
│   │   ├── stores/                 # useAuthStore, useWorkspaceStore, useViewStore, useUiStore
│   │   └── components/
│   │       ├── ui/                 # button, input, modal, avatar
│   │       ├── sidebar/            # Sidebar, PageTreeItem recursivo
│   │       ├── header/             # Header, breadcrumbs, toggle dark mode
│   │       ├── editor/             # DocumentEditor con bloques y Yjs CRDT
│   │       ├── database/           # KanbanBoard y GridTable
│   │       ├── chat-ai/            # AiChatPanel deslizable
│   │       ├── search/             # SearchModal con atajo ⌘K / Ctrl+K
│   │       ├── quick-notes/        # QuickNotesModal flotante
│   │       └── admin/              # AdminSidebar, AdminHeader, AdminStatsCards, AdminUsersTable
│   │
│   ├── styles/                     # Variables CSS y Tokens de Diseño
│   │   ├── tokens/                 # colors.cjs, new-colors.cjs, box-shadow.cjs
│   │   └── variables/              # light.variables, dark.variables, semantic.*
│   │
│   └── app/                        # Next.js 14 App Router
│       ├── (auth)/                 # /login, /signup, /recover
│       ├── (dashboard)/            # /app shell con Sidebar y Header
│       ├── admin/                  # /admin, /admin/users, /admin/workspaces, /admin/sso
│       ├── invite/                 # /invite/[code]
│       ├── share/                  # /share/[viewId]
│       ├── globals.css             # Importación de tokens y mapeo CSS
│       └── layout.tsx              # Root Layout
│
├── tailwind.config.ts              # Configuración Tailwind consumiendo tokens de src/styles/
├── tsconfig.json                   # Configuración estricta de TypeScript
├── package.json                    # Dependencias y scripts
└── .env.local                      # Variables de entorno locales
```

---

## ⚙️ Variables de Entorno

Configuradas en `.env.local`:

```env
# URL base de la API del backend en NestJS
NEXT_PUBLIC_API_URL=http://localhost:3001

# URL para el servidor WebSocket de sincronización colaborativa Yjs
NEXT_PUBLIC_WS_URL=ws://localhost:3001/ws/v2
```

---

## 🚀 Instalación y Puesta en Marcha

### Prerrequisitos
* **Node.js:** v20.x o superior
* **pnpm:** v9.x o v10.x (o `npm` / `yarn`)
* **Backend:** `appflowy-backend-nest` activo en `http://localhost:3001`

### Pasos
```bash
# 1. Clonar y situarse en el directorio
cd appflowy-frontend-next

# 2. Instalar dependencias
pnpm install

# 3. Compilar para producción (validación de tipado y optimización de rutas)
pnpm run build

# 4. Iniciar el servidor de producción
pnpm start
```
La aplicación estará disponible de inmediato en **[http://localhost:3000](http://localhost:3000)**.

### Modo Desarrollo
```bash
pnpm dev
```

---

## 🔗 Integración con Backend NestJS y Servicios

| Componente | Dirección / Puerto | Protocolo | Función |
|---|---|---|---|
| **API Backend** | `http://localhost:3001` | HTTP / REST | 81 endpoints para GoTrue, Workspaces, Páginas, Admin y Storage |
| **Swagger UI** | `http://localhost:3001/api/docs` | OpenAPI 3.0 | Documentación interactiva y prueba directa de endpoints |
| **Colaboración Realtime** | `ws://localhost:3001/ws/v2` | WebSocket | Sincronización bidireccional de documentos Yjs |
| **PostgreSQL** | `localhost:5432` | TCP / SQL | Base de datos principal con extensión `pgvector` habilitada |
| **MinIO S3** | `http://localhost:9000` | S3 API | Almacenamiento de archivos adjuntos, imágenes y blobs |

---

## ✨ Buenas Prácticas y Calidad de Código

1. **Higiene del Directorio Raíz:** Los archivos de tokens de Tailwind se centralizaron en `src/styles/tokens/`, eliminando carpetas innecesarias en la raíz.
2. **Tipado Estricto de TypeScript:** Todo el dominio, repositorios y casos de uso cuentan con tipado explícito, minimizando el uso de `any`.
3. **Inmutabilidad y State Management:** Manejo de estado predecible a través de stores atómicos de Zustand con selectores optimizados.
4. **Optimización de Rendimiento:** Carga diferida y empaquetado optimizado en chunks gracias al compilador de Next.js.
