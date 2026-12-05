import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDateVi(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function formatDateTimeVi(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function slugifyVi(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function calculateHabitCompletionRate(log: {
  brushing_morning: boolean;
  brushing_evening: boolean;
  flossing: boolean;
  tongue_cleaning: boolean;
  mouthwash: boolean;
  water_flosser: boolean;
}): number {
  const coreItems = [
    log.brushing_morning,
    log.brushing_evening,
    log.flossing,
    log.tongue_cleaning,
  ];
  const bonusItems = [log.mouthwash, log.water_flosser];
  const coreDone = coreItems.filter(Boolean).length;
  const bonusDone = bonusItems.filter(Boolean).length;
  // Core 4 habits = 80%, bonus 2 habits = 20%
  const score = Math.round((coreDone / coreItems.length) * 80 + (bonusDone / bonusItems.length) * 20);
  return Math.min(100, Math.max(0, score));
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trim()}...`;
}

export const MEDICAL_DISCLAIMER_TEXT =
  "Thông tin từ DentalCare AI chỉ mang tính chất giáo dục và hỗ trợ chăm sóc sức khỏe răng miệng dự phòng, không thay thế việc thăm khám, chẩn đoán hoặc điều trị trực tiếp của bác sĩ nha khoa.";
