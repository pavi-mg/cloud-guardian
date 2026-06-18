import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Grid2X2, List, Search, X } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { GlowCard } from '@/components/ui/GlowCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { filterResources } from '@/utils/filterResources';
import { cloudResources } from '@/data/demoData';
import type { ResourceFilter, CloudResource, ViewMode, BadgeSeverity } from '@/types';

// --- Constants ---

const RESOURCE_TYPES: { value: CloudResource['type'] | ''; label: string }[] = [
  { value: '', label: 'All Types' },
  { value: 'compute', label: 'Compute' },
  { value: 'storage', label: 'Storage' },
  { value: 'network', label: 'Network' },
  { value: 'database', label: 'Database' },
  { value: 'serverless', label: 'Serverless' },
];

const PROVIDERS: { value: CloudResource['provider'] | ''; label: string }[] = [
  { value: '', label: 'All Providers' },
  { value: 'aws', label: 'AWS' },
  { value: 'azure', label: 'Azure' },
  { value: 'gcp', label: 'GCP' },
];

const STATUSES: { value: CloudResource['status'] | ''; label: string }[] = [
  { value: '', label: 'All Statuses' },
  { value: 'running', label: 'Running' },
  { value: 'stopped', label: 'Stopped' },
  { value: 'error', label: 'Error' },
  { value: 'provisioning', label: 'Provisioning' },
];

// Extract all unique tags from resources
const ALL_TAGS = Array.from(
  new Set(cloudResources.flatMap((r) => r.tags))
).sort();

// Map resource status to badge severity
function statusToSeverity(status: CloudResource['status']): BadgeSeverity {
  switch (status) {
    case 'running':
      return 'info';
    case 'stopped':
      return 'warning';
    case 'error':
      return 'critical';
    case 'provisioning':
      return 'warning';
    default:
      return 'info';
  }
}

// Map provider to glow color for cards
function providerToGlow(provider: CloudResource['provider']): 'blue' | 'purple' | 'cyan' | 'green' | 'red' {
  switch (provider) {
    case 'aws':
      return 'blue';
    case 'azure':
      return 'cyan';
    case 'gcp':
      return 'green';
    default:
      return 'blue';
  }
}

// --- Select component (reusable filter dropdown) ---

function FilterSelect<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T | ''; label: string }[];
  value: T | '';
  onChange: (val: T | '') => void;
  label: string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value as T | '')}
      className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-200 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-electric-blue/50 focus:border-electric-blue/40 transition-all appearance-none cursor-pointer"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value} className="bg-gray-900 text-gray-200">
          {opt.label}
        </option>
      ))}
    </select>
  );
}

// --- Main Resources Page ---

export default function Resources() {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [filter, setFilter] = useState<ResourceFilter>({});
  const [searchInput, setSearchInput] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Build the active filter object
  const activeFilter: ResourceFilter = useMemo(
    () => ({
      type: filter.type || undefined,
      provider: filter.provider || undefined,
      status: filter.status || undefined,
      search: searchInput || undefined,
      tags: selectedTags.length > 0 ? selectedTags : undefined,
    }),
    [filter, searchInput, selectedTags]
  );

  // Filter resources using the filterResources utility
  const filteredResources = useMemo(
    () => filterResources(cloudResources, activeFilter),
    [activeFilter]
  );

  const handleTagToggle = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleClearFilters = () => {
    setFilter({});
    setSearchInput('');
    setSelectedTags([]);
  };

  const hasActiveFilters =
    !!filter.type || !!filter.provider || !!filter.status || !!searchInput || selectedTags.length > 0;

  return (
    <MainLayout>
      <PageWrapper animationVariant="slideUp" className="col-span-full">
        <div className="space-y-6">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white">Resources</h1>
              <p className="text-sm text-gray-400 mt-1">
                {filteredResources.length} of {cloudResources.length} resources
              </p>
            </div>

            {/* View Toggle */}
            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === 'grid' ? 'primary' : 'ghost'}
                className="px-3 py-2"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
              >
                <Grid2X2 className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'table' ? 'primary' : 'ghost'}
                className="px-3 py-2"
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                aria-pressed={viewMode === 'table'}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Filter Controls */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              {/* Search Input */}
              <div className="relative flex-1 min-w-[200px] max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search resources..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-gray-200 placeholder-gray-500 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-electric-blue/50 focus:border-electric-blue/40 transition-all"
                  aria-label="Search resources"
                />
              </div>

              {/* Filter Dropdowns */}
              <FilterSelect
                options={RESOURCE_TYPES}
                value={filter.type || ''}
                onChange={(val) => setFilter((prev) => ({ ...prev, type: val || undefined }))}
                label="Filter by type"
              />
              <FilterSelect
                options={PROVIDERS}
                value={filter.provider || ''}
                onChange={(val) => setFilter((prev) => ({ ...prev, provider: val || undefined }))}
                label="Filter by provider"
              />
              <FilterSelect
                options={STATUSES}
                value={filter.status || ''}
                onChange={(val) => setFilter((prev) => ({ ...prev, status: val || undefined }))}
                label="Filter by status"
              />

              {/* Clear Filters */}
              {hasActiveFilters && (
                <Button variant="ghost" className="px-3 py-2 text-xs" onClick={handleClearFilters}>
                  <X className="w-3 h-3 mr-1" />
                  Clear
                </Button>
              )}
            </div>

            {/* Tag Selector */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-gray-400 mr-1">Tags:</span>
              {ALL_TAGS.map((tag) => (
                <button
                  key={tag}
                  onClick={() => handleTagToggle(tag)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                    selectedTags.includes(tag)
                      ? 'bg-electric-blue/20 border-electric-blue/50 text-electric-blue'
                      : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20 hover:text-gray-300'
                  }`}
                  aria-pressed={selectedTags.includes(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Results */}
          <AnimatePresence mode="wait">
            {filteredResources.length === 0 ? (
              /* Empty State */
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col items-center justify-center py-20 text-center"
              >
                <Search className="w-12 h-12 text-gray-600 mb-4" />
                <h3 className="text-lg font-medium text-gray-300 mb-2">
                  No resources found
                </h3>
                <p className="text-sm text-gray-500 max-w-md">
                  No resources match the current filters. Try adjusting your search or filter criteria.
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={handleClearFilters}
                >
                  Clear all filters
                </Button>
              </motion.div>
            ) : viewMode === 'grid' ? (
              /* Grid View */
              <motion.div
                key="grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
              >
                {filteredResources.map((resource, index) => (
                  <motion.div
                    key={resource.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: index * 0.03 }}
                  >
                    <GlowCard
                      tilt
                      glowColor={providerToGlow(resource.provider)}
                      className="p-4"
                    >
                      <div className="space-y-3">
                        {/* Name + Status */}
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-white truncate">
                            {resource.name}
                          </h3>
                          <Badge severity={statusToSeverity(resource.status)}>
                            {resource.status}
                          </Badge>
                        </div>

                        {/* Type + Provider */}
                        <div className="flex items-center gap-2 text-xs text-gray-400">
                          <span className="capitalize">{resource.type}</span>
                          <span className="text-gray-600">•</span>
                          <span className="uppercase">{resource.provider}</span>
                        </div>

                        {/* Region */}
                        <p className="text-xs text-gray-500">{resource.region}</p>
                      </div>
                    </GlowCard>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              /* Table View */
              <motion.div
                key="table"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-x-auto rounded-xl border border-white/10 backdrop-blur-sm bg-white/[0.03]"
              >
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Name</th>
                      <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Type</th>
                      <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Provider</th>
                      <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Region</th>
                      <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Cost</th>
                      <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Tags</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredResources.map((resource, index) => (
                      <motion.tr
                        key={resource.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.2, delay: index * 0.02 }}
                        className="border-b border-white/5 hover:bg-white/[0.03] transition-colors"
                      >
                        <td className="px-4 py-3 font-medium text-white whitespace-nowrap">
                          {resource.name}
                        </td>
                        <td className="px-4 py-3 text-gray-300 capitalize whitespace-nowrap">
                          {resource.type}
                        </td>
                        <td className="px-4 py-3 text-gray-300 uppercase whitespace-nowrap">
                          {resource.provider}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <Badge severity={statusToSeverity(resource.status)}>
                            {resource.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-gray-400 whitespace-nowrap">
                          {resource.region}
                        </td>
                        <td className="px-4 py-3 text-gray-300 whitespace-nowrap">
                          ${resource.cost.toFixed(2)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {resource.tags.map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-0.5 rounded-full text-xs bg-white/5 border border-white/10 text-gray-400"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </PageWrapper>
    </MainLayout>
  );
}
