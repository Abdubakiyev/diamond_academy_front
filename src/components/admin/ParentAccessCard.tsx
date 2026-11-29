'use client';

import { ShieldCheck } from 'lucide-react';
import { useParentAccess, useSetParentAccess } from '../../features/hooks/useSettings';

export default function ParentAccessCard() {
  const { data, isLoading } = useParentAccess();
  const mutation = useSetParentAccess();
  const required = data?.parentApprovalRequired ?? true;

  return (
    <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
        <ShieldCheck className="h-5 w-5" />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-slate-900">Ota-ona ruxsati</h3>
        <p className="mt-1 text-sm text-slate-500">
          {required
            ? "Yoqilgan: ota-ona o'quvchi statistikasini faqat admin tasdiqlagandan keyin ko'radi."
            : "O'chirilgan: ota-onalar istalgan o'quvchining statistikasini ruxsatsiz ko'ra oladi."}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={required}
        aria-label="Ota-ona ruxsati"
        disabled={isLoading || mutation.isPending}
        onClick={() => mutation.mutate(!required)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-50 ${
          required ? 'bg-indigo-600' : 'bg-slate-300'
        }`}
      >
        <span
          className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
            required ? 'left-[22px]' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  );
}
