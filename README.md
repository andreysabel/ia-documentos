# 📁 IA Documentos - Sistema de Gestión de Archivos

Sistema profesional para la gestión segura y eficiente de archivos con características avanzadas como búsqueda, de-duplicación, metadatos dinámicos y descargas seguras.

## ✨ Características

- 📤 **Upload Drag & Drop** - Interfaz moderna con cálculo SHA-256 en tiempo real
- 🔐 **De-duplicación Automática** - Evita subir el mismo archivo dos veces
- 🏷️ **Metadatos Dinámicos** - Tags + campos clave-valor personalizados
- 🔍 **Búsqueda Avanzada** - Filtrado por nombre, tags y metadatos
- 📥 **Descargas Seguras** - URLs firmadas con expiración (15 minutos)
- 📊 **Galería Responsiva** - Grid inteligente que se adapta a cualquier pantalla
- ⚡ **Streaming** - Upload sin escribir en disco temporal
- 🧪 **Tests Completos** - Unitarios con Jest + E2E con Playwright

## 🛠️ Stack Tecnológico

### Frontend
- **Next.js 16** - React framework moderno con App Router
- **TypeScript** - Type safety con strict mode
- **Tailwind CSS 4** - Estilos minimalistas y responsivos
- **React Context** - Estado global sin prop drilling

### Backend
- **MongoDB 6.3** - Base de datos NoSQL con índices
- **AWS S3 SDK** - Compatible con RustFS
- **Node.js** - Runtime JavaScript

### Testing
- **Jest** - Pruebas unitarias
- **Playwright** - Pruebas E2E multiplataforma
- **@testing-library** - Utilidades de testing

### Infrastructure
- **Docker** - Contenedores (RustFS, Mailhog)
- **RustFS** - Storage S3-compatible autohospedado

## 📋 Requisitos Previos

- Node.js 18+
- npm 9+
- MongoDB 6+ (local o Docker)
- Docker (para RustFS y Mailhog)

## 🚀 Instalación Rápida

### 1. Clonar y instalar
```bash
git clone <repository-url>
cd web-documents
npm install
```

### 2. Configurar variables de entorno
```bash
cp .env.local.example .env.local
```

Actualiza los valores en `.env.local` (MongoDB, AWS S3, etc.)

### 3. Iniciar servicios locales
```bash
# Terminal 1: MongoDB
mongod

# Terminal 2: RustFS (Docker)
docker run -d -p 9001:9001 --name rustfs <rustfs-image>

# Terminal 3: Desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

## 🧪 Testing

### Tests Unitarios
```bash
npm run test                # Ejecución única
npm run test:watch        # Modo watch
```

### Tests E2E
```bash
npm run test:e2e          # Headless
npm run test:e2e:ui       # Interfaz interactiva
```

## 📁 Estructura del Proyecto

```
web-documents/
├── app/
│   ├── api/              # Route handlers Next.js
│   ├── gallery/          # Página de galería
│   ├── layout.tsx        # Root layout con GlobalProvider
│   ├── page.tsx          # Home con upload
│   └── globals.css       # Estilos Tailwind
├── components/           # Componentes React (Client)
├── context/              # React Context (GlobalContext)
├── lib/                  # Utilidades (DB, S3, hash, validators)
├── models/               # Modelos de BD (MongoDB)
├── tests/                # Tests (unit + e2e)
├── public/               # Archivos estáticos
└── [Configs]             # TypeScript, Tailwind, Jest, Playwright
```

## 🔄 Flujos Principales

### Upload
1. Arrastra archivo → calcula SHA-256
2. Agrega tags y metadatos
3. Click "Subir" → POST /api/upload
4. Registra en MongoDB + sube a RustFS
5. Aparece en galería

### Búsqueda
1. Escribe nombre o selecciona tags
2. POST /api/files/search
3. Resultados con paginación

### Descarga
1. Click "Descargar" → GET /api/files/{id}/download
2. Recibe presigned URL (15 min)
3. Descarga directa desde RustFS

## 🔒 Seguridad

- ✅ Validación cliente + servidor
- ✅ URLs firmadas (no expone rutas directas)
- ✅ De-duplicación por SHA-256
- ✅ TypeScript strict
- ✅ CORS headers configurados
- ✅ Sanitización de entrada completa

## 📊 API Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/upload` | Subir archivo |
| GET | `/api/files` | Listar (paginado) |
| GET | `/api/files/{id}` | Obtener archivo |
| DELETE | `/api/files/{id}` | Eliminar archivo |
| POST | `/api/files/search` | Búsqueda avanzada |
| GET | `/api/files/{id}/download` | Presigned URL |

## 📖 Documentación Adicional

- **[AGENTS.md](./AGENTS.md)** - Reglas de arquitectura
- **[PROMPT.md](./PROMPT.md)** - Especificaciones funcionales
- **[UI_ARCHITECTURE.md](./UI_ARCHITECTURE.md)** - Diseño y flujos UI
- **[IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md)** - Guía de implementación

## 🤝 Contribución

1. Crea una rama: `git checkout -b feature/NuevaCaracteristica`
2. Commit: `git commit -m 'Add: Nueva característica'`
3. Push: `git push origin feature/NuevaCaracteristica`
4. Abre Pull Request

## 📞 Contacto

**Email:** aurdaneta@itelligent.es

---

**Última actualización:** 2026-06-03 | **Versión:** 1.0.0

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
