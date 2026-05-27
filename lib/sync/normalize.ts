import type {
  Employee,
  Entity,
  Overrides,
  RawRipplingEmployee,
  RawTellenniumEmployee,
} from "../types";
import { ID_PREFIX } from "../types";

function prefixed(entity: Entity, rawId: string): string {
  return `${ID_PREFIX[entity]}-${rawId}`;
}

function ripplingToEmployee(
  raw: RawRipplingEmployee,
  entity: Exclude<Entity, "Tellennium">,
): Employee {
  return {
    id: prefixed(entity, raw.id),
    name: `${raw.first_name} ${raw.last_name}`.trim(),
    title: raw.title,
    email: raw.work_email,
    phone: raw.personal_phone,
    photoUrl: raw.photo?.url,
    department: raw.department?.name,
    location: raw.work_location?.name,
    startDate: raw.start_date,
    entity,
    managerId: raw.manager_id ? prefixed(entity, raw.manager_id) : undefined,
    isActive: raw.status === "ACTIVE",
  };
}

function tellenniumToEmployee(raw: RawTellenniumEmployee): Employee {
  return {
    id: prefixed("Tellennium", raw.employee_id),
    name: raw.full_name,
    title: raw.job_title,
    email: raw.email_address,
    phone: raw.phone || undefined,
    department: raw.department || undefined,
    location: raw.office || undefined,
    startDate: raw.hire_date || undefined,
    entity: "Tellennium",
    managerId: raw.manager_employee_id
      ? prefixed("Tellennium", raw.manager_employee_id)
      : undefined,
    isActive: (raw.active ?? "Y").toUpperCase() !== "N",
  };
}

export interface NormalizeInput {
  ys: RawRipplingEmployee[];
  firefly: RawRipplingEmployee[];
  netspark: RawRipplingEmployee[];
  tellennium: RawTellenniumEmployee[];
  overrides: Overrides;
}

export function normalize(input: NormalizeInput): Employee[] {
  const merged: Employee[] = [
    ...input.ys.map((r) => ripplingToEmployee(r, "YS")),
    ...input.firefly.map((r) => ripplingToEmployee(r, "Firefly")),
    ...input.netspark.map((r) => ripplingToEmployee(r, "NetSpark")),
    ...input.tellennium.map(tellenniumToEmployee),
  ];

  return applyOverrides(merged, input.overrides);
}

export function applyOverrides(employees: Employee[], overrides: Overrides): Employee[] {
  const excluded = new Set(overrides.exclusions);

  const withAdditions = [
    ...employees.filter((e) => !excluded.has(e.id)),
    ...overrides.additions.filter((e) => !excluded.has(e.id)),
  ];

  return withAdditions.map((e) => ({
    ...e,
    managerId: overrides.managerOverrides[e.id] ?? e.managerId,
    title: overrides.titleOverrides[e.id] ?? e.title,
  }));
}
