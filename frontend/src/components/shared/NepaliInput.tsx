import { useState, useRef, useEffect, useCallback } from 'react';
import { romanToNepali, transliterateSuggest } from '@/lib/nepali';

interface NepaliInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  className?: string;
  rows?: number;
}

export function NepaliInput({
  value,
  onChange,
  placeholder = 'Type in Roman (e.g. Ram)',
  label,
  className = '',
  rows,
}: NepaliInputProps) {
  const [suggestions, setSuggestions] = useState<Array<{ nepali: string; roman: string }>>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const suggestionRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const updateSuggestions = useCallback((text: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const lastWord = text.split(/\s+/).pop() || '';
      if (lastWord.length >= 1 && !/[\u0900-\u097F]/.test(lastWord)) {
        const results = transliterateSuggest(lastWord);
        setSuggestions(results);
        setShowSuggestions(results.length > 1);
        setSelectedIndex(-1);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 200);
  }, []);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (suggestionRef.current && !suggestionRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const newVal = e.target.value;
    onChange(newVal);
    updateSuggestions(newVal);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
        e.preventDefault();
        acceptSuggestion(suggestions[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const acceptSuggestion = (suggestion: { nepali: string; roman: string }) => {
    const words = value.split(/\s+/);
    words[words.length - 1] = suggestion.nepali;
    onChange(words.join(' '));
    setShowSuggestions(false);
    setSuggestions([]);
    inputRef.current?.focus();
  };

  const inputProps = {
    ref: inputRef as React.Ref<HTMLInputElement | HTMLTextAreaElement>,
    value,
    onChange: handleChange,
    onKeyDown: handleKeyDown,
    onFocus: () => {
      const lastWord = value.split(/\s+/).pop() || '';
      if (lastWord.length >= 1 && !/[\u0900-\u097F]/.test(lastWord)) {
        const results = transliterateSuggest(lastWord);
        if (results.length > 1) {
          setSuggestions(results);
          setShowSuggestions(true);
        }
      }
    },
    placeholder,
    className: `form-input ${className}`,
    style: { fontFamily: "'Noto Sans Devanagari', 'Segoe UI', system-ui, sans-serif" },
  };

  return (
    <div className="relative">
      {label && (
        <label className="mb-1 block text-xs font-semibold text-slate-600">{label}</label>
      )}
      {rows ? (
        <textarea rows={rows} {...(inputProps as React.TextareaHTMLAttributes<HTMLTextAreaElement>)} />
      ) : (
        <input {...(inputProps as React.InputHTMLAttributes<HTMLInputElement>)} />
      )}
      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionRef}
          className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg"
        >
          {suggestions.map((s, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => acceptSuggestion(s)}
              className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm transition ${
                idx === selectedIndex ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span style={{ fontFamily: "'Noto Sans Devanagari', sans-serif" }}>{s.nepali}</span>
              <span className="ml-2 text-xs text-slate-400">{s.roman}</span>
            </button>
          ))}
        </div>
      )}
      <p className="mt-1 text-[10px] text-slate-400">
        Type Roman (e.g., Ram) →  राम auto-converts
      </p>
    </div>
  );
}
