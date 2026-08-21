// User types
export const UserRole = {
  INVESTOR: 'investor',
  ADMIN: 'admin',
};

export const KYCStatus = {
  NOT_SUBMITTED: 'not_submitted',
  PENDING: 'pending',
  UNDER_REVIEW: 'under_review',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
  RESUBMISSION_REQUIRED: 'resubmission_required',
};

// Project types
export const ProjectStatus = {
  UPCOMING: 'upcoming',
  FUNDING: 'funding',
  FULLY_FUNDED: 'fully_funded',
  RUNNING: 'running',
  COMPLETED: 'completed',
  CLOSED: 'closed',
};

export const RiskLevel = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
};

// Investment types
export const InvestmentStatus = {
  PENDING_VERIFICATION: 'pending_verification',
  PAYMENT_UNDER_REVIEW: 'payment_under_review',
  APPROVED: 'approved',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
};

// Payment types
export const PaymentMethod = {
  BANK_TRANSFER: 'bank_transfer',
  MOBILE_BANKING: 'mobile_banking',
  CASH: 'cash',
};

// Notification types
export const NotificationType = {
  INVESTMENT_SUBMITTED: 'investment_submitted',
  PAYMENT_RECEIVED: 'payment_received',
  PAYMENT_APPROVED: 'payment_approved',
  INVESTMENT_APPROVED: 'investment_approved',
  INVESTMENT_REJECTED: 'investment_rejected',
  KYC_APPROVED: 'kyc_approved',
  PROJECT_FUNDED: 'project_funded',
  PROJECT_STARTED: 'project_started',
  PROJECT_COMPLETED: 'project_completed',
  RETURN_DISTRIBUTED: 'return_distributed',
};

// Report types
export const ReportType = {
  INVESTORS: 'investors',
  PROJECTS: 'projects',
  INVESTMENTS: 'investments',
  PAYMENTS: 'payments',
  RETURNS: 'returns',
  SHARES: 'shares',
  KYC: 'kyc',
};

export const ExportFormat = {
  CSV: 'csv',
  EXCEL: 'excel',
  PDF: 'pdf',
};
