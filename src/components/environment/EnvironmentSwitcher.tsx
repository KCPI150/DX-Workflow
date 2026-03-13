import clsx from 'clsx';
import type { Environment } from '../../domain/models/workflow';

type EnvironmentSwitcherProps = {
  value: Environment;
  onChange: (environment: Environment) => void;
};

const environments: Environment[] = ['simulation', 'uat', 'production'];
const environmentLabels: Record<Environment, string> = {
  simulation: 'SIM',
  uat: 'UAT',
  production: 'PROD',
};

export function EnvironmentSwitcher({
  value,
  onChange,
}: EnvironmentSwitcherProps) {
  return (
    <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100/80 p-1">
      {environments.map((environment) => (
        <button
          key={environment}
          type="button"
          onClick={() => onChange(environment)}
          className={clsx(
            'rounded-xl px-2 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] transition',
            environment === value
              ? 'bg-ember text-white shadow-sm'
              : 'text-slate-600 hover:bg-white hover:text-slate-900',
          )}
        >
          {environmentLabels[environment]}
        </button>
      ))}
    </div>
  );
}
