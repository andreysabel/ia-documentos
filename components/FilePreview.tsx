'use client';

import React, { useState } from 'react';
import { FileMetadata } from '@/lib/types';

interface FilePreviewProps {
  file: FileMetadata;
}

const getFileIcon = (mimeType: string): string => {
  if (mimeType.startsWith('image/')) return '🖼️';
  if (mimeType.includes('pdf')) return '📄';
  if (mimeType.includes('text')) return '📝';
  if (mimeType.includes('word') || mimeType.includes('document')) return '📋';
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return '📊';
  return '📎';
};

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

const formatDate = (date: Date): string => {
  const d = new Date(date);
  return d.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export function FilePreview({ file }: FilePreviewProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      const response = await fetch(`/api/files/${file.id}/download`);

      if (!response.ok) {
        throw new Error('Failed to get download link');
      }

      const { url } = await response.json();

      // Redirigir a URL firmada
      window.location.href = url;
    } catch (error) {
      console.error('Download error:', error);
      alert('Error al descargar el archivo');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
      {/* Preview Header */}
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 border-b border-gray-200 flex items-center justify-center h-32">
        <span className="text-5xl">{getFileIcon(file.mimeType)}</span>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {/* File Name */}
        <div>
          <h3 className="font-semibold text-gray-900 text-sm break-words line-clamp-2 hover:text-blue-600">
            {file.originalName}
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            {formatFileSize(file.sizeBytes)} • {file.extension.toUpperCase()}
          </p>
        </div>

        {/* Metadata Preview */}
        <div className="space-y-3">
          {/* Tags */}
          {file.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {file.tags.slice(0, 2).map((tag, idx) => (
                <span
                  key={idx}
                  className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded"
                >
                  {tag}
                </span>
              ))}
              {file.tags.length > 2 && (
                <span className="inline-block px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                  +{file.tags.length - 2}
                </span>
              )}
            </div>
          )}

          {/* Date */}
          <p className="text-xs text-gray-500">
            📅 {formatDate(file.createdAt)}
          </p>

          {/* Downloads */}
          <p className="text-xs text-gray-600">
            📥 {file.downloadCount} descarga{file.downloadCount !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Custom Metadata Summary */}
        {Object.keys(file.customMetadata).length > 0 && (
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-xs text-blue-600 hover:text-blue-700 font-medium"
          >
            {showDetails ? '▼ Ocultar detalles' : '► Mostrar detalles'}
          </button>
        )}

        {/* Details Expanded */}
        {showDetails && Object.keys(file.customMetadata).length > 0 && (
          <div className="bg-gray-50 rounded p-3 space-y-2 max-h-32 overflow-y-auto">
            {Object.entries(file.customMetadata).map(([key, value]) => (
              <div key={key} className="text-xs">
                <span className="font-medium text-gray-700">{key}:</span>
                <span className="text-gray-600 ml-2">{String(value)}</span>
              </div>
            ))}
          </div>
        )}

        {/* Hash Preview */}
        <div className="bg-gray-50 rounded p-2 border border-gray-200">
          <p className="text-xs font-mono text-gray-600 truncate" title={file.sha256Hash}>
            SHA-256: {file.sha256Hash.slice(0, 16)}...
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="border-t border-gray-200 p-4 flex gap-2">
        <button
          onClick={handleDownload}
          disabled={isDownloading}
          className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white text-sm font-medium rounded transition-colors"
        >
          {isDownloading ? '⏳ Descargando...' : '📥 Descargar'}
        </button>
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-900 text-sm font-medium rounded transition-colors"
          title="Ver detalles"
        >
          ℹ️
        </button>
      </div>
    </div>
  );
}
