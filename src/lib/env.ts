import type { IntegrationStatus } from "@/types/classroom";

const DEFAULT_MATERIALS_BUCKET = "materials";

function cleanEnvValue(value: string | undefined): string {
  const trimmed = value?.trim() ?? "";
  if (trimmed.length >= 2) {
    const first = trimmed[0];
    const last = trimmed[trimmed.length - 1];
    if ((first === '"' && last === '"') || (first === "'" && last === "'")) {
      return trimmed.slice(1, -1).trim();
    }
  }
  return trimmed;
}

/**
 * Reads public client-safe environment configuration using static property access
 * so Next.js can inline NEXT_PUBLIC_* values at build time.
 */
export function getPublicEnv() {
  const supabaseUrl = cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL).replace(/\/$/, "");
  const supabaseAnonKey = cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const materialsBucket =
    cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_MATERIALS_BUCKET) ||
    DEFAULT_MATERIALS_BUCKET;
  const dailyDomain = cleanEnvValue(process.env.NEXT_PUBLIC_DAILY_DOMAIN);
  const appUrl = cleanEnvValue(process.env.NEXT_PUBLIC_APP_URL);

  return {
    supabaseUrl,
    supabaseAnonKey,
    materialsBucket,
    dailyDomain,
    appUrl,
  };
}

/**
 * Returns integration readiness for client components (never exposes secret keys).
 */
export function getClientIntegrationStatus(): Omit<
  IntegrationStatus,
  "dailyConfigured"
> {
  const { supabaseUrl, supabaseAnonKey, materialsBucket } = getPublicEnv();
  return {
    supabaseConfigured: Boolean(supabaseUrl && supabaseAnonKey),
    materialsBucket,
  };
}

/**
 * Server-side integration status check passed down as safe booleans to the classroom UI.
 */
export function getServerIntegrationStatus(): IntegrationStatus {
  const clientStatus = getClientIntegrationStatus();
  const dailyApiKey = process.env.DAILY_API_KEY?.trim() ?? "";

  return {
    ...clientStatus,
    dailyConfigured: Boolean(dailyApiKey),
  };
}
