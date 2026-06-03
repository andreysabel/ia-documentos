'use client';

import React, { useState } from 'react';
import { useGlobal } from '@/context/GlobalContext';

interface MetadataFormProps {
  onSubmit?: (tags: string[], metadata: Record<string, string | number | boolean>) => void;
  isLoading?: boolean;
}

export function MetadataForm({ onSubmit, isLoading = false }: MetadataFormProps) {
  const { draftTags, setDraftTags, draftMetadata, setDraftMetadata } = useGlobal();
  const [tagInput, setTagInput] = useState('');
  const [metaKey, setMetaKey] = useState('');
  const [metaValue, setMetaValue] = useState('');

  const handleAddTag = () => {
    if (tagInput.trim() && draftTags.length < 20) {
      setDraftTags([...draftTags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (index: number) => {
    setDraftTags(draftTags.filter((_, i) => i !== index));
  };

  const handleAddMetadata = () => {
    if (metaKey.trim() && metaValue.trim() && Object.keys(draftMetadata).length < 50) {
      setDraftMetadata({
        ...draftMetadata,
        [metaKey.trim()]: metaValue.trim(),
      });
      setMetaKey('');
      setMetaValue('');
    }
  };

  const handleRemoveMetadata = (key: string) => {
    const newMetadata = { ...draftMetadata };
    delete newMetadata[key];
    setDraftMetadata(newMetadata);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit?.(draftTags, draftMetadata);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Tags Section */}
      <div>
        <label className="block text-sm font-medium text-gray-900 mb-3">
          Tags ({draftTags.length}/20)
        </label>

        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
            placeholder="Ingresa un tag"
            disabled={isLoading || draftTags.length >= 20}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm disabled:bg-gray-50"
          />
          <button
            type="button"
            onClick={handleAddTag}
            disabled={isLoading || !tagInput.trim() || draftTags.length >= 20}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white rounded-lg text-sm font-medium"
          >
            Agregar
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {draftTags.map((tag, idx) => (
            <div
              key={idx}
              className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
            >
              {tag}
              <button
                type="button"
                onClick={() => handleRemoveTag(idx)}
                disabled={isLoading}
                className="hover:text-blue-900 disabled:opacity-50"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Custom Metadata Section */}
      <div>
        <label className="block text-sm font-medium text-gray-900 mb-3">
          Metadatos Personalizados ({Object.keys(draftMetadata).length}/50)
        </label>

        <div className="space-y-3 mb-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={metaKey}
              onChange={(e) => setMetaKey(e.target.value)}
              placeholder="Clave"
              disabled={isLoading || Object.keys(draftMetadata).length >= 50}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm disabled:bg-gray-50"
            />
            <input
              type="text"
              value={metaValue}
              onChange={(e) => setMetaValue(e.target.value)}
              placeholder="Valor"
              disabled={isLoading || Object.keys(draftMetadata).length >= 50}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm disabled:bg-gray-50"
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddMetadata())}
            />
            <button
              type="button"
              onClick={handleAddMetadata}
              disabled={isLoading || !metaKey.trim() || !metaValue.trim() || Object.keys(draftMetadata).length >= 50}
              className="px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white rounded-lg text-sm font-medium"
            >
              Agregar
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {Object.entries(draftMetadata).map(([key, value]) => (
            <div
              key={key}
              className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200"
            >
              <div>
                <div className="text-sm font-medium text-gray-900">{key}</div>
                <div className="text-xs text-gray-500">{String(value)}</div>
              </div>
              <button
                type="button"
                onClick={() => handleRemoveMetadata(key)}
                disabled={isLoading}
                className="text-red-500 hover:text-red-700 disabled:opacity-50 text-sm font-medium"
              >
                Eliminar
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-lg font-medium transition-colors"
      >
        {isLoading ? 'Subiendo...' : 'Subir Archivo'}
      </button>
    </form>
  );
}
