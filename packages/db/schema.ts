import {
  pgTable,
  pgEnum,
  text,
  timestamp,
  bigint,
  smallint,
  integer,
  real,
  json,
  date,
  boolean,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// ─── Enums ───────────────────────────────────────────────────────────────────

export const userRoleEnum = pgEnum("user_role", [
  "admin",
  "finance_manager",
  "department_head",
  "employee",
  "hr_admin",
]);

export const expenseStatusEnum = pgEnum("expense_status", [
  "draft",
  "pending_l1",
  "pending_l2",
  "approved",
  "rejected",
  "reimbursed",
]);

export const approvalActionEnum = pgEnum("approval_action", [
  "approved",
  "rejected",
]);

export const reimbursementStatusEnum = pgEnum("reimbursement_status", [
  "queued",
  "processing",
  "paid",
  "failed",
]);

export const gstrUploadStatusEnum = pgEnum("gstr_upload_status", [
  "processing",
  "ready",
  "failed",
]);

export const matchTypeEnum = pgEnum("match_type", [
  "exact",
  "fuzzy",
  "manual",
  "unmatched",
]);

export const itcStatusEnum = pgEnum("itc_status", [
  "eligible",
  "blocked",
  "pending",
  "unmatched",
]);

export const productStatusEnum = pgEnum("product_status", [
  "available",
  "coming_soon",
]);

export const subscriptionStatusEnum = pgEnum("subscription_status", [
  "active",
  "suspended",
]);

// ─── Tables ──────────────────────────────────────────────────────────────────

export const companies = pgTable("companies", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  gstin: text("gstin"),
  pan: text("pan"),
  logoUrl: text("logo_url"),
  industry: text("industry"),
  companySize: integer("company_size"),
  country: text("country").default("India"),
  timezone: text("timezone").default("Asia/Kolkata"),
  currency: text("currency").default("INR"),
  slug: text("slug"),
  status: text("status").notNull().default("active"),
  planEmployeeLimit: integer("plan_employee_limit"),
  mrr: integer("mrr"),
  renewalDate: date("renewal_date"),
  deactivatedAt: timestamp("deactivated_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    supabaseUserId: text("supabase_user_id").notNull(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    email: text("email").notNull(),
    name: text("name").notNull(),
    role: userRoleEnum("role").notNull().default("employee"),
    departmentId: text("department_id"),
    avatarUrl: text("avatar_url"),
    onboardingCompleted: text("onboarding_completed").default("false"),
    mustChangePassword: boolean("must_change_password").notNull().default(false),
    bankAccountNumber: text("bank_account_number"),
    bankIfsc: text("bank_ifsc"),
    upiId: text("upi_id"),
    accountHolderName: text("account_holder_name"),
    cashfreeBeneId: text("cashfree_bene_id"),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("users_supabase_user_id_idx").on(t.supabaseUserId),
    index("users_company_id_idx").on(t.companyId),
  ]
);

export const departments = pgTable(
  "departments",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    name: text("name").notNull(),
    monthlyBudgetPaise: bigint("monthly_budget_paise", { mode: "number" }).notNull().default(0),
    ownerId: text("owner_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("departments_company_id_idx").on(t.companyId),
  ]
);

export const policies = pgTable(
  "policies",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    autoApproveLimitPaise: bigint("auto_approve_limit_paise", { mode: "number" }).notNull().default(500000),
    l1ThresholdPaise: bigint("l1_threshold_paise", { mode: "number" }).notNull().default(1000000),
    l2ThresholdPaise: bigint("l2_threshold_paise", { mode: "number" }).notNull().default(9999999999),
    expenseCategories: json("expense_categories")
      .$type<string[]>()
      .notNull()
      .default(["Travel", "Food", "Office", "Software", "Other"]),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("policies_company_id_idx").on(t.companyId),
  ]
);

export const expenses = pgTable(
  "expenses",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    submittedById: text("submitted_by_id")
      .notNull()
      .references(() => users.id),
    departmentId: text("department_id")
      .notNull()
      .references(() => departments.id),
    amountPaise: bigint("amount_paise", { mode: "number" }).notNull(),
    category: text("category").notNull(),
    vendor: text("vendor").notNull(),
    gstin: text("gstin"),
    gstAmountPaise: bigint("gst_amount_paise", { mode: "number" }),
    invoiceDate: date("invoice_date").notNull(),
    description: text("description"),
    receiptUrl: text("receipt_url"),
    status: expenseStatusEnum("status").notNull().default("draft"),
    currentApproverId: text("current_approver_id").references(() => users.id),
    rejectionReason: text("rejection_reason"),
    itcCategory: text("itc_category"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("expenses_company_id_created_at_idx").on(t.companyId, t.createdAt),
    index("expenses_submitted_by_id_idx").on(t.submittedById),
    index("expenses_department_id_idx").on(t.departmentId),
    index("expenses_current_approver_id_idx").on(t.currentApproverId),
  ]
);

export const approvals = pgTable(
  "approvals",
  {
    id: text("id").primaryKey(),
    expenseId: text("expense_id")
      .notNull()
      .references(() => expenses.id),
    approverId: text("approver_id")
      .notNull()
      .references(() => users.id),
    level: smallint("level").notNull(),
    action: approvalActionEnum("action").notNull(),
    comment: text("comment"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("approvals_expense_id_idx").on(t.expenseId),
    index("approvals_approver_id_idx").on(t.approverId),
    index("approvals_company_created_at_idx").on(t.expenseId, t.createdAt),
  ]
);

export const reimbursements = pgTable(
  "reimbursements",
  {
    id: text("id").primaryKey(),
    expenseId: text("expense_id")
      .notNull()
      .references(() => expenses.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    amountPaise: bigint("amount_paise", { mode: "number" }).notNull(),
    cashfreeTransferId: text("cashfree_transfer_id"),
    status: reimbursementStatusEnum("status").notNull().default("queued"),
    failureReason: text("failure_reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("reimbursements_expense_id_idx").on(t.expenseId),
    index("reimbursements_user_id_idx").on(t.userId),
  ]
);

export const invites = pgTable(
  "invites",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    email: text("email").notNull(),
    role: userRoleEnum("role").notNull().default("employee"),
    departmentId: text("department_id"),
    invitedById: text("invited_by_id")
      .notNull()
      .references(() => users.id),
    token: text("token").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    acceptedAt: timestamp("accepted_at", { withTimezone: true }),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("invites_token_idx").on(t.token),
    index("invites_company_id_idx").on(t.companyId),
    index("invites_email_idx").on(t.email),
  ]
);

export const gstr2bUploads = pgTable(
  "gstr2b_uploads",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    period: text("period").notNull(),
    fileUrl: text("file_url").notNull(),
    parsedData: json("parsed_data"),
    parsedRowCount: integer("parsed_row_count").default(0),
    matchedCount: integer("matched_count").default(0),
    status: gstrUploadStatusEnum("status").notNull().default("processing"),
    uploadedById: text("uploaded_by_id")
      .notNull()
      .references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("gstr2b_uploads_company_id_idx").on(t.companyId),
    index("gstr2b_uploads_company_period_idx").on(t.companyId, t.period),
  ]
);

export const gstReconciliations = pgTable(
  "gst_reconciliations",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    gstr2bUploadId: text("gstr2b_upload_id")
      .notNull()
      .references(() => gstr2bUploads.id),
    expenseId: text("expense_id").references(() => expenses.id),
    gstr2bRowJson: json("gstr2b_row_json").notNull(),
    matchScore: real("match_score").notNull().default(0),
    matchType: matchTypeEnum("match_type").notNull().default("unmatched"),
    itcStatus: itcStatusEnum("itc_status").notNull().default("unmatched"),
    itcReason: text("itc_reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("gst_recon_company_id_idx").on(t.companyId),
    index("gst_recon_upload_id_idx").on(t.gstr2bUploadId),
    index("gst_recon_expense_id_idx").on(t.expenseId),
  ]
);

export const cardWaitlist = pgTable(
  "card_waitlist",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    email: text("email").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("card_waitlist_company_id_idx").on(t.companyId),
    uniqueIndex("card_waitlist_company_email_idx").on(t.companyId, t.email),
  ]
);

export const notifications = pgTable(
  "notifications",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    type: text("type").notNull(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    link: text("link"),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("notifications_user_id_idx").on(t.userId),
    index("notifications_user_id_read_at_idx").on(t.userId, t.readAt),
  ]
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    actorId: text("actor_id").references(() => users.id),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    metadata: json("metadata"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("audit_logs_company_id_created_at_idx").on(t.companyId, t.createdAt),
    index("audit_logs_actor_id_idx").on(t.actorId),
  ]
);

// Product catalog — one row per APOTSA product. Drives the launcher and entitlements.
export const products = pgTable("products", {
  slug: text("slug").primaryKey(), // spend | cards | travel | crm
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  status: productStatusEnum("status").notNull().default("coming_soon"),
  deepLinkBase: text("deep_link_base"),
  sortOrder: smallint("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// Which products a company is entitled to. One row per (company, product).
export const subscriptions = pgTable(
  "subscriptions",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    productSlug: text("product_slug")
      .notNull()
      .references(() => products.slug),
    status: subscriptionStatusEnum("status").notNull().default("active"),
    startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("subscriptions_company_product_idx").on(t.companyId, t.productSlug),
    index("subscriptions_company_id_idx").on(t.companyId),
  ]
);

// Durable, company-independent record of a permanent company deletion. Not
// FK'd to companies — by the time this row is written, that company's row
// (and its audit_logs) are already gone.
export const platformDeletionLog = pgTable("platform_deletion_log", {
  id: text("id").primaryKey(),
  companyId: text("company_id").notNull(),
  companyName: text("company_name").notNull(),
  staffEmail: text("staff_email").notNull(),
  rowCounts: json("row_counts").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const platformStaff = pgTable("platform_staff", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const platformSettings = pgTable("platform_settings", {
  id: text("id").primaryKey().default("default"),
  defaultCountry: text("default_country").notNull().default("India"),
  defaultTimezone: text("default_timezone").notNull().default("Asia/Kolkata"),
  defaultCurrency: text("default_currency").notNull().default("INR"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const platformAuditLog = pgTable("platform_audit_log", {
  id: text("id").primaryKey(),
  staffEmail: text("staff_email").notNull(),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(),
  metadata: json("metadata"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// ─── Types ───────────────────────────────────────────────────────────────────

export type Company = typeof companies.$inferSelect;
export type User = typeof users.$inferSelect;
export type Department = typeof departments.$inferSelect;
export type Policy = typeof policies.$inferSelect;
export type Expense = typeof expenses.$inferSelect;
export type Approval = typeof approvals.$inferSelect;
export type Reimbursement = typeof reimbursements.$inferSelect;
export type Invite = typeof invites.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
export type Gstr2bUpload = typeof gstr2bUploads.$inferSelect;
export type GstReconciliation = typeof gstReconciliations.$inferSelect;
export type CardWaitlist = typeof cardWaitlist.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;
export type PlatformDeletionLog = typeof platformDeletionLog.$inferSelect;
export type PlatformStaff = typeof platformStaff.$inferSelect;
export type PlatformSettings = typeof platformSettings.$inferSelect;
export type PlatformAuditLog = typeof platformAuditLog.$inferSelect;
