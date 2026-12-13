import { Suspense } from "react";
import { connection } from "next/server";
import { LobbyClient } from "@/components/lobby/LobbyClient";
import { getServerIntegrationStatus } from "@/lib/env";
import { generateRoomId } from "@/lib/room";

async function LobbyLoader() {
  await connection();
  const integrationStatus = getServerIntegrationStatus();
  const initialRoomId = generateRoomId();
  return (
    <LobbyClient
      initialRoomId={initialRoomId}
      integrationStatus={integrationStatus}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm font-medium text-slate-500">
          Loading BrightBoard lobby...
        </div>
      }
    >
      <LobbyLoader />
    </Suspense>
  );
}
