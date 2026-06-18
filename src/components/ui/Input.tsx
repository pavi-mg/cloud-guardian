import { useState, useRef, useId, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/utils/cn';

interface InputProps {
  label: string;
  type: 'text' | 'email' | 'password' | 'number';
  value: string;
  onChange: (value: string) => void;
  error?: string;
  showPasswordToggle?: boolean;
  required?: boolean;
  disabled?: boolean;
}

export function Input({
  label,
  type,
  value,
  onChange,
  error,
  showPasswordToggle = false,
  required = false,
  disabled = false,
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [internalError, setInternalError] = useState<string | undefined>(error);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();

  // Sync internal error when the external error prop changes (e.g., on form submit)
  useEffect(() => {
    setInternalError(error);
  }, [error]);

  const isFloating = isFocused || value.length > 0;
  const isPasswordField = type === 'password';
  const inputType = isPasswordField && showPassword ? 'text' : type;

  // Determine visual state
  const hasError = Boolean(internalError);
  const hasSuccess = !hasError && value.length > 0 && !isFocused;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Clear error on user input change
    if (internalError) {
      setInternalError(undefined);
    }
    onChange(e.target.value);
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
    // Re-focus input after toggle
    inputRef.current?.focus();
  };

  return (
    <div className="relative w-full">
      <motion.div
        className="relative"
        animate={hasError ? { x: [0, -6, 6, -4, 4, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
      >
        <input
          ref={inputRef}
          id={id}
          type={inputType}
          value={value}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          required={required}
          disabled={disabled}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${id}-error` : undefined}
          className={cn(
            // Base styles
            'w-full px-4 pt-5 pb-2 rounded-lg bg-white/5 text-white',
            'border outline-none transition-all duration-200',
            'placeholder-transparent peer',
            // Default border
            'border-white/10',
            // Focus state - glow border
            isFocused && !hasError && !hasSuccess &&
              'border-electric-blue shadow-[0_0_4px_rgba(0,212,255,0.5)]',
            // Error state - red glow
            hasError &&
              'border-accent-red shadow-[0_0_4px_rgba(239,68,68,0.5)]',
            // Success state - green glow
            hasSuccess &&
              'border-accent-green shadow-[0_0_4px_rgba(16,185,129,0.5)]',
            // Disabled state
            disabled && 'opacity-50 cursor-not-allowed',
            // Password toggle padding
            isPasswordField && showPasswordToggle && 'pr-12',
          )}
        />

        {/* Floating label */}
        <label
          htmlFor={id}
          className={cn(
            'absolute left-4 transition-all duration-200 pointer-events-none',
            isFloating
              ? 'top-1.5 text-xs'
              : 'top-1/2 -translate-y-1/2 text-sm',
            // Label color states
            isFocused && !hasError
              ? 'text-electric-blue'
              : hasError
                ? 'text-accent-red'
                : 'text-gray-400',
          )}
        >
          {label}
          {required && <span className="text-accent-red ml-0.5">*</span>}
        </label>

        {/* Password toggle */}
        {isPasswordField && showPasswordToggle && (
          <button
            type="button"
            onClick={togglePasswordVisibility}
            className={cn(
              'absolute right-3 top-1/2 -translate-y-1/2',
              'text-gray-400 hover:text-white transition-colors duration-200',
              'focus:outline-none focus:text-electric-blue',
            )}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            tabIndex={-1}
          >
            {showPassword ? (
              <EyeOff className="w-5 h-5" />
            ) : (
              <Eye className="w-5 h-5" />
            )}
          </button>
        )}
      </motion.div>

      {/* Error message */}
      <AnimatePresence>
        {hasError && (
          <motion.p
            id={`${id}-error`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="mt-1.5 text-xs text-accent-red"
            role="alert"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
