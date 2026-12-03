'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpDown, Check, ChevronDown, Plus, Search } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { useDebounce } from '@/hooks/useDebounce';
import { DataTable } from '@/components/data-table/DataTable';
import { cn } from '@/lib/utils';
import { useCreateLead, useDeleteLead, useLeads, useUpdateLead } from '../hooks/useLeads';
import { getLeadsColumns } from './LeadsColumns';
import { LeadDrawer } from './LeadDrawer';
import { FeatureHint } from '@/components/shared/FeatureHint';

const LEAD_STAGE_TABS = [
  { label: 'Active Leads', value: 'LEADS_ONLY' },
  { label: 'New', value: 'LEAD' },
  { label: 'Qualified', value: 'QUALIFIED' },
  { label: 'All Contacts', value: 'ALL' },
];

const CONTACT_STAGE_TABS = [
  { label: 'Customers', value: 'CUSTOMER' },
  { label: 'All Contacts', value: 'ALL' },
  { label: 'Qualified', value: 'QUALIFIED' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'name_asc', label: 'Name (A → Z)' },
  { value: 'name_desc', label: 'Name (Z → A)' },
];

function SortDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const currentOption = SORT_OPTIONS.find((opt) => opt.value === value) || SORT_OPTIONS[0];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Sort contacts"
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 shadow-2xs transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800"
      >
        <ArrowUpDown className="h-3.5 w-3.5 text-zinc-400" />
        <span>{currentOption.label}</span>
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 text-zinc-400 transition-transform duration-150',
            open && 'rotate-180'
          )}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 z-30 mt-1.5 w-44 rounded-xl border border-zinc-200 bg-white p-1 shadow-xl dark:border-zinc-800 dark:bg-zinc-950"
        >
          {SORT_OPTIONS.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition',
                  isSelected
                    ? 'bg-brand-soft font-semibold text-brand-soft-fg'
                    : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900'
                )}
              >
                <span>{opt.label}</span>
                {isSelected && <Check className="h-3.5 w-3.5 text-brand" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function LeadsView({ mode = 'leads' }) {
  const isContacts = mode === 'contacts';
  const [stage, setStage] = useState(isContacts ? 'CUSTOMER' : 'LEADS_ONLY');
  const { role } = useAuth();
  const canDelete = ['OWNER', 'ADMIN', 'MANAGER'].includes(role);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [sortBy, setSortBy] = useState('newest');

  const debouncedSearch = useDebounce(search, 300);

  const { data: response, isLoading } = useLeads({
    search: debouncedSearch,
    stage,
    page,
    limit: 20,
  });

  const createLead = useCreateLead();
  const updateLead = useUpdateLead();
  const deleteLead = useDeleteLead();

  function openCreateDrawer() {
    setSelectedLead(null);
    setDrawerOpen(true);
  }

  function openEditDrawer(lead) {
    setSelectedLead(lead);
    setDrawerOpen(true);
  }

  async function handleSubmit(formData) {
    if (selectedLead) {
      await updateLead.mutateAsync({ id: selectedLead.id, data: formData });
    } else {
      await createLead.mutateAsync(formData);
    }
    setDrawerOpen(false);
    setSelectedLead(null);
  }

  async function handleDelete(lead) {
    const confirmed = window.confirm(`Move ${lead.firstName} to recycle bin?`);
    if (!confirmed) return;
    await deleteLead.mutateAsync(lead.id);
  }

  const sortedLeads = useMemo(() => {
    const list = [...(response?.data || [])];
    if (sortBy === 'name_asc') {
      return list.sort((a, b) => (a.firstName || '').localeCompare(b.firstName || ''));
    }
    if (sortBy === 'name_desc') {
      return list.sort((a, b) => (b.firstName || '').localeCompare(a.firstName || ''));
    }
    if (sortBy === 'oldest') {
      return list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    }
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [response?.data, sortBy]);

  const columns = useMemo(
    () => getLeadsColumns({ onDelete: handleDelete, canDelete }),
    [canDelete]
  );

  const stageTabs = isContacts ? CONTACT_STAGE_TABS : LEAD_STAGE_TABS;
  const pageTitle = isContacts ? 'Contacts' : 'Leads';
  const pageSubtitle = isContacts
    ? 'Manage customer records, contact details, and relationship history.'
    : 'Capture, qualify, and convert prospects into pipeline deals.';
  const createLabel = isContacts ? 'New Contact' : 'New Lead';

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {pageTitle}
            </h2>

            <SortDropdown value={sortBy} onChange={setSortBy} />

            <FeatureHint
              id="contacts_sort"
              title="Quick Contact Sorting"
              description="Sort your leads and contacts instantly by newest arrivals, oldest records, or alphabetically (A–Z) without losing your active search or stage filter."
            />
          </div>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {pageSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateDrawer}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-brand px-3.5 text-xs font-semibold text-brand-fg shadow-2xs transition hover:bg-brand-hover"
        >
          <Plus className="h-4 w-4" />
          <span>{createLabel}</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex flex-wrap gap-1 rounded-xl border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-900/70">
          {stageTabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setStage(tab.value);
                setPage(1);
              }}
              className={cn(
                'whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition',
                stage === tab.value
                  ? 'bg-zinc-900 text-white shadow-2xs dark:bg-zinc-100 dark:text-zinc-900'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, email, phone..."
            className="h-9 w-full rounded-xl border border-zinc-200 bg-white pl-8 pr-3 text-xs text-zinc-900 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>
      </div>

      {/* Leads / Contacts Data Table */}
      <DataTable
        columns={columns}
        data={sortedLeads}
        meta={response?.meta}
        isLoading={isLoading}
        onPageChange={setPage}
        onRowClick={openEditDrawer}
        emptyTitle={isContacts ? 'No contacts yet' : 'No leads yet'}
        emptyDescription={`Click '${createLabel}' above or connect your website API key to start capturing records.`}
      />

      {/* Slide-over Create / Edit Drawer */}
      <LeadDrawer
        open={drawerOpen}
        lead={selectedLead}
        onClose={() => setDrawerOpen(false)}
        onSubmit={handleSubmit}
        isSubmitting={createLead.isPending || updateLead.isPending}
      />
    </div>
  );
}