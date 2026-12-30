'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import {
  apiGetWorkers,
  apiGetWorkerById,
  apiSaveWorkerProfile,
  apiUploadFile,
  apiGetPlatformCatalog,
  apiCreatePlatformCatalog,
  apiUpdatePlatformCatalog,
  apiDeletePlatformCatalog,
  apiGetPlatformStats,
  apiGetCategoriesDetailed,
  apiAddCategory,
  apiUpdateCategory,
  apiDeleteCategory,
  apiGetAllPlatformReviews,
  apiModerateReview,
  apiToggleWorkerStatus,
  apiToggleWorkerFeatured,
  apiDeleteWorkerProfile,
  apiCreateWorkerProfile,
  apiGetArticles,
  apiCreateArticle,
  apiUpdateArticle,
  apiToggleArticleStatus,
  apiDeleteArticle,
  apiGetVisitorStatsAndList,
  apiGetVisitorDetails,
  apiDeleteVisitor,
  apiGetFaqs,
  apiCreateFaq,
  apiUpdateFaq,
  apiDeleteFaq,
} from '@/lib/api-client';
import {
  getCurrentAdmin,
  setCurrentAdminSession,
  syncAdminSessionFromBackend,
  adminLogout,
  updateAdminCredentials,
} from '@/lib/auth';
import { useAuth } from '@/context/auth-context';
import { useToast } from '@/context/toast-context';
import {
  Worker,
  Review,
  PlatformStats,
  User,
  BlogArticle,
  CategoryItem,
  VisitorItem,
  VisitorStats,
  FaqItem,
  PlatformCatalog,
} from '@/types';
import { AdminShell } from '@/components/admin/AdminShell';
import {
  OverviewView,
  FreelancersView,
  CategoriesView,
  PlatformsView,
} from '@/components/admin/AdminCoreViews';
import {
  ReviewsView,
  BlogsView,
  FaqsView,
  VisitorsView,
  SettingsView,
} from '@/components/admin/AdminContentViews';
import {
  CategoryModal,
  ViewWorkerModal,
  EditWorkerModal,
  ReviewModal,
  BlogModal,
  VisitorModal,
} from '@/components/admin/AdminModals';
import {
  btnPrimaryCls,
  type AdminTab,
  type EditWorkerFormState,
  type CategoryFormState,
  type BlogFormState,
  type PlatformCatalogFormState,
} from '@/components/admin/admin-types';

const DEFAULT_EDIT_FORM: EditWorkerFormState = {
  name: '',
  trade: 'Web Development',
  craftTitle: '',
  image: '',
  badge: 'PRO',
  badgeLabel: 'Independent Professional',
  hourlyRate: 80,
  location: 'Remote Available',
  experienceYears: 5,
  availability: 'Available Today',
  workPreference: 'Remote First',
  responseTime: 'Within 24 hours',
  language: 'English',
  email: '',
  phone: '',
  website: '',
  bio: '',
  about: '',
  guarantee: 'Direct contact, 0% platform intermediary commission.',
  skillsStr: '',
  certificationsStr: '',
  status: 'published',
  featured: false,
};

const DEFAULT_BLOG_FORM: BlogFormState = {
  title: '',
  category: 'DESIGN & CRAFT',
  standfirst: '',
  heroImage: '',
  caption: '',
  authorId: '',
  readMinutes: 5,
  tagsStr: '',
  proseHtml: '',
  status: 'published',
};

export default function AdminPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const { showToast } = useToast();

  const [isVerifying, setIsVerifying] = useState(true);
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [workersList, setWorkersList] = useState<Worker[]>([]);
  const [categoriesList, setCategoriesList] = useState<CategoryItem[]>([]);
  const [platformCatalog, setPlatformCatalog] = useState<PlatformCatalog[]>([]);
  const [reviewsList, setReviewsList] = useState<Review[]>([]);
  const [articlesList, setArticlesList] = useState<BlogArticle[]>([]);
  const [faqsList, setFaqsList] = useState<FaqItem[]>([]);

  // FAQs state
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');
  const [faqSortOrder, setFaqSortOrder] = useState('0');
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [isSavingFaq, setIsSavingFaq] = useState(false);

  // Visitors state
  const [visitorStats, setVisitorStats] = useState<VisitorStats | null>(null);
  const [visitorsList, setVisitorsList] = useState<VisitorItem[]>([]);
  const [isLoadingVisitors, setIsLoadingVisitors] = useState(false);
  const [visitorSearch, setVisitorSearch] = useState('');
  const [visitorDeviceFilter, setVisitorDeviceFilter] = useState<
    'all' | 'Desktop' | 'Mobile' | 'Tablet'
  >('all');
  const [selectedVisitor, setSelectedVisitor] = useState<VisitorItem | null>(null);
  const [isVisitorModalOpen, setIsVisitorModalOpen] = useState(false);
  const [isLoadingVisitorDetails, setIsLoadingVisitorDetails] = useState(false);
  const [deletingVisitorId, setDeletingVisitorId] = useState<string | null>(null);
  const [copiedUserAgent, setCopiedUserAgent] = useState(false);

  // Blogs state
  const [blogSearch, setBlogSearch] = useState('');
  const [editingBlog, setEditingBlog] = useState<BlogArticle | null>(null);
  const [isCreateBlogModalOpen, setIsCreateBlogModalOpen] = useState(false);
  const [isSubmittingBlog, setIsSubmittingBlog] = useState(false);
  const [isUploadingBlogCover, setIsUploadingBlogCover] = useState(false);
  const blogCoverInputRef = useRef<HTMLInputElement>(null);
  const [blogForm, setBlogForm] = useState<BlogFormState>(DEFAULT_BLOG_FORM);

  // Reviews state
  const [reviewSearch, setReviewSearch] = useState('');
  const [reviewStatusFilter, setReviewStatusFilter] = useState<
    'all' | 'pending' | 'accepted' | 'declined'
  >('all');
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [moderatingId, setModeratingId] = useState<string | null>(null);

  // Header & mobile nav
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Freelancers state
  const [freelancerSearch, setFreelancerSearch] = useState('');
  const [viewingWorker, setViewingWorker] = useState<Worker | null>(null);
  const [editingWorker, setEditingWorker] = useState<Worker | null>(null);
  const [isSavingWorker, setIsSavingWorker] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const editImageFileInputRef = useRef<HTMLInputElement>(null);
  const viewImageFileInputRef = useRef<HTMLInputElement>(null);
  const [editError, setEditError] = useState('');
  const [editForm, setEditForm] = useState<EditWorkerFormState>(DEFAULT_EDIT_FORM);

  // Platform catalog state
  const [editingPlatformCatalog, setEditingPlatformCatalog] =
    useState<PlatformCatalog | null>(null);
  const [platformCatalogForm, setPlatformCatalogForm] =
    useState<PlatformCatalogFormState>({ name: '', logo: '' });
  const [isSavingPlatformCatalog, setIsSavingPlatformCatalog] = useState(false);
  const [isUploadingCatalogLogo, setIsUploadingCatalogLogo] = useState(false);
  const platformCatalogLogoInputRef = useRef<HTMLInputElement>(null);

  // Category state
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const [isUploadingCategoryImage, setIsUploadingCategoryImage] = useState(false);
  const categoryImageInputRef = useRef<HTMLInputElement>(null);
  const [categorySearch, setCategorySearch] = useState('');
  const [categoryForm, setCategoryForm] = useState<CategoryFormState>({
    name: '',
    description: '',
    icon: '',
    image: '',
  });

  // Settings state
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminAvatar, setAdminAvatar] = useState('');
  const [isUploadingAdminPhoto, setIsUploadingAdminPhoto] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const adminPhotoInputRef = useRef<HTMLInputElement>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [settingsFeedback, setSettingsFeedback] = useState<{
    type: 'success' | 'error';
    msg: string;
  } | null>(null);

  const refreshData = async () => {
    const catalogRequest = apiGetPlatformCatalog()
      .then(setPlatformCatalog)
      .catch((error) =>
        showToast(
          error instanceof Error ? error.message : 'Failed to load platform catalog.',
        ),
      );
    try {
      const [s, w, c, r, a, f] = await Promise.all([
        apiGetPlatformStats(),
        apiGetWorkers({ includeDrafts: true }),
        apiGetCategoriesDetailed(),
        apiGetAllPlatformReviews(),
        apiGetArticles({ includeDrafts: true }),
        apiGetFaqs(true),
      ]);
      setStats(s);
      setWorkersList(w.workers);
      setCategoriesList(c);
      setReviewsList(r);
      setArticlesList(a);
      setFaqsList(f);
      await catalogRequest;
    } catch {}
  };

  useEffect(() => {
    const verifyAndLoad = async () => {
      let u = getCurrentAdmin();
      const backendAdmin = await syncAdminSessionFromBackend();
      if (backendAdmin && backendAdmin.role === 'admin') {
        u = backendAdmin;
        setCurrentAdminSession(backendAdmin);
      } else {
        setCurrentAdminSession(null);
        router.push('/admin-login');
        return;
      }
      setAdminUser(u);
      setAdminName(u.name || '');
      setAdminEmail(u.email || '');
      setAdminAvatar(u.avatar || u.image || '');
      await refreshData();
      setIsVerifying(false);
    };
    verifyAndLoad();
  }, [router]);

  const fetchVisitors = async () => {
    try {
      setIsLoadingVisitors(true);
      const data = await apiGetVisitorStatsAndList({
        search: visitorSearch.trim() || undefined,
        device: visitorDeviceFilter === 'all' ? undefined : visitorDeviceFilter,
      });
      setVisitorStats(data.stats);
      setVisitorsList(data.visitors);
    } catch {
    } finally {
      setIsLoadingVisitors(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'visitors') {
      fetchVisitors();
    }
  }, [activeTab, visitorDeviceFilter]);

  /* ── Worker handlers ── */

  const handleCreateNewWorker = async () => {
    const newWorker = await apiCreateWorkerProfile({
      name: 'New Independent Specialist',
      trade: 'Web Development',
      craftTitle: 'Full-Stack Software Engineer',
    });
    await refreshData();
    showToast('Draft specialist profile created');
    setActiveTab('freelancers');
    if (newWorker) {
      await handleOpenEditModal(newWorker);
    }
  };

  const handleToggleStatus = async (id: string) => {
    await apiToggleWorkerStatus(id);
    await refreshData();
    if (viewingWorker && viewingWorker.id === id) {
      setViewingWorker((prev) =>
        prev ? { ...prev, status: prev.status === 'draft' ? 'published' : 'draft' } : null,
      );
    }
    showToast('Freelancer status updated');
  };

  const handleToggleFeatured = async (id: string) => {
    await apiToggleWorkerFeatured(id);
    await refreshData();
    if (viewingWorker && viewingWorker.id === id) {
      setViewingWorker((prev) =>
        prev ? { ...prev, featured: !prev.featured } : null,
      );
    }
    showToast('Freelancer featured status updated');
  };

  const handleDeleteWorker = async (id: string, name: string) => {
    if (!confirm(`Delete profile for "${name}"?`)) return;
    await apiDeleteWorkerProfile(id);
    if (viewingWorker?.id === id) setViewingWorker(null);
    if (editingWorker?.id === id) setEditingWorker(null);
    await refreshData();
    showToast(`Deleted ${name}`);
  };

  const handleViewWorker = async (worker: Worker) => {
    setViewingWorker(worker);
    try {
      const full = await apiGetWorkerById(worker.id);
      if (full) setViewingWorker(full);
    } catch {}
  };

  const handleOpenEditModal = async (worker: Worker) => {
    let full = worker;
    try {
      const fetched = await apiGetWorkerById(worker.id);
      if (fetched) full = fetched;
    } catch {}
    setViewingWorker(null);
    setEditingWorker(full);
    setEditForm({
      name: full.name || '',
      trade: full.trade || 'Web Development',
      craftTitle: full.craftTitle || '',
      image: full.image || '/assets/images/hero_craftsman.jpg',
      badge: full.badge || 'PRO',
      badgeLabel: full.badgeLabel || 'Independent Professional',
      hourlyRate: full.hourlyRate ?? 80,
      location: full.location || 'Remote Available',
      experienceYears: full.experienceYears ?? 5,
      availability: full.availability || 'Available Today',
      workPreference: full.workPreference || 'Remote First',
      responseTime: full.responseTime || 'Within 24 hours',
      language: full.language || 'English',
      email: full.email || '',
      phone: full.phone || '',
      website: full.website || '',
      bio: full.bio || '',
      about: full.about || full.bio || '',
      guarantee: full.guarantee || 'Direct contact, 0% platform intermediary commission.',
      skillsStr: Array.isArray(full.skills) ? full.skills.join(', ') : '',
      certificationsStr: Array.isArray(full.certifications)
        ? full.certifications.join(', ')
        : '',
      status: full.status === 'draft' ? 'draft' : 'published',
      featured: !!full.featured,
    });
    setEditError('');
  };

  const handleSaveEditWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWorker) return;
    if (!editForm.name.trim()) {
      setEditError('Specialist name is required.');
      return;
    }
    setIsSavingWorker(true);
    setEditError('');
    try {
      const skills = editForm.skillsStr
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const certifications = editForm.certificationsStr
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);

      const updates: Partial<Worker> = {
        name: editForm.name.trim(),
        trade: editForm.trade.trim(),
        craftTitle: editForm.craftTitle.trim(),
        image: editForm.image.trim(),
        badge: editForm.badge.trim(),
        badgeLabel: editForm.badgeLabel.trim(),
        hourlyRate: Number(editForm.hourlyRate) || 0,
        location: editForm.location.trim(),
        experienceYears: Number(editForm.experienceYears) || 0,
        availability: editForm.availability.trim(),
        workPreference: editForm.workPreference.trim(),
        responseTime: editForm.responseTime.trim(),
        language: editForm.language.trim(),
        email: editForm.email.trim() || undefined,
        phone: editForm.phone.trim() || undefined,
        website: editForm.website.trim() || undefined,
        bio: editForm.bio.trim(),
        about: editForm.about.trim(),
        guarantee: editForm.guarantee.trim(),
        skills: skills.length > 0 ? skills : [editForm.trade.trim()],
        certifications,
        status: editForm.status,
        featured: editForm.featured,
      };

      const updated = await apiSaveWorkerProfile(editingWorker.id, updates);
      if (updated) {
        showToast(`Updated ${updated.name}`);
        setEditingWorker(null);
        await refreshData();
      } else {
        setEditError('Failed to save profile changes.');
      }
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : 'Unexpected error while saving.',
      );
    } finally {
      setIsSavingWorker(false);
    }
  };

  const handleUploadEditPhoto = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('Select a valid image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be 5MB or smaller.');
      return;
    }
    setIsUploadingPhoto(true);
    try {
      const res = await apiUploadFile(file);
      if (res.success && res.url) {
        setEditForm((prev) => ({ ...prev, image: res.url! }));
        showToast('Photo uploaded');
      } else {
        const reader = new FileReader();
        reader.onload = (e) => {
          setEditForm((prev) => ({ ...prev, image: e.target?.result as string }));
          showToast('Photo loaded');
        };
        reader.readAsDataURL(file);
      }
    } catch {
      showToast('Error uploading photo.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleUploadViewPhoto = async (file: File) => {
    if (!viewingWorker) return;
    if (!file.type.startsWith('image/')) {
      showToast('Select a valid image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be 5MB or smaller.');
      return;
    }
    setIsUploadingPhoto(true);
    try {
      let photoUrl = '';
      const res = await apiUploadFile(file);
      if (res.success && res.url) {
        photoUrl = res.url;
      } else {
        photoUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(file);
        });
      }
      if (photoUrl) {
        await apiSaveWorkerProfile(viewingWorker.id, { image: photoUrl });
        setViewingWorker((prev) => (prev ? { ...prev, image: photoUrl } : null));
        await refreshData();
        showToast('Profile photo updated');
      }
    } catch {
      showToast('Error uploading photo.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  /* ── Category handlers ── */

  const handleOpenCreateCategory = () => {
    setEditingCategory(null);
    setCategoryForm({ name: '', description: '', icon: '', image: '' });
    setIsCategoryModalOpen(true);
  };

  const handleOpenEditCategory = (cat: CategoryItem) => {
    setEditingCategory(cat);
    setCategoryForm({
      name: cat.name,
      description: cat.description || '',
      icon: cat.icon || '',
      image: cat.image || '',
    });
    setIsCategoryModalOpen(true);
  };

  const handleCategoryImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setIsUploadingCategoryImage(true);
    const result = await apiUploadFile(file, { categoryImage: true });
    if (!result.success || !result.url) {
      showToast(result.error || 'Failed to upload category image.');
      setIsUploadingCategoryImage(false);
      return;
    }
    setCategoryForm((prev) => ({ ...prev, image: result.url! }));
    showToast('Category image uploaded');
    setIsUploadingCategoryImage(false);
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.name.trim()) {
      showToast('Enter a category name.');
      return;
    }
    if (!editingCategory && !categoryForm.image) {
      showToast('Upload an image for this category.');
      return;
    }
    setIsSavingCategory(true);
    try {
      if (editingCategory) {
        const updated = await apiUpdateCategory(editingCategory.id, {
          name: categoryForm.name.trim(),
          description: categoryForm.description.trim() || undefined,
          icon: categoryForm.icon.trim() || undefined,
          image: categoryForm.image.trim(),
        });
        if (updated) {
          showToast(`Updated ${updated.name}`);
          setIsCategoryModalOpen(false);
          setEditingCategory(null);
          await refreshData();
        } else {
          showToast('Failed to update category.');
        }
      } else {
        const created = await apiAddCategory(
          categoryForm.name.trim(),
          categoryForm.description.trim() || undefined,
          categoryForm.icon.trim() || undefined,
          categoryForm.image,
        );
        if (created) {
          showToast(`Created ${categoryForm.name}`);
          setIsCategoryModalOpen(false);
          setCategoryForm({ name: '', description: '', icon: '', image: '' });
          await refreshData();
        } else {
          showToast('Failed to create category.');
        }
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error saving category.');
    } finally {
      setIsSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (cat: CategoryItem) => {
    const workerCount = workersList.filter(
      (w) => w.trade.toLowerCase() === cat.name.toLowerCase(),
    ).length;
    const msg =
      workerCount > 0
        ? `"${cat.name}" is assigned to ${workerCount} specialist(s). Delete it?`
        : `Delete category "${cat.name}"?`;
    if (!confirm(msg)) return;
    try {
      const ok = await apiDeleteCategory(cat.id || cat.name);
      if (ok) {
        showToast(`Deleted ${cat.name}`);
        await refreshData();
      } else {
        showToast('Failed to remove category.');
      }
    } catch {
      showToast('Error deleting category.');
    }
  };

  /* ── Platform catalog handlers ── */

  const resetPlatformCatalogForm = () => {
    setEditingPlatformCatalog(null);
    setPlatformCatalogForm({ name: '', logo: '' });
  };

  const handleEditPlatformCatalog = (platform: PlatformCatalog) => {
    setEditingPlatformCatalog(platform);
    setPlatformCatalogForm({ name: platform.name, logo: platform.logo });
  };

  const handlePlatformCatalogLogoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Choose a valid image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Logo must be 5MB or smaller.');
      return;
    }
    setIsUploadingCatalogLogo(true);
    try {
      const result = await apiUploadFile(file, { platformLogo: true });
      if (!result.success || !result.url) {
        showToast(result.error || 'Failed to upload logo.');
        return;
      }
      setPlatformCatalogForm((cur) => ({ ...cur, logo: result.url! }));
      showToast('Platform logo uploaded');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to upload logo.');
    } finally {
      setIsUploadingCatalogLogo(false);
    }
  };

  const handlePlatformCatalogSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const name = platformCatalogForm.name.trim();
    const logo = platformCatalogForm.logo.trim();
    if (!name || !logo) {
      showToast('Enter a platform name and upload a logo.');
      return;
    }
    setIsSavingPlatformCatalog(true);
    try {
      const saved = editingPlatformCatalog
        ? await apiUpdatePlatformCatalog(editingPlatformCatalog.id, { name, logo })
        : await apiCreatePlatformCatalog({ name, logo });
      if (!saved) {
        showToast('Failed to save platform.');
        return;
      }
      showToast(
        `${saved.name} ${editingPlatformCatalog ? 'updated' : 'created'}`,
      );
      setPlatformCatalog((cur) =>
        editingPlatformCatalog
          ? cur.map((p) => (p.id === saved.id ? saved : p))
          : [...cur, saved].sort((a, b) => a.name.localeCompare(b.name)),
      );
      resetPlatformCatalogForm();
      await refreshData();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to save platform.');
    } finally {
      setIsSavingPlatformCatalog(false);
    }
  };

  const handleDeletePlatformCatalog = async (platform: PlatformCatalog) => {
    if (!confirm(`Delete "${platform.name}" from platform catalog?`)) return;
    const deleted = await apiDeletePlatformCatalog(platform.id);
    if (!deleted) {
      showToast('Failed to delete platform.');
      return;
    }
    if (editingPlatformCatalog?.id === platform.id) resetPlatformCatalogForm();
    setPlatformCatalog((cur) => cur.filter((p) => p.id !== platform.id));
    showToast(`Deleted ${platform.name}`);
    await refreshData();
  };

  /* ── Review handlers ── */

  const handleModerateReview = async (
    reviewId: string,
    action: 'approve' | 'flag' | 'unflag' | 'delete',
  ) => {
    if (action === 'delete' && !window.confirm('Delete this review permanently?')) {
      return;
    }
    setModeratingId(reviewId);
    try {
      const ok = await apiModerateReview(reviewId, action);
      if (ok) {
        setReviewsList((prev) =>
          action === 'delete'
            ? prev.filter((r) => r.id !== reviewId)
            : prev.map((r) =>
                r.id === reviewId
                  ? {
                      ...r,
                      approved: action === 'approve' || action === 'unflag',
                      flagged: action === 'flag',
                    }
                  : r,
              ),
        );
        if (selectedReview && selectedReview.id === reviewId) {
          if (action === 'delete') {
            setSelectedReview(null);
            setIsReviewModalOpen(false);
          } else {
            setSelectedReview((prev) =>
              prev
                ? {
                    ...prev,
                    approved: action === 'approve' || action === 'unflag',
                    flagged: action === 'flag',
                  }
                : null,
            );
          }
        }
        showToast(
          action === 'delete'
            ? 'Review deleted'
            : action === 'flag'
            ? 'Review declined'
            : 'Review accepted',
        );
        await refreshData();
      } else {
        showToast('Failed to update review.');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error updating review.');
    } finally {
      setModeratingId(null);
    }
  };

  /* ── Blog handlers ── */

  const handleUploadBlogCover = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('Select a valid image file.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      showToast('Image must be 8MB or smaller.');
      return;
    }
    setIsUploadingBlogCover(true);
    try {
      const res = await apiUploadFile(file);
      if (res.success && res.url) {
        setBlogForm((prev) => ({ ...prev, heroImage: res.url! }));
        showToast('Cover uploaded');
      } else {
        const reader = new FileReader();
        reader.onload = (e) => {
          setBlogForm((prev) => ({ ...prev, heroImage: e.target?.result as string }));
          showToast('Cover loaded');
        };
        reader.readAsDataURL(file);
      }
    } catch {
      showToast('Error uploading image.');
    } finally {
      setIsUploadingBlogCover(false);
    }
  };

  const handleOpenCreateBlog = () => {
    setEditingBlog(null);
    setBlogForm(DEFAULT_BLOG_FORM);
    setIsCreateBlogModalOpen(true);
  };

  const handleOpenEditBlog = (art: BlogArticle) => {
    setEditingBlog(art);
    setBlogForm({
      title: art.title,
      category: art.category,
      standfirst: art.standfirst,
      heroImage: art.heroImage,
      caption: art.caption,
      authorId:
        art.author?.id && !art.author.id.startsWith('author-') ? art.author.id : '',
      readMinutes: art.readMinutes || 5,
      tagsStr: (art.tags || []).join(', '),
      proseHtml: art.proseHtml,
      status: art.status || 'published',
    });
    setIsCreateBlogModalOpen(true);
  };

  const handleToggleBlogStatus = async (id: string) => {
    try {
      const updated = await apiToggleArticleStatus(id);
      if (updated) {
        setArticlesList((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status: updated.status } : a)),
        );
        showToast(updated.status === 'published' ? 'Article live' : 'Moved to draft');
        await refreshData();
      }
    } catch {
      showToast('Error toggling article status.');
    }
  };

  const handleBlogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !blogForm.title.trim() ||
      !blogForm.standfirst.trim() ||
      !blogForm.proseHtml.trim()
    ) {
      showToast('Title, summary, and content are required.');
      return;
    }
    setIsSubmittingBlog(true);
    try {
      const payload = {
        title: blogForm.title.trim(),
        category: blogForm.category.trim().toUpperCase(),
        standfirst: blogForm.standfirst.trim(),
        heroImage: blogForm.heroImage.trim() || undefined,
        caption: blogForm.caption.trim() || undefined,
        authorId: blogForm.authorId || undefined,
        readMinutes: Number(blogForm.readMinutes) || 5,
        tags: blogForm.tagsStr
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        proseHtml: blogForm.proseHtml.trim(),
        status: blogForm.status,
      };
      if (editingBlog) {
        const updated = await apiUpdateArticle(editingBlog.id, payload);
        if (updated) {
          showToast('Article updated');
          setIsCreateBlogModalOpen(false);
          setEditingBlog(null);
          await refreshData();
        } else {
          showToast('Failed to update article.');
        }
      } else {
        const created = await apiCreateArticle(payload);
        if (created) {
          showToast('Article created');
          setIsCreateBlogModalOpen(false);
          setBlogForm(DEFAULT_BLOG_FORM);
          await refreshData();
        } else {
          showToast('Failed to create article.');
        }
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error saving article.');
    } finally {
      setIsSubmittingBlog(false);
    }
  };

  const handleDeleteBlog = async (id: string, title: string) => {
    if (!confirm(`Delete article "${title}"?`)) return;
    try {
      const ok = await apiDeleteArticle(id);
      if (ok) {
        showToast(`Deleted "${title}"`);
        setArticlesList((prev) => prev.filter((a) => a.id !== id));
        await refreshData();
      } else {
        showToast('Failed to delete article.');
      }
    } catch {
      showToast('Error deleting article.');
    }
  };

  /* ── FAQ handlers ── */

  const handleFaqSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqQuestion.trim() || !faqAnswer.trim()) {
      showToast('Enter both a question and answer.');
      return;
    }
    setIsSavingFaq(true);
    try {
      if (editingFaq) {
        const res = await apiUpdateFaq(editingFaq.id, {
          question: faqQuestion.trim(),
          answer: faqAnswer.trim(),
          sortOrder: Number(faqSortOrder) || 0,
        });
        if (res.success) {
          showToast('FAQ updated');
          setEditingFaq(null);
          setFaqQuestion('');
          setFaqAnswer('');
          setFaqSortOrder('0');
          await refreshData();
        } else {
          showToast(res.error || 'Failed to update FAQ.');
        }
      } else {
        const res = await apiCreateFaq({
          question: faqQuestion.trim(),
          answer: faqAnswer.trim(),
          sortOrder: Number(faqSortOrder) || faqsList.length + 1,
          active: true,
        });
        if (res.success) {
          showToast('FAQ added');
          setFaqQuestion('');
          setFaqAnswer('');
          setFaqSortOrder('0');
          await refreshData();
        } else {
          showToast(res.error || 'Failed to create FAQ.');
        }
      }
    } finally {
      setIsSavingFaq(false);
    }
  };

  const handleToggleFaqActive = async (faq: FaqItem) => {
    const res = await apiUpdateFaq(faq.id, { active: !faq.active });
    if (res.success) {
      showToast(faq.active ? 'FAQ hidden' : 'FAQ visible');
      await refreshData();
    }
  };

  const handleDeleteFaq = async (faq: FaqItem) => {
    if (!confirm('Delete this FAQ item?')) return;
    const ok = await apiDeleteFaq(faq.id);
    if (ok) {
      showToast('FAQ deleted');
      if (editingFaq?.id === faq.id) {
        setEditingFaq(null);
        setFaqQuestion('');
        setFaqAnswer('');
        setFaqSortOrder('0');
      }
      await refreshData();
    }
  };

  /* ── Visitor handlers ── */

  const handleOpenVisitorDetails = async (vis: VisitorItem) => {
    setSelectedVisitor(vis);
    setIsVisitorModalOpen(true);
    setCopiedUserAgent(false);
    try {
      setIsLoadingVisitorDetails(true);
      const full = await apiGetVisitorDetails(vis.id);
      if (full) setSelectedVisitor(full);
    } catch {
    } finally {
      setIsLoadingVisitorDetails(false);
    }
  };

  const handleDeleteVisitor = async (id: string, visitorId: string) => {
    if (!confirm(`Delete visitor "${visitorId}" and browsing history?`)) return;
    try {
      setDeletingVisitorId(id);
      const ok = await apiDeleteVisitor(id);
      if (ok) {
        showToast('Visitor record deleted');
        if (selectedVisitor?.id === id) {
          setIsVisitorModalOpen(false);
          setSelectedVisitor(null);
        }
        await fetchVisitors();
      } else {
        showToast('Failed to delete visitor record.');
      }
    } catch {
      showToast('Error deleting visitor record.');
    } finally {
      setDeletingVisitorId(null);
    }
  };

  const handleCopyUserAgent = (ua?: string | null) => {
    if (!ua) return;
    navigator.clipboard?.writeText(ua).then(() => {
      setCopiedUserAgent(true);
      setTimeout(() => setCopiedUserAgent(false), 2000);
      showToast('User agent copied');
    });
  };

  /* ── Settings handlers ── */

  const handleUploadAdminPhoto = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('Select a valid image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be 5MB or smaller.');
      return;
    }
    setIsUploadingAdminPhoto(true);
    try {
      const res = await apiUploadFile(file);
      if (res.success && res.url) {
        setAdminAvatar(res.url);
        showToast('Avatar uploaded');
      } else {
        const reader = new FileReader();
        reader.onload = (e) => {
          setAdminAvatar(e.target?.result as string);
          showToast('Avatar loaded');
        };
        reader.readAsDataURL(file);
      }
    } catch {
      showToast('Error uploading photo.');
    } finally {
      setIsUploadingAdminPhoto(false);
    }
  };

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsFeedback(null);
    if (newPassword && newPassword.length < 6) {
      setSettingsFeedback({
        type: 'error',
        msg: 'New password must be at least 6 characters.',
      });
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      setSettingsFeedback({ type: 'error', msg: 'Passwords do not match.' });
      return;
    }
    if (newPassword && !currentPassword) {
      setSettingsFeedback({
        type: 'error',
        msg: 'Current password is required to change password.',
      });
      return;
    }
    setIsSavingSettings(true);
    try {
      const res = await updateAdminCredentials({
        currentPassword: currentPassword || undefined,
        newEmail: adminEmail.trim(),
        newName: adminName.trim(),
        newImage: adminAvatar,
        newPassword: newPassword || undefined,
      });
      if (!res.success) {
        setSettingsFeedback({ type: 'error', msg: res.message });
        return;
      }
      setSettingsFeedback({ type: 'success', msg: 'Profile updated.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      if (res.user) {
        setAdminUser(res.user);
        setAdminName(res.user.name || adminName);
        setAdminEmail(res.user.email || adminEmail);
        setAdminAvatar(res.user.image || res.user.avatar || adminAvatar);
      }
      refreshUser();
      await refreshData();
      showToast('Settings saved');
    } catch (err) {
      setSettingsFeedback({
        type: 'error',
        msg: err instanceof Error ? err.message : 'Error updating settings.',
      });
    } finally {
      setIsSavingSettings(false);
    }
  };

  /* ── Filtered slices ── */

  const filteredCategories = categoriesList.filter((cat) => {
    if (!categorySearch.trim()) return true;
    const q = categorySearch.toLowerCase();
    return (
      cat.name.toLowerCase().includes(q) ||
      (cat.description && cat.description.toLowerCase().includes(q)) ||
      (cat.slug && cat.slug.toLowerCase().includes(q))
    );
  });

  const pendingReviewsCount = reviewsList.filter(
    (r) => !r.approved && !r.flagged,
  ).length;
  const acceptedReviewsCount = reviewsList.filter(
    (r) => r.approved && !r.flagged,
  ).length;
  const declinedReviewsCount = reviewsList.filter((r) => r.flagged).length;

  const filteredReviews = reviewsList
    .filter((rev) => {
      if (reviewStatusFilter === 'pending' && (rev.approved || rev.flagged))
        return false;
      if (reviewStatusFilter === 'accepted' && (!rev.approved || rev.flagged))
        return false;
      if (reviewStatusFilter === 'declined' && !rev.flagged) return false;
      if (reviewSearch.trim()) {
        const q = reviewSearch.toLowerCase();
        return (
          (rev.workerName || '').toLowerCase().includes(q) ||
          rev.author.toLowerCase().includes(q) ||
          rev.comment.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const filteredArticles = articlesList.filter((art) => {
    if (!blogSearch.trim()) return true;
    const q = blogSearch.toLowerCase();
    return (
      art.title.toLowerCase().includes(q) ||
      art.category.toLowerCase().includes(q) ||
      art.standfirst.toLowerCase().includes(q) ||
      (art.author?.name && art.author.name.toLowerCase().includes(q))
    );
  });

  const filteredVisitors = visitorsList.filter((vis) => {
    if (
      visitorDeviceFilter !== 'all' &&
      (vis.deviceType || '').toLowerCase() !== visitorDeviceFilter.toLowerCase()
    ) {
      return false;
    }
    if (!visitorSearch.trim()) return true;
    const q = visitorSearch.toLowerCase();
    return (
      (vis.visitorId || '').toLowerCase().includes(q) ||
      (vis.userName || '').toLowerCase().includes(q) ||
      (vis.userEmail || '').toLowerCase().includes(q) ||
      (vis.ipAddress || '').toLowerCase().includes(q) ||
      (vis.browser || '').toLowerCase().includes(q) ||
      (vis.os || '').toLowerCase().includes(q) ||
      (vis.initialLanding || '').toLowerCase().includes(q) ||
      (vis.referrer || '').toLowerCase().includes(q)
    );
  });

  if (isVerifying) {
    return (
      <div className="min-h-screen bg-[#F8F9FB] flex items-center justify-center">
        <div className="text-sm text-slate-400">Loading...</div>
      </div>
    );
  }

  return (
    <AdminShell
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      adminUser={adminUser}
      adminName={adminName}
      adminEmail={adminEmail}
      adminAvatar={adminAvatar}
      isDropdownOpen={isDropdownOpen}
      setIsDropdownOpen={setIsDropdownOpen}
      isMobileMenuOpen={isMobileMenuOpen}
      setIsMobileMenuOpen={setIsMobileMenuOpen}
      onSignOut={() => adminLogout('/admin-login')}
      counts={{
        freelancers: workersList.length,
        categories: categoriesList.length,
        platforms: platformCatalog.length,
        pendingReviews: pendingReviewsCount,
        blogs: articlesList.length,
        faqs: faqsList.length,
      }}
      headerAction={
        activeTab === 'overview' ? (
          <button
            type="button"
            onClick={handleCreateNewWorker}
            className={btnPrimaryCls}
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add freelancer</span>
            <span className="sm:hidden">Add</span>
          </button>
        ) : undefined
      }
    >
      {activeTab === 'overview' && (
        <OverviewView
          stats={stats}
          workersList={workersList}
          categoriesList={categoriesList}
          reviewsList={reviewsList}
          onNavigate={setActiveTab}
          onViewWorker={handleViewWorker}
          onEditWorker={handleOpenEditModal}
          onModerateReview={handleModerateReview}
          moderatingId={moderatingId}
        />
      )}

      {activeTab === 'freelancers' && (
        <FreelancersView
          workersList={workersList}
          search={freelancerSearch}
          setSearch={setFreelancerSearch}
          onAddWorker={handleCreateNewWorker}
          onViewWorker={handleViewWorker}
          onEditWorker={handleOpenEditModal}
          onToggleStatus={handleToggleStatus}
          onToggleFeatured={handleToggleFeatured}
          onDeleteWorker={handleDeleteWorker}
        />
      )}

      {activeTab === 'categories' && (
        <CategoriesView
          categories={filteredCategories}
          workersList={workersList}
          search={categorySearch}
          setSearch={setCategorySearch}
          onCreateCategory={handleOpenCreateCategory}
          onEditCategory={handleOpenEditCategory}
          onDeleteCategory={handleDeleteCategory}
        />
      )}

      {activeTab === 'platforms' && (
        <PlatformsView
          platformCatalog={platformCatalog}
          workersList={workersList}
          editingPlatform={editingPlatformCatalog}
          form={platformCatalogForm}
          setForm={setPlatformCatalogForm}
          isSaving={isSavingPlatformCatalog}
          isUploading={isUploadingCatalogLogo}
          logoInputRef={platformCatalogLogoInputRef}
          onUploadLogo={handlePlatformCatalogLogoUpload}
          onSubmit={handlePlatformCatalogSubmit}
          onEdit={handleEditPlatformCatalog}
          onDelete={handleDeletePlatformCatalog}
          onCancelEdit={resetPlatformCatalogForm}
        />
      )}

      {activeTab === 'reviews' && (
        <ReviewsView
          reviews={filteredReviews}
          totalCount={reviewsList.length}
          pendingCount={pendingReviewsCount}
          acceptedCount={acceptedReviewsCount}
          declinedCount={declinedReviewsCount}
          statusFilter={reviewStatusFilter}
          setStatusFilter={setReviewStatusFilter}
          search={reviewSearch}
          setSearch={setReviewSearch}
          moderatingId={moderatingId}
          onSelectReview={(rev) => {
            setSelectedReview(rev);
            setIsReviewModalOpen(true);
          }}
          onModerate={handleModerateReview}
        />
      )}

      {activeTab === 'blogs' && (
        <BlogsView
          articles={filteredArticles}
          search={blogSearch}
          setSearch={setBlogSearch}
          onCreate={handleOpenCreateBlog}
          onEdit={handleOpenEditBlog}
          onToggleStatus={handleToggleBlogStatus}
          onDelete={handleDeleteBlog}
        />
      )}

      {activeTab === 'faqs' && (
        <FaqsView
          faqsList={faqsList}
          editingFaq={editingFaq}
          faqQuestion={faqQuestion}
          setFaqQuestion={setFaqQuestion}
          faqAnswer={faqAnswer}
          setFaqAnswer={setFaqAnswer}
          faqSortOrder={faqSortOrder}
          setFaqSortOrder={setFaqSortOrder}
          isSavingFaq={isSavingFaq}
          onSubmit={handleFaqSubmit}
          onCancelEdit={() => {
            setEditingFaq(null);
            setFaqQuestion('');
            setFaqAnswer('');
            setFaqSortOrder('0');
          }}
          onEdit={(faq) => {
            setEditingFaq(faq);
            setFaqQuestion(faq.question);
            setFaqAnswer(faq.answer);
            setFaqSortOrder(String(faq.sortOrder));
          }}
          onToggleActive={handleToggleFaqActive}
          onDelete={handleDeleteFaq}
        />
      )}

      {activeTab === 'visitors' && (
        <VisitorsView
          visitorStats={visitorStats}
          visitors={filteredVisitors}
          isLoading={isLoadingVisitors}
          search={visitorSearch}
          setSearch={setVisitorSearch}
          deviceFilter={visitorDeviceFilter}
          setDeviceFilter={setVisitorDeviceFilter}
          deletingId={deletingVisitorId}
          onRefresh={fetchVisitors}
          onInspect={handleOpenVisitorDetails}
          onDelete={handleDeleteVisitor}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsView
          adminName={adminName}
          setAdminName={setAdminName}
          adminEmail={adminEmail}
          setAdminEmail={setAdminEmail}
          adminAvatar={adminAvatar}
          setAdminAvatar={setAdminAvatar}
          currentPassword={currentPassword}
          setCurrentPassword={setCurrentPassword}
          newPassword={newPassword}
          setNewPassword={setNewPassword}
          confirmPassword={confirmPassword}
          setConfirmPassword={setConfirmPassword}
          isUploadingPhoto={isUploadingAdminPhoto}
          isSaving={isSavingSettings}
          photoInputRef={adminPhotoInputRef}
          feedback={settingsFeedback}
          onUploadPhoto={handleUploadAdminPhoto}
          onSubmit={handleSettingsSubmit}
        />
      )}

      {/* Modals */}
      {isCategoryModalOpen && (
        <CategoryModal
          editingCategory={editingCategory}
          form={categoryForm}
          setForm={setCategoryForm}
          isSaving={isSavingCategory}
          isUploadingImage={isUploadingCategoryImage}
          imageInputRef={categoryImageInputRef}
          onUploadImage={handleCategoryImageUpload}
          onSubmit={handleCategorySubmit}
          onClose={() => {
            setIsCategoryModalOpen(false);
            setEditingCategory(null);
          }}
        />
      )}

      {viewingWorker && (
        <ViewWorkerModal
          worker={viewingWorker}
          isUploadingPhoto={isUploadingPhoto}
          viewImageInputRef={viewImageFileInputRef}
          onUploadPhoto={handleUploadViewPhoto}
          onToggleStatus={handleToggleStatus}
          onEdit={handleOpenEditModal}
          onClose={() => setViewingWorker(null)}
        />
      )}

      {editingWorker && (
        <EditWorkerModal
          worker={editingWorker}
          form={editForm}
          setForm={setEditForm}
          categoriesList={categoriesList}
          isSaving={isSavingWorker}
          isUploadingPhoto={isUploadingPhoto}
          error={editError}
          imageInputRef={editImageFileInputRef}
          onUploadPhoto={handleUploadEditPhoto}
          onSubmit={handleSaveEditWorker}
          onClose={() => setEditingWorker(null)}
        />
      )}

      {isReviewModalOpen && selectedReview && (
        <ReviewModal
          review={selectedReview}
          moderatingId={moderatingId}
          onModerate={handleModerateReview}
          onClose={() => setIsReviewModalOpen(false)}
        />
      )}

      {isCreateBlogModalOpen && (
        <BlogModal
          editingBlog={editingBlog}
          form={blogForm}
          setForm={setBlogForm}
          workersList={workersList}
          isSubmitting={isSubmittingBlog}
          isUploadingCover={isUploadingBlogCover}
          coverInputRef={blogCoverInputRef}
          onUploadCover={handleUploadBlogCover}
          onSubmit={handleBlogSubmit}
          onClose={() => {
            setIsCreateBlogModalOpen(false);
            setEditingBlog(null);
          }}
        />
      )}

      {isVisitorModalOpen && selectedVisitor && (
        <VisitorModal
          visitor={selectedVisitor}
          isLoading={isLoadingVisitorDetails}
          copiedUserAgent={copiedUserAgent}
          deletingId={deletingVisitorId}
          onCopyUserAgent={handleCopyUserAgent}
          onDelete={handleDeleteVisitor}
          onClose={() => setIsVisitorModalOpen(false)}
        />
      )}
    </AdminShell>
  );
}
