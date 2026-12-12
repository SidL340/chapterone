"use client";

import { useState, useEffect } from "react";
import { Calendar, Clock, Bell, CheckCircle2, ExternalLink, Flame, FileCheck } from "lucide-react";

interface ApiExamAlert {
  id: string;
  examName: string;
  conductingBody: string;
  category: string;
  applicationDeadline: string;
  admitCardDate: string;
  examDate: string;
  resultDate: string;
  officialNotificationUrl: string;
  status: string;
}

export default function ExamTimeline() {
  const [exams, setExams] = useState<ApiExamAlert[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [alertSubscribed, setAlertSubscribed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch("/api/resources")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.exams)) setExams(d.exams);
      })
      .catch(() => {});
  }, []);

  const filteredExams = exams.filter((exam) => {
    if (selectedCategory !== "ALL" && exam.category !== selectedCategory) return false;
    return true;
  });

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 p-3 rounded-xl bg-oxford-900 border border-oxford-800">
        <div className="flex flex-wrap items-center gap-2">
          {["ALL", "GOVT_CIVIL", "ENGINEERING", "MEDICAL"].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                selectedCategory === cat
                  ? "bg-brass-500 text-oxford-950 font-bold"
                  : "bg-oxford-950 text-slate-300 hover:text-white border border-oxford-800"
              }`}
            >
              {cat === "ALL"
                ? "All Competitive Exams"
                : cat === "GOVT_CIVIL"
                ? "Lok Sewa / Civil"
                : cat}
            </button>
          ))}
        </div>

        <div className="text-xs font-mono text-brass-300 flex items-center gap-1.5">
          <Flame className="w-3.5 h-3.5 text-amber-400" />
          <span>PSC, MEC & IOE Notifications</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredExams.map((exam) => {
          const isSubscribed = alertSubscribed[exam.id];
          const isOpen = exam.status === "REGISTRATION_OPEN";

          return (
            <div
              key={exam.id}
              className="p-6 rounded-2xl bg-oxford-900/90 border border-oxford-800 hover:border-oxford-700 transition-all shadow-xl space-y-5 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-oxford-950 text-brass-300 border border-oxford-800">
                      {exam.conductingBody}
                    </span>
                    <h4 className="font-serif text-lg font-bold text-slate-100 mt-2">
                      {exam.examName}
                    </h4>
                  </div>

                  {isOpen ? (
                    <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700 shrink-0">
                      Form Open
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono font-semibold uppercase px-2.5 py-1 rounded-full bg-oxford-950 text-slate-400 border border-oxford-800 shrink-0">
                      Upcoming
                    </span>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-oxford-950 border border-oxford-800 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-brass-400" />
                      Form Deadline:
                    </span>
                    <span className="font-mono font-semibold text-slate-200">
                      {exam.applicationDeadline}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <FileCheck className="w-3.5 h-3.5 text-sky-400" />
                      Admit Card:
                    </span>
                    <span className="font-mono font-semibold text-slate-200">
                      {exam.admitCardDate}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-oxford-800/80">
                    <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-rose-400" />
                      Exam Date:
                    </span>
                    <span className="font-mono font-bold text-rose-300">
                      {exam.examDate}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <a
                  href={exam.officialNotificationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors"
                >
                  <span>Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                {isSubscribed ? (
                  <span className="text-xs text-emerald-400 flex items-center gap-1 font-mono">
                    <CheckCircle2 className="w-4 h-4" />
                    Alert Active
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAlertSubscribed((prev) => ({ ...prev, [exam.id]: true }))}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-oxford-800 hover:bg-brass-500 hover:text-oxford-950 text-slate-200 text-xs font-semibold uppercase tracking-wider border border-oxford-700 transition-all"
                  >
                    <Bell className="w-3.5 h-3.5 text-brass-400" />
                    <span>Notify Me</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
