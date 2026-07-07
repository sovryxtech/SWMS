import { useState, useRef, useEffect, useCallback } from 'react';
import { romanToNepali, transliterateSuggest } from '@/lib/nepali';
import { useLocale } from '@/i18n';

interface NepaliInputProps {
  /** The controlled Nepali value shown in this field */
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  /** Optional hint shown below the input */
  hint?: string;
  className?: string;
  rows?: number;
  required?: boolean;
  /** If true, also show a paired English field */
  showHint?: boolean;
  disabled?: boolean;
  id?: string;
}

/**
 * A smart Devanagari input that:
 *  - Accepts Roman typing (e.g. "Ram") and converts in real time → "राम"
 *  - Shows suggestions dropdown while typing
 *  - On blur, auto-converts any remaining unconverted Roman text
 *  - Stays editable by the user after conversion
 */
export function NepaliInput({
  value,
  onChange,
  placeholder,
  label,
  hint,
  className = '',
  rows,
  required = false,
  showHint = true,
  disabled = false,
  id,
}: NepaliInputProps) {
  const { locale } = useLocale();
  const [suggestions, setSuggestions] = useState<Array<{ nepali: string; roman: string }>>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const suggestionRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const defaultPlaceholder = placeholder ?? (locale === 'ne' ? 'नेपालीमा टाइप गर्नुहोस् (Ram → राम)' : 'Type in Roman (e.g. Ram → राम)');

  const updateSuggestions = useCallback((text: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const words = text.split(/\s+/);
      const lastWord = words[words.length - 1] || '';
      // Only suggest if last word is Roman (not already Devanagari)
      if (lastWord.length >= 1 && !/[\u0900-\u097F]/.test(lastWord)) {
        const results = transliterateSuggest(lastWord);
        setSuggestions(results);
        setShowSuggestions(results.length > 1);
        setSelectedIndex(-1);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 150);
  }, []);

  useEffect(() => {
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        suggestionRef.current &&
        !suggestionRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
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

  const handleBlur = () => {
    // Auto-convert any remaining Roman words on blur
    if (value && !/^[\u0900-\u097F\s\d.,।-]+$/.test(value)) {
      const converted = romanToNepali(value);
      if (converted !== value) onChange(converted);
    }
    setTimeout(() => setShowSuggestions(false), 200);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if ((e.key === 'Enter' || e.key === 'Tab') && selectedIndex >= 0) {
      e.preventDefault();
      acceptSuggestion(suggestions[selectedIndex]);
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

  const nepaliFont: React.CSSProperties = {
    fontFamily: "'Noto Sans Devanagari', 'Segoe UI', system-ui, sans-serif",
  };

  const commonProps = {
    id,
    value,
    onChange: handleChange,
    onKeyDown: handleKeyDown,
    onBlur: handleBlur,
    onFocus: () => updateSuggestions(value),
    placeholder: defaultPlaceholder,
    disabled,
    required,
    className: `form-input form-input--nepali${className ? ` ${className}` : ''}`,
    style: nepaliFont,
    lang: 'ne',
    'aria-autocomplete': 'list' as const,
    'aria-expanded': showSuggestions,
    'aria-haspopup': 'listbox' as const,
  };

  return (
    <div className="relative">
      {label && (
        <label
          htmlFor={id}
          className="mb-1 block text-xs font-semibold text-slate-600"
          style={nepaliFont}
        >
          {label}
          {required && <span className="ml-1 text-rose-500">*</span>}
        </label>
      )}

      {rows && rows > 1 ? (
        <textarea
          rows={rows}
          {...(commonProps as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
          ref={inputRef as React.Ref<HTMLTextAreaElement>}
          style={{ ...nepaliFont, resize: 'vertical' }}
        />
      ) : (
        <input
          type="text"
          {...(commonProps as React.InputHTMLAttributes<HTMLInputElement>)}
          ref={inputRef as React.Ref<HTMLInputElement>}
        />
      )}

      {/* Suggestion dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionRef}
          role="listbox"
          aria-label="Nepali suggestions"
          className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60"
        >
          {suggestions.map((s, idx) => (
            <button
              key={idx}
              type="button"
              role="option"
              aria-selected={idx === selectedIndex}
              onMouseDown={(e) => { e.preventDefault(); acceptSuggestion(s); }}
              className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-sm transition ${
                idx === selectedIndex
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span style={nepaliFont} className="font-medium">{s.nepali}</span>
              <span className="ml-3 text-[10px] font-normal text-slate-400 font-mono">{s.roman}</span>
            </button>
          ))}
          <div className="border-t border-slate-100 bg-slate-50 px-3 py-1.5">
            <p className="text-[10px] text-slate-400">
              ↑↓ Navigate · Enter to select · Esc to close
            </p>
          </div>
        </div>
      )}

      {showHint && !showSuggestions && (
        <p className="mt-1 text-[10px] text-slate-400">
          {hint ?? 'Type Roman letters (e.g. Ram) → converts to नेपाली automatically'}
        </p>
      )}
    </div>
  );
}

/**
 * A pair of English + Nepali inputs for dual-language storage.
 * The English field is required; Nepali auto-fills from Roman typing.
 */
interface BilingualFieldProps {
  labelEn: string;
  labelNe: string;
  valueEn: string;
  valueNe: string;
  onChangeEn: (v: string) => void;
  onChangeNe: (v: string) => void;
  placeholderEn?: string;
  placeholderNe?: string;
  required?: boolean;
  rows?: number;
  idEn?: string;
  idNe?: string;
}

export function BilingualField({
  labelEn,
  labelNe,
  valueEn,
  valueNe,
  onChangeEn,
  onChangeNe,
  placeholderEn,
  placeholderNe,
  required = false,
  rows,
  idEn,
  idNe,
}: BilingualFieldProps) {
  const commonInputClass = 'form-input';

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {/* English */}
      <div>
        <label htmlFor={idEn} className="mb-1 block text-xs font-semibold text-slate-600">
          {labelEn}
          {required && <span className="ml-1 text-rose-500">*</span>}
        </label>
        {rows && rows > 1 ? (
          <textarea
            id={idEn}
            rows={rows}
            value={valueEn}
            onChange={(e) => onChangeEn(e.target.value)}
            placeholder={placeholderEn ?? `Enter ${labelEn.toLowerCase()}`}
            required={required}
            className={commonInputClass}
            style={{ resize: 'vertical' }}
          />
        ) : (
          <input
            type="text"
            id={idEn}
            value={valueEn}
            onChange={(e) => onChangeEn(e.target.value)}
            placeholder={placeholderEn ?? `Enter ${labelEn.toLowerCase()}`}
            required={required}
            className={commonInputClass}
          />
        )}
      </div>

      {/* Nepali */}
      <NepaliInput
        id={idNe}
        label={labelNe}
        value={valueNe}
        onChange={onChangeNe}
        placeholder={placeholderNe}
        rows={rows}
        showHint={false}
      />
    </div>
  );
}
