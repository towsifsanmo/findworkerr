import crypto from 'crypto';
import type { PrismaClient } from '@/generated/prisma/client';
import initialWorkersData from '../../prisma/fixtures/initial-workers.json';
import initialCategoriesData from '../../prisma/fixtures/initial-categories.json';
import initialArticlesData from '../../prisma/fixtures/initial-articles.json';

type Row = Record<string, any>;

type ModelName =
  | 'admin'
  | 'adminSession'
  | 'user'
  | 'session'
  | 'account'
  | 'verification'
  | 'workerProfile'
  | 'platformLink'
  | 'platformCatalog'
  | 'portfolioItem'
  | 'experienceItem'
  | 'review'
  | 'category'
  | 'article'
  | 'inquiry'
  | 'platformClick'
  | 'visitor'
  | 'pageView'
  | 'rateLimit'
  | 'faqItem';

type Store = Record<ModelName, Row[]>;

const MODEL_NAMES: ModelName[] = [
  'admin',
  'adminSession',
  'user',
  'session',
  'account',
  'verification',
  'workerProfile',
  'platformLink',
  'platformCatalog',
  'portfolioItem',
  'experienceItem',
  'review',
  'category',
  'article',
  'inquiry',
  'platformClick',
  'visitor',
  'pageView',
  'rateLimit',
  'faqItem',
];

function makeId(prefix = 'id'): string {
  return `${prefix}_${crypto.randomBytes(8).toString('hex')}`;
}

function hashScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function hashBetterAuthScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto
    .scryptSync(password.normalize('NFKC'), salt, 64, {
      N: 16384,
      r: 16,
      p: 1,
      maxmem: 128 * 16384 * 16 * 2,
    })
    .toString('hex');
  return `${salt}:${hash}`;
}

function clone<T>(value: T): T {
  if (value === null || value === undefined) return value;
  if (value instanceof Date) return new Date(value.getTime()) as unknown as T;
  if (Array.isArray(value)) return value.map((item) => clone(item)) as unknown as T;
  if (typeof value === 'object') {
    const out: Row = {};
    for (const key of Object.keys(value as Row)) {
      out[key] = clone((value as Row)[key]);
    }
    return out as T;
  }
  return value;
}

function createInitialStore(): Store {
  const now = new Date();
  const store: Store = {
    admin: [],
    adminSession: [],
    user: [],
    session: [],
    account: [],
    verification: [],
    workerProfile: [],
    platformLink: [],
    platformCatalog: [],
    portfolioItem: [],
    experienceItem: [],
    review: [],
    category: [],
    article: [],
    inquiry: [],
    platformClick: [],
    visitor: [],
    pageView: [],
    rateLimit: [],
    faqItem: [],
  };

  // Map existing uploaded category images (from public/uploads) and local assets
  const defaultCategoryImages: Record<string, string> = {
    '3D & WebGL': '/uploads/3d-and-webgl-jpg-1796726173259-bca3fde6c57b.jpg',
    'AI Development': '/uploads/ai-development-jpg-1796726294638-645ff7b05ab7.jpg',
    'Brand Strategy': '/uploads/brand-webp-1796726618845-071135c4643a.webp',
    'Carpentry': '/assets/images/hero_craftsman.jpg',
    'Content Writing': '/uploads/content-jpeg-1796726438727-2baeee522bc9.jpg',
    'Cybersecurity': '/uploads/cyber-jpeg-1796726522188-1330dcde18a2.jpg',
    'Digital Marketing': '/uploads/digital-jpg-1796726981431-5e4ac3410b04.jpg',
    'Electrical': '/assets/images/worker_electrician.jpg',
    'Graphic Design': '/uploads/graphic-webp-1796726994945-14aa6ac3baf6.webp',
    'Motion Design': '/uploads/motion-jpg-1796727091382-8e67fcd4c403.jpg',
    'Plumbing': '/assets/images/worker_plumber.jpg',
    'Web Development': 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=900&q=85',
    'UI/UX Design': 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=900&q=85',
    'Industrial Design': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85',
  };

  // Seed categories
  for (const cat of initialCategoriesData as any[]) {
    const name = typeof cat === 'string' ? cat : cat.name;
    const slug =
      typeof cat === 'object' && cat.slug
        ? cat.slug
        : name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    store.category.push({
      id: makeId('cat'),
      name,
      slug,
      description: cat.description || `Specialists and services in ${name}`,
      icon: cat.icon || null,
      image: cat.image || defaultCategoryImages[name] || null,
      createdAt: new Date(now),
      updatedAt: new Date(now),
    });
  }

  // Seed default platform catalog
  const defaultCatalog = [
    { name: 'Upwork', logo: '' },
    { name: 'Fiverr', logo: '/uploads/fiverr-png-1798620760267-d5c59efcdafd.png' },
    { name: 'GitHub', logo: '' },
    { name: 'LinkedIn', logo: '' },
    { name: 'Behance', logo: '' },
    { name: 'Dribbble', logo: '' },
    { name: 'Medium', logo: '' },
  ];
  for (const p of defaultCatalog) {
    store.platformCatalog.push({
      id: makeId('pcat'),
      name: p.name,
      logo: p.logo,
      createdAt: new Date(now),
      updatedAt: new Date(now),
    });
  }

  // Seed workers and their relations
  let seedIndex = 0;
  for (const w of initialWorkersData as any[]) {
    const createdAt = new Date(now.getTime() - seedIndex * 60_000);
    seedIndex++;
    store.workerProfile.push({
      id: w.id,
      name: w.name,
      trade: w.trade,
      craftTitle: w.craftTitle,
      image: w.image || '/assets/images/hero_craftsman.jpg',
      badge: w.badge || 'PRO',
      badgeLabel: w.badgeLabel || 'Independent Professional',
      rating: typeof w.rating === 'number' ? w.rating : 5.0,
      reviewsCount: typeof w.reviewsCount === 'number' ? w.reviewsCount : 0,
      hourlyRate: typeof w.hourlyRate === 'number' ? w.hourlyRate : 80,
      location: w.location || 'Remote Available',
      experienceYears: typeof w.experienceYears === 'number' ? w.experienceYears : 5,
      availability: w.availability || 'Available Today',
      instantBooking: w.instantBooking ?? true,
      workPreference: w.workPreference || 'Remote First',
      responseTime: w.responseTime || 'Within 24 hours',
      language: w.language || 'English',
      email: w.email || `${String(w.name).toLowerCase().replace(/[^a-z0-9]/g, '')}@gigfolio.io`,
      phone: w.phone || '+1 (555) 019-2831',
      website: w.website || null,
      bio: w.bio || '',
      about: w.about || w.bio || '',
      skills: Array.isArray(w.skills) ? w.skills : [],
      certifications: Array.isArray(w.certifications) ? w.certifications : ['Verified Independent Specialist'],
      guarantee: w.guarantee || 'Direct contact, 0% platform intermediary commission.',
      status: w.status || 'published',
      featured: Boolean(w.featured),
      createdAt,
      updatedAt: new Date(createdAt),
    });

    if (Array.isArray(w.platforms)) {
      for (const p of w.platforms) {
        const matchedCatalog = store.platformCatalog.find(
          (c) => c.name.toLowerCase() === String(p.name || '').toLowerCase()
        );
        store.platformLink.push({
          id: makeId('plink'),
          workerId: w.id,
          catalogPlatformId: matchedCatalog?.id || null,
          name: p.name,
          url: p.url,
          icon: p.icon || 'custom',
          badge: p.badge || 'Verified Pro',
          actionText: p.actionText || `Connect on ${p.name}`,
          active: p.active ?? true,
          clicks: 24 + (seedIndex * 3) % 40,
          createdAt: new Date(createdAt),
          updatedAt: new Date(createdAt),
        });
      }
    }

    if (Array.isArray(w.portfolio)) {
      for (const port of w.portfolio) {
        store.portfolioItem.push({
          id: makeId('port'),
          workerId: w.id,
          title: port.title,
          category: port.category || w.trade,
          year: port.year ? String(port.year) : null,
          image: port.image || '/assets/images/hero_craftsman.jpg',
          description: port.description || null,
          tags: Array.isArray(port.tags) ? port.tags : [],
          createdAt: new Date(createdAt),
          updatedAt: new Date(createdAt),
        });
      }
    }

    if (Array.isArray(w.experience)) {
      for (const exp of w.experience) {
        store.experienceItem.push({
          id: makeId('exp'),
          workerId: w.id,
          role: exp.role,
          company: exp.company,
          period: exp.period,
          description: exp.description || null,
          createdAt: new Date(createdAt),
          updatedAt: new Date(createdAt),
        });
      }
    }

    if (Array.isArray(w.reviews)) {
      for (const r of w.reviews) {
        store.review.push({
          id: makeId('rev'),
          workerId: w.id,
          author: r.author || 'Verified Client',
          rating: typeof r.rating === 'number' ? r.rating : 5,
          title: r.title || 'Exceptional Collaboration',
          comment: r.comment || '',
          deviceId: r.deviceId || `device-seed-${w.id}`,
          flagged: Boolean(r.flagged),
          approved: r.approved ?? true,
          createdAt: new Date(createdAt),
          updatedAt: new Date(createdAt),
        });
      }
    }
  }

  // Seed articles (and ensure author WorkerProfile exists)
  let artIdx = 0;
  for (const a of initialArticlesData as any[]) {
    const slug = a.slug || String(a.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const authorId = a.author?.id || null;
    if (authorId && !store.workerProfile.some((wp) => wp.id === authorId) && a.author) {
      store.workerProfile.push({
        id: a.author.id,
        name: a.author.name,
        trade: String(a.author.role || 'Specialist').split('&')[0].trim(),
        craftTitle: a.author.role || 'Specialist',
        image: a.author.avatar || '/assets/images/hero_craftsman.jpg',
        badge: 'PRO',
        badgeLabel: 'Independent Professional',
        rating: parseFloat(a.author.rating) || 5.0,
        reviewsCount: a.author.reviewsCount || 0,
        hourlyRate: a.author.rateNum || 90,
        location: a.author.location || 'Remote Available',
        experienceYears: 8,
        availability: 'Available Today',
        instantBooking: true,
        workPreference: 'Remote First',
        responseTime: 'Within 24 hours',
        language: 'English',
        email: null,
        phone: null,
        website: null,
        bio: a.author.bio || '',
        about: a.author.bio || '',
        skills: ['Hydronics', 'Radiant Heating', 'Architectural Fixtures', 'Pipefitting'],
        certifications: ['Master Hydronics Specialist'],
        guarantee: 'Direct contact, 0% platform intermediary commission.',
        status: 'published',
        featured: false,
        createdAt: new Date(now),
        updatedAt: new Date(now),
      });
    }

    const createdAt = new Date(now.getTime() - artIdx * 60_000);
    artIdx++;
    store.article.push({
      id: a.id,
      slug,
      title: a.title,
      standfirst: a.standfirst || '',
      category: a.category || 'PRACTICE',
      date: a.date || 'October 2026',
      readTime: a.readTime || '5 min read',
      readMinutes: a.readMinutes || 5,
      claps: a.claps || 140,
      heroImage: a.heroImage || '/assets/images/hero_craftsman.jpg',
      caption: a.caption || a.title,
      toc: Array.isArray(a.toc) ? a.toc : [],
      proseHtml: a.proseHtml || '',
      tags: Array.isArray(a.tags) ? a.tags : [],
      status: a.status || 'published',
      authorId,
      userId: null,
      createdAt,
      updatedAt: new Date(createdAt),
    });
  }

  // Seed default Admin account
  store.admin.push({
    id: makeId('adm'),
    name: 'Platform Administrator',
    email: 'admin@gigfolio.io',
    password: hashScrypt('admin123'),
    image: '/assets/images/hero_craftsman.jpg',
    createdAt: new Date(now),
    updatedAt: new Date(now),
  });

  // Seed default demo Freelancer user account (compatible with Better Auth)
  const demoWorker = store.workerProfile[0];
  const demoUserId = 'usr_demo_towsif';
  store.user.push({
    id: demoUserId,
    name: 'Towsif',
    email: 'towsif@gmail.com',
    emailVerified: true,
    image: demoWorker?.image || '/assets/images/hero_craftsman.jpg',
    role: 'freelancer',
    banned: false,
    banReason: null,
    banExpires: null,
    workerProfileId: demoWorker?.id || null,
    createdAt: new Date(now),
    updatedAt: new Date(now),
  });
  store.account.push({
    id: 'acc_demo_towsif',
    userId: demoUserId,
    accountId: demoUserId,
    providerId: 'credential',
    accessToken: null,
    refreshToken: null,
    idToken: null,
    accessTokenExpiresAt: null,
    refreshTokenExpiresAt: null,
    scope: null,
    password: hashBetterAuthScrypt('password'),
    createdAt: new Date(now),
    updatedAt: new Date(now),
  });

  // Seed default FAQs
  const defaultFaqs = [
    {
      question: 'What is GigFolio?',
      answer:
        'GigFolio is a portfolio-first directory for independent digital talent. Browse verified portfolios, evaluate work quality, and contact creators directly with zero middleman fees.',
      sortOrder: 1,
    },
    {
      question: 'Is there any commission or booking fee?',
      answer:
        'No. GigFolio charges 0% commission. We do not intermediate payments or restrict communication—you connect with talent directly on their external platforms or channels on your agreed terms.',
      sortOrder: 2,
    },
    {
      question: 'How do clients contact freelancers?',
      answer:
        "Open any freelancer's profile and visit 'Direct Contact' to find their email, portfolio website, and direct phone. Communication happens directly between you and the specialist.",
      sortOrder: 3,
    },
    {
      question: 'How can freelancers join and create a profile?',
      answer:
        "Click 'Join / Create Profile' at the top of the page. Select 'Independent Freelancer', enter your discipline, skills, and portfolio case studies, and your profile will be added to the directory.",
      sortOrder: 4,
    },
    {
      question: 'Can I see external platform profiles like Upwork, GitHub, or LinkedIn?',
      answer:
        'Yes. Freelancers can link all their verified professional platforms—including Upwork, Fiverr, GitHub, LinkedIn, Behance, and personal websites—directly on their central profile.',
      sortOrder: 5,
    },
  ];
  for (const faq of defaultFaqs) {
    store.faqItem.push({
      id: makeId('faq'),
      question: faq.question,
      answer: faq.answer,
      sortOrder: faq.sortOrder,
      active: true,
      createdAt: new Date(now),
      updatedAt: new Date(now),
    });
  }

  return store;
}

function compareValues(a: any, b: any): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return -1;
  if (b === null || b === undefined) return 1;
  if (a instanceof Date || b instanceof Date) {
    const at = a instanceof Date ? a.getTime() : new Date(a).getTime();
    const bt = b instanceof Date ? b.getTime() : new Date(b).getTime();
    return at - bt;
  }
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b));
}

function matchesCondition(value: any, condition: any): boolean {
  if (condition === undefined) return true;
  if (condition === null) return value === null || value === undefined;
  if (condition instanceof Date) {
    const vt = value instanceof Date ? value.getTime() : new Date(value).getTime();
    return vt === condition.getTime();
  }
  if (typeof condition !== 'object') {
    if (typeof value === 'string' && typeof condition === 'string') {
      return value.toLowerCase() === condition.toLowerCase();
    }
    return value === condition;
  }

  const keys = Object.keys(condition);
  for (const op of keys) {
    const target = condition[op];
    if (op === 'mode') continue;
    if (op === 'equals') {
      if (target === null) {
        if (value !== null && value !== undefined) return false;
      } else if (typeof value === 'string' && typeof target === 'string') {
        if (value.toLowerCase() !== target.toLowerCase()) return false;
      } else if (target instanceof Date) {
        const vt = value instanceof Date ? value.getTime() : new Date(value).getTime();
        if (vt !== target.getTime()) return false;
      } else if (value !== target) return false;
    } else if (op === 'in') {
      if (!Array.isArray(target)) return false;
      const found = target.some((item) =>
        typeof item === 'string' && typeof value === 'string'
          ? item.toLowerCase() === value.toLowerCase()
          : item === value
      );
      if (!found) return false;
    } else if (op === 'notIn') {
      if (!Array.isArray(target)) return false;
      const found = target.some((item) =>
        typeof item === 'string' && typeof value === 'string'
          ? item.toLowerCase() === value.toLowerCase()
          : item === value
      );
      if (found) return false;
    } else if (op === 'not') {
      if (matchesCondition(value, target)) return false;
    } else if (op === 'contains') {
      if (value === null || value === undefined) return false;
      if (!String(value).toLowerCase().includes(String(target).toLowerCase())) return false;
    } else if (op === 'startsWith') {
      if (value === null || value === undefined) return false;
      if (!String(value).toLowerCase().startsWith(String(target).toLowerCase())) return false;
    } else if (op === 'endsWith') {
      if (value === null || value === undefined) return false;
      if (!String(value).toLowerCase().endsWith(String(target).toLowerCase())) return false;
    } else if (op === 'gt') {
      if (value === null || value === undefined || compareValues(value, target) <= 0) return false;
    } else if (op === 'gte') {
      if (value === null || value === undefined || compareValues(value, target) < 0) return false;
    } else if (op === 'lt') {
      if (value === null || value === undefined || compareValues(value, target) >= 0) return false;
    } else if (op === 'lte') {
      if (value === null || value === undefined || compareValues(value, target) > 0) return false;
    }
  }
  return true;
}

function matchesWhere(row: Row, where?: Row): boolean {
  if (!where) return true;
  for (const key of Object.keys(where)) {
    const val = where[key];
    if (val === undefined) continue;
    if (key === 'OR') {
      if (!Array.isArray(val) || val.length === 0) continue;
      if (!val.some((sub) => matchesWhere(row, sub))) return false;
    } else if (key === 'AND') {
      const list = Array.isArray(val) ? val : [val];
      if (!list.every((sub) => matchesWhere(row, sub))) return false;
    } else if (key === 'NOT') {
      const list = Array.isArray(val) ? val : [val];
      if (list.some((sub) => matchesWhere(row, sub))) return false;
    } else {
      if (!matchesCondition(row[key], val)) return false;
    }
  }
  return true;
}

function sortRows(rows: Row[], orderBy?: any): Row[] {
  if (!orderBy) return rows;
  const specs = Array.isArray(orderBy) ? orderBy : [orderBy];
  return [...rows].sort((a, b) => {
    for (const spec of specs) {
      if (!spec || typeof spec !== 'object') continue;
      for (const field of Object.keys(spec)) {
        const dir = spec[field] === 'desc' ? -1 : 1;
        const cmp = compareValues(a[field], b[field]);
        if (cmp !== 0) return cmp * dir;
      }
    }
    return 0;
  });
}

function applyFieldUpdate(current: any, updateVal: any): any {
  if (
    updateVal !== null &&
    typeof updateVal === 'object' &&
    !(updateVal instanceof Date) &&
    !Array.isArray(updateVal)
  ) {
    if ('increment' in updateVal) return (Number(current) || 0) + Number(updateVal.increment);
    if ('decrement' in updateVal) return (Number(current) || 0) - Number(updateVal.decrement);
    if ('multiply' in updateVal) return (Number(current) || 0) * Number(updateVal.multiply);
    if ('set' in updateVal) return clone(updateVal.set);
  }
  return clone(updateVal);
}

const NESTED_RELATION_KEYS: Record<string, { model: ModelName; fk: string; pk: string }> = {
  platforms: { model: 'platformLink', fk: 'workerId', pk: 'id' },
  portfolio: { model: 'portfolioItem', fk: 'workerId', pk: 'id' },
  experience: { model: 'experienceItem', fk: 'workerId', pk: 'id' },
  reviews: { model: 'review', fk: 'workerId', pk: 'id' },
  inquiries: { model: 'inquiry', fk: 'workerId', pk: 'id' },
  pageViews: { model: 'pageView', fk: 'visitorId', pk: 'visitorId' },
};

function resolveRelation(
  store: Store,
  model: ModelName,
  row: Row,
  relName: string,
  relSpec: any
): any {
  const opts = relSpec && typeof relSpec === 'object' ? relSpec : {};
  const queryMany = (targetModel: ModelName, fk: string, value: any) => {
    let items = store[targetModel].filter((r) => r[fk] === value && matchesWhere(r, opts.where));
    items = sortRows(items, opts.orderBy);
    if (typeof opts.skip === 'number') items = items.slice(opts.skip);
    if (typeof opts.take === 'number') items = items.slice(0, opts.take);
    return items.map((r) => projectRow(store, targetModel, r, opts.include, opts.select));
  };
  const queryOne = (targetModel: ModelName, pk: string, value: any) => {
    if (value === null || value === undefined) return null;
    const found = store[targetModel].find((r) => r[pk] === value);
    if (!found) return null;
    return projectRow(store, targetModel, found, opts.include, opts.select);
  };

  if (model === 'workerProfile') {
    if (relName === 'platforms') return queryMany('platformLink', 'workerId', row.id);
    if (relName === 'portfolio') return queryMany('portfolioItem', 'workerId', row.id);
    if (relName === 'experience') return queryMany('experienceItem', 'workerId', row.id);
    if (relName === 'reviews') return queryMany('review', 'workerId', row.id);
    if (relName === 'inquiries') return queryMany('inquiry', 'workerId', row.id);
    if (relName === 'articles') return queryMany('article', 'authorId', row.id);
    if (relName === 'user') return queryOne('user', 'workerProfileId', row.id);
  }
  if (model === 'platformLink') {
    if (relName === 'worker') return queryOne('workerProfile', 'id', row.workerId);
    if (relName === 'catalogPlatform') return queryOne('platformCatalog', 'id', row.catalogPlatformId);
  }
  if (model === 'platformCatalog') {
    if (relName === 'links') return queryMany('platformLink', 'catalogPlatformId', row.id);
  }
  if (model === 'portfolioItem' || model === 'experienceItem' || model === 'review' || model === 'inquiry') {
    if (relName === 'worker') return queryOne('workerProfile', 'id', row.workerId);
  }
  if (model === 'article') {
    if (relName === 'author') return queryOne('workerProfile', 'id', row.authorId);
    if (relName === 'userAuthor') return queryOne('user', 'id', row.userId);
  }
  if (model === 'admin') {
    if (relName === 'sessions') return queryMany('adminSession', 'adminId', row.id);
  }
  if (model === 'adminSession') {
    if (relName === 'admin') return queryOne('admin', 'id', row.adminId);
  }
  if (model === 'user') {
    if (relName === 'workerProfile') return queryOne('workerProfile', 'id', row.workerProfileId);
    if (relName === 'sessions') return queryMany('session', 'userId', row.id);
    if (relName === 'accounts') return queryMany('account', 'userId', row.id);
    if (relName === 'authoredArticles') return queryMany('article', 'userId', row.id);
  }
  if (model === 'session' || model === 'account') {
    if (relName === 'user') return queryOne('user', 'id', row.userId);
  }
  if (model === 'visitor') {
    if (relName === 'pageViews') return queryMany('pageView', 'visitorId', row.visitorId);
  }
  if (model === 'pageView') {
    if (relName === 'visitor') return queryOne('visitor', 'visitorId', row.visitorId);
  }
  return null;
}

function resolveCount(store: Store, model: ModelName, row: Row, countSpec: any): Row {
  const counts: Row = {};
  const selectMap = countSpec && typeof countSpec === 'object' && countSpec.select ? countSpec.select : {};
  for (const key of Object.keys(selectMap)) {
    if (!selectMap[key]) continue;
    const rel = resolveRelation(store, model, row, key, true);
    counts[key] = Array.isArray(rel) ? rel.length : rel ? 1 : 0;
  }
  return counts;
}

function projectRow(
  store: Store,
  model: ModelName,
  row: Row,
  include?: Row,
  select?: Row
): Row {
  if (select && typeof select === 'object') {
    const out: Row = {};
    for (const key of Object.keys(select)) {
      if (!select[key]) continue;
      if (key === '_count') {
        out._count = resolveCount(store, model, row, select._count);
      } else if (key in row) {
        out[key] = clone(row[key]);
      } else {
        out[key] = resolveRelation(store, model, row, key, select[key]);
      }
    }
    return out;
  }

  const out = clone(row);
  if (include && typeof include === 'object') {
    for (const key of Object.keys(include)) {
      if (!include[key]) continue;
      if (key === '_count') {
        out._count = resolveCount(store, model, row, include._count);
      } else {
        out[key] = resolveRelation(store, model, row, key, include[key]);
      }
    }
  }
  return out;
}

function cascadeDelete(store: Store, model: ModelName, row: Row) {
  if (model === 'workerProfile') {
    store.platformLink = store.platformLink.filter((r) => r.workerId !== row.id);
    store.portfolioItem = store.portfolioItem.filter((r) => r.workerId !== row.id);
    store.experienceItem = store.experienceItem.filter((r) => r.workerId !== row.id);
    store.review = store.review.filter((r) => r.workerId !== row.id);
    store.inquiry = store.inquiry.filter((r) => r.workerId !== row.id);
  } else if (model === 'admin') {
    store.adminSession = store.adminSession.filter((r) => r.adminId !== row.id);
  } else if (model === 'user') {
    store.session = store.session.filter((r) => r.userId !== row.id);
    store.account = store.account.filter((r) => r.userId !== row.id);
  } else if (model === 'visitor') {
    store.pageView = store.pageView.filter((r) => r.visitorId !== row.visitorId);
  } else if (model === 'platformCatalog') {
    for (const link of store.platformLink) {
      if (link.catalogPlatformId === row.id) link.catalogPlatformId = null;
    }
  }
}

function createRecordDefaults(model: ModelName, data: Row): Row {
  const now = new Date();
  const base: Row = {
    id: data.id || makeId(model.slice(0, 4)),
    createdAt: data.createdAt ? new Date(data.createdAt) : now,
    updatedAt: data.updatedAt ? new Date(data.updatedAt) : now,
  };

  if (model === 'workerProfile') {
    return {
      ...base,
      image: '/assets/images/hero_craftsman.jpg',
      badge: 'PRO',
      badgeLabel: 'Independent Professional',
      rating: 5.0,
      reviewsCount: 0,
      hourlyRate: 80,
      location: 'Remote Available',
      experienceYears: 5,
      availability: 'Available Today',
      instantBooking: true,
      workPreference: 'Remote First',
      responseTime: 'Within 24 hours',
      language: 'English',
      email: null,
      phone: null,
      website: null,
      bio: '',
      about: '',
      skills: [],
      certifications: [],
      guarantee: 'Direct contact, 0% platform intermediary commission.',
      status: 'published',
      featured: false,
    };
  }
  if (model === 'user') {
    return {
      ...base,
      emailVerified: false,
      image: null,
      role: 'freelancer',
      banned: false,
      banReason: null,
      banExpires: null,
      workerProfileId: null,
    };
  }
  if (model === 'platformLink') {
    return { ...base, catalogPlatformId: null, badge: null, actionText: null, active: true, clicks: 0 };
  }
  if (model === 'portfolioItem') {
    return { ...base, year: null, description: null, tags: [] };
  }
  if (model === 'experienceItem') {
    return { ...base, description: null };
  }
  if (model === 'review') {
    return { ...base, rating: 5, deviceId: null, flagged: false, approved: true };
  }
  if (model === 'category') {
    return { ...base, description: null, icon: null, image: null };
  }
  if (model === 'article') {
    return { ...base, readMinutes: 5, claps: 140, toc: [], tags: [], status: 'published', authorId: null, userId: null };
  }
  if (model === 'inquiry') {
    return { ...base, targetDate: null, hours: '4', status: 'pending' };
  }
  if (model === 'visitor') {
    return { ...base, totalVisits: 1, totalDuration: 0, firstSeenAt: now, lastActiveAt: now };
  }
  if (model === 'pageView') {
    return { ...base, duration: 0, startedAt: now };
  }
  if (model === 'rateLimit') {
    return { ...base, limiter: 'auth', hits: 1 };
  }
  if (model === 'faqItem') {
    return { ...base, sortOrder: 0, active: true };
  }
  return base;
}

function createModelDelegate(store: Store, model: ModelName) {
  const findRow = (where?: Row) => store[model].find((r) => matchesWhere(r, where)) || null;

  const insertOne = (rawData: Row): Row => {
    const defaults = createRecordDefaults(model, rawData);
    const row: Row = { ...defaults };
    const nestedCreates: Array<{ key: string; spec: any }> = [];

    for (const key of Object.keys(rawData)) {
      const val = rawData[key];
      if (val === undefined) continue;
      if (
        model === 'workerProfile' &&
        key in NESTED_RELATION_KEYS &&
        val &&
        typeof val === 'object' &&
        'create' in val
      ) {
        nestedCreates.push({ key, spec: val.create });
      } else {
        row[key] = clone(val);
      }
    }

    store[model].push(row);

    for (const { key, spec } of nestedCreates) {
      const meta = NESTED_RELATION_KEYS[key];
      const items = Array.isArray(spec) ? spec : [spec];
      for (const item of items) {
        const childDelegate = createModelDelegate(store, meta.model);
        childDelegate.create({
          data: {
            ...item,
            [meta.fk]: row[meta.pk],
          },
        });
      }
    }

    return row;
  };

  return {
    async findMany(args: any = {}) {
      let rows = store[model].filter((r) => matchesWhere(r, args.where));
      rows = sortRows(rows, args.orderBy);
      if (typeof args.skip === 'number' && args.skip > 0) rows = rows.slice(args.skip);
      if (typeof args.take === 'number') rows = rows.slice(0, args.take);
      return rows.map((r) => projectRow(store, model, r, args.include, args.select));
    },

    async findFirst(args: any = {}) {
      let rows = store[model].filter((r) => matchesWhere(r, args.where));
      rows = sortRows(rows, args.orderBy);
      if (typeof args.skip === 'number' && args.skip > 0) rows = rows.slice(args.skip);
      const found = rows[0];
      return found ? projectRow(store, model, found, args.include, args.select) : null;
    },

    async findUnique(args: any = {}) {
      const found = findRow(args.where);
      return found ? projectRow(store, model, found, args.include, args.select) : null;
    },

    async findUniqueOrThrow(args: any = {}) {
      const found = findRow(args.where);
      if (!found) throw new Error(`Record not found in ${model}`);
      return projectRow(store, model, found, args.include, args.select);
    },

    async count(args: any = {}) {
      return store[model].filter((r) => matchesWhere(r, args.where)).length;
    },

    async create(args: any) {
      const row = insertOne(args?.data || {});
      return projectRow(store, model, row, args?.include, args?.select);
    },

    async createMany(args: any) {
      const list = Array.isArray(args?.data) ? args.data : [];
      for (const item of list) {
        insertOne(item);
      }
      return { count: list.length };
    },

    async update(args: any) {
      const row = findRow(args.where);
      if (!row) throw new Error(`Record to update not found in ${model}`);
      const data = args.data || {};
      for (const key of Object.keys(data)) {
        if (data[key] === undefined) continue;
        row[key] = applyFieldUpdate(row[key], data[key]);
      }
      if ('updatedAt' in row && !('updatedAt' in data)) {
        row.updatedAt = new Date();
      }
      return projectRow(store, model, row, args.include, args.select);
    },

    async updateMany(args: any) {
      const rows = store[model].filter((r) => matchesWhere(r, args.where));
      const data = args.data || {};
      for (const row of rows) {
        for (const key of Object.keys(data)) {
          if (data[key] === undefined) continue;
          row[key] = applyFieldUpdate(row[key], data[key]);
        }
        if ('updatedAt' in row && !('updatedAt' in data)) {
          row.updatedAt = new Date();
        }
      }
      return { count: rows.length };
    },

    async upsert(args: any) {
      const existing = findRow(args.where);
      if (existing) {
        const data = args.update || {};
        for (const key of Object.keys(data)) {
          if (data[key] === undefined) continue;
          existing[key] = applyFieldUpdate(existing[key], data[key]);
        }
        if ('updatedAt' in existing && !('updatedAt' in data)) {
          existing.updatedAt = new Date();
        }
        return projectRow(store, model, existing, args.include, args.select);
      }
      const row = insertOne(args.create || {});
      return projectRow(store, model, row, args.include, args.select);
    },

    async delete(args: any) {
      const idx = store[model].findIndex((r) => matchesWhere(r, args.where));
      if (idx === -1) throw new Error(`Record to delete not found in ${model}`);
      const [removed] = store[model].splice(idx, 1);
      cascadeDelete(store, model, removed);
      return projectRow(store, model, removed, args.include, args.select);
    },

    async deleteMany(args: any = {}) {
      const toDelete = store[model].filter((r) => matchesWhere(r, args.where));
      if (toDelete.length === 0) return { count: 0 };
      const deleteSet = new Set(toDelete);
      store[model] = store[model].filter((r) => !deleteSet.has(r));
      for (const row of toDelete) {
        cascadeDelete(store, model, row);
      }
      return { count: toDelete.length };
    },

    async aggregate(args: any = {}) {
      const rows = store[model].filter((r) => matchesWhere(r, args.where));
      const result: Row = {};
      if (args._count) {
        if (args._count === true) {
          result._count = rows.length;
        } else if (typeof args._count === 'object') {
          result._count = {};
          for (const key of Object.keys(args._count)) {
            if (!args._count[key]) continue;
            result._count[key] =
              key === '_all'
                ? rows.length
                : rows.filter((r) => r[key] !== null && r[key] !== undefined).length;
          }
        }
      }
      if (args._avg && typeof args._avg === 'object') {
        result._avg = {};
        for (const key of Object.keys(args._avg)) {
          if (!args._avg[key]) continue;
          const nums = rows.map((r) => Number(r[key])).filter((n) => Number.isFinite(n));
          result._avg[key] = nums.length > 0 ? nums.reduce((a, b) => a + b, 0) / nums.length : null;
        }
      }
      if (args._sum && typeof args._sum === 'object') {
        result._sum = {};
        for (const key of Object.keys(args._sum)) {
          if (!args._sum[key]) continue;
          const nums = rows.map((r) => Number(r[key])).filter((n) => Number.isFinite(n));
          result._sum[key] = nums.length > 0 ? nums.reduce((a, b) => a + b, 0) : null;
        }
      }
      if (args._min && typeof args._min === 'object') {
        result._min = {};
        for (const key of Object.keys(args._min)) {
          if (!args._min[key]) continue;
          const vals = rows.map((r) => r[key]).filter((v) => v !== null && v !== undefined);
          result._min[key] = vals.length > 0 ? vals.sort(compareValues)[0] : null;
        }
      }
      if (args._max && typeof args._max === 'object') {
        result._max = {};
        for (const key of Object.keys(args._max)) {
          if (!args._max[key]) continue;
          const vals = rows.map((r) => r[key]).filter((v) => v !== null && v !== undefined);
          result._max[key] = vals.length > 0 ? vals.sort(compareValues)[vals.length - 1] : null;
        }
      }
      return result;
    },
  };
}

const globalForMockStore = globalThis as unknown as {
  __gigfolioMockStore?: Store;
};

export function createMockPrismaClient(): PrismaClient {
  if (!globalForMockStore.__gigfolioMockStore) {
    console.warn('[AI Studio] DATABASE_URL not configured — running with in-memory fixture store.');
    globalForMockStore.__gigfolioMockStore = createInitialStore();
  }
  const store = globalForMockStore.__gigfolioMockStore;

  const client: Record<string, any> = {
    $connect: async () => {},
    $disconnect: async () => {},
    $queryRaw: async () => [{ connected: 1 }],
    $executeRaw: async () => 0,
    $transaction: async (arg: any) => {
      if (typeof arg === 'function') {
        return arg(client);
      }
      if (Array.isArray(arg)) {
        return Promise.all(arg);
      }
      return arg;
    },
  };

  for (const name of MODEL_NAMES) {
    client[name] = createModelDelegate(store, name);
  }

  return client as unknown as PrismaClient;
}
