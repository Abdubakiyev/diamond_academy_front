'use client';

import { useState } from 'react';
import { Dumbbell } from 'lucide-react';
import PageShell from '../../components/PageShell';
import ExamCard from '../../components/ExamCard';
import Segmented from '../../components/admin/Segmented';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import { useExams } from '../../features/hooks/useExam';
import { handleApiError } from '../../features/api/api';
import type { Skill } from '../../features/types/common';

const LIMIT = 12;

export default function PracticePage() {
  const [skill, setSkill] = useState<Skill | 'ALL'>('ALL');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = useExams({
    type: 'PRACTICE',
    skill: skill === 'ALL' ? undefined : skill,
    page,
    limit: LIMIT,
  });

  return (
    <PageShell>
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-teal-600 to-sky-600 text-white">
        <Dumbbell className="absolute -right-6 top-4 h-48 w-48 rotate-12 text-white/10" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <h1 className="da-fade-up text-3xl font-bold tracking-tight sm:text-4xl">Practice testlar</h1>
          <p className="da-fade-up da-delay-1 mt-2 max-w-xl text-white/85">
            Bitta ko‘nikma bo‘yicha mashq: vaqt chegarasiz, istalgan payt yakunlang. Listening audiosini to‘xtatib, qaytarib, sekinlashtirib eshiting.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <Segmented
            value={skill}
            onChange={(v) => {
              setSkill(v);
              setPage(1);
            }}
            options={[
              { value: 'ALL', label: 'Hammasi' },
              { value: 'LISTENING', label: 'Listening' },
              { value: 'READING', label: 'Reading' },
              { value: 'WRITING', label: 'Writing' },
              { value: 'SPEAKING', label: 'Speaking' },
            ]}
          />
        </div>

        {isLoading ? (
          <Spinner />
        ) : isError || !data ? (
          <EmptyState title="Practice testlarni yuklab bo‘lmadi" description={handleApiError(error)} />
        ) : data.items.length === 0 ? (
          <EmptyState icon={Dumbbell} title="Practice test topilmadi" description="Bu bo‘limda hozircha e’lon qilingan mashq testlari yo‘q." />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((e) => (
                <ExamCard key={e.id} exam={e} />
              ))}
            </div>
            <div className="mt-8">
              <Pagination page={page} limit={LIMIT} total={data.total} onChange={setPage} />
            </div>
          </>
        )}
      </div>
    </PageShell>
  );
}

