'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { useToast } from '@/context/toast-context';
import {
  saveWorkerProfile,
  getPlatformClicks,
  getWorkerReviews,
  fetchWorkerByIdFromDb,
  fetchCategoriesFromDb,
} from '@/lib/workers-data';
import { changePassword } from '@/lib/auth';
import {
  apiUploadFile,
  apiGetPlatformCatalog,
  apiSaveWorkerPlatform,
  apiDeleteWorkerPlatform,
  apiSaveWorkerPortfolio,
  apiDeleteWorkerPortfolio,
  apiSaveWorkerExperience,
  apiDeleteWorkerExperience,
  apiGetCurrentUser,
} from '@/lib/api-client';
import type { Worker, PlatformCatalog, Review } from '@/types';
import {
  DashboardShell,
  type DashboardTab,
} from '@/components/dashboard/DashboardShell';
import {
  StudioOverviewView,
  StudioProfileView,
  StudioPlatformsView,
  StudioPortfolioView,
  StudioSkillsView,
  StudioExperienceView,
  StudioReviewsView,
  StudioSettingsView,
} from '@/components/dashboard/DashboardViews';
import {
  ProjectModal,
  ExperienceModal,
  PlatformModal,
  type ProjectFormState,
  type ExperienceFormState,
  type PlatformLinkFormState,
} from '@/components/dashboard/DashboardModals';

const VALID_TABS: DashboardTab[] = [
  'overview',
  'profile',
  'platforms',
  'portfolio',
  'skills',
  'experience',
  'reviews',
  'settings',
];

const HASH_ALIAS: Record<string, DashboardTab> = {
  personal: 'profile',
  summary: 'profile',
  categories: 'profile',
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading: authLoading, logout: authLogout } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [worker, setWorker] = useState<Worker | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [platformCatalog, setPlatformCatalog] = useState<PlatformCatalog[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);

  // Modals
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [projectEditIndex, setProjectEditIndex] = useState(-1);
  const [projectForm, setProjectForm] = useState<ProjectFormState>({
    title: '',
    category: '',
    year: '',
    image: '',
    description: '',
    tags: '',
  });

  const [isExpModalOpen, setIsExpModalOpen] = useState(false);
  const [expEditIndex, setExpEditIndex] = useState(-1);
  const [expForm, setExpForm] = useState<ExperienceFormState>({
    role: '',
    company: '',
    period: '',
    description: '',
  });

  const [isPlatformModalOpen, setIsPlatformModalOpen] = useState(false);
  const [platformEditIndex, setPlatformEditIndex] = useState(-1);
  const [platformForm, setPlatformForm] = useState<PlatformLinkFormState>({
    catalogPlatformId: '',
    url: '',
    badge: '',
    actionText: '',
  });

  // Skills
  const [newSkillInput, setNewSkillInput] = useState('');

  // Password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Copy state
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedPlatformUrl, setCopiedPlatformUrl] = useState<string | null>(null);

  // Metrics & reviews
  const [clicksCount, setClicksCount] = useState(0);
  const [reviewsList, setReviewsList] = useState<Review[]>([]);

  // File refs
  const avatarFileInputRef = useRef<HTMLInputElement>(null);
  const projectFileInputRef = useRef<HTMLInputElement>(null);

  const reloadWorker = async () => {
    if (!user) return;
    const workerId = worker?.id || user.workerId;
    if (workerId) {
      const live = await fetchWorkerByIdFromDb(workerId);
      if (live) {
        setWorker(live);
        return;
      }
    }
    const fresh = await apiGetCurrentUser();
    if (fresh?.workerId) {
      const live = await fetchWorkerByIdFromDb(fresh.workerId);
      if (live) setWorker(live);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/signin?redirect=/dashboard');
      return;
    }
    if (user.role === 'admin') {
      router.push('/admin');
      return;
    }

    const loadData = async () => {
      setIsDataLoading(true);
      apiGetPlatformCatalog()
        .then(setPlatformCatalog)
        .catch((error) =>
          showToast(
            error instanceof Error ? error.message : 'Failed to load platforms.',
          ),
        );

      let loadedWorker: Worker | null = null;
      if (user.workerId) {
        loadedWorker = await fetchWorkerByIdFromDb(user.workerId);
      }
      if (!loadedWorker) {
        const me = await apiGetCurrentUser();
        if (me?.workerId) {
          loadedWorker = await fetchWorkerByIdFromDb(me.workerId);
        }
      }

      setWorker(loadedWorker);
      setIsDataLoading(false);

      if (loadedWorker?.id) {
        getPlatformClicks(loadedWorker.id).then((c) => {
          if (typeof c === 'number') setClicksCount(c);
        });
        getWorkerReviews(loadedWorker.id).then((revs) => {
          if (Array.isArray(revs)) setReviewsList(revs);
        });
      }

      fetchCategoriesFromDb().then((cats) => {
        if (cats && cats.length > 0) setCategories(cats);
      });
    };

    loadData();

    const applyHash = () => {
      const raw = window.location.hash.replace('#', '');
      const target = HASH_ALIAS[raw] || (raw as DashboardTab);
      if (VALID_TABS.includes(target)) setActiveTab(target);
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, [user, authLoading, router]);

  const switchTab = (tab: DashboardTab) => {
    setActiveTab(tab);
    window.location.hash = `#${tab}`;
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveWorker = async (updated: Worker) => {
    setWorker({ ...updated });
    const res = await saveWorkerProfile(updated);
    if (!res) showToast('Could not sync changes to server.');
  };

  const handleTogglePublication = async () => {
    if (!worker) return;
    const newStatus = worker.status === 'draft' ? 'published' : 'draft';
    const updated: Worker = { ...worker, status: newStatus };
    await handleSaveWorker(updated);
    showToast(newStatus === 'published' ? 'Profile published' : 'Moved to draft');
  };

  const handleAvatarFile = async (file: File) => {
    if (!worker) return;
    if (!file.type.startsWith('image/')) {
      showToast('Select a valid image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be 5MB or smaller.');
      return;
    }
    const uploadRes = await apiUploadFile(file);
    if (uploadRes.success && uploadRes.url) {
      await handleSaveWorker({ ...worker, image: uploadRes.url });
      showToast('Profile photo updated');
    } else {
      const reader = new FileReader();
      reader.onload = async (event) => {
        await handleSaveWorker({ ...worker, image: event.target?.result as string });
        showToast('Profile photo saved');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResetAvatar = async () => {
    if (!worker) return;
    await handleSaveWorker({ ...worker, image: '/assets/images/hero_craftsman.jpg' });
    showToast('Photo reset to default');
  };

  const handleCopyPublicLink = () => {
    if (!worker) return;
    const fullUrl = `${window.location.origin}/freelancer/${encodeURIComponent(worker.id)}`;
    navigator.clipboard
      ?.writeText(fullUrl)
      .then(() => {
        setCopiedLink(true);
        showToast('Profile link copied');
        setTimeout(() => setCopiedLink(false), 2000);
      })
      .catch(() => showToast(fullUrl));
  };

  const handleCopyPlatformUrl = (url: string) => {
    navigator.clipboard
      ?.writeText(url)
      .then(() => {
        setCopiedPlatformUrl(url);
        showToast('Link copied');
        setTimeout(() => setCopiedPlatformUrl(null), 2000);
      })
      .catch(() => showToast(url));
  };

  const handlePersonalInfoSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!worker) return;
    const formData = new FormData(e.currentTarget);
    const updated: Worker = {
      ...worker,
      name: (formData.get('name') as string).trim() || worker.name,
      craftTitle: (formData.get('craftTitle') as string).trim() || worker.craftTitle,
      trade: (formData.get('trade') as string) || worker.trade,
      location: (formData.get('location') as string).trim() || worker.location,
      hourlyRate:
        parseInt(formData.get('hourlyRate') as string, 10) ||
        worker.hourlyRate ||
        85,
      experienceYears:
        parseInt(formData.get('experienceYears') as string, 10) ||
        worker.experienceYears ||
        5,
      language: (formData.get('language') as string).trim() || worker.language,
      availability: (formData.get('availability') as string) || worker.availability,
      workPreference:
        (formData.get('workPreference') as string) || worker.workPreference,
      responseTime: (formData.get('responseTime') as string) || worker.responseTime,
      website: (formData.get('website') as string).trim() || worker.website,
      email: (formData.get('email') as string).trim() || worker.email,
      phone: (formData.get('phone') as string).trim() || worker.phone,
      bio: (formData.get('bio') as string).trim() || worker.bio,
      about: (formData.get('about') as string).trim() || worker.about,
      guarantee: (formData.get('guarantee') as string).trim() || worker.guarantee,
    };
    await handleSaveWorker(updated);
    showToast('Profile saved');
  };

  const handleAddSkill = async (skillToAdd?: string) => {
    if (!worker) return;
    const skill = (skillToAdd || newSkillInput).trim();
    if (!skill) return;
    const currentSkills = worker.skills || [];
    if (currentSkills.includes(skill)) {
      showToast('Skill already added');
      return;
    }
    await handleSaveWorker({ ...worker, skills: [...currentSkills, skill] });
    setNewSkillInput('');
    showToast(`Added ${skill}`);
  };

  const handleRemoveSkill = async (index: number) => {
    if (!worker) return;
    const currentSkills = [...(worker.skills || [])];
    currentSkills.splice(index, 1);
    await handleSaveWorker({ ...worker, skills: currentSkills });
  };

  /* ── Project handlers ── */

  const openAddProjectModal = () => {
    setProjectEditIndex(-1);
    setProjectForm({
      title: '',
      category: worker?.trade || '',
      year: new Date().getFullYear().toString(),
      image: '',
      description: '',
      tags: '',
    });
    setIsProjectModalOpen(true);
  };

  const openEditProjectModal = (index: number) => {
    const p = worker?.portfolio?.[index];
    if (!p) return;
    setProjectEditIndex(index);
    setProjectForm({
      title: p.title || '',
      category: p.category || worker?.trade || '',
      year: p.year || '',
      image: p.image || '',
      description: p.description || '',
      tags: (p.tags || []).join(', '),
    });
    setIsProjectModalOpen(true);
  };

  const handleProjectFileSelect = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('Select a valid image file.');
      return;
    }
    const res = await apiUploadFile(file);
    if (res.success && res.url) {
      setProjectForm((p) => ({ ...p, image: res.url! }));
      showToast('Project image uploaded');
    } else {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setProjectForm((p) => ({ ...p, image: ev.target?.result as string }));
        showToast('Project image loaded');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProjectModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!worker) return;
    const tagsArr = projectForm.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const payload = {
      id: projectEditIndex >= 0 ? worker.portfolio?.[projectEditIndex]?.id : undefined,
      title: projectForm.title.trim(),
      category: projectForm.category || worker.trade,
      year: projectForm.year.trim() || undefined,
      image: projectForm.image.trim() || '/assets/images/hero_craftsman.jpg',
      description: projectForm.description.trim() || undefined,
      tags: tagsArr,
    };
    const ok = await apiSaveWorkerPortfolio(worker.id, payload);
    if (ok) {
      showToast(projectEditIndex >= 0 ? 'Project updated' : 'Project added');
      setIsProjectModalOpen(false);
      await reloadWorker();
    } else {
      showToast('Failed to save project.');
    }
  };

  const handleDeleteProject = async (index: number) => {
    const p = worker?.portfolio?.[index];
    if (!worker || !p) return;
    if (p.id) {
      const ok = await apiDeleteWorkerPortfolio(worker.id, p.id);
      if (ok) {
        showToast('Project deleted');
        await reloadWorker();
        return;
      }
    }
    const portfolio = [...(worker.portfolio || [])];
    portfolio.splice(index, 1);
    await handleSaveWorker({ ...worker, portfolio });
    showToast('Project removed');
  };

  /* ── Experience handlers ── */

  const openAddExpModal = () => {
    setExpEditIndex(-1);
    setExpForm({ role: '', company: '', period: '', description: '' });
    setIsExpModalOpen(true);
  };

  const openEditExpModal = (index: number) => {
    const exp = worker?.experience?.[index];
    if (!exp) return;
    setExpEditIndex(index);
    setExpForm({
      role: exp.role || '',
      company: exp.company || '',
      period: exp.period || '',
      description: exp.description || '',
    });
    setIsExpModalOpen(true);
  };

  const handleExpModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!worker) return;
    const ok = await apiSaveWorkerExperience(worker.id, {
      id: expEditIndex >= 0 ? worker.experience?.[expEditIndex]?.id : undefined,
      role: expForm.role.trim(),
      company: expForm.company.trim(),
      period: expForm.period.trim(),
      description: expForm.description.trim() || undefined,
    });
    if (ok) {
      showToast(expEditIndex >= 0 ? 'Experience updated' : 'Experience added');
      setIsExpModalOpen(false);
      await reloadWorker();
    } else {
      showToast('Failed to save experience.');
    }
  };

  const handleDeleteExp = async (index: number) => {
    const exp = worker?.experience?.[index];
    if (!worker || !exp) return;
    if (exp.id) {
      const ok = await apiDeleteWorkerExperience(worker.id, exp.id);
      if (ok) {
        showToast('Experience removed');
        await reloadWorker();
        return;
      }
    }
    const experience = [...(worker.experience || [])];
    experience.splice(index, 1);
    await handleSaveWorker({ ...worker, experience });
    showToast('Experience removed');
  };

  /* ── Platform handlers ── */

  const openAddPlatformModal = (catalogPlatformId = '') => {
    setPlatformEditIndex(-1);
    setPlatformForm({ catalogPlatformId, url: '', badge: '', actionText: '' });
    setIsPlatformModalOpen(true);
  };

  const openEditPlatformModal = (index: number) => {
    const p = worker?.platforms?.[index];
    if (!p) return;
    setPlatformEditIndex(index);
    setPlatformForm({
      catalogPlatformId:
        p.catalogPlatformId ||
        platformCatalog.find(
          (item) => item.name.toLowerCase() === p.name.toLowerCase(),
        )?.id ||
        '',
      url: p.url || '',
      badge: p.badge || '',
      actionText: p.actionText || '',
    });
    setIsPlatformModalOpen(true);
  };

  const handlePlatformModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!worker) return;
    const catalogPlatform = platformCatalog.find(
      (item) => item.id === platformForm.catalogPlatformId,
    );
    if (!catalogPlatform) {
      showToast('Choose a platform from the catalog.');
      return;
    }
    const ok = await apiSaveWorkerPlatform(worker.id, {
      id:
        platformEditIndex >= 0 ? worker.platforms?.[platformEditIndex]?.id : undefined,
      catalogPlatformId: catalogPlatform.id,
      url: platformForm.url.trim(),
      badge: platformForm.badge.trim() || 'Verified Profile',
      actionText: platformForm.actionText.trim() || `Visit ${catalogPlatform.name}`,
      active: true,
    });
    if (ok) {
      showToast(
        platformEditIndex >= 0
          ? 'Platform link updated'
          : `Connected ${catalogPlatform.name}`,
      );
      setIsPlatformModalOpen(false);
      await reloadWorker();
    } else {
      showToast('Failed to save platform link.');
    }
  };

  const handleDeletePlatform = async (index: number) => {
    const p = worker?.platforms?.[index];
    if (!worker || !p) return;
    if (p.id) {
      const ok = await apiDeleteWorkerPlatform(worker.id, p.id);
      if (ok) {
        showToast('Platform removed');
        await reloadWorker();
        return;
      }
    }
    const platforms = [...(worker.platforms || [])];
    platforms.splice(index, 1);
    await handleSaveWorker({ ...worker, platforms });
    showToast('Platform removed');
  };

  /* ── Password & Account handlers ── */

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      showToast('Enter your current password.');
      return;
    }
    if (newPassword.length < 6) {
      showToast('New password must be at least 6 characters.');
      return;
    }
    if (confirmPassword && newPassword !== confirmPassword) {
      showToast('Passwords do not match.');
      return;
    }
    setPasswordLoading(true);
    const result = await changePassword(currentPassword, newPassword);
    setPasswordLoading(false);
    if (result.success) {
      showToast('Password updated');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      showToast(result.message || 'Current password is incorrect.');
    }
  };

  const handleResetProfile = async () => {
    if (!worker) return;
    const fresh = await fetchWorkerByIdFromDb(worker.id);
    if (fresh) {
      setWorker(fresh);
      showToast('Profile reloaded');
    }
  };

  const handleSignOut = () => {
    authLogout('/');
  };

  if (authLoading || !user || isDataLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FB] flex items-center justify-center">
        <div className="text-sm text-slate-400">Loading...</div>
      </div>
    );
  }

  if (!worker) {
    return (
      <div className="min-h-screen bg-[#F8F9FB] flex flex-col items-center justify-center gap-3 p-4">
        <div className="text-sm text-slate-700 font-medium">
          Could not load your freelancer profile.
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="h-9 px-3.5 rounded-md border border-slate-200 bg-white text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          Sign out
        </button>
      </div>
    );
  }

  return (
    <DashboardShell
      activeTab={activeTab}
      onSelectTab={switchTab}
      user={user}
      worker={worker}
      isUserMenuOpen={isUserMenuOpen}
      setIsUserMenuOpen={setIsUserMenuOpen}
      isMobileMenuOpen={isMobileMenuOpen}
      setIsMobileMenuOpen={setIsMobileMenuOpen}
      onTogglePublication={handleTogglePublication}
      onSignOut={handleSignOut}
      counts={{
        platforms: worker.platforms?.length ?? 0,
        portfolio: worker.portfolio?.length ?? 0,
        skills: worker.skills?.length ?? 0,
        experience: worker.experience?.length ?? 0,
        reviews: reviewsList.length || worker.reviewsCount || 0,
      }}
    >
      {activeTab === 'overview' && (
        <StudioOverviewView
          worker={worker}
          clicksCount={clicksCount}
          reviewsList={reviewsList}
          copiedLink={copiedLink}
          onCopyLink={handleCopyPublicLink}
          onTogglePublication={handleTogglePublication}
          onNavigate={switchTab}
          onAddProject={openAddProjectModal}
          onAddPlatform={() => openAddPlatformModal()}
        />
      )}

      {activeTab === 'profile' && (
        <StudioProfileView
          worker={worker}
          categories={categories}
          avatarFileInputRef={avatarFileInputRef}
          onAvatarFile={handleAvatarFile}
          onResetAvatar={handleResetAvatar}
          onSubmit={handlePersonalInfoSubmit}
        />
      )}

      {activeTab === 'platforms' && (
        <StudioPlatformsView
          worker={worker}
          platformCatalog={platformCatalog}
          copiedPlatformUrl={copiedPlatformUrl}
          onCopyUrl={handleCopyPlatformUrl}
          onAddPlatform={openAddPlatformModal}
          onEditPlatform={openEditPlatformModal}
          onDeletePlatform={handleDeletePlatform}
        />
      )}

      {activeTab === 'portfolio' && (
        <StudioPortfolioView
          worker={worker}
          onAddProject={openAddProjectModal}
          onEditProject={openEditProjectModal}
          onDeleteProject={handleDeleteProject}
        />
      )}

      {activeTab === 'skills' && (
        <StudioSkillsView
          worker={worker}
          newSkillInput={newSkillInput}
          setNewSkillInput={setNewSkillInput}
          onAddSkill={handleAddSkill}
          onRemoveSkill={handleRemoveSkill}
        />
      )}

      {activeTab === 'experience' && (
        <StudioExperienceView
          worker={worker}
          onAddExp={openAddExpModal}
          onEditExp={openEditExpModal}
          onDeleteExp={handleDeleteExp}
        />
      )}

      {activeTab === 'reviews' && (
        <StudioReviewsView worker={worker} reviewsList={reviewsList} />
      )}

      {activeTab === 'settings' && (
        <StudioSettingsView
          currentPassword={currentPassword}
          setCurrentPassword={setCurrentPassword}
          newPassword={newPassword}
          setNewPassword={setNewPassword}
          confirmPassword={confirmPassword}
          setConfirmPassword={setConfirmPassword}
          passwordLoading={passwordLoading}
          onPasswordSubmit={handleChangePasswordSubmit}
          onResetProfile={handleResetProfile}
          onSignOut={handleSignOut}
        />
      )}

      {isProjectModalOpen && (
        <ProjectModal
          isEditing={projectEditIndex >= 0}
          form={projectForm}
          setForm={setProjectForm}
          fileInputRef={projectFileInputRef}
          onSelectFile={handleProjectFileSelect}
          onSubmit={handleProjectModalSubmit}
          onClose={() => setIsProjectModalOpen(false)}
        />
      )}

      {isExpModalOpen && (
        <ExperienceModal
          isEditing={expEditIndex >= 0}
          form={expForm}
          setForm={setExpForm}
          onSubmit={handleExpModalSubmit}
          onClose={() => setIsExpModalOpen(false)}
        />
      )}

      {isPlatformModalOpen && (
        <PlatformModal
          isEditing={platformEditIndex >= 0}
          form={platformForm}
          setForm={setPlatformForm}
          platformCatalog={platformCatalog}
          onSubmit={handlePlatformModalSubmit}
          onClose={() => setIsPlatformModalOpen(false)}
        />
      )}
    </DashboardShell>
  );
}
