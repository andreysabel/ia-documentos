# 🎨 Arquitectura UI - Sistema de Gestión de Archivos

## Página Home (`/`)

### Componentes
- **UploadArea** - Zona de arrastre con cálculo SHA-256 en tiempo real
- **MetadataForm** - Formulario para agregar tags y metadatos
- **ProgressBar** - Barras de progreso por archivo

### Flujo
1. Usuario arrastra archivo → UploadArea calcula SHA-256
2. Se muestra el archivo seleccionado con hash
3. MetadataForm aparece para agregar tags y metadatos
4. Al hacer clic "Subir Archivo":
   - Validación en cliente
   - POST a `/api/upload` con FormData
   - Progreso en tiempo real
   - Si existe duplicado (409) → Mostrar error
   - Si éxito → Agregar a GlobalContext + mostrar success
   - Limpiar formulario

### Diseño
- Light background con dark text
- Grid 3 columnas en desktop (2 upload + 1 info)
- Panel de información con steps
- Responsive: 1 columna en mobile

---

## Página Galería (`/gallery`)

### Layout
```
┌─────────────────────────────────────────┐
│            Header + Nav                   │
├──────────────────┬──────────────────────┤
│                  │                      │
│  SearchFilters   │   FileGallery        │
│  (Sidebar)       │   (Grid 3x cols)     │
│                  │                      │
│                  │   - FilePreview x N  │
│                  │   - Load More button │
│                  │   - Total count      │
│                  │                      │
└──────────────────┴──────────────────────┘
```

### Componentes

#### SearchFilters (Sidebar)
**Funcionalidad:**
- Búsqueda por nombre con debounce
- Selector de tags con autocompletar
- Sugerencias de tags disponibles
- Botón para limpiar filtros
- Resumen de filtros activos

**API Calls:**
- Fetch initial tags → `/api/files/search` (limit: 0)
- Search → POST `/api/files/search` con query, tags, limit, skip

#### FileGallery (Main Content)
**Funcionalidad:**
- Grid responsive de archivos
- Paginación con "Load More"
- Loading states
- Empty state cuando no hay archivos
- Deduplicación de archivos (locales + servidor)
- Total count

**API Calls:**
- Initial load → GET `/api/files?limit=12&skip=0`
- Search → POST `/api/files/search`
- Load more → incremente skip

#### FilePreview (Card Component)
**Funcionalidad:**
- Icon por MIME type (🖼️ imágenes, 📄 PDF, 📝 texto)
- Nombre + tamaño + extensión
- Tags (máx 2) con +N indicator
- Fecha de creación
- Contador de descargas
- Detalles expandibles (custom metadata)
- SHA-256 preview

**Actions:**
- Botón Descargar → GET `/api/files/{id}/download`
  - Obtiene presigned URL
  - Redirige a URL firmada (15 min expiration)
  - Incrementa contador de downloads
- Botón Info → Expande detalles

**Diseño:**
- Card con gradient header (azul)
- Responsive: 1 col mobile, 2 col tablet, 3 col desktop
- Hover effect (shadow)

---

## GlobalContext - Estado Global

```typescript
{
  // Archivos
  files: FileMetadata[]
  addFile: (file) => void
  removeFile: (id) => void
  setFiles: (files) => void

  // Upload Progress
  uploadProgress: Map<string, number> // nombre → porcentaje
  setUploadProgress: (key, progress) => void
  clearUploadProgress: (key?) => void

  // Filtros
  searchQuery: string
  setSearchQuery: (query) => void
  selectedTags: string[]
  setSelectedTags: (tags) => void

  // UI
  isLoading: boolean
  error: string | null
  
  // Metadatos en Draft
  draftMetadata: Record<string, any>
  draftTags: string[]
}
```

**Ventajas:**
- ✅ Sin prop drilling
- ✅ Compartir estado entre página home y galería
- ✅ Persistir uploads recientes sin reload
- ✅ Compartir filtros entre componentes

---

## Flujos de Datos

### Upload Flow
```
Home Page
  ↓
UploadArea (selecciona archivo + calcula hash)
  ↓
MetadataForm (agrega tags/metadata)
  ↓
POST /api/upload
  ↓
Backend valida + registra en MongoDB + sube a RustFS
  ↓
Respuesta exitosa
  ↓
GlobalContext.addFile()
  ↓
FilePreview se renderiza en Home + disponible en Gallery
```

### Search Flow
```
Gallery Page
  ↓
SearchFilters (usuario escribe/selecciona)
  ↓
handleSearch(query, tags)
  ↓
POST /api/files/search {query, tags, limit: 12, skip}
  ↓
FileGallery recibe datos
  ↓
Grid de FilePreview renderizado
```

### Download Flow
```
FilePreview (usuario hace clic)
  ↓
GET /api/files/{id}/download
  ↓
Backend genera presigned URL (15 min)
  ↓
Redirige window.location.href = url
  ↓
RustFS sirve el archivo directamente
```

---

## Design System

### Colores
- **Background**: #ffffff (blanco)
- **Text**: #111827 (gris-900 - texto oscuro)
- **Primary**: #2563eb (azul-600)
- **Hover Primary**: #1d4ed8 (azul-700)
- **Border**: #e5e7eb (gris-200)
- **Secondary BG**: #f3f4f6 (gris-50)

### Espaciado
- Container max-width: 80rem (1280px)
- Padding horizontal: px-4 (mobile), px-6 (tablet), px-8 (desktop)
- Padding vertical: py-12 (sections), py-6 (headers)
- Gap: gap-6 (grid), gap-8 (layout)

### Tipografía
- Titles: font-bold, text-3xl (h1), text-2xl (h2)
- Labels: font-medium, text-sm (label importante)
- Body: font-normal, text-base (contenido)
- Small: text-xs (metadata, timestamps)

### Componentes Reutilizables
- **Buttons**: bg-blue-600 + hover:bg-blue-700 + disabled:bg-gray-300
- **Inputs**: border border-gray-300 + focus:ring-2 focus:ring-blue-500
- **Cards**: border border-gray-200 + rounded-lg + hover:shadow-md
- **Tags**: px-3 py-1 + bg-blue-100 + text-blue-700 + rounded-full

### Responsive Breakpoints
- Mobile: < 768px (1 columna)
- Tablet: 768px-1024px (2 columnas)
- Desktop: > 1024px (3+ columnas)

---

## Accessibility & UX

### Teclado
- ✅ Tab navigation en todos los inputs
- ✅ Enter para submit
- ✅ Escape para limpiar (futura)
- ✅ Focus visible en todos los botones

### Validación
- Cliente: validateUploadRequest antes de enviar
- Servidor: Validación completa en cada endpoint
- Errores mostrados en alert rojo
- Success message en alert verde

### Feedback
- Loading states en botones
- Progress bars para uploads
- Loading spinner en galería
- Empty states informativos
- Disabled states claros

---

## Optimizaciones Implementadas

### Performance
- ✅ FileGallery deduplicación (local + servidor)
- ✅ Paginación (12 items por página)
- ✅ Lazy load de tags
- ✅ Memoización de componentes (Future)

### UX
- ✅ Cálculo SHA-256 asincrónico (no bloquea UI)
- ✅ Progreso de upload en tiempo real
- ✅ Mensajes de error descriptivos
- ✅ Búsqueda instantánea (sin click)

### Seguridad
- ✅ Validación en cliente + servidor
- ✅ Presigned URLs (no exponen rutas directas)
- ✅ CORS headers en API routes
- ✅ Content-Type validation

---

## Próximos Pasos

1. Crear `tailwind.config.js`
2. Crear `tsconfig.json`
3. Ejecutar `npm install`
4. Testear en navegador con `npm run dev`
5. Crear tests con Playwright
6. Crear tests unitarios con Jest
