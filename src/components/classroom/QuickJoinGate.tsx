"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  GraduationCap,
  PencilRuler,
} from "lucide-react";
import type { UserRole } from "@/types/classroom";

interface QuickJoinGateProps {
  roomId: string;
  defaultRole?: UserRole;
  onJoin: (name: string, role: UserRole) => void;
}

export function QuickJoinGate({
  roomId,
  defaultRole = "student",
  onJoin,
}: QuickJoinGateProps) {
  const [name, setName] = useState<string>("");
  const [role, setRole] = useState<UserRole>(defaultRole);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const fallbackName = role === "teacher" ? "Teacher" : "Student";
    onJoin(name.trim() || fallbackName, role);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/70 via-slate-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border-2 border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <PencilRuler className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                1-Click Classroom Join
              </p>
              <h1 className="text-lg font-bold text-slate-900 font-mono">
                {roomId}
              </h1>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Lobby
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="quick-join-name"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Your Display Name{" "}
              <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input
              id="quick-join-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={`Defaults to "${
                role === "teacher" ? "Teacher" : "Student"
              }"`}
              maxLength={40}
              autoFocus
              className="w-full h-12 px-4 rounded-xl border-2 border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 text-base focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          <div>
            <span className="block text-sm font-semibold text-slate-800 mb-1.5">
              Joining as
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("student")}
                aria-pressed={role === "student"}
                className={`h-13 px-3 rounded-xl border-2 flex items-center justify-center gap-2 font-semibold text-sm transition-all cursor-pointer ${
                  role === "student"
                    ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                }`}
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Student
              </button>
              <button
                type="button"
                onClick={() => setRole("teacher")}
                aria-pressed={role === "teacher"}
                className={`h-13 px-3 rounded-xl border-2 flex items-center justify-center gap-2 font-semibold text-sm transition-all cursor-pointer ${
                  role === "teacher"
                    ? "border-indigo-600 bg-indigo-50 text-indigo-900"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                }`}
              >
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                Teacher
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="mt-2 w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-base shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            Join Classroom
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
