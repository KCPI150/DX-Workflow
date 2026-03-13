import type { ActivityItem } from '../../domain/models/workflow';
import { formatTimestamp } from '../../utils/formatters';
import { SurfacePanel } from '../layout/SurfacePanel';

type ActivityFeedProps = {
  items: ActivityItem[];
};

export function ActivityFeed({ items }: ActivityFeedProps) {
  return (
    <SurfacePanel className="h-full">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
        Activity feed
      </p>
      <h3 className="mt-1 text-xl font-semibold text-ink">
        Live operational pulse
      </h3>
      <div className="mt-4 space-y-3">
        {items.slice(0, 12).map((item) => (
          <div
            key={item.id}
            className="rounded-[20px] border border-slate-200 bg-white/80 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {item.title}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {item.description}
                </p>
              </div>
              <span className="text-xs text-slate-400">
                {formatTimestamp(item.timestamp)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </SurfacePanel>
  );
}
