import "server-only";
import { getSupabaseUrl } from "@/lib/env";

/**
 * Default stable Gemini Flash multimodal model (supports both text and image
 * with free-tier quota) used automatically when GEMINI_MODEL is omitted.
 */
export const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

export function getSupabaseSecretKey(): string {
  return process.env.SUPABASE_SECRET_KEY?.trim() ?? "";
}

export function isSupabaseSecretConfigured(): boolean {
  const url = getSupabaseUrl();
  const secretKey = getSupabaseSecretKey();
  return (
    Boolean(url) &&
    Boolean(secretKey) &&
    !url.includes("your-project-id") &&
    !secretKey.includes("your-key-here") &&
    !secretKey.includes("your-supabase")
  );
}

export function getGeminiApiKey(): string {
  return process.env.GEMINI_API_KEY?.trim() ?? "";
}

export function getGeminiModel(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
}

export function isGeminiConfigured(): boolean {
  const key = getGeminiApiKey();
  return Boolean(key) && !key.includes("your-gemini");
}
