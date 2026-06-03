'use client';

import React, { useState, useEffect } from 'react';
import { useGlobal } from '@/context/GlobalContext';
import { FileMetadata } from '@/lib/types';
import { FilePreview } from './FilePreview';

interface FileGalleryProps {
  searchQuery?: string;
  selectedTags?: string[];
}

export function FileGallery({ searchQuery = '', selectedTags = [] }: FileGalleryProps) {
  const [galleryFiles, setGalleryFiles] = useState<FileMetadata[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [skip, setSkip] = useState(0);
  const { files } = useGlobal();

  useEffect(() => {
    fetchFiles();
  }, [searchQuery, selectedTags, skip]);

  const fetchFiles = async () => {
    setIsLoading(true);
    try {
      const endpoint = searchQuery || selectedTags.length > 0
        ? '/api/files/search'
        : '/api/files';

      const isSearching = searchQuery || selectedTags.length > 0;
      const response = await fetch(
        endpoint,
        {
          method: isSearching ? 'POST' : 'GET',
          ...(isSearching && {
            body: JSON.stringify({
              query: searchQuery,
              tags: selectedTags,
              limit: 12,
              skip,
            }),
            headers: { 'Content-Type': 'application/json' },
          }),
          ...(!isSearching && {
            headers: {
              'Content-Type': 'application/json',
            },
          }),
        }
      );

      if (!response.ok) throw new Error('Failed to fetch files');

      const data = await response.json();
      setGalleryFiles(data.files);
      setTotal(data.total);
      setHasMore(data.hasMore);
    } catch (error) {
      console.error('Error fetching files:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const combinedFiles = [...files, ...galleryFiles];
  const uniqueFiles = Array.from(
    new Map(combinedFiles.map(f => [f.id || (f as any)._id || Math.random().toString(), f])).values()
  );

  if (isLoading && galleryFiles.length === 0) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <div className="inline-block">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
          <p className="mt-3 text-gray-600">Cargando archivos...</p>
        </div>
      </div>
    );
  }

  if (uniqueFiles.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
        <div className="text-4xl mb-4">📁</div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          No hay archivos
        </h3>
        <p className="text-gray-600">
          {searchQuery || selectedTags.length > 0
            ? 'No se encontraron archivos que coincidan con los criterios de búsqueda.'
            : 'Comienza subiendo un archivo desde la página principal.'}
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Files Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {uniqueFiles.map(file => (
          <FilePreview key={file.id} file={file} />
        ))}
      </div>

      {/* Loading State */}
      {isLoading && galleryFiles.length > 0 && (
        <div className="text-center py-8">
          <div className="inline-block">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
        </div>
      )}

      {/* Load More */}
      {hasMore && (
        <div className="text-center">
          <button
            onClick={() => setSkip(skip + 12)}
            disabled={isLoading}
            className="px-6 py-2 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 text-gray-900 rounded-lg font-medium transition-colors"
          >
            {isLoading ? 'Cargando...' : 'Cargar más'}
          </button>
        </div>
      )}

      {/* Total Count */}
      <div className="mt-8 pt-4 border-t border-gray-200 text-center text-sm text-gray-600">
        <p>Total: {total} archivo{total !== 1 ? 's' : ''}</p>
      </div>
    </div>
  );
}
