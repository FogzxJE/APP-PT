export type UserRole = "teacher" | "student";

export interface ParticipantIdentity {
  id: string;
  name: string;
  role: UserRole;
}

export interface IntegrationStatus {
  supabaseConfigured: boolean;
  dailyConfigured: boolean;
  materialsBucket: string;
}

export type MaterialFileKind = "image" | "pdf";

export interface UploadedMaterial {
  id: string;
  name: string;
  kind: MaterialFileKind;
  pageCount: number;
  urls: string[];
  uploadedAt: string;
}

export interface VideoCallState {
  micMuted: boolean;
  cameraOff: boolean;
  screenSharing: boolean;
}

export type SyncConnectionStatus = "connecting" | "live" | "preview" | "error";

export interface PeerSummary {
  id: string;
  name: string;
  role: UserRole;
  color: string;
  spotlightActive: boolean;
}
