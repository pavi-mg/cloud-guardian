import { describe, it, expect } from 'vitest';
import { filterResources } from './filterResources';
import type { CloudResource } from '@/types';

const mockResources: CloudResource[] = [
  {
    id: '1',
    name: 'Web Server Alpha',
    type: 'compute',
    provider: 'aws',
    status: 'running',
    region: 'us-east-1',
    cost: 120,
    tags: ['production', 'web'],
    createdAt: '2024-01-01',
    metrics: { cpu: 45, memory: 60, storage: 30 },
  },
  {
    id: '2',
    name: 'Database Primary',
    type: 'database',
    provider: 'gcp',
    status: 'running',
    region: 'eu-west-1',
    cost: 250,
    tags: ['production', 'database', 'critical'],
    createdAt: '2024-01-15',
    metrics: { cpu: 70, memory: 80, storage: 55 },
  },
  {
    id: '3',
    name: 'Storage Bucket',
    type: 'storage',
    provider: 'azure',
    status: 'stopped',
    region: 'ap-southeast-1',
    cost: 30,
    tags: ['staging'],
    createdAt: '2024-02-01',
    metrics: { cpu: 0, memory: 10, storage: 90 },
  },
  {
    id: '4',
    name: 'Lambda Function',
    type: 'serverless',
    provider: 'aws',
    status: 'error',
    region: 'us-west-2',
    cost: 5,
    tags: ['development', 'web'],
    createdAt: '2024-02-15',
    metrics: { cpu: 10, memory: 20, storage: 5 },
  },
  {
    id: '5',
    name: 'VPC Network',
    type: 'network',
    provider: 'gcp',
    status: 'provisioning',
    region: 'us-east-1',
    cost: 0,
    tags: ['production'],
    createdAt: '2024-03-01',
    metrics: { cpu: 0, memory: 0, storage: 0 },
  },
];

describe('filterResources', () => {
  it('returns all resources when no filters are applied', () => {
    const result = filterResources(mockResources, {});
    expect(result).toHaveLength(5);
  });

  it('does not mutate the original array', () => {
    const original = [...mockResources];
    filterResources(mockResources, { type: 'compute' });
    expect(mockResources).toEqual(original);
  });

  it('maintains original ordering', () => {
    const result = filterResources(mockResources, { provider: 'aws' });
    expect(result[0].id).toBe('1');
    expect(result[1].id).toBe('4');
  });

  // Type filter
  it('filters by type', () => {
    const result = filterResources(mockResources, { type: 'compute' });
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Web Server Alpha');
  });

  it('filters by type - database', () => {
    const result = filterResources(mockResources, { type: 'database' });
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Database Primary');
  });

  // Provider filter
  it('filters by provider', () => {
    const result = filterResources(mockResources, { provider: 'aws' });
    expect(result).toHaveLength(2);
    expect(result.every((r) => r.provider === 'aws')).toBe(true);
  });

  it('filters by provider - gcp', () => {
    const result = filterResources(mockResources, { provider: 'gcp' });
    expect(result).toHaveLength(2);
  });

  // Status filter
  it('filters by status', () => {
    const result = filterResources(mockResources, { status: 'running' });
    expect(result).toHaveLength(2);
    expect(result.every((r) => r.status === 'running')).toBe(true);
  });

  it('filters by status - stopped', () => {
    const result = filterResources(mockResources, { status: 'stopped' });
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Storage Bucket');
  });

  // Tag filter
  it('filters by single tag', () => {
    const result = filterResources(mockResources, { tags: ['production'] });
    expect(result).toHaveLength(3);
  });

  it('filters by multiple tags (AND logic - all tags required)', () => {
    const result = filterResources(mockResources, { tags: ['production', 'web'] });
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Web Server Alpha');
  });

  it('returns empty when no resource has all specified tags', () => {
    const result = filterResources(mockResources, { tags: ['production', 'development'] });
    expect(result).toHaveLength(0);
  });

  it('does not filter when tags array is empty', () => {
    const result = filterResources(mockResources, { tags: [] });
    expect(result).toHaveLength(5);
  });

  // Search filter
  it('searches by name (case-insensitive)', () => {
    const result = filterResources(mockResources, { search: 'lambda' });
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Lambda Function');
  });

  it('searches by type (case-insensitive)', () => {
    const result = filterResources(mockResources, { search: 'COMPUTE' });
    expect(result).toHaveLength(1);
    expect(result[0].type).toBe('compute');
  });

  it('searches by region (case-insensitive)', () => {
    const result = filterResources(mockResources, { search: 'us-east' });
    expect(result).toHaveLength(2);
  });

  it('trims search whitespace', () => {
    const result = filterResources(mockResources, { search: '  lambda  ' });
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Lambda Function');
  });

  it('does not filter when search is empty string', () => {
    const result = filterResources(mockResources, { search: '' });
    expect(result).toHaveLength(5);
  });

  it('does not filter when search is only whitespace', () => {
    const result = filterResources(mockResources, { search: '   ' });
    expect(result).toHaveLength(5);
  });

  // Combined filters (AND logic)
  it('applies type and provider filters conjunctively', () => {
    const result = filterResources(mockResources, {
      type: 'compute',
      provider: 'aws',
    });
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Web Server Alpha');
  });

  it('applies type, provider, and status filters conjunctively', () => {
    const result = filterResources(mockResources, {
      provider: 'aws',
      status: 'running',
    });
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Web Server Alpha');
  });

  it('applies search with other filters conjunctively', () => {
    const result = filterResources(mockResources, {
      provider: 'aws',
      search: 'alpha',
    });
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Web Server Alpha');
  });

  it('returns empty when combined filters match no resource', () => {
    const result = filterResources(mockResources, {
      type: 'compute',
      provider: 'gcp',
    });
    expect(result).toHaveLength(0);
  });

  // Edge cases
  it('handles empty resources array', () => {
    const result = filterResources([], { type: 'compute' });
    expect(result).toHaveLength(0);
  });

  it('returns a new array instance (not the same reference)', () => {
    const result = filterResources(mockResources, {});
    expect(result).not.toBe(mockResources);
  });
});
