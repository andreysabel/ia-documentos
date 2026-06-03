'use client';

import React, { useState, useEffect } from 'react';

interface SearchFiltersProps {
  onSearch?: (query: string, tags: string[]) => void;
  isLoading?: boolean;
}

export function SearchFilters({ onSearch, isLoading = false }: SearchFiltersProps) {
  const [query, setQuery] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [allTags, setAllTags] = useState<string[]>([]);

  // Fetch all available tags on mount
  useEffect(() => {
    const fetchTags = async () => {
      try {
        const response = await fetch('/api/files/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ limit: 0, skip: 0 }),
        });

        if (response.ok) {
          const data = await response.json();
          // Extract unique tags from all files
          const tagsSet = new Set<string>();
          data.files.forEach((file: any) => {
            file.tags.forEach((tag: string) => tagsSet.add(tag));
          });
          setAllTags(Array.from(tagsSet).sort());
        }
      } catch (error) {
        console.error('Error fetching tags:', error);
      }
    };

    fetchTags();
  }, []);

  const handleSearch = (newQuery?: string, newTags?: string[]) => {
    const q = newQuery !== undefined ? newQuery : query;
    const t = newTags !== undefined ? newTags : selectedTags;
    onSearch?.(q, t);
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    handleSearch(value, selectedTags);
  };

  const handleAddTag = (tag: string) => {
    if (!selectedTags.includes(tag)) {
      const newTags = [...selectedTags, tag];
      setSelectedTags(newTags);
      handleSearch(query, newTags);
    }
  };

  const handleRemoveTag = (tag: string) => {
    const newTags = selectedTags.filter(t => t !== tag);
    setSelectedTags(newTags);
    handleSearch(query, newTags);
  };

  const handleClearFilters = () => {
    setQuery('');
    setSelectedTags([]);
    setTagInput('');
    onSearch?.('', []);
  };

  const availableTags = allTags.filter(
    tag => !selectedTags.includes(tag) && tag.toLowerCase().includes(tagInput.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Search Input */}
      <div>
        <label className="block text-sm font-medium text-gray-900 mb-2">
          Buscar por nombre
        </label>
        <input
          type="text"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          disabled={isLoading}
          placeholder="Busca por nombre de archivo..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm disabled:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Tags Filter */}
      <div>
        <label className="block text-sm font-medium text-gray-900 mb-2">
          Filtrar por tags ({selectedTags.length})
        </label>

        {/* Selected Tags */}
        {selectedTags.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {selectedTags.map(tag => (
              <div
                key={tag}
                className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
              >
                {tag}
                <button
                  onClick={() => handleRemoveTag(tag)}
                  disabled={isLoading}
                  className="hover:text-blue-900 disabled:opacity-50"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Tag Input for Suggestions */}
        <div className="relative mb-3">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            disabled={isLoading}
            placeholder="Escribe para filtrar tags disponibles..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm disabled:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {/* Tag Suggestions Dropdown */}
          {tagInput && availableTags.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
              {availableTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => {
                    handleAddTag(tag);
                    setTagInput('');
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-blue-50 text-sm text-gray-700 border-b border-gray-100 last:border-b-0"
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* All Tags Suggestions */}
        {allTags.length > 0 && !tagInput && (
          <div className="text-xs text-gray-600 mb-2">Tags disponibles:</div>
        )}

        {!tagInput && (
          <div className="flex flex-wrap gap-2">
            {allTags.slice(0, 10).map(tag => (
              <button
                key={tag}
                onClick={() => handleAddTag(tag)}
                disabled={isLoading || selectedTags.includes(tag)}
                className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 text-gray-700 rounded-full transition-colors"
              >
                + {tag}
              </button>
            ))}
            {allTags.length > 10 && (
              <span className="text-xs text-gray-500">
                +{allTags.length - 10} más
              </span>
            )}
          </div>
        )}
      </div>

      {/* Clear Button */}
      {(query || selectedTags.length > 0) && (
        <button
          onClick={handleClearFilters}
          disabled={isLoading}
          className="w-full px-4 py-2 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 text-gray-900 rounded-lg text-sm font-medium transition-colors"
        >
          Limpiar filtros
        </button>
      )}

      {/* Filter Summary */}
      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
        <p className="text-xs font-medium text-gray-900 mb-2">Filtros activos:</p>
        <ul className="space-y-1 text-xs text-gray-600">
          {query && <li>• Búsqueda: "{query}"</li>}
          {selectedTags.length > 0 && (
            <li>• Tags: {selectedTags.join(', ')}</li>
          )}
          {!query && selectedTags.length === 0 && (
            <li className="text-gray-500 italic">Ninguno</li>
          )}
        </ul>
      </div>
    </div>
  );
}
