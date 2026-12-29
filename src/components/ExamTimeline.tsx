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
      <div className="flex flex-wrap items-center justify-between gap-4 p-3 rounded-xl bg-white border border-classroom-mintBorder shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {["ALL", "+2 BOARD", "ENTRANCE", "COMPETITIVE"].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                selectedCategory === cat
                  ? "bg-classroom-forest text-white font-bold"
                  : "bg-classroom-cream text-classroom-bodyInk hover:bg-classroom-mint border border-classroom-birchBorder"
              }`}
            >
              {cat === "ALL" ? "All Exam Tracks" : cat}
            </button>
          ))}
        </div>

        <div className="text-xs font-mono text-brass-700 font-semibold flex items-center gap-1.5">
          <Flame className="w-3.5 h-3.5 text-brass-600" />
          <span>NEB, IOE, MEC, PSC &amp; ICAN Dates</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredExams.map((exam) => {
          const isSubscribed = alertSubscribed[exam.id];
          const isOpen = exam.status === "REGISTRATION_OPEN";

          return (
            <div
              key={exam.id}
              className="p-6 rounded-2xl bg-white border-2 border-classroom-mintBorder hover:border-classroom-forest transition-all shadow-sm space-y-5 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-classroom-mint text-classroom-forest border border-classroom-mintBorder">
                      {exam.conductingBody}
                    </span>
                    <h4 className="font-serif text-lg font-bold text-classroom-forestDark mt-2">
                      {exam.examName}
                    </h4>
                  </div>

                  {isOpen ? (
                    <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                      Open
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono font-semibold uppercase px-2.5 py-1 rounded-full bg-classroom-cream text-classroom-sageInk border border-classroom-birchBorder shrink-0">
                      Upcoming
                    </span>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-classroom-cream border border-classroom-birchBorder space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-classroom-sageInk flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-brass-600" />
                      Registration:
                    </span>
                    <span className="font-mono font-semibold text-classroom-forestDark">
                      {exam.applicationDeadline}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-classroom-sageInk flex items-center gap-1.5">
                      <FileCheck className="w-3.5 h-3.5 text-sky-700" />
                      Admit Card:
                    </span>
                    <span className="font-mono font-semibold text-classroom-forestDark">
                      {exam.admitCardDate}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-classroom-birchBorder">
                    <span className="text-classroom-forestDark font-semibold flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-rose-600" />
                      Exam Date:
                    </span>
                    <span className="font-mono font-bold text-rose-700">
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
                  className="flex items-center gap-1 text-xs text-classroom-sageInk hover:text-classroom-forest font-semibold transition-colors"
                >
                  <span>Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                {isSubscribed ? (
                  <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 font-mono">
                    <CheckCircle2 className="w-4 h-4" />
                    Alert Active
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAlertSubscribed((prev) => ({ ...prev, [exam.id]: true }))}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-classroom-mint hover:bg-classroom-forest hover:text-white text-classroom-forestDark text-xs font-bold uppercase tracking-wider border border-classroom-mintBorder transition-all"
                  >
                    <Bell className="w-3.5 h-3.5" />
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
