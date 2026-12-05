import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Camera, Heartbeat } from '@phosphor-icons/react';
import { useAuth } from '../auth/AuthContext';
import {
  createRecoveryLog,
  fetchMyCropReports,
  fetchRecoveryLogs,
} from '../../services/database/records';
import { screenSinglePhoto } from '../../services/ai/session';
import { usePageMeta } from '../../hooks/usePageMeta';
import type {
  CropReportRecord,
  RecoveryLogRecord,
  RecoveryTrend,
} from '../../types/database';

export function RecoveryPage() {
  usePageMeta('Recovery Tracker', 'Track crop recovery check-ins and follow-up leaf scans over time.');
  const { user } = useAuth();
  const [params] = useSearchParams();
  const initialReportId = params.get('reportId') || '';

  const [reports, setReports] = useState<CropReportRecord[]>([]);
  const [selectedReportId, setSelectedReportId] = useState(initialReportId);
  const [logs, setLogs] = useState<RecoveryLogRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [dayNumber, setDayNumber] = useState(3);
  const [trend, setTrend] = useState<RecoveryTrend>('improving');
  const [treatmentApplied, setTreatmentApplied] = useState('');
  const [notes, setNotes] = useState('');
  const [followupFile, setFollowupFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    fetchMyCropReports(user.id)
      .then((list) => {
        setReports(list);
        if (!selectedReportId && list[0]) {
          setSelectedReportId(list[0].id);
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load reports.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    if (!selectedReportId) {
      setLogs([]);
      return;
    }
    fetchRecoveryLogs(selectedReportId)
      .then(setLogs)
      .catch(() => setLogs([]));
  }, [selectedReportId]);

  const activeReport = reports.find((r) => r.id === selectedReportId) || null;

  async function handleSubmitCheckin(e: FormEvent) {
    e.preventDefault();
    if (!user || !selectedReportId) return;
    setSubmitting(true);
    setError(null);
    try {
      let followupHealthy: number | null = null;
      let followupConfidence: number | null = null;
      let followupStatus: string | null = null;

      if (followupFile) {
        const res = await screenSinglePhoto(followupFile);
        followupHealthy = res.healthyProbability;
        followupConfidence = res.confidence;
        followupStatus = res.status;
      }

      await createRecoveryLog({
        report_id: selectedReportId,
        farmer_id: user.id,
        day_number: dayNumber,
        trend,
        treatment_applied: treatmentApplied.trim(),
        notes: notes.trim(),
        followup_healthy_prob: followupHealthy,
        followup_confidence: followupConfidence,
        followup_status: followupStatus,
      });

      setTreatmentApplied('');
      setNotes('');
      setFollowupFile(null);
      setLogs(await fetchRecoveryLogs(selectedReportId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save recovery log.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="border-b border-[#D5DEC6] pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#647D42]">
          Crop Recovery Tracker
        </p>
        <h1 className="mt-1 text-3xl font-bold text-[#183B29]">Monitor Field Progress</h1>
        <p className="mt-1 text-sm text-[#202820]/75">
          Log Day 3, Day 7, and Day 14 check-ins with optional follow-up ONNX leaf scans.
        </p>
      </div>

      {loading ? (
        <div className="h-40 animate-pulse rounded-xl border border-[#D5DEC6] bg-white" />
      ) : reports.length === 0 ? (
        <div className="rounded-xl border border-[#D5DEC6] bg-white p-8 text-center">
          <Heartbeat size={36} className="mx-auto text-[#647D42]" />
          <h2 className="mt-3 text-lg font-bold text-[#183B29]">No saved crop reports yet</h2>
          <p className="mt-1 text-sm text-[#202820]/75">
            Run a scan in Crop Doctor and save the report first to start tracking recovery.
          </p>
          <Link
            to="/diagnose"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-md bg-[#183B29] px-5 py-2.5 text-sm font-semibold text-[#F7F5EC]"
          >
            Scan Your Crop
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Check-in Form */}
          <section className="rounded-xl border border-[#D5DEC6] bg-white p-6 lg:col-span-5">
            <h2 className="text-lg font-bold text-[#183B29]">Log Recovery Check-In</h2>

            <form onSubmit={handleSubmitCheckin} className="mt-4 space-y-4">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="rec-report" className="block text-xs font-semibold text-[#183B29]">
                  Select Saved Report
                </label>
                <select
                  id="rec-report"
                  value={selectedReportId}
                  onChange={(e) => setSelectedReportId(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2 text-sm"
                >
                  {reports.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.crop} — {r.guidance_snapshot?.headline || r.condition} (
                      {new Date(r.created_at).toLocaleDateString()})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="rec-day" className="block text-xs font-semibold text-[#183B29]">
                    Day Since Baseline
                  </label>
                  <input
                    id="rec-day"
                    type="number"
                    min={0}
                    max={365}
                    value={dayNumber}
                    onChange={(e) => setDayNumber(Number(e.target.value))}
                    className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="rec-trend" className="block text-xs font-semibold text-[#183B29]">
                    Field Trend
                  </label>
                  <select
                    id="rec-trend"
                    value={trend}
                    onChange={(e) => setTrend(e.target.value as RecoveryTrend)}
                    className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2 text-sm"
                  >
                    <option value="improving">Improving</option>
                    <option value="stable">Stable / No change</option>
                    <option value="worsening">Worsening (Escalate)</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="rec-treat" className="block text-xs font-semibold text-[#183B29]">
                  Action / Treatment Applied
                </label>
                <input
                  id="rec-treat"
                  type="text"
                  value={treatmentApplied}
                  onChange={(e) => setTreatmentApplied(e.target.value)}
                  placeholder="e.g. Drained excess water + pruned lower leaves"
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="rec-notes" className="block text-xs font-semibold text-[#183B29]">
                  Observations
                </label>
                <textarea
                  id="rec-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="New upper leaves look clean..."
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="rec-photo" className="block text-xs font-semibold text-[#183B29]">
                  Optional Follow-Up Scan Photo
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <Camera size={16} className="text-[#647D42]" />
                  <input
                    id="rec-photo"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFollowupFile(e.target.files?.[0] ?? null)}
                    className="text-xs text-[#202820]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] w-full rounded-md bg-[#183B29] px-4 py-2.5 text-sm font-semibold text-[#F7F5EC] hover:bg-[#23523A] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Saving Check-In...' : 'Save Recovery Log'}
              </button>
            </form>
          </section>

          {/* Timeline */}
          <section className="rounded-xl border border-[#D5DEC6] bg-white p-6 lg:col-span-7">
            {activeReport && (
              <div className="border-b border-[#D5DEC6] pb-4">
                <div className="text-xs font-semibold text-[#647D42]">Baseline Screening</div>
                <h2 className="mt-1 text-xl font-bold text-[#183B29]">
                  {activeReport.guidance_snapshot?.headline || activeReport.condition}
                </h2>
                <p className="mt-1 text-xs text-[#202820]/75">
                  Crop: {activeReport.crop} · Baseline healthy probability:{' '}
                  {activeReport.healthy_probability !== null
                    ? `${(activeReport.healthy_probability * 100).toFixed(1)}%`
                    : 'N/A (Advisory)'}
                </p>
              </div>
            )}

            <div className="mt-4 space-y-3">
              {logs.length === 0 ? (
                <p className="text-sm text-[#202820]/75">
                  No check-ins logged for this report yet.
                </p>
              ) : (
                logs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-lg border border-[#D5DEC6] bg-[#F7F5EC] p-4 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#183B29]">
                        Day {log.day_number} · {log.trend.toUpperCase()}
                      </span>
                      <span className="font-mono-data text-[#202820]/65">
                        {new Date(log.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    {log.treatment_applied && (
                      <p className="mt-1 text-[#202820]">
                        <strong>Action:</strong> {log.treatment_applied}
                      </p>
                    )}
                    {log.notes && <p className="mt-1 text-[#202820]/80">{log.notes}</p>}
                    {log.followup_healthy_prob !== null && (
                      <p className="mt-1.5 font-mono-data font-semibold text-[#183B29]">
                        Follow-up Scan Healthy Prob: {(log.followup_healthy_prob * 100).toFixed(1)}%
                        ({log.followup_status})
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
