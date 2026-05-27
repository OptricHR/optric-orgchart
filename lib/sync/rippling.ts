import type { Entity, RawRipplingEmployee } from "../types";
import { mockRippling } from "./mocks/rippling";

type RipplingInstance = Exclude<Entity, "Tellennium">;

// Rippling Platform API. Override per-environment via RIPPLING_API_BASE if your
// tenant uses a regional endpoint. The /employees endpoint returns a paginated
// list of employees for the API token's tenant.
const DEFAULT_BASE = "https://api.rippling.com/platform/api";
const PAGE_LIMIT = 100;

const TOKEN_ENV: Record<RipplingInstance, string> = {
  YS: "RIPPLING_YS_TOKEN",
  Firefly: "RIPPLING_FIREFLY_TOKEN",
  NetSpark: "RIPPLING_NETSPARK_TOKEN",
};

// Loosely-typed shape — the Rippling response uses some camelCase fields and
// some snake_case across endpoints/versions. We accept either and pick whichever
// is present in `mapRipplingEmployee` below.
interface RipplingApiEmployee {
  id?: string | number;
  firstName?: string;
  first_name?: string;
  lastName?: string;
  last_name?: string;
  workEmail?: string;
  work_email?: string;
  title?: string;
  jobTitle?: string;
  department?: { name?: string } | string | null;
  workLocation?: { name?: string } | string | null;
  work_location?: { name?: string } | string | null;
  manager?: { id?: string | number } | string | null;
  managerId?: string | number;
  manager_id?: string | number;
  roleState?: string;
  status?: string;
  employmentStatus?: string;
  startDate?: string;
  start_date?: string;
  personalPhone?: string;
  personal_phone?: string;
  phoneNumbers?: Array<{ type?: string; value?: string }>;
  photo?: { url?: string } | string | null;
  photoUrl?: string;
}

export async function fetchRippling(
  instance: RipplingInstance,
): Promise<RawRipplingEmployee[]> {
  if (process.env.USE_MOCKS === "1") {
    return mockRippling[instance];
  }

  const token = process.env[TOKEN_ENV[instance]];
  if (!token) {
    throw new Error(
      `Missing ${TOKEN_ENV[instance]} env var. Set USE_MOCKS=1 for mock data.`,
    );
  }

  const base = process.env.RIPPLING_API_BASE ?? DEFAULT_BASE;
  const all: RipplingApiEmployee[] = [];
  let offset = 0;

  while (true) {
    const url = `${base}/employees?limit=${PAGE_LIMIT}&offset=${offset}`;
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(
        `Rippling ${instance} ${res.status} ${res.statusText}: ${body.slice(0, 200)}`,
      );
    }

    const body = (await res.json()) as
      | RipplingApiEmployee[]
      | { results?: RipplingApiEmployee[]; data?: RipplingApiEmployee[] };

    const page = Array.isArray(body)
      ? body
      : (body.results ?? body.data ?? []);
    all.push(...page);

    if (page.length < PAGE_LIMIT) break;
    offset += PAGE_LIMIT;
  }

  return all.map(mapRipplingEmployee);
}

function mapRipplingEmployee(r: RipplingApiEmployee): RawRipplingEmployee {
  const id = String(r.id ?? "");
  const firstName = r.firstName ?? r.first_name ?? "";
  const lastName = r.lastName ?? r.last_name ?? "";
  const workEmail = r.workEmail ?? r.work_email ?? "";
  const title = r.jobTitle ?? r.title ?? "";

  const departmentName =
    typeof r.department === "string"
      ? r.department
      : (r.department?.name ?? undefined);

  const workLocationRaw = r.workLocation ?? r.work_location;
  const workLocationName =
    typeof workLocationRaw === "string"
      ? workLocationRaw
      : (workLocationRaw?.name ?? undefined);

  const managerId =
    typeof r.manager === "string"
      ? r.manager
      : r.manager?.id !== undefined
        ? String(r.manager.id)
        : r.managerId !== undefined
          ? String(r.managerId)
          : r.manager_id !== undefined
            ? String(r.manager_id)
            : undefined;

  const phone =
    r.personalPhone ??
    r.personal_phone ??
    r.phoneNumbers?.find((p) => p.value)?.value ??
    undefined;

  const photoUrl =
    typeof r.photo === "string"
      ? r.photo
      : (r.photo?.url ?? r.photoUrl ?? undefined);

  const statusRaw =
    r.roleState ?? r.status ?? r.employmentStatus ?? "ACTIVE";
  const status = normalizeStatus(statusRaw);

  return {
    id,
    first_name: firstName,
    last_name: lastName,
    work_email: workEmail,
    personal_phone: phone,
    title,
    department: departmentName ? { name: departmentName } : undefined,
    work_location: workLocationName ? { name: workLocationName } : undefined,
    manager_id: managerId,
    status,
    start_date: r.startDate ?? r.start_date,
    photo: photoUrl ? { url: photoUrl } : undefined,
  };
}

function normalizeStatus(raw: string): "ACTIVE" | "TERMINATED" | "PENDING" {
  const up = raw.toUpperCase();
  if (up.includes("TERM")) return "TERMINATED";
  if (up.includes("PEND") || up.includes("OFFER")) return "PENDING";
  return "ACTIVE";
}
