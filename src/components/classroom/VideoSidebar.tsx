"use client";

import { useEffect, useRef } from "react";

import {
  BookOpen,
  GraduationCap,
  Mic,
  MicOff,
  MonitorOff,
  MonitorUp,
  PhoneOff,
  Video,
  VideoOff,
} from "lucide-react";
import type {
  ParticipantIdentity,
  PeerSummary,
  UserRole,
  VideoCallState,
} from "@/types/classroom";
import {
  participantAudioStream,
  participantVideoStream,
  type WebRTCCallStatus,
  type WebRTCPeerParticipant,
} from "@/hooks/useDailyCall";

interface VideoSidebarProps {
  participant: ParticipantIdentity;
  remotePeers?: PeerSummary[];
  callStatus: WebRTCCallStatus;
  callState: VideoCallState;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onToggleScreenShare: () => void;
  onLeaveCall: () => void;
  teacherParticipant: WebRTCPeerParticipant | null;
  studentParticipant: WebRTCPeerParticipant | null;
  localPreview: MediaStream | null;
  callError: string | null;
}

interface FeedTileProps {
  slotRole: UserRole;
  displayName: string;
  isSelf: boolean;
  isConnected: boolean;
  micMuted: boolean;
  cameraOff: boolean;
  screenSharing?: boolean;
  videoStream?: MediaStream | null;
}

function TrackVideo({ stream, muted = true }: { stream?: MediaStream | null; muted?: boolean }) {
  const ref = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream ?? null;
  }, [stream]);
  if (!stream) return null;
  return <video ref={ref} autoPlay playsInline muted={muted} className="absolute inset-0 h-full w-full object-cover" />;
}

function VideoFeedTile({
  slotRole,
  displayName,
  isSelf,
  isConnected,
  micMuted,
  cameraOff,
  screenSharing = false,
  videoStream,
}: FeedTileProps) {
  const isTeacherSlot = slotRole === "teacher";

  return (
    <div
      className={`relative rounded-2xl overflow-hidden border ${
        isSelf
          ? isTeacherSlot
            ? "border-indigo-300 bg-slate-900"
            : "border-emerald-300 bg-slate-900"
          : "border-slate-200 bg-slate-800"
      } h-26 sm:h-28 lg:h-36 xl:h-40 flex flex-col justify-between p-2 lg:p-2.5`}
    >
      <TrackVideo stream={videoStream} />
      {/* Top Row: Role label & live indicator */}
      <div className="flex items-center justify-between gap-2 z-10">
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold tracking-wide ${
            isTeacherSlot
              ? "bg-indigo-600 text-white"
              : "bg-emerald-600 text-white"
          }`}
        >
          {isTeacherSlot ? (
            <GraduationCap className="h-3 w-3" aria-hidden="true" />
          ) : (
            <BookOpen className="h-3 w-3" aria-hidden="true" />
          )}
          {isTeacherSlot ? "Teacher Cam" : "Student Cam"}
        </span>

        {screenSharing && (
          <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-bold">
            Sharing
          </span>
        )}
      </div>

      {/* Center Avatar / Camera Status */}
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center pointer-events-none py-0.5">
        {isConnected ? (
          <div className="flex flex-col items-center gap-0.5 lg:gap-1">
            <div
              className={`h-8 w-8 lg:h-12 lg:w-12 rounded-full flex items-center justify-center text-white font-bold text-xs lg:text-base shadow-sm ${
                cameraOff
                  ? "bg-slate-700"
                  : isTeacherSlot
                  ? "bg-indigo-500/80 ring-2 ring-indigo-300/60"
                  : "bg-emerald-500/80 ring-2 ring-emerald-300/60"
              }`}
            >
              {displayName.slice(0, 2).toUpperCase()}
            </div>
            <span className="text-[11px] text-slate-300 font-medium hidden lg:inline">
              {cameraOff ? "Camera Off" : "Camera Preview Ready"}
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1 text-center px-2">
            <div className="h-7 w-7 lg:h-9 lg:w-9 rounded-full bg-slate-700/80 text-slate-300 flex items-center justify-center">
              {isTeacherSlot ? (
                <GraduationCap className="h-3.5 w-3.5 lg:h-4 lg:w-4" aria-hidden="true" />
              ) : (
                <BookOpen className="h-3.5 w-3.5 lg:h-4 lg:w-4" aria-hidden="true" />
              )}
            </div>
            <span className="text-[10px] lg:text-[11px] leading-tight text-slate-300 font-medium">
              Waiting for {isTeacherSlot ? "teacher" : "student"}...
            </span>
          </div>
        )}
      </div>

      {/* Bottom Row: Name & Mic Indicator (shown when participant is present) */}
      {isConnected && (
        <div className="flex items-center justify-between gap-2 z-10">
          <span className="px-2 py-0.5 rounded-md bg-slate-950/75 text-white text-[11px] lg:text-xs font-semibold truncate max-w-[80%]">
            {displayName}
            {isSelf ? " (You)" : ""}
          </span>

          <span
            aria-label={micMuted ? "Microphone muted" : "Microphone active"}
            className={`h-5 w-5 lg:h-6 lg:w-6 rounded-full flex items-center justify-center shrink-0 ${
              micMuted
                ? "bg-rose-600 text-white"
                : "bg-slate-950/70 text-emerald-400"
            }`}
          >
            {micMuted ? (
              <MicOff className="h-3 w-3 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
            ) : (
              <Mic className="h-3 w-3 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
            )}
          </span>
        </div>
      )}
    </div>
  );
}

export function VideoSidebar({
  participant,
  remotePeers = [],
  callStatus,
  callState,
  onToggleMic,
  onToggleCamera,
  onToggleScreenShare,
  onLeaveCall,
  teacherParticipant,
  studentParticipant,
  localPreview,
  callError,
}: VideoSidebarProps) {
  const isTeacher = participant.role === "teacher";
  const remoteTeacher = remotePeers.find((peer) => peer.role === "teacher");
  const remoteStudent = remotePeers.find((peer) => peer.role === "student");
  const teacherStream = participantVideoStream(teacherParticipant);
  const studentStream = participantVideoStream(studentParticipant);

  return (
    <section
      aria-label="Video call panel"
      className="p-2.5 sm:p-3 flex flex-col gap-2.5 border-b border-slate-200 bg-white shrink-0"
    >
      {/* Header badge */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Live Video
        </span>
        <span
          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
            callStatus === "live"
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-amber-50 text-amber-800 border border-amber-200"
          }`}
        >
          {callStatus === "live" ? "Live Call" : callStatus === "waiting" ? "Waiting for peer..." : "Local Preview Mode"}
        </span>
      </div>

      {/* Two Stacked Video Feeds on Desktop; Compact 2-Col on Tablet/Mobile */}
      <div className="grid grid-cols-2 lg:grid-cols-1 gap-2 lg:gap-2.5">
        <VideoFeedTile
          slotRole="teacher"
          displayName={
            isTeacher ? participant.name : teacherParticipant?.name ?? remoteTeacher?.name ?? "Teacher"
          }
          isSelf={isTeacher}
          isConnected={isTeacher || Boolean(teacherParticipant)}
          micMuted={isTeacher ? callState.micMuted : teacherParticipant?.micMuted ?? false}
          cameraOff={isTeacher ? callState.cameraOff : teacherParticipant?.cameraOff ?? true}
          screenSharing={isTeacher ? callState.screenSharing : teacherParticipant?.screenSharing ?? false}
          videoStream={isTeacher ? teacherStream ?? localPreview : teacherStream}
        />

        <VideoFeedTile
          slotRole="student"
          displayName={
            !isTeacher ? participant.name : studentParticipant?.name ?? remoteStudent?.name ?? "Student"
          }
          isSelf={!isTeacher}
          isConnected={!isTeacher || Boolean(studentParticipant)}
          micMuted={!isTeacher ? callState.micMuted : studentParticipant?.micMuted ?? false}
          cameraOff={!isTeacher ? callState.cameraOff : studentParticipant?.cameraOff ?? true}
          screenSharing={!isTeacher ? callState.screenSharing : studentParticipant?.screenSharing ?? false}
          videoStream={!isTeacher ? studentStream ?? localPreview : studentStream}
        />
      </div>

      {callError && <p role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-2.5 py-2 text-xs font-medium text-rose-700">{callError}</p>}
      <audio ref={(node) => { if (node) node.srcObject = participantAudioStream(isTeacher ? studentParticipant : teacherParticipant); }} autoPlay />

      {/* Large Kid-Friendly Controls */}
      <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onToggleMic}
          aria-pressed={callState.micMuted}
          aria-label={callState.micMuted ? "Unmute microphone" : "Mute microphone"}
          title={callState.micMuted ? "Unmute Mic" : "Mute Mic"}
          className={`h-11 rounded-xl border font-semibold text-xs flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
            callState.micMuted
              ? "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100"
              : "bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100"
          }`}
        >
          {callState.micMuted ? (
            <MicOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Mic className="h-4 w-4" aria-hidden="true" />
          )}
          <span className="text-[10px] leading-none">
            {callState.micMuted ? "Muted" : "Mic"}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleCamera}
          aria-pressed={callState.cameraOff}
          aria-label={callState.cameraOff ? "Turn camera on" : "Turn camera off"}
          title={callState.cameraOff ? "Camera On" : "Camera Off"}
          className={`h-11 rounded-xl border font-semibold text-xs flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
            callState.cameraOff
              ? "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100"
              : "bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100"
          }`}
        >
          {callState.cameraOff ? (
            <VideoOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Video className="h-4 w-4" aria-hidden="true" />
          )}
          <span className="text-[10px] leading-none">
            {callState.cameraOff ? "Cam Off" : "Camera"}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleScreenShare}
          aria-pressed={callState.screenSharing}
          aria-label={
            callState.screenSharing ? "Stop sharing screen" : "Share screen"
          }
          title={callState.screenSharing ? "Stop Share" : "Share Screen"}
          className={`h-11 rounded-xl border font-semibold text-xs flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
            callState.screenSharing
              ? "bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700"
              : "bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100"
          }`}
        >
          {callState.screenSharing ? (
            <MonitorOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <MonitorUp className="h-4 w-4" aria-hidden="true" />
          )}
          <span className="text-[10px] leading-none">
            {callState.screenSharing ? "Sharing" : "Share"}
          </span>
        </button>

        <button
          type="button"
          onClick={onLeaveCall}
          aria-label="Leave classroom call"
          title="Leave Call"
          className="h-11 rounded-xl border border-rose-200 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer"
        >
          <PhoneOff className="h-4 w-4" aria-hidden="true" />
          <span className="text-[10px] leading-none">Leave</span>
        </button>
      </div>
    </section>
  );
}
