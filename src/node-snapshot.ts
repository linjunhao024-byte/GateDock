import type { Dashboard, NodeGroupInfo, NodeInfo } from "./types";

const NODE_FIELDS: readonly (keyof NodeInfo)[] = [
  "id",
  "tag",
  "protocol",
  "address",
  "port",
  "network",
  "security",
  "sni",
  "flow",
  "encryption",
  "fingerprint",
  "shortId",
  "transportHost",
  "transportPath",
  "delay",
  "speed",
  "message",
  "subid",
  "configType",
  "active",
];

export function sameNode(a: NodeInfo, b: NodeInfo): boolean {
  for (const field of NODE_FIELDS) {
    if (a[field] !== b[field]) return false;
  }
  return true;
}

export function sameNodeGroup(a: NodeGroupInfo, b: NodeGroupInfo): boolean {
  return a.id === b.id && a.name === b.name;
}

export function reuseNodeIdentity(prev: NodeInfo[] | undefined, next: NodeInfo[]): NodeInfo[] {
  if (!prev || prev.length === 0 || next.length === 0) return next;
  const prevById = new Map<string, NodeInfo>();
  for (const node of prev) prevById.set(node.id, node);

  let result: NodeInfo[] | null = null;
  let sameOrder = prev.length === next.length;
  for (let i = 0; i < next.length; i += 1) {
    const before = prevById.get(next[i].id);
    const reused = before && sameNode(before, next[i]) ? before : next[i];
    if (reused !== prev[i]) sameOrder = false;
    if (reused !== next[i]) {
      if (!result) result = next.slice();
      result[i] = reused;
    }
  }
  if (sameOrder) return prev;
  return result ?? next;
}

export function reuseNodeGroupIdentity(
  prev: NodeGroupInfo[] | undefined,
  next: NodeGroupInfo[],
): NodeGroupInfo[] {
  if (!prev || prev.length === 0 || next.length === 0) return next;
  const prevById = new Map<string, NodeGroupInfo>();
  for (const group of prev) prevById.set(group.id, group);

  let result: NodeGroupInfo[] | null = null;
  let sameOrder = prev.length === next.length;
  for (let i = 0; i < next.length; i += 1) {
    const before = prevById.get(next[i].id);
    const reused = before && sameNodeGroup(before, next[i]) ? before : next[i];
    if (reused !== prev[i]) sameOrder = false;
    if (reused !== next[i]) {
      if (!result) result = next.slice();
      result[i] = reused;
    }
  }
  if (sameOrder) return prev;
  return result ?? next;
}

export function reuseDashboardSnapshot(prev: Dashboard | null | undefined, next: Dashboard): Dashboard {
  if (!prev) return next;
  const nodes = reuseNodeIdentity(prev.nodes, next.nodes);
  const nodeGroups = reuseNodeGroupIdentity(prev.nodeGroups, next.nodeGroups);
  if (nodes === next.nodes && nodeGroups === next.nodeGroups) return next;
  return { ...next, nodes, nodeGroups };
}
