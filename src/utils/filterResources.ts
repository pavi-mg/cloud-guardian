import type { CloudResource, ResourceFilter } from '@/types';

/**
 * Filters cloud resources based on the provided filter criteria.
 *
 * - type: exact match on resource type
 * - provider: exact match on resource provider
 * - status: exact match on resource status
 * - tags: resource must contain ALL specified tags
 * - search: case-insensitive substring match on name, type, or region (trimmed, 1-100 chars)
 *
 * All active filters are applied conjunctively (AND logic).
 * Returns a new array subset without mutating the original, preserving original ordering.
 */
export function filterResources(
  resources: CloudResource[],
  filter: ResourceFilter
): CloudResource[] {
  return resources.filter((resource) => {
    // Apply type filter
    if (filter.type && resource.type !== filter.type) {
      return false;
    }

    // Apply provider filter
    if (filter.provider && resource.provider !== filter.provider) {
      return false;
    }

    // Apply status filter
    if (filter.status && resource.status !== filter.status) {
      return false;
    }

    // Apply tag filter (resource must have ALL specified tags)
    if (filter.tags && filter.tags.length > 0) {
      const hasAllTags = filter.tags.every((tag) => resource.tags.includes(tag));
      if (!hasAllTags) {
        return false;
      }
    }

    // Apply search filter (case-insensitive substring match on name, type, region)
    if (filter.search) {
      const trimmed = filter.search.trim();
      if (trimmed.length >= 1 && trimmed.length <= 100) {
        const query = trimmed.toLowerCase();
        const matchesName = resource.name.toLowerCase().includes(query);
        const matchesType = resource.type.toLowerCase().includes(query);
        const matchesRegion = resource.region.toLowerCase().includes(query);
        if (!matchesName && !matchesType && !matchesRegion) {
          return false;
        }
      }
    }

    return true;
  });
}
