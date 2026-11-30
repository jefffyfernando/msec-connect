export type College = "MSEC" | "MCW";
export type Category = "student" | "alumni" | "faculty";

export const COLLEGES: Record<College, string> = {
  MSEC: "Meenakshi Sundararajan Engineering College",
  MCW: "Meenakshi College for Women",
};

export const DEPARTMENTS: Record<College, string[]> = {
  MSEC: ["Computer Science & Engineering", "Information Technology", "Artificial Intelligence & Data Science", "Electronics & Communication Engineering", "Electrical & Electronics Engineering", "Mechanical Engineering", "Civil Engineering", "Science & Humanities"],
  MCW: ["B.Com", "B.Com (Corporate Secretaryship)", "BBA", "B.Sc Computer Science", "BCA", "B.Sc Mathematics", "B.Sc Psychology", "B.A English", "B.A Economics", "M.Com", "MBA"],
};

export const CATEGORY_LABEL: Record<Category, string> = {
  student: "Current Student",
  alumni: "Alumni",
  faculty: "Faculty Member",
};

export const isCollege = (v: unknown): v is College => v === "MSEC" || v === "MCW";
export const isCategory = (v: unknown): v is Category => v === "student" || v === "alumni" || v === "faculty";

export function normalizeMobile(raw: string) {
  const d = raw.replace(/\D/g, "");
  if (d.length === 10) return `+91${d}`;
  if (d.length === 12 && d.startsWith("91")) return `+${d}`;
  return raw.startsWith("+") ? `+${d}` : d;
}
