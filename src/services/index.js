import { loadDB, mutateDB, delay, uid, publicUser, addNotification } from '../demo/db';

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

const fail = (message, status = 400) => {
  const err = new Error(message);
  err.response = { data: { message }, status };
  throw err;
};

const currentUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const requireUser = () => {
  const user = currentUser();
  if (!user) fail('Please log in to continue.', 401);
  const db = loadDB();
  const fresh = db.users.find((u) => u._id === user._id);
  if (fresh && fresh.status === 'blocked') {
    fail('আপনার একাউন্ট ব্লক করা হয়েছে। অনুগ্রহ করে অ্যাডমিনের সাথে যোগাযোগ করুন।', 403);
  }
  return fresh || user;
};

const requireAdmin = () => {
  const user = requireUser();
  if (user.role !== 'admin') fail('Admin access required.', 403);
  return user;
};

const paginate = (items, page = 1, limit = 12) => {
  const start = (page - 1) * limit;
  return {
    items: items.slice(start, start + limit),
    pagination: {
      page,
      limit,
      total: items.length,
      totalPages: Math.max(1, Math.ceil(items.length / limit)),
    },
  };
};

const withProject = (investment, db) => ({
  ...investment,
  project: db.projects.find((p) => p._id === investment.projectId) || null,
});

const fundingPercentage = (p) =>
  p.requiredFunding ? Math.min(100, (p.amountFunded / p.requiredFunding) * 100) : 0;

const publicProject = (p) => ({
  ...p,
  fundingPercentage: fundingPercentage(p),
  availableAmount: Math.max(0, p.requiredFunding - p.amountFunded),
});

// ---------------- Auth Service ----------------
export const authService = {
  login: async (credentials) => {
    await delay();
    const db = loadDB();
    const user = db.users.find(
      (u) => u.email.toLowerCase() === credentials.email?.toLowerCase()
    );
    if (!user || user.password !== credentials.password) {
      fail('Invalid email or password.', 401);
    }
    if (user.status === 'blocked') {
      fail('আপনার একাউন্ট ব্লক করা হয়েছে। অনুগ্রহ করে অ্যাডমিনের সাথে যোগাযোগ করুন।', 403);
    }
    return { data: { token: `demo-token-${user._id}`, user: publicUser(user) } };
  },

  register: async (userData) => {
    await mutateDB((db) => {
      if (
        db.users.some(
          (u) => u.email.toLowerCase() === userData.email?.toLowerCase()
        )
      ) {
        fail('An account with this email already exists.');
      }
      const user = {
        _id: uid('user'),
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        password: userData.password,
        emergencyContact: userData.emergencyContact || '',
        profession: userData.profession || '',
        nidNumber: userData.nidNumber || '',
        address: userData.address || '',
        nidFront: userData.nidFront || null,
        nidBack: userData.nidBack || null,
        role: 'investor',
        kycStatus: userData.nidFront && userData.nidBack ? 'pending' : 'not_submitted',
        createdAt: new Date().toISOString(),
      };
      db.users.push(user);
      if (userData.nidFront && userData.nidBack) {
        db.kycSubmissions.push({
          _id: uid('kyc'),
          userId: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          nidNumber: user.nidNumber,
          address: user.address,
          profession: user.profession,
          emergencyContact: user.emergencyContact,
          documents: { nidFront: userData.nidFront, nidBack: userData.nidBack },
          status: 'pending',
          submittedAt: new Date().toISOString(),
        });
      }
      addNotification(
        db,
        user._id,
        'kyc_submitted',
        'Welcome to Abdul Qadir Investments',
        'আপনার অ্যাকাউন্ট তৈরি হয়েছে। অ্যাডমিন আপনার NID যাচাই করার পর বিনিয়োগ শুরু করতে পারবেন।'
      );
      return publicUser(user);
    });
    // Auto-login after registration
    const db = loadDB();
    const user = db.users.find((u) => u.email.toLowerCase() === userData.email.toLowerCase());
    return { data: { token: `demo-token-${user._id}`, user: publicUser(user) } };
  },

  forgotPassword: async (email) => {
    await delay();
    const db = loadDB();
    if (!db.users.some((u) => u.email.toLowerCase() === email?.toLowerCase())) {
      // Do not reveal whether the account exists
      return { data: { message: 'If the account exists, a reset link has been sent.' } };
    }
    return { data: { message: 'Demo mode: please contact admin to reset your password.' } };
  },

  resetPassword: async (token, password) => {
    await delay();
    fail('Demo mode: password reset links are disabled. Please contact admin.');
  },

  getProfile: async () => {
    await delay(200);
    return { data: publicUser(requireUser()) };
  },

  updateProfile: async (data) => {
    return mutateDB((db) => {
      const user = requireUser();
      const fresh = db.users.find((u) => u._id === user._id);
      if (!fresh) fail('User not found.', 404);
      ['name', 'phone', 'profession', 'address', 'emergencyContact'].forEach((key) => {
        if (data[key] !== undefined) fresh[key] = data[key];
      });
      localStorage.setItem(USER_KEY, JSON.stringify(publicUser(fresh)));
      return { data: publicUser(fresh) };
    });
  },

  changePassword: async (data) => {
    return mutateDB((db) => {
      const user = requireUser();
      const fresh = db.users.find((u) => u._id === user._id);
      if (!fresh) fail('User not found.', 404);
      if (fresh.password !== data.currentPassword) fail('Current password is incorrect.');
      fresh.password = data.newPassword;
      return { data: { message: 'Password updated successfully.' } };
    });
  },
};

// ---------------- Project Service ----------------
export const projectService = {
  getProjects: async (params = {}) => {
    await delay();
    const db = loadDB();
    let projects = [...db.projects].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    if (params.status) projects = projects.filter((p) => p.status === params.status);
    if (params.category) projects = projects.filter((p) => p.category === params.category);
    if (params.search) {
      const s = params.search.toLowerCase();
      projects = projects.filter(
        (p) => p.name.toLowerCase().includes(s) || (p.description || '').toLowerCase().includes(s)
      );
    }
    const { items, pagination } = paginate(projects, params.page, params.limit);
    return { data: { projects: items.map(publicProject), pagination } };
  },

  getProject: async (id) => {
    await delay();
    const db = loadDB();
    const project = db.projects.find((p) => p._id === id);
    if (!project) fail('Project not found.', 404);
    return { data: publicProject(project) };
  },

  getRunningProjects: async () => {
    await delay();
    const db = loadDB();
    const projects = db.projects
      .filter((p) => p.status === 'running' || p.status === 'funding')
      .map(publicProject);
    return { data: { projects } };
  },

  getProjectStats: async () => {
    await delay(200);
    const db = loadDB();
    const totalInvestment = db.investments
      .filter((i) => i.status !== 'rejected')
      .reduce((sum, i) => sum + (i.amount || 0), 0);
    return {
      data: {
        totalProjects: db.projects.length,
        completedProjects: db.projects.filter((p) => p.status === 'completed').length,
        runningProjects: db.projects.filter((p) => p.status === 'running').length,
        openProjects: db.projects.filter((p) => p.status === 'funding').length,
        totalInvestors: db.users.filter((u) => u.role === 'investor').length,
        totalInvestment,
        totalReturns: db.returns.reduce((sum, r) => sum + (r.amount || 0), 0),
        ...buildChartData(db),
      },
    };
  },
};

// ---------------- Chart data (real, derived from stored records) ----------------
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const buildChartData = (db, months = 6) => {
  const now = new Date();
  const buckets = [];
  for (let i = months - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      month: MONTH_NAMES[d.getMonth()],
      end: new Date(d.getFullYear(), d.getMonth() + 1, 1),
      investments: 0,
      returns: 0,
      investors: 0,
    });
  }
  const bucketOf = (iso) => buckets.find((b) => (iso || '').slice(0, 7) === b.key);

  db.investments
    .filter((i) => i.status !== 'rejected' && i.status !== 'cancelled')
    .forEach((i) => {
      const b = bucketOf(i.createdAt);
      if (b) b.investments += i.amount || 0;
    });
  db.returns.forEach((r) => {
    const b = bucketOf(r.distributedAt || r.createdAt);
    if (b) b.returns += r.amount || 0;
  });
  const investors = db.users.filter((u) => u.role === 'investor');
  buckets.forEach((b) => {
    b.investors = investors.filter((u) => !u.createdAt || new Date(u.createdAt) < b.end).length;
    b.count = b.investors;
  });

  const byCategory = {};
  db.projects.forEach((p) => {
    const name = p.category || 'Other';
    byCategory[name] = (byCategory[name] || 0) + 1;
  });

  return {
    monthly: buckets.map(({ month, investments, returns }) => ({ month, investments, returns })),
    investorGrowth: buckets.map(({ month, investors, count }) => ({ month, investors, count })),
    categories: Object.entries(byCategory).map(([name, value]) => ({ name, value })),
  };
};

// ---------------- Investment Service ----------------
export const investmentService = {
  calculateInvestment: async (projectId, amount) => {
    await delay(300);
    const db = loadDB();
    const project = db.projects.find((p) => p._id === projectId);
    if (!project) fail('Project not found.', 404);
    const amt = Number(amount);
    if (!amt || amt < project.minimumInvestment) {
      fail(`Minimum investment for this project is ৳${project.minimumInvestment.toLocaleString()}.`);
    }
    const maxProfit = Math.round((amt * project.roiMax) / 100);
    const minProfit = Math.round((amt * project.roiMin) / 100);
    const serviceCharge = Math.round((maxProfit * project.serviceChargePercent) / 100);
    return {
      data: {
        investmentAmount: amt,
        investmentCharge: 0,
        totalPayable: amt,
        projectedProfit: maxProfit,
        minProjectedProfit: minProfit,
        netProjectedProfit: maxProfit - serviceCharge,
        serviceCharge,
        roiMin: project.roiMin,
        roiMax: project.roiMax,
        durationMonths: project.durationMonths,
      },
    };
  },

  createInvestment: async (data) => {
    return mutateDB((db) => {
      const user = requireUser();
      const project = db.projects.find((p) => p._id === data.projectId);
      if (!project) fail('Project not found.', 404);
      if (project.status !== 'funding') fail('This project is not currently accepting investments.');
      const amount = Number(data.amount ?? data.shares ?? 0);
      if (!amount || amount < project.minimumInvestment) {
        fail(`Minimum investment is ৳${project.minimumInvestment.toLocaleString()}.`);
      }
      const profit = Math.round((amount * project.roiMax) / 100);
      const serviceCharge = Math.round((profit * project.serviceChargePercent) / 100);
      const investment = {
        _id: uid('inv'),
        userId: user._id,
        projectId: project._id,
        amount,
        shares: null,
        sharePrice: null,
        status: 'pending_verification',
        paymentMethod: data.paymentMethod || '',
        transactionId: data.transactionId || '',
        paymentDate: data.paymentDate || '',
        paymentProof: data.receipt ? { name: data.receipt.name, type: data.receipt.type } : null,
        receiptDataUrl: data.receiptDataUrl || null,
        fullName: data.fullName,
        phone: data.phone,
        nid: data.nid,
        projectedReturn: project.roiMax,
        projectedReturnAmount: profit,
        serviceCharge,
        netProfit: profit - serviceCharge,
        totalPayment: amount,
        actualReturn: null,
        termsAccepted: !!data.termsAccepted,
        riskAccepted: !!data.riskAccepted,
        declarationAccepted: !!data.declarationAccepted,
        timeline: [
          { status: 'pending_verification', at: new Date().toISOString(), note: 'Investment submitted' },
        ],
        createdAt: new Date().toISOString(),
      };
      db.investments.unshift(investment);
      addNotification(
        db,
        user._id,
        'investment_submitted',
        'বিনিয়োগ জমা হয়েছে',
        `${project.name} প্রজেক্টে আপনার বিনিয়োগ অ্যাডমিনের যাচাইয়ের জন্য জমা হয়েছে।`
      );
      return { data: { investment } };
    });
  },

  getInvestments: async (params = {}) => {
    await delay();
    const db = loadDB();
    const user = requireUser();
    let investments = db.investments;
    if (user.role !== 'admin') {
      investments = investments.filter((i) => i.userId === user._id);
    }
    if (params.status) investments = investments.filter((i) => i.status === params.status);
    investments = investments.map((i) => withProject(i, db));
    const stats = {
      totalInvested: investments
        .filter((i) => ['approved', 'active', 'completed'].includes(i.status))
        .reduce((s, i) => s + (i.amount || 0), 0),
      activeInvestments: investments.filter((i) => ['approved', 'active'].includes(i.status)).length,
      projectedReturns: investments
        .filter((i) => ['approved', 'active'].includes(i.status))
        .reduce((s, i) => s + (i.netProfit || 0), 0),
      totalProjects: new Set(investments.map((i) => i.projectId)).size,
    };
    const { items, pagination } = paginate(investments, params.page, params.limit);
    return { data: { investments: items, pagination, stats } };
  },

  getInvestment: async (id) => {
    await delay();
    const db = loadDB();
    const user = requireUser();
    const investment = db.investments.find((i) => i._id === id);
    if (!investment) fail('Investment not found.', 404);
    if (user.role !== 'admin' && investment.userId !== user._id) fail('Access denied.', 403);
    return { data: withProject(investment, db) };
  },
};

// ---------------- Payment Service ----------------
export const paymentService = {
  getPaymentMethods: async () => {
    await delay(200);
    const db = loadDB();
    return { data: db.settings.paymentMethods };
  },
  submitPaymentProof: async (data) => {
    return mutateDB((db) => {
      const user = requireUser();
      addNotification(
        db,
        user._id,
        'payment_under_review',
        'পেমেন্ট প্রুফ জমা হয়েছে',
        'আপনার পেমেন্ট স্ক্রিনশট অ্যাডমিনের কাছে পাঠানো হয়েছে। যাচাইয়ের পর জানানো হবে।'
      );
      return { data: { message: 'Payment proof submitted successfully.' } };
    });
  },
};

// ---------------- KYC Service ----------------
export const kycService = {
  submitKYC: async (data) => {
    return mutateDB((db) => {
      const user = requireUser();
      const existing = db.kycSubmissions.find(
        (k) => k.userId === user._id && k.status === 'pending'
      );
      if (existing) fail('You already have a KYC submission under review.');
      const submission = {
        _id: uid('kyc'),
        userId: user._id,
        name: data.name || user.name,
        email: user.email,
        phone: data.phone || user.phone,
        nidNumber: data.nidNumber || '',
        address: data.address || '',
        profession: data.profession || '',
        emergencyContact: data.emergencyContact || '',
        documents: {
          nidFront: data.nidFront || null,
          nidBack: data.nidBack || null,
        },
        status: 'pending',
        submittedAt: new Date().toISOString(),
      };
      db.kycSubmissions.push(submission);
      const fresh = db.users.find((u) => u._id === user._id);
      if (fresh) fresh.kycStatus = 'pending';
      return { data: submission };
    });
  },
  getKYCStatus: async () => {
    await delay(200);
    const db = loadDB();
    const user = requireUser();
    const submission =
      db.kycSubmissions
        .filter((k) => k.userId === user._id)
        .sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''))[0] || null;
    return { data: submission };
  },
  getKYCDocuments: async () => {
    await delay(200);
    const db = loadDB();
    const user = requireUser();
    const docs = db.kycSubmissions.filter((k) => k.userId === user._id);
    return { data: docs };
  },
};

// ---------------- Return Service ----------------
export const returnService = {
  getReturns: async (params = {}) => {
    await delay();
    const db = loadDB();
    const user = requireUser();
    let returns = db.returns;
    if (user.role !== 'admin') returns = returns.filter((r) => r.userId === user._id);
    return { data: { returns } };
  },
  getReturn: async (id) => {
    await delay();
    const db = loadDB();
    const ret = db.returns.find((r) => r._id === id);
    if (!ret) fail('Return not found.', 404);
    return { data: ret };
  },
};

// ---------------- Notification Service ----------------
export const notificationService = {
  getNotifications: async (params = {}) => {
    await delay();
    const db = loadDB();
    const user = requireUser();
    let notifications = db.notifications.filter((n) => n.userId === user._id);
    if (params.filter === 'unread') notifications = notifications.filter((n) => !n.isRead);
    const unreadCount = db.notifications.filter((n) => n.userId === user._id && !n.isRead).length;
    return { data: { notifications, unreadCount } };
  },
  markAsRead: async (id) => {
    return mutateDB((db) => {
      const n = db.notifications.find((x) => x._id === id);
      if (n) n.isRead = true;
      return { data: { message: 'Marked as read.' } };
    });
  },
  markAllAsRead: async () => {
    return mutateDB((db) => {
      const user = requireUser();
      db.notifications.forEach((n) => {
        if (n.userId === user._id) n.isRead = true;
      });
      return { data: { message: 'All notifications marked as read.' } };
    });
  },
  getUnreadCount: async () => {
    await delay(150);
    const db = loadDB();
    const user = requireUser();
    const count = db.notifications.filter((n) => n.userId === user._id && !n.isRead).length;
    return { data: { count } };
  },
};

// ---------------- Document Service (investor) ----------------
export const documentService = {
  getMyDocuments: async () => {
    await delay();
    const db = loadDB();
    const user = requireUser();
    const documents = (db.documents || [])
      .filter((d) => d.userId === user._id)
      .sort((a, b) => (b.sentAt || '').localeCompare(a.sentAt || ''));
    return { data: { documents } };
  },
};

// ---------------- Admin Service ----------------
const toCsv = (columns, rows) => {
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [columns.join(','), ...rows.map((r) => columns.map((c) => escape(r[c])).join(','))].join('\n');
};

export const adminService = {
  getDashboardStats: async () => {
    await delay();
    const db = loadDB();
    const valid = db.investments.filter((i) => i.status !== 'rejected');
    return {
      data: {
        totalInvestors: db.users.filter((u) => u.role === 'investor').length,
        totalProjects: db.projects.length,
        activeProjects: db.projects.filter((p) => ['running', 'funding'].includes(p.status)).length,
        pendingInvestments: db.investments.filter((i) => i.status === 'pending_verification').length,
        pendingPayments: db.investments.filter((i) => i.status === 'payment_under_review').length,
        pendingKYC: db.kycSubmissions.filter((k) => k.status === 'pending').length,
        totalInvestment: valid.reduce((s, i) => s + (i.amount || 0), 0),
        totalReturns: db.returns.reduce((s, r) => s + (r.amount || 0), 0),
        ...buildChartData(db),
      },
    };
  },

  getInvestors: async (params = {}) => {
    await delay();
    requireAdmin();
    const db = loadDB();
    let investors = db.users.filter((u) => u.role === 'investor');
    if (params.kycStatus) {
      investors = investors.filter((u) => (u.kycStatus || 'not_submitted') === params.kycStatus);
    }
    if (params.search) {
      const s = params.search.toLowerCase();
      investors = investors.filter(
        (u) => u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s)
      );
    }
    const enriched = investors.map((u) => {
      const invs = db.investments.filter((i) => i.userId === u._id);
      return {
        ...publicUser(u),
        totalInvestment: invs.reduce((s, i) => s + (i.amount || 0), 0),
        investmentCount: invs.length,
      };
    });
    const { items, pagination } = paginate(enriched, params.page, params.limit);
    return { data: { investors: items, pagination } };
  },
  getInvestor: async (id) => {
    await delay();
    requireAdmin();
    const db = loadDB();
    const user = db.users.find((u) => u._id === id);
    if (!user) fail('Investor not found.', 404);
    return {
      data: {
        ...publicUser(user),
        investments: db.investments.filter((i) => i.userId === id),
      },
    };
  },
  createInvestor: async (data) => {
    return mutateDB((db) => {
      requireAdmin();
      if (!data.name || !data.email || !data.phone) {
        fail('Name, email and phone are required.');
      }
      if (db.users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
        fail('An account with this email already exists.');
      }
      const user = {
        _id: uid('user'),
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password || 'investor123',
        emergencyContact: data.emergencyContact || '',
        profession: data.profession || '',
        nidNumber: data.nidNumber || '',
        address: data.address || '',
        role: 'investor',
        status: 'active',
        kycStatus: data.kycStatus || 'not_submitted',
        createdBy: 'admin',
        createdAt: new Date().toISOString(),
      };
      db.users.push(user);
      addNotification(
        db,
        user._id,
        'account_created',
        'Welcome to Abdul Qadir Investments',
        'অ্যাডমিন আপনার একাউন্ট তৈরি করেছে। এখন আপনি লগইন করতে পারবেন।'
      );
      return { data: publicUser(user) };
    });
  },
  setInvestorStatus: async (id, status) => {
    return mutateDB((db) => {
      requireAdmin();
      const user = db.users.find((u) => u._id === id);
      if (!user) fail('Investor not found.', 404);
      if (user.role === 'admin') fail('Cannot change status of an admin account.');
      user.status = status === 'blocked' ? 'blocked' : 'active';
      if (user.status === 'blocked') {
        addNotification(
          db,
          user._id,
          'account_blocked',
          'একাউন্ট ব্লক হয়েছে',
          'আপনার একাউন্ট অ্যাডমিন দ্বারা ব্লক করা হয়েছে।'
        );
      } else {
        addNotification(
          db,
          user._id,
          'account_unblocked',
          'একাউন্ট আনব্লক হয়েছে',
          'আপনার একাউন্ট পুনরায় চালু করা হয়েছে।'
        );
      }
      return { data: publicUser(user) };
    });
  },
  sendDocument: async (userId, payload) => {
    return mutateDB((db) => {
      requireAdmin();
      const user = db.users.find((u) => u._id === userId);
      if (!user) fail('Investor not found.', 404);
      if (!payload.title) fail('Document title is required.');
      if (!payload.dataUrl) fail('Please attach a file.');
      const doc = {
        _id: uid('doc'),
        userId,
        title: payload.title,
        note: payload.note || '',
        fileName: payload.fileName || 'document',
        fileType: payload.fileType || '',
        dataUrl: payload.dataUrl,
        sentBy: 'admin',
        sentAt: new Date().toISOString(),
      };
      db.documents.push(doc);
      addNotification(
        db,
        userId,
        'document_received',
        'নতুন ডকুমেন্ট পেয়েছেন',
        `অ্যাডমিন আপনাকে "${doc.title}" ডকুমেন্ট পাঠিয়েছে। Documents পেজে দেখুন।`
      );
      return { data: doc };
    });
  },
  updateInvestor: async (id, data) => {
    return mutateDB((db) => {
      requireAdmin();
      const user = db.users.find((u) => u._id === id);
      if (!user) fail('Investor not found.', 404);
      Object.assign(user, data);
      return { data: publicUser(user) };
    });
  },
  deleteInvestor: async (id) => {
    return mutateDB((db) => {
      requireAdmin();
      db.users = db.users.filter((u) => u._id !== id);
      return { data: { message: 'Investor removed.' } };
    });
  },

  getProjects: async (params = {}) => {
    await delay();
    const db = loadDB();
    let projects = db.projects;
    if (params.status) projects = projects.filter((p) => p.status === params.status);
    if (params.category) projects = projects.filter((p) => p.category === params.category);
    if (params.search) {
      const s = params.search.toLowerCase();
      projects = projects.filter((p) => p.name.toLowerCase().includes(s));
    }
    const enriched = projects.map((p) => ({
      ...p,
      fundingPercentage: p.requiredFunding
        ? Math.min(100, (p.amountFunded / p.requiredFunding) * 100)
        : 0,
    }));
    const { items, pagination } = paginate(enriched, params.page, params.limit);
    return { data: { projects: items, pagination } };
  },
  createProject: async (data) => {    return mutateDB((db) => {
      requireAdmin();
      const project = {
        _id: uid('proj'),
        name: data.name,
        category: data.category || 'Other',
        method: data.method || 'মুদ্বারাবা (Mudaraba)',
        status: data.status || 'upcoming',
        description: data.description || '',
        descriptionBn: data.descriptionBn || '',
        durationMonths: Number(data.durationMonths) || 6,
        roiMin: Number(data.roiMin) || 0,
        roiMax: Number(data.roiMax) || 0,
        serviceChargePercent: Number(data.serviceChargePercent) || 0,
        minimumInvestment: Number(data.minimumInvestment) || 5000,
        installmentNote: data.installmentNote || '',
        totalValue: Number(data.totalValue) || 0,
        requiredFunding: Number(data.requiredFunding) || 0,
        amountFunded: 0,
        fundingDeadline: data.fundingDeadline || '',
        shariahReview: data.shariahReview || 'Manzil Institute - মানযিল ইনস্টিটিউট',
        createdAt: new Date().toISOString(),
      };
      db.projects.unshift(project);
      return { data: project };
    });
  },
  updateProject: async (id, data) => {
    return mutateDB((db) => {
      requireAdmin();
      const project = db.projects.find((p) => p._id === id);
      if (!project) fail('Project not found.', 404);
      Object.assign(project, data);
      return { data: project };
    });
  },
  deleteProject: async (id) => {
    return mutateDB((db) => {
      requireAdmin();
      db.projects = db.projects.filter((p) => p._id !== id);
      return { data: { message: 'Project deleted.' } };
    });
  },
  publishProject: async (id) => {
    return mutateDB((db) => {
      requireAdmin();
      const p = db.projects.find((x) => x._id === id);
      if (p) p.status = 'funding';
      return { data: p };
    });
  },
  unpublishProject: async (id) => {
    return mutateDB((db) => {
      requireAdmin();
      const p = db.projects.find((x) => x._id === id);
      if (p) p.status = 'upcoming';
      return { data: p };
    });
  },
  closeProject: async (id) => {
    return mutateDB((db) => {
      requireAdmin();
      const p = db.projects.find((x) => x._id === id);
      if (p) p.status = 'closed';
      return { data: p };
    });
  },
  markProjectRunning: async (id) => {
    return mutateDB((db) => {
      requireAdmin();
      const p = db.projects.find((x) => x._id === id);
      if (p) p.status = 'running';
      return { data: p };
    });
  },
  markProjectCompleted: async (id) => {
    return mutateDB((db) => {
      requireAdmin();
      const p = db.projects.find((x) => x._id === id);
      if (p) p.status = 'completed';
      return { data: p };
    });
  },

  getPendingInvestments: async (params = {}) => {
    return adminService.getAllInvestments({ ...params, status: 'pending_verification' });
  },
  getAllInvestments: async (params = {}) => {
    await delay();
    requireAdmin();
    const db = loadDB();
    let investments = db.investments.map((i) => {
      const investor = db.users.find((u) => u._id === i.userId);
      return {
        ...withProject(i, db),
        investor: investor ? publicUser(investor) : null,
      };
    });
    if (params.status) investments = investments.filter((i) => i.status === params.status);
    if (params.search) {
      const s = params.search.toLowerCase();
      investments = investments.filter(
        (i) =>
          (i.transactionId || '').toLowerCase().includes(s) ||
          (i.project?.name || '').toLowerCase().includes(s)
      );
    }
    const { items, pagination } = paginate(investments, params.page, params.limit);
    return { data: { investments: items, pagination } };
  },
  approveInvestment: async (id) => {
    return mutateDB((db) => {
      requireAdmin();
      const inv = db.investments.find((i) => i._id === id);
      if (!inv) fail('Investment not found.', 404);
      inv.status = 'active';
      inv.timeline.push({ status: 'active', at: new Date().toISOString(), note: 'Approved by admin' });
      const project = db.projects.find((p) => p._id === inv.projectId);
      if (project) project.amountFunded += inv.amount;
      addNotification(
        db,
        inv.userId,
        'investment_approved',
        'বিনিয়োগ অনুমোদিত',
        'আপনার বিনিয়োগ যাচাই ও অনুমোদিত হয়েছে। জাযাকাল্লাহু খাইরান।'
      );
      return { data: inv };
    });
  },
  rejectInvestment: async (id, reason) => {
    return mutateDB((db) => {
      requireAdmin();
      const inv = db.investments.find((i) => i._id === id);
      if (!inv) fail('Investment not found.', 404);
      inv.status = 'rejected';
      inv.rejectionReason = reason || '';
      inv.timeline.push({ status: 'rejected', at: new Date().toISOString(), note: reason || 'Rejected by admin' });
      addNotification(
        db,
        inv.userId,
        'investment_rejected',
        'বিনিয়োগ বাতিল হয়েছে',
        reason || 'আপনার বিনিয়োগটি যাচাইতে ব্যর্থ হয়েছে। বিস্তারিত জানতে অ্যাডমিনের সাথে যোগাযোগ করুন।'
      );
      return { data: inv };
    });
  },
  requestCorrection: async (id, reason) => {
    return mutateDB((db) => {
      requireAdmin();
      const inv = db.investments.find((i) => i._id === id);
      if (!inv) fail('Investment not found.', 404);
      inv.status = 'correction_required';
      inv.correctionNote = reason || '';
      inv.timeline.push({ status: 'correction_required', at: new Date().toISOString(), note: reason || 'Correction requested' });
      addNotification(
        db,
        inv.userId,
        'payment_under_review',
        'সংশোধন প্রয়োজন',
        reason || 'আপনার পেমেন্ট তথ্যে সংশোধন প্রয়োজন। অনুগ্রহ করে অ্যাডমিনের সাথে যোগাযোগ করুন।'
      );
      return { data: inv };
    });
  },

  getPendingKYC: async (params = {}) => {
    return adminService.getAllKYC({ ...params, status: 'pending' });
  },
  getAllKYC: async (params = {}) => {
    await delay();
    requireAdmin();
    const db = loadDB();
    let kyc = db.kycSubmissions;
    if (params.status) kyc = kyc.filter((k) => k.status === params.status);
    const enriched = kyc.map((k) => {
      const u = db.users.find((x) => x._id === k.userId);
      const pub = u ? publicUser(u) : null;
      return { ...k, user: pub, investor: pub };
    });
    const { items, pagination } = paginate(enriched, params.page, params.limit);
    return { data: { kyc: items, pagination } };
  },
  approveKYC: async (id) => {
    return mutateDB((db) => {
      requireAdmin();
      const k = db.kycSubmissions.find((x) => x._id === id);
      if (!k) fail('KYC submission not found.', 404);
      k.status = 'verified';
      const user = db.users.find((u) => u._id === k.userId);
      if (user) user.kycStatus = 'verified';
      addNotification(
        db,
        k.userId,
        'kyc_approved',
        'KYC অনুমোদিত',
        'আপনার NID যাচাই সফল হয়েছে। এখন আপনি বিনিয়োগ করতে পারবেন।'
      );
      return { data: k };
    });
  },
  rejectKYC: async (id, reason) => {
    return mutateDB((db) => {
      requireAdmin();
      const k = db.kycSubmissions.find((x) => x._id === id);
      if (!k) fail('KYC submission not found.', 404);
      k.status = 'rejected';
      k.rejectionReason = reason || '';
      const user = db.users.find((u) => u._id === k.userId);
      if (user) user.kycStatus = 'rejected';
      addNotification(
        db,
        k.userId,
        'kyc_rejected',
        'KYC বাতিল হয়েছে',
        reason || 'আপনার NID যাচাই বাতিল হয়েছে। সঠিক তথ্য দিয়ে আবার চেষ্টা করুন।'
      );
      return { data: k };
    });
  },
  requestResubmission: async (id, reason) => {
    return mutateDB((db) => {
      requireAdmin();
      const k = db.kycSubmissions.find((x) => x._id === id);
      if (!k) fail('KYC submission not found.', 404);
      k.status = 'resubmission_required';
      k.resubmissionReason = reason || '';
      return { data: k };
    });
  },

  createReturn: async (data) => {
    return mutateDB((db) => {
      requireAdmin();
      const inv = db.investments.find((i) => i._id === data.investmentId);
      const ret = {
        _id: uid('ret'),
        userId: inv ? inv.userId : data.userId,
        investmentId: data.investmentId || null,
        projectName: data.projectName || (inv ? inv.projectId : ''),
        amount: Number(data.amount) || 0,
        type: data.type || 'profit_installment',
        distributedAt: data.distributedAt || new Date().toISOString(),
        note: data.note || '',
      };
      db.returns.push(ret);
      if (ret.userId) {
        addNotification(
          db,
          ret.userId,
          'return_distributed',
          'লাভ বিতরণ',
          `আপনার বিনিয়োগের লাভ ৳${ret.amount.toLocaleString()} পাঠানো হয়েছে।`
        );
      }
      return { data: ret };
    });
  },
  updateReturn: async (id, data) => {
    return mutateDB((db) => {
      requireAdmin();
      const ret = db.returns.find((r) => r._id === id);
      if (!ret) fail('Return not found.', 404);
      Object.assign(ret, data);
      return { data: ret };
    });
  },
  getReturns: async (params = {}) => {
    await delay();
    requireAdmin();
    const db = loadDB();
    const enriched = db.returns.map((r) => {
      const inv = db.investments.find((i) => i._id === r.investmentId);
      const user = db.users.find((u) => u._id === r.userId);
      const project = db.projects.find((p) => p._id === (inv ? inv.projectId : null));
      return {
        ...r,
        project: project ? { name: project.name } : { name: r.projectName || '—' },
        investor: user ? { name: user.name, email: user.email } : null,
        shares: inv ? inv.amount : null,
        projectedReturn: inv ? inv.projectedReturnAmount : r.amount,
        actualReturn: r.distributedAt ? r.amount : null,
        status: r.status || (r.distributedAt ? 'distributed' : 'pending'),
      };
    });
    return { data: { returns: enriched } };
  },
  markReturnDistributed: async (id) => {
    return mutateDB((db) => {
      requireAdmin();
      const ret = db.returns.find((r) => r._id === id);
      if (!ret) fail('Return not found.', 404);
      ret.distributedAt = new Date().toISOString();
      return { data: ret };
    });
  },

  // Bank account management
  getPaymentMethods: async () => {
    await delay(200);
    requireAdmin();
    const db = loadDB();
    return { data: db.settings.paymentMethods };
  },
  updatePaymentMethods: async (methods) => {
    return mutateDB((db) => {
      requireAdmin();
      db.settings.paymentMethods = methods;
      return { data: db.settings.paymentMethods };
    });
  },

  getReport: async (type, params = {}) => {
    await delay(500);
    requireAdmin();
    const db = loadDB();
    let columns = [];
    let rows = [];
    if (type === 'investors') {
      columns = ['name', 'email', 'phone', 'total_investment'];
      rows = db.users
        .filter((u) => u.role === 'investor')
        .map((u) => ({
          name: u.name,
          email: u.email,
          phone: u.phone,
          total_investment: db.investments
            .filter((i) => i.userId === u._id)
            .reduce((s, i) => s + (i.amount || 0), 0),
        }));
    } else if (type === 'projects') {
      columns = ['name', 'status', 'method', 'required_funding', 'amount_funded'];
      rows = db.projects.map((p) => ({
        name: p.name,
        status: p.status,
        method: p.method,
        required_funding: p.requiredFunding,
        amount_funded: p.amountFunded,
      }));
    } else if (type === 'investments') {
      columns = ['project', 'investor', 'amount', 'status', 'date'];
      rows = db.investments.map((i) => {
        const proj = db.projects.find((p) => p._id === i.projectId);
        const usr = db.users.find((u) => u._id === i.userId);
        return {
          project: proj ? proj.name : i.projectId,
          investor: usr ? usr.name : i.userId,
          amount: i.amount,
          status: i.status,
          date: (i.createdAt || '').slice(0, 10),
        };
      });
    } else {
      columns = ['message'];
      rows = [{ message: `Report "${type}" - demo data only` }];
    }
    return { data: { columns, data: rows } };
  },
  exportReport: async (type, format, params = {}) => {
    const report = await adminService.getReport(type, params);
    const csv = toCsv(report.data.columns, report.data.data);
    return { data: new Blob([csv], { type: 'text/csv;charset=utf-8;' }) };
  },
};

export default { authService, projectService, investmentService, paymentService, kycService, returnService, notificationService, adminService };
