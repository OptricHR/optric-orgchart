"use client";

import { useEffect, useMemo, useState } from "react";
import OrgChart from "@dabeng/react-orgchart";
import type { Employee, Entity } from "@/lib/types";
import { buildTree, type TreeNode } from "@/lib/tree";
import { ENTITY_STYLES } from "@/lib/entityColors";
import { OrgChartNode } from "./OrgChartNode";
import { PersonDrawer } from "./PersonDrawer";
import { NodeSettingsProvider } from "./NodeSettings";
import { NodeSettingsPanel } from "./NodeSettingsPanel";

const ALL_ENTITIES: Entity[] = ["YS", "Firefly", "NetSpark", "Tellennium"];

interface AnnotatedTreeNode extends TreeNode {
  __matchesSearch?: boolean;
  __searchActive?: boolean;
  children: AnnotatedTreeNode[];
}

function annotate(
  node: TreeNode,
  query: string,
  searchActive: boolean,
): AnnotatedTreeNode {
  const haystack = [
    node.name,
    node.title ?? "",
    node.employee?.email ?? "",
    node.employee?.department ?? "",
  ]
    .join(" ")
    .toLowerCase();
  const matches = searchActive && haystack.includes(query);
  return {
    ...node,
    __searchActive: searchActive,
    __matchesSearch: matches,
    children: node.children.map((c) => annotate(c, query, searchActive)),
  };
}

export function OrgChartView() {
  return (
    <NodeSettingsProvider>
      <OrgChartViewInner />
    </NodeSettingsProvider>
  );
}

function OrgChartViewInner() {
  const [employees, setEmployees] = useState<Employee[] | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncedAt, setSyncedAt] = useState<string | null>(null);
  const [hiddenEntities, setHiddenEntities] = useState<Set<Entity>>(new Set());
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Employee | null>(null);

  async function loadEmployees() {
    const res = await fetch("/api/employees");
    const data: Employee[] = await res.json();
    setEmployees(data);
    const info = await fetch("/api/sync-info").then((r) => r.json());
    setSyncedAt(info.syncedAt);
    return data;
  }

  async function triggerSync() {
    setSyncing(true);
    setError(null);
    try {
      const res = await fetch("/api/sync", { method: "POST" });
      const result = await res.json();
      if (!result.ok) throw new Error(result.error ?? "Sync failed");
      await loadEmployees();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSyncing(false);
    }
  }

  useEffect(() => {
    loadEmployees()
      .then((data) => {
        if (data.length === 0) void triggerSync();
      })
      .catch((e) =>
        setError(e instanceof Error ? e.message : String(e)),
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visibleEmployees = useMemo(() => {
    if (!employees) return [];
    if (hiddenEntities.size === 0) return employees;
    return employees.filter((e) => !hiddenEntities.has(e.entity));
  }, [employees, hiddenEntities]);

  const datasource = useMemo<AnnotatedTreeNode | null>(() => {
    if (visibleEmployees.length === 0) return null;
    const tree = buildTree(visibleEmployees);
    const q = search.trim().toLowerCase();
    return annotate(tree, q, q.length > 0);
  }, [visibleEmployees, search]);

  function toggleEntity(entity: Entity) {
    setHiddenEntities((prev) => {
      const next = new Set(prev);
      if (next.has(entity)) next.delete(entity);
      else next.add(entity);
      return next;
    });
  }

  function onClickNode(node: TreeNode) {
    if (node.isSynthetic || !node.employee) return;
    setSelected(node.employee);
  }

  return (
    <div className="flex h-screen flex-col bg-slate-50">
      <header className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <h1 className="text-lg font-semibold text-slate-900">OPTRIC Org Chart</h1>
        <div className="flex items-center gap-2">
          {ALL_ENTITIES.map((entity) => {
            const hidden = hiddenEntities.has(entity);
            const style = ENTITY_STYLES[entity];
            return (
              <button
                key={entity}
                onClick={() => toggleEntity(entity)}
                className={[
                  "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition",
                  hidden
                    ? "border-slate-200 bg-white text-slate-400"
                    : "border-slate-300 bg-slate-50 text-slate-700",
                ].join(" ")}
                aria-pressed={!hidden}
              >
                <span
                  className={`inline-block h-2 w-2 rounded-full ${style.dot} ${hidden ? "opacity-30" : ""}`}
                />
                {style.label}
              </button>
            );
          })}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <input
            type="search"
            placeholder="Search name, title, email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64 rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
          />
          <NodeSettingsPanel />
          <button
            onClick={triggerSync}
            disabled={syncing}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {syncing ? "Syncing…" : "Sync now"}
          </button>
        </div>
      </header>

      {error && (
        <div className="border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <main className="relative flex-1 overflow-hidden">
        {!employees ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            Loading…
          </div>
        ) : datasource ? (
          <OrgChart
            datasource={datasource}
            NodeTemplate={OrgChartNode}
            pan
            zoom
            chartClass="optric-chart"
            containerClass="h-full w-full"
            onClickNode={onClickNode as (n: unknown) => void}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            No employees match the current filters.
          </div>
        )}
      </main>

      <footer className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-2 text-xs text-slate-500">
        <span>
          {syncedAt
            ? `Last synced ${new Date(syncedAt).toLocaleString()}`
            : "Never synced"}
        </span>
        {datasource && (
          <span className="font-semibold text-slate-700">
            Total FTE: {datasource.fteCount}
          </span>
        )}
      </footer>

      <PersonDrawer employee={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
