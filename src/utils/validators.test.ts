import { describe, it, expect } from 'vitest';
import { validateForm, validateSignIn } from './validators';

describe('validateForm', () => {
  const validData = {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'Password1',
    confirmPassword: 'Password1',
  };

  it('returns isValid true for valid data', () => {
    const result = validateForm(validData);
    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });

  // Name validation
  it('rejects name shorter than 2 characters after trim', () => {
    const result = validateForm({ ...validData, name: ' a ' });
    expect(result.isValid).toBe(false);
    expect(result.errors.name).toBeDefined();
  });

  it('rejects name longer than 50 characters', () => {
    const result = validateForm({ ...validData, name: 'a'.repeat(51) });
    expect(result.isValid).toBe(false);
    expect(result.errors.name).toBeDefined();
  });

  it('rejects name with special characters', () => {
    const result = validateForm({ ...validData, name: 'John@Doe' });
    expect(result.isValid).toBe(false);
    expect(result.errors.name).toContain('letters, numbers, and spaces');
  });

  it('accepts name with alphanumeric and spaces', () => {
    const result = validateForm({ ...validData, name: 'John Doe 3rd' });
    expect(result.isValid).toBe(true);
  });

  // Email validation
  it('rejects empty email', () => {
    const result = validateForm({ ...validData, email: '' });
    expect(result.isValid).toBe(false);
    expect(result.errors.email).toBeDefined();
  });

  it('rejects email without @', () => {
    const result = validateForm({ ...validData, email: 'john.example.com' });
    expect(result.isValid).toBe(false);
    expect(result.errors.email).toBeDefined();
  });

  it('rejects email without domain dot', () => {
    const result = validateForm({ ...validData, email: 'john@example' });
    expect(result.isValid).toBe(false);
    expect(result.errors.email).toBeDefined();
  });

  // Password validation
  it('rejects password shorter than 8 characters', () => {
    const result = validateForm({
      ...validData,
      password: 'Pass1',
      confirmPassword: 'Pass1',
    });
    expect(result.isValid).toBe(false);
    expect(result.errors.password).toBeDefined();
  });

  it('rejects password without uppercase', () => {
    const result = validateForm({
      ...validData,
      password: 'password1',
      confirmPassword: 'password1',
    });
    expect(result.isValid).toBe(false);
    expect(result.errors.password).toBeDefined();
  });

  it('rejects password without lowercase', () => {
    const result = validateForm({
      ...validData,
      password: 'PASSWORD1',
      confirmPassword: 'PASSWORD1',
    });
    expect(result.isValid).toBe(false);
    expect(result.errors.password).toBeDefined();
  });

  it('rejects password without digit', () => {
    const result = validateForm({
      ...validData,
      password: 'Password',
      confirmPassword: 'Password',
    });
    expect(result.isValid).toBe(false);
    expect(result.errors.password).toBeDefined();
  });

  // Confirm password validation
  it('rejects when confirmPassword does not match password', () => {
    const result = validateForm({
      ...validData,
      confirmPassword: 'DifferentPass1',
    });
    expect(result.isValid).toBe(false);
    expect(result.errors.confirmPassword).toBe('Passwords do not match');
  });

  // Consistency: isValid true iff errors empty
  it('isValid is false when any error exists', () => {
    const result = validateForm({ ...validData, name: '' });
    expect(result.isValid).toBe(false);
    expect(Object.keys(result.errors).length).toBeGreaterThan(0);
  });
});

describe('validateSignIn', () => {
  it('returns isValid true for valid email and password', () => {
    const result = validateSignIn({ email: 'test@example.com', password: 'anything' });
    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it('rejects empty email', () => {
    const result = validateSignIn({ email: '', password: 'something' });
    expect(result.isValid).toBe(false);
    expect(result.errors.email).toBeDefined();
  });

  it('rejects invalid email format', () => {
    const result = validateSignIn({ email: 'notanemail', password: 'something' });
    expect(result.isValid).toBe(false);
    expect(result.errors.email).toBeDefined();
  });

  it('rejects empty password', () => {
    const result = validateSignIn({ email: 'test@example.com', password: '' });
    expect(result.isValid).toBe(false);
    expect(result.errors.password).toBeDefined();
  });
});
