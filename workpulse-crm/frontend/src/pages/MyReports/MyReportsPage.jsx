import React, { useEffect, useState } from 'react';
import { Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import GlassCard from '../../components/common/GlassCard';
import StatusBadge from '../../components/common/StatusBadge';
import api from '../../services/api';

export default function MyReportsPage() {
  const [tab, setTab] = useState('eod');
  const [sodList, setSodList] = useState([]);
  const [eodList, setEodList] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/sod/history?size=30'), api.get('/eod/history?size=30')])
      .then(([sodRes, eodRes]) => {
        setSodList(sodRes.data.content || []);
        setEodList(eodRes.data.content || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-teal-700/50 p-4 sm:p-6 lg:p-8 space-y-6">
      <GlassCard className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex gap-2">
          <button
            onClick={() => {
              setTab('eod');
              setExpandedId(null);
            }}
            className={tab === 'eod' ? 'btn-aqua' : 'btn-ghost-aqua'}
          >
            EOD Reports ({eodList.length})
          </button>
          <button
            onClick={() => {
              setTab('sod');
              setExpandedId(null);
            }}
            className={tab === 'sod' ? 'btn-aqua' : 'btn-ghost-aqua'}
          >
            SOD Reports ({sodList.length})
          </button>
        </div>
      </GlassCard>

      {loading ? (
        <div className="py-12 text-center text-sm text-[#718589]">Loading reports...</div>
      ) : tab === 'eod' ? (
        <div className="space-y-3">
          {eodList.length === 0 ? (
            <GlassCard className="p-8 text-center text-sm text-[#718589]">
              No EOD reports submitted yet.
            </GlassCard>
          ) : (
            eodList.map((r) => (
              <GlassCard key={r.id} className="p-5">
                <div
                  onClick={() => setExpandedId(expandedId === r.id ? null : r.id)}
                  className="flex cursor-pointer items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-[#20CFCB]" />
                    <div>
                      <p className="text-sm font-semibold text-[#183438]">{r.reportDate}</p>
                      <p className="text-xs text-[#718589]">
                        Completion: {r.completionPercentage}%
                        {r.submittedAt && ` · ${new Date(r.submittedAt).toLocaleTimeString()}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={r.status} />
                    {expandedId === r.id ? (
                      <ChevronUp className="h-4 w-4 text-[#718589]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-[#718589]" />
                    )}
                  </div>
                </div>

                {expandedId === r.id && (
                  <div className="mt-4 space-y-3 border-t border-[#20CFCB]/20 pt-4 text-xs text-[#183438]">
                    {r.workCompleted && (
                      <div>
                        <span className="font-semibold">Work Completed: </span>
                        {r.workCompleted}
                      </div>
                    )}
                    {r.challengesFaced && (
                      <div>
                        <span className="font-semibold">Challenges: </span>
                        {r.challengesFaced}
                      </div>
                    )}
                    {r.blockers && (
                      <div>
                        <span className="font-semibold">Blockers: </span>
                        {r.blockers}
                      </div>
                    )}
                    {r.tomorrowsPlan && (
                      <div>
                        <span className="font-semibold">Tomorrow&apos;s Plan: </span>
                        {r.tomorrowsPlan}
                      </div>
                    )}
                    {r.taskUpdates?.length > 0 && (
                      <div className="space-y-1.5 pt-2">
                        <p className="font-semibold">Task Breakdown:</p>
                        {r.taskUpdates.map((t) => (
                          <div
                            key={t.id}
                            className="flex items-center justify-between rounded-lg bg-[#F5FBFB] px-3 py-2"
                          >
                            <span>{t.taskTitle}</span>
                            <StatusBadge status={t.status} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </GlassCard>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {sodList.length === 0 ? (
            <GlassCard className="p-8 text-center text-sm text-[#718589]">
              No SOD reports found yet.
            </GlassCard>
          ) : (
            sodList.map((r) => (
              <GlassCard key={r.id} className="p-5">
                <div
                  onClick={() => setExpandedId(expandedId === r.id ? null : r.id)}
                  className="flex cursor-pointer items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-[#20CFCB]" />
                    <div>
                      <p className="text-sm font-semibold text-[#183438]">{r.reportDate}</p>
                      <p className="text-xs text-[#718589]">
                        {r.tasks?.length || 0} planned task(s)
                        {r.submittedAt && ` · ${new Date(r.submittedAt).toLocaleTimeString()}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={r.status} />
                    {expandedId === r.id ? (
                      <ChevronUp className="h-4 w-4 text-[#718589]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-[#718589]" />
                    )}
                  </div>
                </div>

                {expandedId === r.id && r.tasks?.length > 0 && (
                  <div className="mt-4 space-y-2 border-t border-[#20CFCB]/20 pt-4">
                    {r.tasks.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between rounded-lg bg-[#F5FBFB] px-3 py-2 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#183438]">{t.title}</p>
                          {t.description && <p className="text-[#718589]">{t.description}</p>}
                        </div>
                        <StatusBadge status={t.priority} />
                      </div>
                    ))}
                  </div>
                )}
              </GlassCard>
            ))
          )}
        </div>
      )}
    </div>
  );
}
