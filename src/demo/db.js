const DB_KEY = 'aqi_demo_db_v3';

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

const uid = (prefix) => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

const seedProjects = () => [
  {
    _id: 'proj_rm_auto_6',
    name: 'আর এম অটো-৬ (RM Auto-6)',
    category: 'Auto Business',
    method: 'মুদ্বারাবা (Mudaraba)',
    status: 'funding',
    description: 'RM Auto এর নতুন প্রজেক্টের জন্য টাকা তোলা শুরু হয়েছে।',
    descriptionBn:
      'পদ্ধতি: মুদ্বারাবা\nমেয়াদ: ৬ মাস\nROI: আনুমানিক ১০-১২% (উদাহরণস্বরূপ, কেউ ১ লক্ষ টাকা বিনিয়োগ করলে ৬ মাস পর অন্তত ১০-১২ হাজার টাকা লাভ আশা করতে পারে ইন শা আল্লাহ)\nকিস্তি: ৬ মাস পূর্ণ হওয়ার পর মূলধন ও সম্ভাব্য লাভ ফেরত পাওয়া যাবে।\nসার্ভিস চার্জ: সম্ভাব্য লাভের টাকা থেকে ১০% চার্জ কেটে নেওয়া হবে।',
    durationMonths: 6,
    roiMin: 10,
    roiMax: 12,
    serviceChargePercent: 10,
    minimumInvestment: 5000,
    installmentNote: '৬ মাস পূর্ণ হওয়ার পর মূলধন ও সম্ভাব্য লাভ এককালীন ফেরত',
    totalValue: 2000000,
    requiredFunding: 1500000,
    amountFunded: 425000,
    fundingDeadline: '2027-03-01',
    shariahReview: 'Manzil Institute - মানযিল ইনস্টিটিউট (মুফতি আবুল হাসানাত কাসিম)',
    createdAt: '2026-08-01T00:00:00Z',
  },
  {
    _id: 'proj_ahlan_agro_6',
    name: 'আহলান এগ্রো ৬ (Ahlan Agro 6)',
    category: 'Agriculture',
    method: 'মুদ্বারাবা (Mudaraba)',
    status: 'running',
    description: 'মূলধন দিবে বিনিয়োগকারী, ব্যবসায়ী ব্যবসা করবে; সম্ভাব্য লাভ ৫০-৫০ ভাগাভাগি।',
    descriptionBn:
      'পদ্ধতি: মুদ্বারাবা। মূলধন দিবে বিনিয়োগকারী। তাদের অর্থ দিয়ে ব্যবসায়ী ব্যাবসা করবে। সম্ভাব্য লাভ ৫০-৫০ ভাগ করে নেবে। ক্ষতি হলে আর্থিক ক্ষতি বিনিয়োগকারী বহন করবে। আর ব্যবসায়ীর ক্ষতি হলো তার সময় ও শ্রম। এটা ইসলামি শরিয়াহ অনুযায়ী মুদ্বারাবার সংক্ষিপ্ত সংজ্ঞা।\nমেয়াদ: ১২ মাস\nROI: আনুমানিক ১৬-১৮%\nকিস্তি: ৬ মাস অন্তর অন্তর (সম্ভাব্য) লাভের টাকা দেওয়া হবে। ১২ মাস পূর্ণ হওয়ার পর মূলধন ও সম্ভাব্য লাভ ফেরত পাওয়া যাবে।\nসার্ভিস চার্জ: সম্ভাব্য লাভের মোট টাকা থেকে মাত্র ৫% চার্জ কেটে নেওয়া হবে।\nআমাদের প্রত্যেকটি চুক্তি মুফতি আবুল হাসানাত কাসিম পরিচালিত Manzil Institute দ্বারা পরীক্ষিত।',
    durationMonths: 12,
    roiMin: 16,
    roiMax: 18,
    serviceChargePercent: 5,
    minimumInvestment: 5000,
    installmentNote: '৬ মাস অন্তর অন্তর লাভ, মেয়াদ শেষে মূলধন ফেরত',
    totalValue: 3000000,
    requiredFunding: 2500000,
    amountFunded: 2500000,
    fundingDeadline: '2026-08-06',
    shariahReview: 'Manzil Institute - মানযিল ইনস্টিটিউট (মুফতি আবুল হাসানাত কাসিম)',
    createdAt: '2026-07-01T00:00:00Z',
  },
  {
    _id: 'proj_dhaka_fashion',
    name: 'ঢাকা ফ্যাশন হাউস (Dhaka Fashion House)',
    category: 'Retail',
    method: 'মুদ্বারাবা (Mudaraba)',
    status: 'running',
    description: 'অনলাইন ও আউটলেট পোশাক ব্যবসার জন্য মুদ্বারাবা ভিত্তিক বিনিয়োগ।',
    descriptionBn:
      'পদ্ধতি: মুদ্বারাবা\nমেয়াদ: ৯ মাস\nROI: আনুমানিক ১২-১৪%\nকিস্তি: ৩ মাস অন্তর অন্তর লাভ, মেয়াদ শেষে মূলধন ফেরত।\nসার্ভিস চার্জ: সম্ভাব্য লাভের ৮%।',
    durationMonths: 9,
    roiMin: 12,
    roiMax: 14,
    serviceChargePercent: 8,
    minimumInvestment: 5000,
    installmentNote: '৩ মাস অন্তর অন্তর লাভ, মেয়াদ শেষে মূলধন ফেরত',
    totalValue: 1200000,
    requiredFunding: 1000000,
    amountFunded: 1000000,
    fundingDeadline: '2026-05-15',
    shariahReview: 'Manzil Institute - মানযিল ইনস্টিটিউট (মুফতি আবুল হাসানাত কাসিম)',
    createdAt: '2026-04-01T00:00:00Z',
  },
  {
    _id: 'proj_green_agro_4',
    name: 'গ্রিন এগ্রো-৪ (Green Agro-4)',
    category: 'Agriculture',
    method: 'মুদ্বারাবা (Mudaraba)',
    status: 'running',
    description: 'মৌসুমি ফসল আমদানি-রপ্তানি ব্যবসায় মুদ্বারাবা ভিত্তিক বিনিয়োগ।',
    descriptionBn:
      'পদ্ধতি: মুদ্বারাবা\nমেয়াদ: ১২ মাস\nROI: আনুমানিক ১৫-১৭%\nকিস্তি: ৬ মাস অন্তর অন্তর লাভ, মেয়াদ শেষে মূলধন ফেরত।\nসার্ভিস চার্জ: সম্ভাব্য লাভের ৫%।',
    durationMonths: 12,
    roiMin: 15,
    roiMax: 17,
    serviceChargePercent: 5,
    minimumInvestment: 5000,
    installmentNote: '৬ মাস অন্তর অন্তর লাভ, মেয়াদ শেষে মূলধন ফেরত',
    totalValue: 1800000,
    requiredFunding: 1500000,
    amountFunded: 1500000,
    fundingDeadline: '2026-03-20',
    shariahReview: 'Manzil Institute - মানযিল ইনস্টিটিউট (মুফতি আবুল হাসানাত কাসিম)',
    createdAt: '2026-02-10T00:00:00Z',
  },
  {
    _id: 'proj_rm_auto_5',
    name: 'আর এম অটো-৫ (RM Auto-5)',
    category: 'Auto Business',
    method: 'মুদ্বারাবা (Mudaraba)',
    status: 'completed',
    description: 'সফলভাবে ম্যাচিওর হওয়া RM Auto এর ৫ম প্রজেক্ট।',
    descriptionBn:
      'পদ্ধতি: মুদ্বারাবা\nমেয়াদ: ৬ মাস\nঅর্জিত ROI: ১১%\nঅবস্থা: সফলভাবে ম্যাচিওর হয়েছে। মূলধন ও লাভ সব বিনিয়োগকারীকে ফেরত দেওয়া হয়েছে।',
    durationMonths: 6,
    roiMin: 10,
    roiMax: 12,
    serviceChargePercent: 10,
    minimumInvestment: 5000,
    installmentNote: 'মেয়াদ শেষে মূলধন ও লাভ ফেরত দেওয়া হয়েছে',
    totalValue: 1500000,
    requiredFunding: 1200000,
    amountFunded: 1200000,
    fundingDeadline: '2025-11-30',
    shariahReview: 'Manzil Institute - মানযিল ইনস্টিটিউট (মুফতি আবুল হাসানাত কাসিম)',
    createdAt: '2025-10-01T00:00:00Z',
  },
  {
    _id: 'proj_ahlan_agro_5',
    name: 'আহলান এগ্রো ৫ (Ahlan Agro 5)',
    category: 'Agriculture',
    method: 'মুদ্বারাবা (Mudaraba)',
    status: 'completed',
    description: 'সফলভাবে ম্যাচিওর হওয়া আহলান এগ্রো এর ৫ম প্রজেক্ট।',
    descriptionBn:
      'পদ্ধতি: মুদ্বারাবা\nমেয়াদ: ১২ মাস\nঅর্জিত ROI: ১৭%\nঅবস্থা: সফলভাবে ম্যাচিওর হয়েছে। মূলধন ও লাভ সব বিনিয়োগকারীকে ফেরত দেওয়া হয়েছে।',
    durationMonths: 12,
    roiMin: 16,
    roiMax: 18,
    serviceChargePercent: 5,
    minimumInvestment: 5000,
    installmentNote: 'মেয়াদ শেষে মূলধন ও লাভ ফেরত দেওয়া হয়েছে',
    totalValue: 2500000,
    requiredFunding: 2000000,
    amountFunded: 2000000,
    fundingDeadline: '2025-08-01',
    shariahReview: 'Manzil Institute - মানযিল ইনস্টিটিউট (মুফতি আবুল হাসানাত কাসিম)',
    createdAt: '2025-07-01T00:00:00Z',
  },
  {
    _id: 'proj_padma_trading_3',
    name: 'পদ্মা ট্রেডিং-৩ (Padma Trading-3)',
    category: 'Retail',
    method: 'মুদ্বারাবা (Mudaraba)',
    status: 'completed',
    description: 'সফলভাবে ম্যাচিওর হওয়া পদ্মা ট্রেডিং এর ৩য় প্রজেক্ট।',
    descriptionBn:
      'পদ্ধতি: মুদ্বারাবা\nমেয়াদ: ৯ মাস\nঅর্জিত ROI: ১৩%\nঅবস্থা: সফলভাবে ম্যাচিওর হয়েছে। মূলধন ও লাভ সব বিনিয়োগকারীকে ফেরত দেওয়া হয়েছে।',
    durationMonths: 9,
    roiMin: 12,
    roiMax: 14,
    serviceChargePercent: 8,
    minimumInvestment: 5000,
    installmentNote: 'মেয়াদ শেষে মূলধন ও লাভ ফেরত দেওয়া হয়েছে',
    totalValue: 1000000,
    requiredFunding: 800000,
    amountFunded: 800000,
    fundingDeadline: '2025-05-15',
    shariahReview: 'Manzil Institute - মানযিল ইনস্টিটিউট (মুফতি আবুল হাসানাত কাসিম)',
    createdAt: '2025-04-01T00:00:00Z',
  },
];

const seedUsers = () => [
  {
    _id: 'user_admin',
    name: 'Admin (Abdul Qadir Investments)',
    email: 'admin@abdulqadir.com',
    phone: '01700000000',
    password: 'admin123',
    role: 'admin',
    kycStatus: 'verified',
    createdAt: '2025-01-01T00:00:00Z',
  },
  {
    _id: 'user_demo_investor',
    name: 'Demo Investor',
    email: 'investor@demo.com',
    phone: '01711111111',
    password: 'demo123',
    role: 'investor',
    emergencyContact: '01822222222',
    profession: 'Businessman',
    nidNumber: '1990123456789',
    address: 'Dhaka, Bangladesh',
    kycStatus: 'verified',
    createdAt: '2025-06-01T00:00:00Z',
  },
];

const seedPaymentMethods = () => [
  {
    type: 'bank_transfer',
    bankName: 'Dutch-Bangla Bank PLC.',
    accountName: 'Abdul Qadir Investments',
    accountNumber: '1021600XXXXXXX',
    branch: 'Dhanmondi Branch, Dhaka',
    routingNumber: '090261726',
  },
  {
    type: 'mobile_banking',
    bankName: 'bKash (Merchant)',
    accountName: 'Abdul Qadir Investments',
    accountNumber: '01700-000000',
    branch: '',
    routingNumber: '',
  },
];

const seedInvestments = () => [
  {
    _id: 'inv_demo_1',
    userId: 'user_demo_investor',
    projectId: 'proj_ahlan_agro_6',
    amount: 100000,
    status: 'approved',
    paymentMethod: 'bank_transfer',
    transactionId: 'TRX-DEMO-001',
    paymentDate: '2026-07-20',
    receiptName: 'receipt.jpg',
    projectedProfit: 17000,
    serviceCharge: 850,
    netProfit: 16150,
    createdAt: '2026-07-20T00:00:00Z',
  },
];

const seedReturns = () => [
  {
    _id: 'ret_demo_1',
    userId: 'user_demo_investor',
    investmentId: 'inv_demo_1',
    projectName: 'আহলান এগ্রো ৬ (Ahlan Agro 6)',
    amount: 8075,
    type: 'profit_installment',
    distributedAt: '2027-01-20',
    note: 'প্রথম ৬ মাসের (সম্ভাব্য) লাভ - ৫% সার্ভিস চার্জ কর্তনের পর',
  },
];

const seedNotifications = () => [
  {
    _id: 'noti_demo_1',
    userId: 'user_demo_investor',
    type: 'return_distributed',
    title: 'লাভ বিতরণ (Return Distributed)',
    message: 'আহলান এগ্রো ৬ প্রজেক্টের প্রথম কিস্তির লাভ আপনার অ্যাকাউন্টে পাঠানো হয়েছে।',
    isRead: false,
    createdAt: '2027-01-20T00:00:00Z',
  },
];

export const loadDB = () => {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const valid =
        parsed &&
        Array.isArray(parsed.users) &&
        Array.isArray(parsed.projects) &&
        Array.isArray(parsed.investments) &&
        Array.isArray(parsed.notifications) &&
        Array.isArray(parsed.documents || []) &&
        parsed.settings &&
        Array.isArray(parsed.settings.paymentMethods);
      if (valid) return parsed;
    }
  } catch (e) {
    /* corrupted storage - reseed */
  }
  const fresh = {
    users: seedUsers(),
    projects: seedProjects(),
    investments: seedInvestments(),
    kycSubmissions: [],
    returns: seedReturns(),
    notifications: seedNotifications(),
    documents: [],
    settings: { paymentMethods: seedPaymentMethods(), siteInfo: {} },
  };
  saveDB(fresh);
  return fresh;
};

export const saveDB = (db) => {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
};

export const resetDB = () => {
  localStorage.removeItem(DB_KEY);
  return loadDB();
};

export const getDB = loadDB;

export const mutateDB = async (mutator) => {
  await delay();
  const db = loadDB();
  const result = mutator(db);
  saveDB(db);
  return result;
};

export { delay, uid };

export const publicUser = (user) => {
  if (!user) return null;
  const { password, ...rest } = user;
  return rest;
};

export const addNotification = (db, userId, type, title, message) => {
  db.notifications.unshift({
    _id: uid('noti'),
    userId,
    type,
    title,
    message,
    isRead: false,
    createdAt: new Date().toISOString(),
  });
};
