import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';
import type { TemplateDefinition } from '../../domain/models/workflow';
import { SurfacePanel } from '../layout/SurfacePanel';
import { StatusPill } from '../layout/StatusPill';

type TemplateGalleryProps = {
  open: boolean;
  templates: TemplateDefinition[];
  selectedTemplateId?: string;
  onClose: () => void;
  onSelect: (templateId: string) => void;
  onCreateDraft: (templateId: string) => void;
};

export function TemplateGallery({
  open,
  templates,
  selectedTemplateId,
  onClose,
  onSelect,
  onCreateDraft,
}: TemplateGalleryProps) {
  const selected =
    templates.find((template) => template.templateId === selectedTemplateId) ??
    templates[0];

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 px-4 py-6 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="grid w-full max-w-6xl gap-4 lg:grid-cols-[1.1fr_0.9fr]"
          >
            <SurfacePanel className="min-h-[560px]">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ember">
                    Template Gallery
                  </p>
                  <h2 className="text-3xl font-semibold text-ink">
                    Start from a guided flow
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
                >
                  Close
                </button>
              </div>
              <div className="grid gap-3">
                {templates.map((template) => (
                  <button
                    key={template.templateId}
                    type="button"
                    onClick={() => onSelect(template.templateId)}
                    className={clsx(
                      'rounded-[24px] border p-4 text-left transition',
                      template.templateId === selected?.templateId
                        ? 'border-ember bg-ember text-white shadow-sm'
                        : 'border-slate-200 bg-white/80 text-slate-800 hover:border-slate-300 hover:bg-white',
                    )}
                  >
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold">{template.name}</h3>
                        <p
                          className={clsx(
                            'mt-1 text-sm',
                            template.templateId === selected?.templateId
                              ? 'text-white/80'
                              : 'text-slate-600',
                          )}
                        >
                          {template.description}
                        </p>
                      </div>
                      <StatusPill
                        label={template.complexity}
                        tone={
                          template.complexity === 'advanced'
                            ? 'critical'
                            : template.complexity === 'moderate'
                              ? 'warning'
                              : 'active'
                        }
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {template.tags.map((tag) => (
                        <span
                          key={tag}
                          className={clsx(
                            'rounded-full px-2.5 py-1 text-[11px] font-medium',
                            template.templateId === selected?.templateId
                              ? 'bg-white/15 text-white/85'
                              : 'bg-slate-100 text-slate-600',
                          )}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </SurfacePanel>

            <SurfacePanel className="min-h-[560px] bg-[rgba(247,248,250,0.84)]">
              {selected ? (
                <>
                  <div className="space-y-3">
                    <StatusPill label={selected.category} tone="active" />
                    <div>
                      <h3 className="text-3xl font-semibold text-ink">
                        {selected.name}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {selected.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 rounded-[22px] border border-slate-200 bg-white/75 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                      Preview
                    </p>
                    <div className="mt-4 grid gap-3">
                      {selected.workflow.nodes.slice(0, 5).map((node) => (
                        <div
                          key={node.id}
                          className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-semibold text-ink">
                                {node.label}
                              </p>
                              <p className="text-xs text-slate-500">
                                {node.subtitle ?? node.type}
                              </p>
                            </div>
                            <StatusPill label={node.type} tone="neutral" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 rounded-[22px] border border-dashed border-slate-300 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                      Starter prompts
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {selected.starterPrompts.map((prompt) => (
                        <span
                          key={prompt}
                          className="rounded-full bg-slate-100 px-3 py-2 text-xs text-slate-700"
                        >
                          {prompt}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onCreateDraft(selected.templateId)}
                    className="mt-6 w-full rounded-2xl bg-ember px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
                  >
                    Create draft from template
                  </button>
                </>
              ) : null}
            </SurfacePanel>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
