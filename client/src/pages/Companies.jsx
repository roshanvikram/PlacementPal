import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, MapPin, Search } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { GlassCard } from '../components/ui/GlassCard.jsx';
import { Input, Select } from '../components/ui/Field.jsx';
import { QueryState } from '../components/ui/ResourcePage.jsx';
import { CompanyAvatar } from '../components/ui/CompanyAvatar.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { useCompanies } from '../hooks/useOpenings.js';
import { useDebounce } from '../hooks/useDebounce.js';

export default function Companies() {
  const [search, setSearch] = useState('');
  const [sector, setSector] = useState('');
  const q = useDebounce(search, 250);
  const query = useCompanies({ q, sector });
  const companies = query.data?.data ?? [];

  return (
    <>
      <PageHeader title="Companies" description={query.data ? `${query.data.meta.total} companies hiring students` : 'Companies hiring students'} />
      <div className="glass mb-5 grid grid-cols-1 gap-3 p-3 sm:grid-cols-[2fr_1fr]">
        <Input aria-label="Search companies" type="search" placeholder="Search a company or sector…" value={search} onChange={(e) => setSearch(e.target.value)} leftIcon={<Search className="size-4" aria-hidden="true" />} />
        <Select aria-label="Sector" placeholder="All sectors" options={query.data?.meta.sectors ?? []} value={sector} onChange={(e) => setSector(e.target.value)} />
      </div>
      <QueryState query={query} isEmpty={companies.length === 0} empty={{ icon: Building2, title: 'No companies match', description: 'Try another name or sector.' }}>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {companies.map((c) => (
            <li key={c.slug}>
              <Link to={`/companies/${c.slug}`} className="block h-full">
                <GlassCard hover className="flex h-full items-center gap-3 p-4">
                  <CompanyAvatar name={c.name} className="size-10" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-900 dark:text-white">{c.name}</p>
                    <p className="flex items-center gap-1 truncate text-xs text-slate-500 dark:text-slate-400">
                      {c.sector} · <MapPin className="size-3" aria-hidden="true" /> {c.hq}
                    </p>
                  </div>
                  <Badge className={c.openings ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300' : ''}>{c.openings} open</Badge>
                </GlassCard>
              </Link>
            </li>
          ))}
        </ul>
      </QueryState>
    </>
  );
}
