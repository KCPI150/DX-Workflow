import type { ValidationResult } from '../../domain/models/workflow';
import { SurfacePanel } from '../layout/SurfacePanel';
import { StatusPill } from '../layout/StatusPill';

type ValidationPanelProps = {
  validation: ValidationResult;
};

export function ValidationPanel({ validation }: ValidationPanelProps) {
  return (
    <SurfacePanel className="h-full">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Validation
          </p>
          <h3 className="mt-1 text-xl font-semibold text-ink">
            Promotion guardrails
          </h3>
        </div>
        <StatusPill
          label={validation.status}
          tone={
            validation.status === 'failed'
              ? 'critical'
              : validation.status === 'warning'
                ? 'warning'
                : 'success'
          }
        />
      </div>

      <div className="mt-4 space-y-3">
        {validation.messages.length ? (
          validation.messages.map((message) => (
            <div
              key={`${message.code}-${message.nodeId ?? message.edgeId ?? 'global'}`}
              className="rounded-[20px] border border-slate-200 bg-white/80 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-800">
                  {message.code}
                </p>
                <StatusPill
                  label={message.severity}
                  tone={message.severity === 'error' ? 'critical' : 'warning'}
                />
              </div>
              <p className="mt-2 text-sm text-slate-600">{message.message}</p>
            </div>
          ))
        ) : (
          <div className="rounded-[20px] border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            Validation passed. This version is promotable.
          </div>
        )}
      </div>
    </SurfacePanel>
  );
}
