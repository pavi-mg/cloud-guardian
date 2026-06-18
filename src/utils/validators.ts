import type { SignUpData, SignInData, ValidationResult } from '@/types';

/**
 * Validates a sign-up form.
 *
 * - Name: trimmed length 2–50, alphanumeric + spaces only
 * - Email: regex with non-empty local part, @, domain with dot
 * - Password: 8+ chars, at least one uppercase, one lowercase, one digit
 * - Confirm password: must match password field
 *
 * Returns { isValid, errors } where isValid is true iff errors is empty.
 */
export function validateForm(formData: SignUpData): ValidationResult {
  const errors: Record<string, string> = {};

  // Name validation
  const trimmedName = formData.name.trim();
  if (trimmedName.length < 2) {
    errors.name = 'Name must be at least 2 characters';
  } else if (trimmedName.length > 50) {
    errors.name = 'Name must be under 50 characters';
  } else if (!/^[a-zA-Z0-9 ]+$/.test(trimmedName)) {
    errors.name = 'Name can only contain letters, numbers, and spaces';
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!formData.email || !emailRegex.test(formData.email)) {
    errors.email = 'Please enter a valid email address';
  }

  // Password validation
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  if (!formData.password || !passwordRegex.test(formData.password)) {
    errors.password =
      'Password must be 8+ chars with uppercase, lowercase, and number';
  }

  // Confirm password validation
  if (formData.password !== formData.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates a sign-in form (email + password only).
 */
export function validateSignIn(formData: SignInData): ValidationResult {
  const errors: Record<string, string> = {};

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!formData.email || !emailRegex.test(formData.email)) {
    errors.email = 'Please enter a valid email address';
  }

  // Password validation (presence check only for sign-in)
  if (!formData.password || formData.password.length === 0) {
    errors.password = 'Password is required';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
