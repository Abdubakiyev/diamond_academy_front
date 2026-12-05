import { CheckCircle2, Hourglass, MinusCircle, XCircle } from 'lucide-react';
import { fmtScore, scoreBar } from '../../lib/exam-result';
import { SKILL_META } from '../../lib/exam-rules';
import { fmtDateTime } from '../../lib/payment';
import { cn } from '../../lib/format';
import type { ExamResult } from '../../features/types/exam-result';

/** Practice natijasi: bitta skill. Umumiy ball va CEFR yo'q, savollar bo'yicha to'g'ri / xato / javobsiz ko'rsatiladi. */
export default function PracticeSummary({ result }: { result: ExamResult }) {
  const sec = result.sections[0];
  const meta = sec ? SKILL_META[sec.skill] : null;
  const objective = sec?.skill === 'LISTENING' || sec?.skill === 'READING';
  const value = sec ? result.scores[sec.skill.toLowerCase() as 'listening' | 'reading' | 'writing' | 'speaking'] : null;
  const grading = result.pending;
  const s = result.summary;

  return (
    <section className="da-fade-up overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
      <div className={cn('flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r p-6 text-white', meta?.grad ?? 'from-slate-700 to-slate-800')}>
        <div className="flex items-center gap-4">
          {meta && (
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 ring-1 ring-white/30">
              <meta.icon className="h-7 w-7" />
            </span>
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-white/70">Practice · {meta?.label}</p>
            <h2 className="text-xl font-bold tracking-tight">{result.exam.title}</h2>
            <p className="mt-0.5 text-xs text-white/70">{fmtDateTime(result.finishedAt ?? result.startedAt)}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-5xl font-black tabular-nums">{grading ? '…' : fmtScore(value)}</p>
          <p className="text-sm font-semibold text-white/70">/ 75</p>
        </div>
      </div>

      <div className="p-6">
        <div className="h-2 overflow-hidden rounded-full bg-gray-100">
          <div className={cn('h-full rounded-full transition-all duration-700', scoreBar(value ?? 0))} style={{ width: `${grading ? 0 : ((value ?? 0) / 75) * 100}%` }} />
        </div>

        {objective && s && (
          <div className="mt-5 grid grid-cols-3 gap-3">
            <Stat icon={CheckCircle2} label="To‘g‘ri" value={s.correct} total={s.total} tone="text-emerald-600 bg-emerald-50" />
            <Stat icon={XCircle} label="Xato" value={s.wrong} total={s.total} tone="text-red-600 bg-red-50" />
            <Stat icon={MinusCircle} label="Javobsiz" value={s.unanswered} total={s.total} tone="text-gray-600 bg-gray-100" />
          </div>
        )}

        {!objective && (
          <p className="mt-5 text-sm text-gray-500">Writing va Speaking AI tomonidan baholanadi. Mezonlar va maslahatlar “Writing / Speaking” bo‘limida.</p>
        )}

        {grading && (
          <p className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800 ring-1 ring-amber-100">
            <Hourglass className="h-4 w-4 animate-pulse" /> Tekshirilmoqda. Natija tayyor bo‘lganda sahifa o‘zi yangilanadi.
          </p>
        )}
      </div>
    </section>
  );
}

function Stat({ icon: Icon, label, value, total, tone }: { icon: typeof CheckCircle2; label: string; value: number; total: number; tone: string }) {
  return (
    <div className="rounded-2xl border border-gray-100 p-4 text-center">
      <span className={cn('mx-auto flex h-10 w-10 items-center justify-center rounded-xl', tone)}>
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-2 text-2xl font-bold tabular-nums text-gray-900">
        {value}
        <span className="ml-1 text-sm font-medium text-gray-400">/ {total}</span>
      </p>
      <p className="text-xs text-gray-500">{label}</p>
    </div>
  );
}
