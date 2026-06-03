# Estructura del Proyecto: File Management System

```
web-documents/
├── app/
│   ├── api/
│   │   ├── upload/
│   │   │   └── route.ts              # POST - Subida de archivos con streaming
│   │   ├── files/
│   │   │   ├── route.ts              # GET - Listar archivos con filtros
│   │   │   ├── [id]/
│   │   │   │   ├── route.ts          # GET/DELETE archivo específico
│   │   │   │   └── download/
│   │   │   │       └── route.ts      # GET - Generar presigned URL
│   │   │   └── search/
│   │   │       └── route.ts          # POST - Búsqueda avanzada
│   │   └── health/
│   │       └── route.ts              # GET - Health check
│   ├── page.tsx                      # Home - Drag & Drop Upload
│   ├── gallery/
│   │   └── page.tsx                  # Galería con búsqueda y filtros
│   ├── layout.tsx                    # Root layout
│   └── globals.css                   # Estilos globales
├── lib/
│   ├── db.ts                         # MongoDB singleton connection
│   ├── s3.ts                         # AWS S3 client singleton (RustFS)
│   ├── types.ts                      # TypeScript interfaces
│   ├── hash.ts                       # Funciones SHA-256
│   ├── validators.ts                 # Validaciones de entrada
│   └── s3-utils.ts                   # Utilidades de S3 (presigned URLs)
├── components/
│   ├── UploadArea.tsx                # Drag & Drop upload (Client)
│   ├── MetadataForm.tsx              # Panel de metadatos dinámicos (Client)
│   ├── FileGallery.tsx               # Galería de archivos (Client)
│   ├── SearchFilters.tsx             # Búsqueda y filtros (Client)
│   ├── ProgressBar.tsx               # Barra de progreso (Client)
│   └── FilePreview.tsx               # Previsualización (Client)
├── context/
│   └── GlobalContext.tsx             # Global state management
├── models/
│   └── File.ts                       # Mongoose File model
├── public/                           # Archivos estáticos
├── .env.local                        # Variables de entorno
├── .gitignore
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── next.config.js
├── jest.config.js                    # Configuración Jest
├── playwright.config.ts              # Configuración Playwright
└── AGENTS.md                         # Reglas de arquitectura
```

## Notas de Arquitectura

### Flujo de Subida
1. Cliente arrastra archivos → UploadArea calcula hash SHA-256 en memoria
2. Valida metadatos → MetadataForm
3. POST a `/api/upload` con FormData (archivo + metadata)
4. Backend: verifica hash en MongoDB, si existe devuelve error
5. Si no existe: stream a RustFS + registra en MongoDB
6. Retorna metadata del archivo

### Flujo de Búsqueda
1. Usuario usa SearchFilters con nombre, tags, key-value
2. POST a `/api/files/search` con criterios
3. MongoDB query con agregación flexibles
4. Retorna resultados paginados

### Descarga Segura
1. Cliente solicita presigned URL via `/api/files/[id]/download`
2. Backend genera URL firmada con expiración 15 min
3. Cliente redirige para descargar

### Estado Global
- GlobalContext almacena:
  - Usuario (si hay autenticación futura)
  - Filtros activos
  - Galería (lista de archivos cargados)
  - Estado de upload (en progreso, errores)
