import {
  pgTable,
  pgEnum,
  text,
  timestamp,
  integer,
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
