import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ClassroomShell } from "@/components/classroom/ClassroomShell";
import { getServerIntegrationStatus } from "@/lib/env";
import { createParticipantId, normalizeRole, sanitizeRoomId } from "@/lib/room";

interface RoomPageProps {
  params: Promise<{ roomId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

function pickSingleParam(
  value: string | string[] | undefined
): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0];
  return undefined;
}

async function RoomLoader({ params, searchParams }: RoomPageProps) {
  await connection();
  const { roomId: rawRoomId } = await params;
  const resolvedSearch = await searchParams;

  const cleanRoomId = sanitizeRoomId(decodeURIComponent(rawRoomId));
  if (!cleanRoomId) {
    notFound();
  }

  const initialName = pickSingleParam(resolvedSearch.name);
  const rawRole = pickSingleParam(resolvedSearch.role);
  const initialRole = rawRole ? normalizeRole(rawRole) : undefined;
  const integrationStatus = getServerIntegrationStatus();
  const initialParticipantId = createParticipantId();

  return (
    <ClassroomShell
      roomId={cleanRoomId}
      initialName={initialName}
      initialRole={initialRole}
      initialParticipantId={initialParticipantId}
      integrationStatus={integrationStatus}
    />
  );
}

export default function RoomPage(props: RoomPageProps) {
  return (
    <Suspense
      fallback={
        <div className="h-screen h-dvh w-screen flex items-center justify-center bg-slate-50 text-sm font-medium text-slate-600">
          Preparing your classroom...
        </div>
      }
    >
      <RoomLoader {...props} />
    </Suspense>
  );
}
