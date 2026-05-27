export type Entity = "YS" | "Firefly" | "NetSpark" | "Tellennium";

export const ID_PREFIX: Record<Entity, string> = {
  YS: "YS",
  Firefly: "FF",
  NetSpark: "NS",
  Tellennium: "TL",
};

export interface Employee {
  id: string;
  name: string;
  title: string;
  email: string;
  phone?: string;
  photoUrl?: string;
  department?: string;
  location?: string;
  startDate?: string;
  entity: Entity;
  managerId?: string;
  isActive: boolean;
}

export interface Overrides {
  managerOverrides: Record<string, string>;
  titleOverrides: Record<string, string>;
  additions: Employee[];
  exclusions: string[];
}

export interface RawRipplingEmployee {
  id: string;
  first_name: string;
  last_name: string;
  work_email: string;
  personal_phone?: string;
  title: string;
  department?: { name: string };
  work_location?: { name: string };
  manager_id?: string;
  status: "ACTIVE" | "TERMINATED" | "PENDING";
  start_date?: string;
  photo?: { url: string };
}

export interface RawTellenniumEmployee {
  employee_id: string;
  full_name: string;
  job_title: string;
  email_address: string;
  phone?: string;
  department?: string;
  office?: string;
  hire_date?: string;
  manager_employee_id?: string;
  active?: string;
}
