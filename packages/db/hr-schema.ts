import {
  pgTable,
  pgEnum,
  text,
  timestamp,
  integer,
  bigint,
  real,
  json,
  date,
  boolean,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { companies, users, departments } from "./schema";

// ─── Enums ───────────────────────────────────────────────────────────────────

export const employmentTypeEnum = pgEnum("employment_type", [
  "full_time",
  "part_time",
  "contract",
  "intern",
]);

export const employmentStatusEnum = pgEnum("employment_status", [
  "active",
  "on_leave",
  "resigned",
  "terminated",
]);

export const attendanceStatusEnum = pgEnum("attendance_status", [
  "present",
  "half_day",
  "absent",
]);

export const regularizationStatusEnum = pgEnum("regularization_status", [
  "pending",
  "approved",
  "rejected",
]);

export const leaveRequestStatusEnum = pgEnum("leave_request_status", [
  "pending",
  "approved",
  "rejected",
  "cancelled",
]);

export const payrollRunStatusEnum = pgEnum("payroll_run_status", [
  "draft",
  "approved",
  "paid",
]);

export const disbursementStatusEnum = pgEnum("disbursement_status", [
  "pending",
  "processing",
  "paid",
  "failed",
]);

export const documentCategoryEnum = pgEnum("document_category", [
  "kyc",
  "contract",
  "policy",
  "other",
]);

export const reviewCycleStatusEnum = pgEnum("review_cycle_status", [
  "open",
  "closed",
]);

export const performanceReviewStatusEnum = pgEnum("performance_review_status", [
  "draft",
  "submitted",
  "acknowledged",
]);

export const ticketStatusEnum = pgEnum("ticket_status", [
  "open",
  "in_progress",
  "resolved",
  "closed",
]);

export const assetStatusEnum = pgEnum("asset_status", [
  "available",
  "assigned",
  "retired",
]);

export const jobPostingStatusEnum = pgEnum("job_posting_status", [
  "open",
  "closed",
]);

export const candidateStageEnum = pgEnum("candidate_stage", [
  "sourced",
  "screening",
  "interview",
  "offer",
  "hired",
  "rejected",
]);

// ─── Org structure ───────────────────────────────────────────────────────────

export const legalEntities = pgTable(
  "legal_entities",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    name: text("name").notNull(),
    gstin: text("gstin"),
    pan: text("pan"),
    registeredAddress: text("registered_address"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("legal_entities_company_id_idx").on(t.companyId)]
);

export const businessUnits = pgTable(
  "business_units",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    name: text("name").notNull(),
    code: text("code"),
    headUserId: text("head_user_id").references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("business_units_company_id_idx").on(t.companyId)]
);

export const branches = pgTable(
  "branches",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    legalEntityId: text("legal_entity_id").references(() => legalEntities.id),
    name: text("name").notNull(),
    address: text("address"),
    city: text("city"),
    state: text("state"),
    pincode: text("pincode"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("branches_company_id_idx").on(t.companyId)]
);

// Geofenced points used to validate attendance clock-in/out (H4). A branch can
// have more than one (e.g. separate buildings on one campus).
export const locations = pgTable(
  "locations",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    branchId: text("branch_id").references(() => branches.id),
    name: text("name").notNull(),
    latitude: real("latitude").notNull(),
    longitude: real("longitude").notNull(),
    radiusMeters: integer("radius_meters").notNull().default(150),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("locations_company_id_idx").on(t.companyId)]
);

export const shifts = pgTable(
  "shifts",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    name: text("name").notNull(),
    startTime: text("start_time").notNull(), // "09:30" — time-of-day, no date component
    endTime: text("end_time").notNull(),
    gracePeriodMinutes: integer("grace_period_minutes").notNull().default(15),
    weeklyOffDays: json("weekly_off_days").$type<number[]>().notNull().default([0, 6]), // 0=Sun..6=Sat
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("shifts_company_id_idx").on(t.companyId)]
);

export const grades = pgTable(
  "grades",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    name: text("name").notNull(),
    rank: integer("rank").notNull().default(0), // lower = more senior; used for sort + approval chains
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("grades_company_id_idx").on(t.companyId)]
);

export const designations = pgTable(
  "designations",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    gradeId: text("grade_id").references(() => grades.id),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("designations_company_id_idx").on(t.companyId)]
);

// ─── Employee profile (1:1 with users) ───────────────────────────────────────

export const employeeProfiles = pgTable(
  "employee_profiles",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    employeeCode: text("employee_code").notNull(),
    dateOfBirth: date("date_of_birth"),
    gender: text("gender"),
    personalEmail: text("personal_email"),
    personalPhone: text("personal_phone"),
    emergencyContactName: text("emergency_contact_name"),
    emergencyContactPhone: text("emergency_contact_phone"),
    dateOfJoining: date("date_of_joining").notNull(),
    probationEndDate: date("probation_end_date"),
    confirmationDate: date("confirmation_date"),
    employmentType: employmentTypeEnum("employment_type").notNull().default("full_time"),
    employmentStatus: employmentStatusEnum("employment_status").notNull().default("active"),
    resignationDate: date("resignation_date"),
    lastWorkingDate: date("last_working_date"),
    reportingManagerId: text("reporting_manager_id").references(() => users.id),
    departmentId: text("department_id").references(() => departments.id),
    businessUnitId: text("business_unit_id").references(() => businessUnits.id),
    legalEntityId: text("legal_entity_id").references(() => legalEntities.id),
    branchId: text("branch_id").references(() => branches.id),
    designationId: text("designation_id").references(() => designations.id),
    gradeId: text("grade_id").references(() => grades.id),
    shiftId: text("shift_id").references(() => shifts.id),
    panNumber: text("pan_number"),
    aadhaarNumber: text("aadhaar_number"),
    uan: text("uan"),
    pfNumber: text("pf_number"),
    esicNumber: text("esic_number"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("employee_profiles_user_id_idx").on(t.userId),
    uniqueIndex("employee_profiles_company_employee_code_idx").on(t.companyId, t.employeeCode),
    index("employee_profiles_company_id_idx").on(t.companyId),
    index("employee_profiles_reporting_manager_id_idx").on(t.reportingManagerId),
  ]
);

// ─── Attendance ───────────────────────────────────────────────────────────────

export const attendance = pgTable(
  "attendance",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    date: date("date").notNull(),
    checkInAt: timestamp("check_in_at", { withTimezone: true }),
    checkInLatitude: real("check_in_latitude"),
    checkInLongitude: real("check_in_longitude"),
    checkInLocationId: text("check_in_location_id").references(() => locations.id),
    checkOutAt: timestamp("check_out_at", { withTimezone: true }),
    checkOutLatitude: real("check_out_latitude"),
    checkOutLongitude: real("check_out_longitude"),
    checkOutLocationId: text("check_out_location_id").references(() => locations.id),
    status: attendanceStatusEnum("status").notNull().default("present"),
    workedMinutes: integer("worked_minutes"),
    isRegularized: boolean("is_regularized").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("attendance_user_id_date_idx").on(t.userId, t.date),
    index("attendance_company_id_date_idx").on(t.companyId, t.date),
  ]
);

export const attendanceRegularizations = pgTable(
  "attendance_regularizations",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    attendanceId: text("attendance_id").references(() => attendance.id),
    date: date("date").notNull(),
    requestedCheckInAt: timestamp("requested_check_in_at", { withTimezone: true }),
    requestedCheckOutAt: timestamp("requested_check_out_at", { withTimezone: true }),
    reason: text("reason").notNull(),
    status: regularizationStatusEnum("status").notNull().default("pending"),
    reviewedById: text("reviewed_by_id").references(() => users.id),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    reviewComment: text("review_comment"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("attendance_reg_company_id_idx").on(t.companyId),
    index("attendance_reg_user_id_idx").on(t.userId),
    index("attendance_reg_status_idx").on(t.companyId, t.status),
  ]
);

// ─── Leave & holidays ───────────────────────────────────────────────────────

export const leaveTypes = pgTable(
  "leave_types",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    name: text("name").notNull(),
    code: text("code"),
    annualQuotaDays: real("annual_quota_days").notNull().default(0),
    carryForwardLimitDays: real("carry_forward_limit_days").notNull().default(0),
    isPaid: boolean("is_paid").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("leave_types_company_id_idx").on(t.companyId)]
);

export const leaveBalances = pgTable(
  "leave_balances",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    leaveTypeId: text("leave_type_id")
      .notNull()
      .references(() => leaveTypes.id),
    year: integer("year").notNull(),
    allocatedDays: real("allocated_days").notNull().default(0),
    usedDays: real("used_days").notNull().default(0),
    carriedForwardDays: real("carried_forward_days").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("leave_balances_user_type_year_idx").on(t.userId, t.leaveTypeId, t.year),
    index("leave_balances_company_id_idx").on(t.companyId),
  ]
);

export const leaveRequests = pgTable(
  "leave_requests",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    leaveTypeId: text("leave_type_id")
      .notNull()
      .references(() => leaveTypes.id),
    startDate: date("start_date").notNull(),
    endDate: date("end_date").notNull(),
    totalDays: real("total_days").notNull(),
    reason: text("reason"),
    status: leaveRequestStatusEnum("status").notNull().default("pending"),
    reviewedById: text("reviewed_by_id").references(() => users.id),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    reviewComment: text("review_comment"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("leave_requests_company_id_idx").on(t.companyId),
    index("leave_requests_user_id_idx").on(t.userId),
    index("leave_requests_status_idx").on(t.companyId, t.status),
  ]
);

export const holidays = pgTable(
  "holidays",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    name: text("name").notNull(),
    date: date("date").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("holidays_company_id_idx").on(t.companyId),
    uniqueIndex("holidays_company_date_name_idx").on(t.companyId, t.date, t.name),
  ]
);

// ─── Payroll ──────────────────────────────────────────────────────────────────

// One active row per employee at a time (effectiveFrom + isActive). Past
// structures are kept for history; payslips snapshot their own computed
// amounts so they never change retroactively when a structure is edited.
export const salaryStructures = pgTable(
  "salary_structures",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    effectiveFrom: date("effective_from").notNull(),
    annualCtcPaise: bigint("annual_ctc_paise", { mode: "number" }).notNull(),
    basicPaise: bigint("basic_paise", { mode: "number" }).notNull(), // monthly
    hraPaise: bigint("hra_paise", { mode: "number" }).notNull().default(0), // monthly
    specialAllowancePaise: bigint("special_allowance_paise", { mode: "number" }).notNull().default(0), // monthly
    otherComponents: json("other_components").$type<{ name: string; amountPaise: number }[]>().notNull().default([]), // monthly
    pfApplicable: boolean("pf_applicable").notNull().default(true),
    pfWageCeiling: boolean("pf_wage_ceiling").notNull().default(true), // cap PF wage base at the statutory ₹15,000/month ceiling
    esicApplicable: boolean("esic_applicable").notNull().default(false), // fixed at structure-creation time so a later raise doesn't retroactively change ESIC eligibility
    professionalTaxPaise: bigint("professional_tax_paise", { mode: "number" }).notNull().default(0), // monthly, HR-entered (varies by state)
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("salary_structures_company_id_idx").on(t.companyId),
    index("salary_structures_user_id_idx").on(t.userId),
    index("salary_structures_user_active_idx").on(t.userId, t.isActive),
  ]
);

export const payrollRuns = pgTable(
  "payroll_runs",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    periodMonth: integer("period_month").notNull(), // 1-12
    periodYear: integer("period_year").notNull(),
    status: payrollRunStatusEnum("status").notNull().default("draft"),
    totalGrossPaise: bigint("total_gross_paise", { mode: "number" }).notNull().default(0),
    totalDeductionsPaise: bigint("total_deductions_paise", { mode: "number" }).notNull().default(0),
    totalNetPaise: bigint("total_net_paise", { mode: "number" }).notNull().default(0),
    approvedById: text("approved_by_id").references(() => users.id),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("payroll_runs_company_period_idx").on(t.companyId, t.periodYear, t.periodMonth),
    index("payroll_runs_company_id_idx").on(t.companyId),
  ]
);

export const payslips = pgTable(
  "payslips",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    payrollRunId: text("payroll_run_id")
      .notNull()
      .references(() => payrollRuns.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    periodMonth: integer("period_month").notNull(),
    periodYear: integer("period_year").notNull(),
    grossPaise: bigint("gross_paise", { mode: "number" }).notNull(),
    basicPaise: bigint("basic_paise", { mode: "number" }).notNull(),
    hraPaise: bigint("hra_paise", { mode: "number" }).notNull(),
    specialAllowancePaise: bigint("special_allowance_paise", { mode: "number" }).notNull(),
    otherComponentsPaise: bigint("other_components_paise", { mode: "number" }).notNull().default(0),
    employerPfPaise: bigint("employer_pf_paise", { mode: "number" }).notNull().default(0),
    employeePfPaise: bigint("employee_pf_paise", { mode: "number" }).notNull().default(0),
    employerEsicPaise: bigint("employer_esic_paise", { mode: "number" }).notNull().default(0),
    employeeEsicPaise: bigint("employee_esic_paise", { mode: "number" }).notNull().default(0),
    professionalTaxPaise: bigint("professional_tax_paise", { mode: "number" }).notNull().default(0),
    tdsEstimatedPaise: bigint("tds_estimated_paise", { mode: "number" }).notNull().default(0), // estimate only — see lib/payroll-calc.ts
    totalDeductionsPaise: bigint("total_deductions_paise", { mode: "number" }).notNull(),
    netPayPaise: bigint("net_pay_paise", { mode: "number" }).notNull(),
    disbursementStatus: disbursementStatusEnum("disbursement_status").notNull().default("pending"),
    cashfreeTransferId: text("cashfree_transfer_id"),
    disbursementFailureReason: text("disbursement_failure_reason"),
    disbursedAt: timestamp("disbursed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("payslips_run_user_idx").on(t.payrollRunId, t.userId),
    index("payslips_company_id_idx").on(t.companyId),
    index("payslips_user_id_idx").on(t.userId),
  ]
);

// ─── Documents & compliance ───────────────────────────────────────────────────

// userId null = company-wide (e.g. a policy); set = belongs to that employee
// (e.g. KYC/contract). Files live in a private Storage bucket; this row only
// holds the path — access is via short-lived signed URLs, never a public link.
export const documents = pgTable(
  "documents",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    userId: text("user_id").references(() => users.id),
    uploadedById: text("uploaded_by_id")
      .notNull()
      .references(() => users.id),
    category: documentCategoryEnum("category").notNull().default("other"),
    name: text("name").notNull(),
    storagePath: text("storage_path").notNull(),
    mimeType: text("mime_type"),
    fileSizeBytes: integer("file_size_bytes"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("documents_company_id_idx").on(t.companyId),
    index("documents_user_id_idx").on(t.userId),
  ]
);

// ─── Performance ──────────────────────────────────────────────────────────────

export const performanceReviewCycles = pgTable(
  "performance_review_cycles",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    name: text("name").notNull(),
    startDate: date("start_date").notNull(),
    endDate: date("end_date").notNull(),
    status: reviewCycleStatusEnum("status").notNull().default("open"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("review_cycles_company_id_idx").on(t.companyId)]
);

export const performanceReviews = pgTable(
  "performance_reviews",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    cycleId: text("cycle_id")
      .notNull()
      .references(() => performanceReviewCycles.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    reviewerId: text("reviewer_id")
      .notNull()
      .references(() => users.id),
    rating: integer("rating"), // 1-5
    strengths: text("strengths"),
    improvements: text("improvements"),
    status: performanceReviewStatusEnum("status").notNull().default("draft"),
    submittedAt: timestamp("submitted_at", { withTimezone: true }),
    acknowledgedAt: timestamp("acknowledged_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("performance_reviews_cycle_user_idx").on(t.cycleId, t.userId),
    index("performance_reviews_company_id_idx").on(t.companyId),
    index("performance_reviews_user_id_idx").on(t.userId),
  ]
);

// ─── Helpdesk ─────────────────────────────────────────────────────────────────

export const helpdeskTickets = pgTable(
  "helpdesk_tickets",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    category: text("category").notNull(),
    subject: text("subject").notNull(),
    description: text("description").notNull(),
    status: ticketStatusEnum("status").notNull().default("open"),
    assignedToId: text("assigned_to_id").references(() => users.id),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("helpdesk_tickets_company_id_idx").on(t.companyId),
    index("helpdesk_tickets_user_id_idx").on(t.userId),
    index("helpdesk_tickets_status_idx").on(t.companyId, t.status),
  ]
);

export const helpdeskComments = pgTable(
  "helpdesk_comments",
  {
    id: text("id").primaryKey(),
    ticketId: text("ticket_id")
      .notNull()
      .references(() => helpdeskTickets.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("helpdesk_comments_ticket_id_idx").on(t.ticketId)]
);

// ─── Assets ───────────────────────────────────────────────────────────────────

export const assets = pgTable(
  "assets",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    name: text("name").notNull(),
    category: text("category").notNull(),
    serialNumber: text("serial_number"),
    status: assetStatusEnum("status").notNull().default("available"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("assets_company_id_idx").on(t.companyId)]
);

export const assetAssignments = pgTable(
  "asset_assignments",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    assetId: text("asset_id")
      .notNull()
      .references(() => assets.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    assignedAt: timestamp("assigned_at", { withTimezone: true }).defaultNow().notNull(),
    returnedAt: timestamp("returned_at", { withTimezone: true }),
    condition: text("condition"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("asset_assignments_company_id_idx").on(t.companyId),
    index("asset_assignments_asset_id_idx").on(t.assetId),
    index("asset_assignments_user_id_idx").on(t.userId),
  ]
);

// ─── Recruitment (lightweight ATS) ────────────────────────────────────────────

export const jobPostings = pgTable(
  "job_postings",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    title: text("title").notNull(),
    departmentId: text("department_id").references(() => departments.id),
    description: text("description"),
    status: jobPostingStatusEnum("status").notNull().default("open"),
    createdById: text("created_by_id")
      .notNull()
      .references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("job_postings_company_id_idx").on(t.companyId)]
);

export const candidates = pgTable(
  "candidates",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    jobPostingId: text("job_posting_id")
      .notNull()
      .references(() => jobPostings.id),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    resumeUrl: text("resume_url"),
    stage: candidateStageEnum("stage").notNull().default("sourced"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("candidates_company_id_idx").on(t.companyId),
    index("candidates_job_posting_id_idx").on(t.jobPostingId),
  ]
);

// ─── Settings ──────────────────────────────────────────────────────────────────

export const hrModuleConfig = pgTable("hr_module_config", {
  companyId: text("company_id")
    .primaryKey()
    .references(() => companies.id),
  helpdeskEnabled: boolean("helpdesk_enabled").notNull().default(true),
  recruitmentEnabled: boolean("recruitment_enabled").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// ─── Types ───────────────────────────────────────────────────────────────────

export type LegalEntity = typeof legalEntities.$inferSelect;
export type BusinessUnit = typeof businessUnits.$inferSelect;
export type Branch = typeof branches.$inferSelect;
export type Location = typeof locations.$inferSelect;
export type Shift = typeof shifts.$inferSelect;
export type Grade = typeof grades.$inferSelect;
export type Designation = typeof designations.$inferSelect;
export type EmployeeProfile = typeof employeeProfiles.$inferSelect;
export type Attendance = typeof attendance.$inferSelect;
export type AttendanceRegularization = typeof attendanceRegularizations.$inferSelect;
export type LeaveType = typeof leaveTypes.$inferSelect;
export type LeaveBalance = typeof leaveBalances.$inferSelect;
export type LeaveRequest = typeof leaveRequests.$inferSelect;
export type Holiday = typeof holidays.$inferSelect;
export type SalaryStructure = typeof salaryStructures.$inferSelect;
export type PayrollRun = typeof payrollRuns.$inferSelect;
export type Payslip = typeof payslips.$inferSelect;
export type Document = typeof documents.$inferSelect;
export type PerformanceReviewCycle = typeof performanceReviewCycles.$inferSelect;
export type PerformanceReview = typeof performanceReviews.$inferSelect;
export type HelpdeskTicket = typeof helpdeskTickets.$inferSelect;
export type HelpdeskComment = typeof helpdeskComments.$inferSelect;
export type Asset = typeof assets.$inferSelect;
export type AssetAssignment = typeof assetAssignments.$inferSelect;
export type JobPosting = typeof jobPostings.$inferSelect;
export type Candidate = typeof candidates.$inferSelect;
export type HrModuleConfig = typeof hrModuleConfig.$inferSelect;
