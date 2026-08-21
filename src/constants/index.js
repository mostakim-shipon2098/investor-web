export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const PROJECT_STATUS = {
  UPCOMING: 'upcoming',
  FUNDING: 'funding',
  FULLY_FUNDED: 'fully_funded',
  RUNNING: 'running',
  COMPLETED: 'completed',
  CLOSED: 'closed',
};

export const INVESTMENT_STATUS = {
  PENDING_VERIFICATION: 'pending_verification',
  PAYMENT_UNDER_REVIEW: 'payment_under_review',
  APPROVED: 'approved',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
};

export const KYC_STATUS = {
  NOT_SUBMITTED: 'not_submitted',
  PENDING: 'pending',
  UNDER_REVIEW: 'under_review',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
  RESUBMISSION_REQUIRED: 'resubmission_required',
};

export const RISK_LEVEL = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
};

export const USER_ROLES = {
  INVESTOR: 'investor',
  ADMIN: 'admin',
};

export const PROJECT_CATEGORIES = [
  'Real Estate',
  'Agriculture',
  'Technology',
  'Manufacturing',
  'Energy',
  'Healthcare',
  'Education',
  'Infrastructure',
  'Retail',
  'Other',
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'funding_deadline', label: 'Funding Deadline' },
  { value: 'projected_return', label: 'Projected Return' },
  { value: 'amount_funded', label: 'Amount Funded' },
  { value: 'name_asc', label: 'Name (A-Z)' },
  { value: 'name_desc', label: 'Name (Z-A)' },
];

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 12,
};

export const TOAST_DURATION = 5000;

export const REPORT_TYPE = {
  INVESTORS: 'investors',
  PROJECTS: 'projects',
  INVESTMENTS: 'investments',
  PAYMENTS: 'payments',
  RETURNS: 'returns',
  SHARES: 'shares',
  KYC: 'kyc',
};

export const EXPORT_FORMAT = {
  CSV: 'csv',
  EXCEL: 'excel',
  PDF: 'pdf',
};
