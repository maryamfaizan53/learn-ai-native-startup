// Is a new name probably an existing customer spelled another way? (Ahmed / Ahmad)
// Conservative: when in doubt the worker asks the owner; it never merges on its own.
function norm(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z؀-ۿ ]/g, "").replace(/\s+/g, " ").trim();
}
function skeleton(s: string) {
  return norm(s).replace(/[aeiouy ]/g, "").replace(/(.)\1+/g, "$1");
}
function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

export type NameMatch = { kind: "exact"; id: string } | { kind: "similar"; id: string; name: string } | { kind: "new" };

export function matchName(name: string, customers: { id: string; name: string }[]): NameMatch {
  const n = norm(name);
  const exact = customers.find((c) => norm(c.name) === n);
  if (exact) return { kind: "exact", id: exact.id };
  const similar = customers.find((c) => {
    const sk = skeleton(c.name);
    return (sk.length >= 2 && sk === skeleton(name)) || distance(norm(c.name), n) <= 1;
  });
  return similar ? { kind: "similar", id: similar.id, name: similar.name } : { kind: "new" };
}
