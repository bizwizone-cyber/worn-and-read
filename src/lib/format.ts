import type { DatePrecision, Role } from "@/data/types";

const roleLabels: Record<Role, string> = {
  actor: "Actor",
  athlete: "Athlete",
  musician: "Musician",
  "public-figure": "Public figure",
};

export function roleLabel(role: Role): string {
  return roleLabels[role];
}

export function lifeDates(birthYear: number | null, deathYear: number | null): string {
  if (birthYear && deathYear) return `${birthYear}–${deathYear}`;
  if (birthYear) return `born ${birthYear}`;
  return "";
}

export function formatMoney(minor: number, currency: string): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(minor / 100);
}

export function formatWhen(iso: string | null, precision: DatePrecision): string {
  if (!iso || precision === "unknown") return "Date not pinned down";
  const [year, month, day] = iso.split("-").map((part) => Number(part));
  if (!year) return "Date not pinned down";
  if (precision === "year") return String(year);
  if (precision === "month") {
    return new Intl.DateTimeFormat("en-GB", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(year, (month || 1) - 1, 1)));
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, (month || 1) - 1, day || 1)));
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter((part) => part[0] && part[0] === part[0].toUpperCase() && /[A-Za-z]/.test(part[0]))
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
}
