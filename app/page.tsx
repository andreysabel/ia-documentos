'use client';

import { useState } from 'react';
import { useGlobal } from '@/context/GlobalContext';
import { UploadArea } from '@/components/UploadArea';
import { MetadataForm } from '@/components/MetadataForm';
import { validateUploadRequest } from '@/lib/validators';

export default function HomePage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileHash, setFileHash] = useState<string | null>(null);
  const { setUploadProgress, clearUploadProgress, addFile, error, setError, isLoading, setIsLoading } = useGlobal();

  const handleFileSelected = (file: File, hash: string) => {
    setSelectedFile(file);
    setFileHash(hash);
    setError(null);
  };

  const handleMetadataSubmit = async (tags: string[], metadata: Record<string, string | number | boolean>) => {
    if (!selectedFile || !fileHash) return;

    setIsLoading(true);
    const progressKey = selectedFile.name;

    try {
      // Validar
      const validation = validateUploadRequest(
        selectedFile.type,
        selectedFile.size,
        selectedFile.name,
        tags,
        metadata
      );

      if (!validation.valid) {
        setError(validation.error || 'Validación fallida');
        setIsLoading(false);
        return;
      }

      // Preparar FormData
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('tags', JSON.stringify(tags));
      formData.append('metadata', JSON.stringify(metadata));

      // Simular progreso de upload (en real se haría con XMLHttpRequest)
      setUploadProgress(progressKey, 30);

      // Subir a servidor
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      setUploadProgress(progressKey, 70);

      if (!response.ok) {
        const errorData = await response.json();

        if (response.status === 409) {
          setError(`${errorData.error} - Este archivo ya existe en el sistema.`);
        } else {
          setError(errorData.error || 'Error al subir el archivo');
        }
        setIsLoading(false);
        clearUploadProgress(progressKey);
        return;
      }

      const result = await response.json();
      setUploadProgress(progressKey, 100);

      // Agregar a galería global
      addFile(result.data);
      setError(null);

      // Limpiar después de 1 segundo
      setTimeout(() => {
        setSelectedFile(null);
        setFileHash(null);
        clearUploadProgress(progressKey);
      }, 1000);
    } catch (err) {
      console.error('Upload error:', err);
      setError('Error durante la subida del archivo');
      clearUploadProgress(progressKey);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">
          Subir Nuevo Archivo
        </h2>
        <p className="text-gray-600">
          Arrastra un archivo aquí o haz clic para seleccionarlo. Luego agrega tags y metadatos antes de subir.
        </p>
      </div>

      {/* Upload Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload Section */}
        <div className="lg:col-span-2">
          <UploadArea onFileSelected={handleFileSelected} />
        </div>

        {/* Info Panel */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-sm font-semibold text-blue-900 mb-4">
            Información
          </h3>
          <ul className="space-y-3 text-sm text-blue-800">
            <li className="flex gap-3">
              <span className="text-blue-600 font-bold">1.</span>
              <span>Selecciona un archivo</span>
            </li>
            <li className="flex gap-3">
              <span className="text-blue-600 font-bold">2.</span>
              <span>Se calcula automáticamente el SHA-256</span>
            </li>
            <li className="flex gap-3">
              <span className="text-blue-600 font-bold">3.</span>
              <span>Agrega tags y metadatos</span>
            </li>
            <li className="flex gap-3">
              <span className="text-blue-600 font-bold">4.</span>
              <span>Haz clic en "Subir Archivo"</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Metadata Form */}
      {selectedFile && (
        <div className="bg-white border border-gray-200 rounded-lg p-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">
            Metadatos y Etiquetas
          </h3>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">⚠️ {error}</p>
            </div>
          )}

          <MetadataForm
            onSubmit={handleMetadataSubmit}
            isLoading={isLoading}
          />
        </div>
      )}

      {/* Success Message */}
      {selectedFile && !error && isLoading === false && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-800">✓ Archivo subido exitosamente. Puedes verlo en la galería.</p>
        </div>
      )}
    </div>
  );
}
