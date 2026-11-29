'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { WorkerModal } from '@/components/WorkerModal';
import { fetchWorkersFromDb, fetchCategoriesDetailedFromDb } from '@/lib/workers-data';
import { Worker, CategoryItem as Category } from '@/types';

function FreelancersDirectoryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCategoryParam = searchParams.get('category') || '';

  const [workers, setWorkers] = useState<Worker[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCategoryParam ? [initialCategoryParam] : []
  );
  const [selectedBadges, setSelectedBadges] = useState<string[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'rating-desc' | 'experience-desc' | 'name-asc'>('rating-desc');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Worker detail modal
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Sync category param from URL if changed
  useEffect(() => {
    if (initialCategoryParam && !selectedCategories.includes(initialCategoryParam)) {
      setSelectedCategories([initialCategoryParam]);
      setCurrentPage(1);
    }
  }, [initialCategoryParam]);

  // Load workers and categories from database
  const loadData = async () => {
    setIsLoading(true);
    try {
      const [fetchedWorkers, fetchedCats] = await Promise.all([
        fetchWorkersFromDb(),
        fetchCategoriesDetailedFromDb(),
      ]);
      setWorkers(fetchedWorkers || []);
      setCategories(fetchedCats || []);
    } catch (err) {
      console.error('Failed to load freelancers from DB:', err);
      setWorkers([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openWorker = (w: Worker) => {
    router.push(`/freelancer/${w.id}`);
  };

  const closeWorkerModal = () => {
    setIsModalOpen(false);
    setSelectedWorker(null);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategories([]);
    setSelectedBadges([]);
    setSelectedSkills([]);
    setSelectedLanguages([]);
    setSortBy('rating-desc');
    setCurrentPage(1);
  };

  const activeFiltersCount =
    (searchQuery ? 1 : 0) +
    selectedCategories.length +
    selectedBadges.length +
    selectedSkills.length +
    selectedLanguages.length;

  // Filter and sort logic
  const filteredWorkers = useMemo(() => {
    return workers
      .filter((w) => {
        // Keyword Search
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchName = w.name.toLowerCase().includes(q);
          const matchTrade = w.trade.toLowerCase().includes(q);
          const matchCraft = (w.craftTitle || '').toLowerCase().includes(q);
          const matchSkills = w.skills.some((s) => s.toLowerCase().includes(q));
          const matchBio = w.bio.toLowerCase().includes(q);
          const matchLocation = w.location.toLowerCase().includes(q);
          if (!matchName && !matchTrade && !matchCraft && !matchSkills && !matchBio && !matchLocation) {
            return false;
          }
        }

        // Category Filter
        if (selectedCategories.length > 0) {
          const catMatches = selectedCategories.some((cat) => {
            const catLower = cat.toLowerCase();
            return (
              w.trade.toLowerCase() === catLower ||
              (w.craftTitle || '').toLowerCase().includes(catLower) ||
              w.skills.some((s) => s.toLowerCase().includes(catLower))
            );
          });
          if (!catMatches) return false;
        }

        // Badges Filter
        if (selectedBadges.length > 0) {
          const badgeMatch = selectedBadges.some((b) => {
            if (b === 'Top Rated') {
              return w.rating >= 4.95;
            }
            return w.badge === b;
          });
          if (!badgeMatch) return false;
        }

        // Skills Filter
        if (selectedSkills.length > 0) {
          const hasSkill = selectedSkills.some((sk) =>
            w.skills.some((ws) => ws.toLowerCase() === sk.toLowerCase())
          );
          if (!hasSkill) return false;
        }

        // Languages Filter
        if (selectedLanguages.length > 0) {
          const hasLang = selectedLanguages.some((lang) =>
            w.language && w.language.toLowerCase().includes(lang.toLowerCase())
          );
          if (!hasLang) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rating-desc') {
          return b.rating - a.rating;
        }
        if (sortBy === 'experience-desc') {
          return b.experienceYears - a.experienceYears;
        }
        if (sortBy === 'name-asc') {
          return a.name.localeCompare(b.name);
        }
        return 0;
      });
  }, [workers, searchQuery, selectedCategories, selectedBadges, selectedSkills, selectedLanguages, sortBy]);

  const totalPages = Math.ceil(filteredWorkers.length / pageSize) || 1;
  const paginatedWorkers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredWorkers.slice(start, start + pageSize);
  }, [filteredWorkers, currentPage]);

  return (
    <>
      <Header />
      <main className="main-content">
        <div id="freelancers-view" className="view-panel" style={{ display: 'block', minHeight: '80vh', padding: '32px 0 80px' }}>
          <div className="container">
            {/* Minimalist Editorial Hero Masthead */}
            <header className="freelancers-hero-minimal" style={{ marginBottom: '32px' }}>
              <div className="hero-minimal-inner">
                
                <h1 className="hero-minimal-title" style={{ margin: '0 0 12px 0' }}>
                  Exceptional independent talent, 
                  <em className="hero-minimal-em">without the middleman.</em>
                </h1>
                <p style={{ fontFamily: "'Poppins', sans-serif", fontSize: '0.98rem', color: '#575757', margin: 0, maxWidth: '640px' }}>
                  Explore verified portfolios from independent software engineers, product designers, writers, and technical specialists. Connect directly with zero platform take.
                </p>
              </div>
            </header>

            {/* Directory Two-Column Layout */}
            <div className="directory-layout-grid">
              {/* Left Sidebar Filters */}
              <aside className="filter-sidebar" aria-label="Freelancers Filters">
                <div className="sidebar-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h3 className="sidebar-title">Filters</h3>
                    {activeFiltersCount > 0 && (
                      <span
                        id="active-filters-count"
                        className="badge badge-primary"
                        style={{ fontSize: '0.72rem', padding: '2px 8px' }}
                      >
                        {activeFiltersCount} Active
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="sidebar-reset-btn"
                    id="reset-filters-btn"
                    onClick={handleResetFilters}
                  >
                    Reset All
                  </button>
                </div>

                {/* Search in sidebar */}
                <div className="filter-group">
                  <div className="filter-group-title">
                    <span>Keyword Search</span>
                  </div>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Search name, skill, trade..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    style={{ fontSize: '0.85rem', padding: '8px 12px' }}
                  />
                </div>

                {/* Category Filter Group */}
                <div className="filter-group">
                  <div className="filter-group-title">
                    <span>Discipline</span>
                  </div>
                  <div className="filter-options-list">
                    {categories.map((cat, idx) => {
                      const count = workers.filter(
                        (w) =>
                          w.trade.toLowerCase() === cat.name.toLowerCase() ||
                          (w.craftTitle || '').toLowerCase().includes(cat.name.toLowerCase())
                      ).length;
                      const isChecked = selectedCategories.includes(cat.name);

                      return (
                        <label key={cat.id || idx} className="checkbox-label">
                          <div className="checkbox-left">
                            <input
                              type="checkbox"
                              className="sidebar-checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedCategories([...selectedCategories, cat.name]);
                                } else {
                                  setSelectedCategories(selectedCategories.filter((c) => c !== cat.name));
                                }
                                setCurrentPage(1);
                              }}
                            />
                            <span>{cat.name}</span>
                          </div>
                          <span className="filter-count-badge">{String(count).padStart(2, '0')}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Profile highlights */}
                <div className="filter-group">
                  <div className="filter-group-title">
                    <span>Profile highlights</span>
                  </div>
                  <div className="filter-options-list">
                    {[
                      { badge: 'PRO', label: 'Featured profile', pill: 'PRO' },
                      { badge: 'L3', label: 'Established practice', pill: 'L3' },
                      { badge: 'L2', label: 'Independent profile', pill: 'L2' },
                      { badge: 'Top Rated', label: 'Top Rated (4.95+ ★)', pill: 'TOP' },
                    ].map((item, idx) => {
                      const isChecked = selectedBadges.includes(item.badge);
                      return (
                        <label key={idx} className="checkbox-label">
                          <div className="checkbox-left">
                            <input
                              type="checkbox"
                              className="sidebar-checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedBadges([...selectedBadges, item.badge]);
                                } else {
                                  setSelectedBadges(selectedBadges.filter((b) => b !== item.badge));
                                }
                                setCurrentPage(1);
                              }}
                            />
                            <span>{item.label}</span>
                          </div>
                          <span className="filter-count-badge">{item.pill}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Key Skills */}
                <div className="filter-group">
                  <div className="filter-group-title">
                    <span>Key Skills</span>
                  </div>
                  <div className="filter-options-list">
                    {['Figma', 'React', 'TypeScript', 'Design Systems', 'Python', 'Three.js', 'Lutron Automation'].map(
                      (sk, idx) => {
                        const isChecked = selectedSkills.includes(sk);
                        return (
                          <label key={idx} className="checkbox-label">
                            <div className="checkbox-left">
                              <input
                                type="checkbox"
                                className="sidebar-checkbox"
                                checked={isChecked}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedSkills([...selectedSkills, sk]);
                                  } else {
                                    setSelectedSkills(selectedSkills.filter((s) => s !== sk));
                                  }
                                  setCurrentPage(1);
                                }}
                              />
                              <span>{sk}</span>
                            </div>
                          </label>
                        );
                      }
                    )}
                  </div>
                </div>

                {/* Languages Filter */}
                <div className="filter-group">
                  <div className="filter-group-title">
                    <span>Languages</span>
                  </div>
                  <div className="filter-options-list">
                    {['English', 'German', 'Swedish', 'French'].map((lang, idx) => {
                      const isChecked = selectedLanguages.includes(lang);
                      return (
                        <label key={idx} className="checkbox-label">
                          <div className="checkbox-left">
                            <input
                              type="checkbox"
                              className="sidebar-checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedLanguages([...selectedLanguages, lang]);
                                } else {
                                  setSelectedLanguages(selectedLanguages.filter((l) => l !== lang));
                                }
                                setCurrentPage(1);
                              }}
                            />
                            <span>{lang}</span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </aside>

              {/* Right Cards Listing Column */}
              <div className="directory-main">
                <div className="directory-toolbar">
                  <div className="directory-count-info" id="directory-count-el">
                    Showing {filteredWorkers.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}-
                    {Math.min(currentPage * pageSize, filteredWorkers.length)} of {filteredWorkers.length} results
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <label htmlFor="directory-sort-select" style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                      Sort By:
                    </label>
                    <select
                      id="directory-sort-select"
                      className="directory-sort-dropdown"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                    >
                      <option value="rating-desc">Highest Rated ★</option>
                      <option value="experience-desc">Most Experienced</option>
                      <option value="name-asc">Alphabetical (A—Z)</option>
                    </select>
                  </div>
                </div>

                <div className="directory-cards-list" id="directory-cards-list">
                  {isLoading ? (
                    [...Array(4)].map((_, i) => (
                      <article
                        key={i}
                        className="bg-white border border-[#EBEBEB] rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start gap-4">
                            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-zinc-100 animate-pulse shrink-0" />
                            <div className="flex-1 min-w-0 space-y-2">
                              <div className="w-36 h-4 bg-zinc-100 rounded animate-pulse" />
                              <div className="w-48 h-3.5 bg-zinc-100 rounded animate-pulse" />
                              <div className="w-40 h-3 bg-zinc-100 rounded animate-pulse" />
                            </div>
                          </div>
                          <div className="w-full max-w-xl h-3.5 bg-zinc-100 rounded animate-pulse mt-3" />
                          <div className="w-3/4 max-w-md h-3.5 bg-zinc-100 rounded animate-pulse mt-1.5" />
                          <div className="flex gap-2 mt-3.5">
                            <div className="w-16 h-6 bg-zinc-100 rounded-md animate-pulse" />
                            <div className="w-20 h-6 bg-zinc-100 rounded-md animate-pulse" />
                            <div className="w-16 h-6 bg-zinc-100 rounded-md animate-pulse" />
                          </div>
                        </div>
                        <div className="flex sm:flex-row md:flex-col items-center sm:items-end justify-between md:justify-center gap-4 shrink-0 md:pl-5 md:border-l md:border-[#EBEBEB]">
                          <div className="w-36 sm:w-44 h-24 sm:h-28 rounded-lg bg-zinc-100 animate-pulse shrink-0" />
                          <div className="w-28 h-9 bg-zinc-100 rounded-lg animate-pulse" />
                        </div>
                      </article>
                    ))
                  ) : paginatedWorkers.length > 0 ? (
                    paginatedWorkers.map((w) => {
                      const featuredProject =
                        w.portfolio && w.portfolio[0]
                          ? w.portfolio[0]
                          : {
                              title: `${w.name} Flagship Project`,
                              category: w.craftTitle || w.trade,
                              image: w.image,
                            };
                      const avatarSrc = w.image?.startsWith('assets/') ? `/${w.image}` : (w.image || '/assets/images/hero_craftsman.jpg');

                      return (
                        <article
                          key={w.id}
                          className="group relative bg-white border border-[#EBEBEB] hover:border-zinc-300 rounded-sm p-5 sm:p-6 transition-all duration-200 hover:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.06)] cursor-pointer"
                          onClick={() => openWorker(w)}
                        >
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                            {/* Left Column: Identity, Bio & Skills */}
                            <div className="flex-1 min-w-0">
                              {/* Identity Block */}
                              <div className="flex items-start gap-4">
                                <div className="relative shrink-0">
                                  <img
                                    src={avatarSrc}
                                    alt={w.name}
                                    className="w-13 h-13 sm:w-14 sm:h-14 rounded-sm object-cover border border-[#EBEBEB]"
                                    loading="lazy"
                                  />
                                  <span
                                    className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white"
                                    title="Available"
                                  />
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <h3 className="text-base sm:text-lg font-semibold text-[#0F0F0F] group-hover:text-[#504CFF] transition-colors truncate">
                                      {w.name}
                                    </h3>
                                    <span title="Verified Specialist" className="shrink-0 text-[#504CFF]">
                                      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                                      </svg>
                                    </span>
                                  </div>

                                  <div className="text-xs sm:text-sm font-medium text-zinc-500 truncate mt-0.5">
                                    {w.craftTitle || w.trade}
                                  </div>

                                  {/* Meta line: Location, Experience, Rating */}
                                  <div className="flex items-center gap-2.5 text-xs text-zinc-500 mt-2 flex-wrap">
                                    {w.location && (
                                      <span className="inline-flex items-center gap-1 text-zinc-600">
                                        <svg
                                          width="12"
                                          height="12"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="2"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          className="text-zinc-400"
                                        >
                                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                          <circle cx="12" cy="10" r="3" />
                                        </svg>
                                        <span>{w.location.split('&')[0].trim()}</span>
                                      </span>
                                    )}
                                    {w.experienceYears ? (
                                      <>
                                        <span className="text-zinc-300">•</span>
                                        <span>{w.experienceYears}y experience</span>
                                      </>
                                    ) : null}
                                    <span className="text-zinc-300">•</span>
                                    <span className="inline-flex items-center gap-1 font-semibold text-zinc-800">
                                      <span className="text-amber-500">★</span>
                                      <span>{w.rating?.toFixed(1) || '5.0'}</span>
                                      <span className="text-zinc-400 font-normal">({w.reviewsCount || 0})</span>
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Bio Snippet */}
                              {w.bio && (
                                <p className="text-xs sm:text-sm text-zinc-600 line-clamp-2 leading-relaxed mt-3 max-w-2xl">
                                  {w.bio}
                                </p>
                              )}

                              {/* Skill Pills */}
                              {w.skills && w.skills.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5 mt-3.5">
                                  {w.skills.slice(0, 4).map((s, sIdx) => (
                                    <span
                                      key={sIdx}
                                      className="text-xs font-medium text-zinc-700 bg-zinc-100 px-2.5 py-1 rounded-md border border-zinc-200/50"
                                    >
                                      {s}
                                    </span>
                                  ))}
                                  {w.skills.length > 4 && (
                                    <span className="text-xs text-zinc-400 font-medium px-1">
                                      +{w.skills.length - 4}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Right Column: Flagship Project Preview & View Profile Button */}
                            <div className="flex sm:flex-row md:flex-col items-center sm:items-end justify-between md:justify-center gap-4 shrink-0 md:pl-5 md:border-l md:border-[#EBEBEB]">
                              {featuredProject.image && (
                                <div className="relative w-36 sm:w-44 h-24 sm:h-28 rounded-sm overflow-hidden bg-zinc-100 border border-[#EBEBEB] shrink-0">
                                  <img
                                    src={featuredProject.image}
                                    alt={featuredProject.title}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                                    loading="lazy"
                                  />
                                  <span className="absolute bottom-1.5 left-1.5 text-[10px] font-medium text-zinc-800 bg-white/95 px-2 py-0.5 rounded border border-zinc-200/60 truncate max-w-[85%] shadow-2xs">
                                    {featuredProject.category || 'Featured'}
                                  </span>
                                </div>
                              )}

                              <Link
                                href={`/freelancer/${w.id}`}
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center justify-center gap-1.5 
                                btn btn-primary btn-md
                                "
                              >
                                <span>View Profile</span>
                                <span className="text-zinc-400">→</span>
                              </Link>
                            </div>
                          </div>
                        </article>
                      );
                    })
                  ) : (
                    <div className="data-not-found-state">
                      <div className="not-found-icon-wrap">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10"></circle>
                          <line x1="12" y1="8" x2="12" y2="12"></line>
                          <line x1="12" y1="16" x2="12.01" y2="16"></line>
                        </svg>
                      </div>
                      <h4 className="not-found-title">No specialists found</h4>
                      <p className="not-found-desc">No independent talent matches your active filter criteria. Try adjusting your search or clearing filters.</p>
                      <button type="button" className="btn btn-outline btn-sm not-found-retry-btn" onClick={handleResetFilters}>
                        Reset All Filters
                      </button>
                    </div>
                  )}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="directory-pagination" style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '32px' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={currentPage === 1}
                      onClick={() => {
                        setCurrentPage((p) => Math.max(1, p - 1));
                        window.scrollTo({ top: 300, behavior: 'smooth' });
                      }}
                    >
                      ← Previous
                    </button>
                    {[...Array(totalPages)].map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        className={`btn btn-sm ${currentPage === i + 1 ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => {
                          setCurrentPage(i + 1);
                          window.scrollTo({ top: 300, behavior: 'smooth' });
                        }}
                      >
                        {i + 1}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={currentPage === totalPages}
                      onClick={() => {
                        setCurrentPage((p) => Math.min(totalPages, p + 1));
                        window.scrollTo({ top: 300, behavior: 'smooth' });
                      }}
                    >
                      Next →
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* Profile Detail Quick Modal */}
      <WorkerModal
        worker={selectedWorker}
        isOpen={isModalOpen}
        onClose={closeWorkerModal}
      />
    </>
  );
}

export default function FreelancersPage() {
  return (
    <Suspense fallback={<div style={{ padding: '80px', textAlign: 'center' }}>Loading Freelancers Directory...</div>}>
      <FreelancersDirectoryContent />
    </Suspense>
  );
}
