import { useState } from 'react';
import type { ChatCommandResult, TemplateDefinition } from '../../domain/models/workflow';
import { SurfacePanel } from '../layout/SurfacePanel';
import { StatusPill } from '../layout/StatusPill';

type ChatPanelProps = {
  template?: TemplateDefinition;
  mode: 'mock' | 'openai';
  openAiEnabled: boolean;
  lastResult?: ChatCommandResult;
  onSend: (message: string) => void;
};

export function ChatPanel({
  template,
  mode,
  openAiEnabled,
  lastResult,
  onSend,
}: ChatPanelProps) {
  const [value, setValue] = useState('');

  function submit(message: string) {
    if (!message.trim()) {
      return;
    }

    onSend(message.trim());
    setValue('');
  }

  return (
    <SurfacePanel className="h-full">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Chat editing
          </p>
          <h3 className="mt-1 text-xl font-semibold text-ink">
            Draft changes by conversation
          </h3>
        </div>
        <StatusPill
          label={mode}
          tone={mode === 'mock' ? 'active' : 'neutral'}
        />
      </div>

      <div className="mt-4 rounded-[22px] border border-slate-200 bg-white/80 p-4">
        <textarea
          value={value}
          onChange={(event) => setValue(event.target.value)}
          rows={4}
          placeholder="Rename Backlog to Intake Queue"
          className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50/80 p-3 text-sm outline-none transition focus:border-ember"
        />
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            OpenAI mode stays disabled until the mock patch flow is proven.
          </p>
          <button
            type="button"
            onClick={() => submit(value)}
            className="rounded-2xl bg-ember px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
          >
            Apply mock edit
          </button>
        </div>
        {!openAiEnabled ? (
          <p className="mt-2 text-xs text-slate-400">
            `VITE_ENABLE_OPENAI=true` is not enabled in this scaffold.
          </p>
        ) : null}
      </div>

      {template ? (
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Suggested prompts
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {template.starterPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => submit(prompt)}
                className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-5 rounded-[22px] border border-dashed border-slate-300 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
          Last result
        </p>
        <p className="mt-3 text-sm text-slate-700">
          {lastResult?.summary ??
            'No chat edit applied yet. Try a rename or escalation prompt.'}
        </p>
        {lastResult?.previewDiff ? (
          <div className="mt-3 rounded-2xl bg-slate-100/80 p-3 text-sm text-slate-600">
            {lastResult.previewDiff.summary}
          </div>
        ) : null}
      </div>
    </SurfacePanel>
  );
}
