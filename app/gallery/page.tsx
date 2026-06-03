'use client';

import { useState } from 'react';
import { FileGallery } from '@/components/FileGallery';
import { SearchFilters } from '@/components/SearchFilters';

export default function GalleryPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = (query: string, tags: string[]) => {
    setSearchQuery(query);
    setSelectedTags(tags);
    setIsSearching(true);
    setTimeout(() => setIsSearching(false), 100);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="mb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-3">
          Galería de Archivos
        </h1>
        <p className="text-gray-600">
          Busca, filtra y descarga tus archivos de forma segura.
        </p>
      </div>

      {/* Layout: Sidebar + Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar with Filters */}
        <aside className="lg:col-span-1">
          <div className="sticky top-6 bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">
              Buscar y Filtrar
            </h2>
            <SearchFilters
              onSearch={handleSearch}
              isLoading={isSearching}
            />
          </div>
        </aside>

        {/* Gallery */}
        <div className="lg:col-span-3">
          {/* Active Filters Summary */}
          {(searchQuery || selectedTags.length > 0) && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-900">
                <span className="font-medium">Filtrando:</span>
                {searchQuery && ` búsqueda por "${searchQuery}"`}
                {searchQuery && selectedTags.length > 0 && ' • '}
                {selectedTags.length > 0 && `tags: ${selectedTags.join(', ')}`}
              </p>
            </div>
          )}

          {/* Files Grid */}
          <FileGallery
            searchQuery={searchQuery}
            selectedTags={selectedTags}
          />
        </div>
      </div>

      {/* Help Section */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h3 className="text-sm font-semibold text-green-900 mb-3">
            💡 Consejos de Búsqueda
          </h3>
          <ul className="space-y-2 text-sm text-green-800">
            <li>• Usa palabras clave del nombre del archivo</li>
            <li>• Filtra por uno o más tags simultáneamente</li>
            <li>• Los filtros se aplican instantáneamente</li>
            <li>• Puedes combinar búsqueda de texto con tags</li>
          </ul>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
          <h3 className="text-sm font-semibold text-purple-900 mb-3">
            🔒 Seguridad de Descargas
          </h3>
          <ul className="space-y-2 text-sm text-purple-800">
            <li>• Todas las descargas usan URLs firmadas</li>
            <li>• Válidas por 15 minutos desde la solicitud</li>
            <li>• No se exponen rutas directas al almacenamiento</li>
            <li>• Se registra cada descarga de archivo</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
