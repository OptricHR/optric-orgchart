"use client";

import type { TreeNode } from "@/lib/tree";
import { ENTITY_STYLES } from "@/lib/entityColors";
import { useNodeSettings } from "./NodeSettings";

interface Props {
  nodeData: TreeNode & { __matchesSearch?: boolean; __searchActive?: boolean };
}

export function OrgChartNode({ nodeData }: Props) {
  const settings = useNodeSettings();

  if (nodeData.isSynthetic) {
    return (
      <div className="rounded-md border border-slate-300 bg-slate-100 px-4 py-2 text-center text-sm font-semibold text-slate-700">
        <div>{nodeData.name}</div>
        {settings.fte && (
          <div className="mt-0.5 text-xs font-normal text-slate-500">
            {nodeData.fteCount} FTE
          </div>
        )}
      </div>
    );
  }

  const emp = nodeData.employee;
  if (!emp) return null;

  const style = ENTITY_STYLES[emp.entity];
  const dim = nodeData.__searchActive && !nodeData.__matchesSearch;
  const highlight = nodeData.__searchActive && nodeData.__matchesSearch;

  const initials = emp.name
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("");

  return (
    <div
      className={[
        "w-56 overflow-hidden rounded-md border bg-white text-left shadow-sm transition",
        highlight ? "border-yellow-400 ring-2 ring-yellow-300" : "border-slate-200",
        dim ? "opacity-40" : "",
        !emp.isActive ? "opacity-60" : "",
      ].join(" ")}
    >
      {settings.entity && <div className={`h-1.5 w-full ${style.band}`} />}
      <div className="flex gap-3 p-3">
        {settings.photo && (
          <>
            {emp.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={emp.photoUrl}
                alt=""
                className="h-10 w-10 flex-none rounded-full object-cover"
              />
            ) : (
              <div className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-slate-200 text-sm font-semibold text-slate-600">
                {initials}
              </div>
            )}
          </>
        )}
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-slate-900">
            {emp.name}
          </div>
          {settings.title && (
            <div className="truncate text-xs text-slate-600">{emp.title}</div>
          )}
          {settings.entity && (
            <div className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-500">
              <span className={`inline-block h-1.5 w-1.5 rounded-full ${style.dot}`} />
              <span className="truncate">{style.label}</span>
            </div>
          )}
          {(settings.email ||
            settings.phone ||
            settings.department ||
            settings.location ||
            settings.startDate ||
            settings.manager) && (
            <dl className="mt-1.5 space-y-0.5 text-[10px] text-slate-600">
              {settings.email && emp.email && (
                <Field label="E">{emp.email}</Field>
              )}
              {settings.phone && emp.phone && (
                <Field label="P">{emp.phone}</Field>
              )}
              {settings.department && emp.department && (
                <Field label="D">{emp.department}</Field>
              )}
              {settings.location && emp.location && (
                <Field label="L">{emp.location}</Field>
              )}
              {settings.startDate && emp.startDate && (
                <Field label="S">{emp.startDate}</Field>
              )}
              {settings.manager && emp.managerId && (
                <Field label="M">{emp.managerId}</Field>
              )}
            </dl>
          )}
        </div>
      </div>
      {settings.fte && nodeData.directReports > 0 && (
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-3 py-1 text-[10px] text-slate-600">
          <span>{nodeData.directReports} direct</span>
          <span className="font-semibold text-slate-700">{nodeData.fteCount} FTE</span>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-1 truncate">
      <span className="font-semibold text-slate-400">{label}</span>
      <span className="truncate text-slate-700">{children}</span>
    </div>
  );
}
