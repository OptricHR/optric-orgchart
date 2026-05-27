"use client";

import type { Employee } from "@/lib/types";
import { ENTITY_STYLES } from "@/lib/entityColors";

interface Props {
  employee: Employee | null;
  onClose: () => void;
}

export function PersonDrawer({ employee, onClose }: Props) {
  if (!employee) return null;
  const style = ENTITY_STYLES[employee.entity];

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/20"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="fixed right-0 top-0 z-50 h-full w-96 overflow-y-auto border-l border-slate-200 bg-white shadow-xl">
        <div className={`h-2 w-full ${style.band}`} />
        <div className="flex items-start justify-between p-4">
          <div className="flex items-center gap-3">
            {employee.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={employee.photoUrl}
                alt=""
                className="h-14 w-14 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-200 font-semibold text-slate-600">
                {employee.name
                  .split(" ")
                  .map((s) => s[0])
                  .slice(0, 2)
                  .join("")}
              </div>
            )}
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                {employee.name}
              </h2>
              <p className="text-sm text-slate-600">{employee.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded p-1 text-slate-500 hover:bg-slate-100"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <dl className="space-y-3 p-4 text-sm">
          <Row label="Entity">
            <span className="inline-flex items-center gap-1.5">
              <span className={`inline-block h-2 w-2 rounded-full ${style.dot}`} />
              {style.label}
            </span>
          </Row>
          <Row label="Email">
            <a className="text-sky-600 hover:underline" href={`mailto:${employee.email}`}>
              {employee.email}
            </a>
          </Row>
          {employee.phone && <Row label="Phone">{employee.phone}</Row>}
          {employee.department && <Row label="Department">{employee.department}</Row>}
          {employee.location && <Row label="Location">{employee.location}</Row>}
          {employee.startDate && <Row label="Start date">{employee.startDate}</Row>}
          {employee.managerId && <Row label="Manager ID">{employee.managerId}</Row>}
          <Row label="ID">{employee.id}</Row>
          <Row label="Status">
            <span
              className={
                employee.isActive ? "text-emerald-700" : "text-slate-500 line-through"
              }
            >
              {employee.isActive ? "Active" : "Inactive"}
            </span>
          </Row>
        </dl>
      </aside>
    </>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </dt>
      <dd className="col-span-2 text-slate-800">{children}</dd>
    </div>
  );
}
