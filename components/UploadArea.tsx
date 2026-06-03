'use client';

import React, { useState, useRef } from 'react';
import { useGlobal } from '@/context/GlobalContext';
import { calculateFileHash } from '@/lib/hash';
import { ProgressBar } from './ProgressBar';

interface UploadAreaProps {
  onFileSelected?: (file: File, hash: string) => void;
}

export function UploadArea({ onFileSelected }: UploadAreaProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileHash, setFileHash] = useState<string | null>(null);
  const [isCalculatingHash, setIsCalculatingHash] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { uploadProgress } = useGlobal();

  const handleHashCalculation = async (file: File) => {
    try {
      setIsCalculatingHash(true);
      const hash = await calculateFileHash(file);
      setFileHash(hash);
      setSelectedFile(file);
      onFileSelected?.(file, hash);
    } catch (error) {
      console.error('Error calculating hash:', error);
    } finally {
      setIsCalculatingHash(false);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleHashCalculation(files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.currentTarget.files || []);
    if (files.length > 0) {
      handleHashCalculation(files[0]);
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="w-full">
      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-lg p-12 text-center cursor-pointer
          transition-colors duration-200
          ${
            isDragging
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          onChange={handleInputChange}
          className="hidden"
          disabled={isCalculatingHash}
        />

        {isCalculatingHash ? (
          <div className="space-y-4">
            <div className="text-lg font-medium text-gray-700">
              Calculando hash SHA-256...
            </div>
            <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 animate-pulse"></div>
            </div>
          </div>
        ) : selectedFile ? (
          <div className="space-y-4">
            <div className="text-lg font-medium text-gray-900">
              {selectedFile.name}
            </div>
            <div className="text-sm text-gray-600">
              {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
            </div>
            {fileHash && (
              <div className="text-xs text-gray-500 font-mono break-all">
                SHA-256: {fileHash}
              </div>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedFile(null);
                setFileHash(null);
              }}
              className="mt-4 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded text-sm font-medium"
            >
              Cambiar archivo
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-4xl">📁</div>
            <div>
              <div className="text-lg font-medium text-gray-900">
                Arrastra archivos aquí o haz clic para seleccionar
              </div>
              <div className="text-sm text-gray-500 mt-2">
                Máximo 100 MB por archivo
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Progress bars */}
      {uploadProgress.size > 0 && (
        <div className="mt-6 space-y-3">
          {Array.from(uploadProgress.entries()).map(([key, progress]) => (
            <ProgressBar
              key={key}
              label={key}
              progress={progress}
            />
          ))}
        </div>
      )}
    </div>
  );
}
