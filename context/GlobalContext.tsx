'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { FileMetadata } from '@/lib/types';

interface GlobalContextType {
  // Estado de archivos
  files: FileMetadata[];
  setFiles: (files: FileMetadata[]) => void;
  addFile: (file: FileMetadata) => void;
  removeFile: (id: string) => void;

  // Estado de upload
  uploadProgress: Map<string, number>;
  setUploadProgress: (key: string, progress: number) => void;
  clearUploadProgress: (key?: string) => void;

  // Estado de filtros
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedTags: string[];
  setSelectedTags: (tags: string[]) => void;

  // Estado de UI
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;

  // Metadatos dinámicos en draft
  draftMetadata: Record<string, string | number | boolean>;
  setDraftMetadata: (metadata: Record<string, string | number | boolean>) => void;
  draftTags: string[];
  setDraftTags: (tags: string[]) => void;
}

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

export function GlobalProvider({ children }: { children: ReactNode }) {
  const [files, setFiles] = useState<FileMetadata[]>([]);
  const [uploadProgress, setUploadProgressState] = useState<Map<string, number>>(new Map());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draftMetadata, setDraftMetadata] = useState<Record<string, string | number | boolean>>({});
  const [draftTags, setDraftTags] = useState<string[]>([]);

  const addFile = (file: FileMetadata) => {
    setFiles(prev => [file, ...prev]);
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const setUploadProgress = (key: string, progress: number) => {
    setUploadProgressState(prev => {
      const next = new Map(prev);
      next.set(key, progress);
      return next;
    });
  };

  const clearUploadProgress = (key?: string) => {
    if (key) {
      setUploadProgressState(prev => {
        const next = new Map(prev);
        next.delete(key);
        return next;
      });
    } else {
      setUploadProgressState(new Map());
    }
  };

  return (
    <GlobalContext.Provider
      value={{
        files,
        setFiles,
        addFile,
        removeFile,
        uploadProgress,
        setUploadProgress,
        clearUploadProgress,
        searchQuery,
        setSearchQuery,
        selectedTags,
        setSelectedTags,
        isLoading,
        setIsLoading,
        error,
        setError,
        draftMetadata,
        setDraftMetadata,
        draftTags,
        setDraftTags,
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
}

export function useGlobal() {
  const context = useContext(GlobalContext);
  if (!context) {
    throw new Error('useGlobal must be used within GlobalProvider');
  }
  return context;
}
