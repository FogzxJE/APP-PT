"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  GraduationCap,
  Link2,
  PencilRuler,
  RefreshCw,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import {
  buildRoomHref,
  createParticipantId,
  generateRoomId,
  parseRoomInput,
  saveParticipantToSession,
} from "@/lib/room";
import type { IntegrationStatus, UserRole } from "@/types/classroom";

interface LobbyClientProps {
  initialRoomId: string;
  integrationStatus: IntegrationStatus;
}

export function LobbyClient({
  initialRoomId,
  integrationStatus,
}: LobbyClientProps) {
  const router = useRouter();

  // Option A: Create New Class Room state
  const [createdRoomId, setCreatedRoomId] = useState<string>(initialRoomId);
  const [createName, setCreateName] = useState<string>("");
  const [createRole, setCreateRole] = useState<UserRole>("teacher");
  const [createError, setCreateError] = useState<string>("");
  const [copiedInvite, setCopiedInvite] = useState<boolean>(false);

  // Option B: Join Existing Room state
  const [joinInput, setJoinInput] = useState<string>("");
  const [joinName, setJoinName] = useState<string>("");
  const [joinRole, setJoinRole] = useState<UserRole>("student");
  const [joinError, setJoinError] = useState<string>("");

  const parsedJoinRoomId = useMemo(
    () => parseRoomInput(joinInput),
    [joinInput]
  );

  function handleRegenerateRoomId() {
    setCreatedRoomId(generateRoomId());
    setCopiedInvite(false);
  }

  async function handleCopyInviteLink() {
    if (!createdRoomId || typeof window === "undefined") return;
    const inviteUrl = `${window.location.origin}/room/${encodeURIComponent(
      createdRoomId
    )}`;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  }

  function enterRoom(roomId: string, displayName: string, role: UserRole) {
    saveParticipantToSession(roomId, {
      id: createParticipantId(),
      name: displayName,
      role,
    });
    router.push(buildRoomHref(roomId, { name: displayName, role }));
  }

  function handleCreateSubmit(e: FormEvent) {
    e.preventDefault();
    setCreateError("");

    const trimmedName = createName.trim();
    if (!trimmedName) {
      setCreateError("Please enter your display name before starting.");
      return;
    }

    const roomId = createdRoomId || generateRoomId();
    enterRoom(roomId, trimmedName, createRole);
  }

  function handleJoinSubmit(e: FormEvent) {
    e.preventDefault();
    setJoinError("");

    if (!parsedJoinRoomId) {
      setJoinError(
        "Enter a valid Room ID (e.g. bright-owl-4k9p) or paste a classroom link."
      );
      return;
    }

    const fallbackName = joinRole === "teacher" ? "Teacher" : "Student";
    const displayName = joinName.trim() || fallbackName;
    enterRoom(parsedJoinRoomId, displayName, joinRole);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50/70 via-slate-50 to-white flex flex-col">
      {/* Top Minimal Brand Header */}
      <header className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-2 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <PencilRuler className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              BrightBoard
            </span>
            <p className="text-xs sm:text-sm text-slate-600">
              1-on-1 Live Tutoring Classroom
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs font-medium">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${
              integrationStatus.supabaseConfigured
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-amber-50 text-amber-800 border-amber-200"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                integrationStatus.supabaseConfigured
                  ? "bg-emerald-500"
                  : "bg-amber-500"
              }`}
            />
            {integrationStatus.supabaseConfigured
              ? "Supabase Sync Ready"
              : "Sync: Local Preview"}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${
              integrationStatus.dailyConfigured
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-amber-50 text-amber-800 border-amber-200"
            }`}
          >
            <Video className="h-3.5 w-3.5" aria-hidden="true" />
            {integrationStatus.dailyConfigured
              ? "Daily.co Video Ready"
              : "Video: Preview Mode"}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 flex flex-col justify-center">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-semibold mb-3">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            No account needed — instant 1-on-1 lessons
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Learn together, live on one shared board
          </h1>
          <p className="mt-2.5 text-base text-slate-600">
            Start a fresh classroom as a teacher or join your tutor&apos;s room
            in one click with video, PDFs, and stylus-friendly drawing.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Option A: Create New Class Room */}
          <section
            aria-labelledby="create-room-heading"
            className="bg-white rounded-3xl border-2 border-indigo-100 shadow-sm p-6 sm:p-7 flex flex-col"
          >
            <div className="flex items-start justify-between gap-3 mb-5">
              <div>
                <span className="inline-block text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
                  Option A
                </span>
                <h2
                  id="create-room-heading"
                  className="text-xl font-bold text-slate-900"
                >
                  Create New Class Room
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Generate a private room link and invite your student.
                </p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>

            <form
              onSubmit={handleCreateSubmit}
              className="flex-1 flex flex-col gap-4"
            >
              {/* Generated Room ID Bar */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Your Room ID
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleRegenerateRoomId}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-200/70 transition-colors cursor-pointer"
                      title="Generate another Room ID"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      New ID
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyInviteLink}
                      disabled={!createdRoomId}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-indigo-700 hover:bg-indigo-50 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {copiedInvite ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Copy Link
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <p className="font-mono text-base font-bold text-slate-900 tracking-tight truncate">
                  {createdRoomId || "Generating room..."}
                </p>
              </div>

              {/* Display Name */}
              <div>
                <label
                  htmlFor="create-display-name"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Display Name
                </label>
                <input
                  id="create-display-name"
                  type="text"
                  value={createName}
                  onChange={(e) => {
                    setCreateName(e.target.value);
                    if (createError) setCreateError("");
                  }}
                  placeholder="e.g. Ms. Taylor or Sam"
                  maxLength={40}
                  className="w-full h-12 px-4 rounded-xl border-2 border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 text-base focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              {/* Role Picker */}
              <div>
                <span className="block text-sm font-semibold text-slate-800 mb-1.5">
                  I am joining as
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setCreateRole("teacher")}
                    aria-pressed={createRole === "teacher"}
                    className={`h-14 px-3 rounded-xl border-2 flex items-center justify-center gap-2.5 font-semibold text-sm transition-all cursor-pointer ${
                      createRole === "teacher"
                        ? "border-indigo-600 bg-indigo-50 text-indigo-900 shadow-xs"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                    Teacher
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreateRole("student")}
                    aria-pressed={createRole === "student"}
                    className={`h-14 px-3 rounded-xl border-2 flex items-center justify-center gap-2.5 font-semibold text-sm transition-all cursor-pointer ${
                      createRole === "student"
                        ? "border-emerald-600 bg-emerald-50 text-emerald-900 shadow-xs"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <BookOpen className="h-5 w-5" aria-hidden="true" />
                    Student
                  </button>
                </div>
              </div>

              {createError && (
                <p
                  role="alert"
                  className="text-sm font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5"
                >
                  {createError}
                </p>
              )}

              <div className="mt-auto pt-2">
                <button
                  type="submit"
                  disabled={!createdRoomId}
                  className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-base shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  Start Class Room
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </form>
          </section>

          {/* Option B: Join Existing Room */}
          <section
            aria-labelledby="join-room-heading"
            className="bg-white rounded-3xl border-2 border-emerald-100 shadow-sm p-6 sm:p-7 flex flex-col"
          >
            <div className="flex items-start justify-between gap-3 mb-5">
              <div>
                <span className="inline-block text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
                  Option B
                </span>
                <h2
                  id="join-room-heading"
                  className="text-xl font-bold text-slate-900"
                >
                  Join Existing Room
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Paste a Room ID or invite URL — join with 1 click.
                </p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>

            <form
              onSubmit={handleJoinSubmit}
              className="flex-1 flex flex-col gap-4"
            >
              {/* Room ID or URL */}
              <div>
                <label
                  htmlFor="join-room-input"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Room ID or Classroom URL
                </label>
                <div className="relative">
                  <Link2
                    className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="join-room-input"
                    type="text"
                    value={joinInput}
                    onChange={(e) => {
                      setJoinInput(e.target.value);
                      if (joinError) setJoinError("");
                    }}
                    placeholder="bright-owl-4k9p or https://.../room/..."
                    className="w-full h-12 pl-10 pr-4 rounded-xl border-2 border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 text-base focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
                {parsedJoinRoomId && (
                  <p className="mt-1.5 text-xs font-medium text-emerald-700 flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Ready to join room{" "}
                    <span className="font-mono font-bold">
                      {parsedJoinRoomId}
                    </span>
                  </p>
                )}
              </div>

              {/* Optional Name for 1-click student flow */}
              <div>
                <label
                  htmlFor="join-display-name"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Display Name{" "}
                  <span className="font-normal text-slate-500">(optional)</span>
                </label>
                <input
                  id="join-display-name"
                  type="text"
                  value={joinName}
                  onChange={(e) => setJoinName(e.target.value)}
                  placeholder={`Defaults to "${
                    joinRole === "teacher" ? "Teacher" : "Student"
                  }"`}
                  maxLength={40}
                  className="w-full h-12 px-4 rounded-xl border-2 border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 text-base focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              {/* Role Picker */}
              <div>
                <span className="block text-sm font-semibold text-slate-800 mb-1.5">
                  I am joining as
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setJoinRole("student")}
                    aria-pressed={joinRole === "student"}
                    className={`h-14 px-3 rounded-xl border-2 flex items-center justify-center gap-2.5 font-semibold text-sm transition-all cursor-pointer ${
                      joinRole === "student"
                        ? "border-emerald-600 bg-emerald-50 text-emerald-900 shadow-xs"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <BookOpen className="h-5 w-5" aria-hidden="true" />
                    Student
                  </button>
                  <button
                    type="button"
                    onClick={() => setJoinRole("teacher")}
                    aria-pressed={joinRole === "teacher"}
                    className={`h-14 px-3 rounded-xl border-2 flex items-center justify-center gap-2.5 font-semibold text-sm transition-all cursor-pointer ${
                      joinRole === "teacher"
                        ? "border-indigo-600 bg-indigo-50 text-indigo-900 shadow-xs"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                    Teacher
                  </button>
                </div>
              </div>

              {joinError && (
                <p
                  role="alert"
                  className="text-sm font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5"
                >
                  {joinError}
                </p>
              )}

              <div className="mt-auto pt-2">
                <button
                  type="submit"
                  className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-base shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Join Classroom
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </form>
          </section>
        </div>
      </main>

      {/* Subtle Footer Note */}
      <footer className="w-full max-w-5xl mx-auto px-4 sm:px-6 pb-6 pt-2 text-center text-xs text-slate-500">
        {(!integrationStatus.supabaseConfigured ||
          !integrationStatus.dailyConfigured) && (
          <p className="inline-block bg-amber-50 border border-amber-200 text-amber-900 rounded-xl px-3.5 py-2">
            Running in local preview mode — copy{" "}
            <code className="font-mono font-semibold">.env.example</code> to{" "}
            <code className="font-mono font-semibold">.env.local</code> when
            ready for live Supabase sync and Daily.co video.
          </p>
        )}
      </footer>
    </div>
  );
}
