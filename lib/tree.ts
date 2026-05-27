import type { Employee, Entity } from "./types";

export interface TreeNode {
  id: string;
  name: string;
  title?: string;
  employee?: Employee;
  isSynthetic?: boolean;
  syntheticEntity?: Entity;
  children: TreeNode[];
  fteCount: number;
  directReports: number;
}

const SYNTHETIC_ROOT_ID = "__OPTRIC__";

export function buildTree(employees: Employee[]): TreeNode {
  const byId = new Map<string, Employee>();
  for (const e of employees) byId.set(e.id, e);

  const childrenByManager = new Map<string, Employee[]>();
  const roots: Employee[] = [];

  for (const e of employees) {
    if (e.managerId && byId.has(e.managerId)) {
      const list = childrenByManager.get(e.managerId) ?? [];
      list.push(e);
      childrenByManager.set(e.managerId, list);
    } else {
      roots.push(e);
    }
  }

  const sortChildren = (arr: Employee[]) =>
    arr.slice().sort((a, b) => a.name.localeCompare(b.name));

  function toNode(emp: Employee): TreeNode {
    const kids = sortChildren(childrenByManager.get(emp.id) ?? []);
    const children = kids.map(toNode);
    const self = emp.isActive ? 1 : 0;
    const fteCount = self + children.reduce((sum, c) => sum + c.fteCount, 0);
    return {
      id: emp.id,
      name: emp.name,
      title: emp.title,
      employee: emp,
      children,
      fteCount,
      directReports: children.length,
    };
  }

  if (roots.length === 1) return toNode(roots[0]);

  const rootChildren = sortChildren(roots).map(toNode);
  return {
    id: SYNTHETIC_ROOT_ID,
    name: "OPTRIC",
    title: "Organization",
    isSynthetic: true,
    children: rootChildren,
    fteCount: rootChildren.reduce((sum, c) => sum + c.fteCount, 0),
    directReports: rootChildren.length,
  };
}

export const SYNTHETIC_ROOT = SYNTHETIC_ROOT_ID;
