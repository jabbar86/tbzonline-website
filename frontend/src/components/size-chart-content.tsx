import type { SizeChart } from '@/lib/types';

export function SizeChartContent({
  chart,
  compact = false,
}: {
  chart: SizeChart;
  compact?: boolean;
}) {
  return (
    <div className={compact ? 'flex flex-col gap-6' : 'flex flex-col gap-10'}>
      <p className="text-sm leading-relaxed text-ink-soft">{chart.intro}</p>

      <section>
        <h2
          className={`font-display ${compact ? 'text-xl' : 'text-2xl'}`}
        >
          How to measure yourself
        </h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          <Measure tip="Bust" text={chart.measureBust} />
          <Measure tip="Waist" text={chart.measureWaist} />
          <Measure tip="Hips" text={chart.measureHips} />
        </dl>
      </section>

      <section>
        <h2
          className={`font-display ${compact ? 'text-xl' : 'text-2xl'}`}
        >
          Body measurements
        </h2>
        <p className="mt-1 text-xs tracking-wide text-ink-muted uppercase">
          Inches
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[20rem] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-left text-xs tracking-wide text-ink-muted uppercase">
                <th className="py-2 pr-3 font-semibold">Size</th>
                <th className="py-2 pr-3 font-semibold">Bust</th>
                <th className="py-2 pr-3 font-semibold">Waist</th>
                <th className="py-2 font-semibold">Hips</th>
              </tr>
            </thead>
            <tbody>
              {chart.rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-border-subtle/80 text-ink-soft"
                >
                  <td className="py-2.5 pr-3 font-medium text-ink">{row.size}</td>
                  <td className="py-2.5 pr-3">{row.bust}</td>
                  <td className="py-2.5 pr-3">{row.waist}</td>
                  <td className="py-2.5">{row.hips}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-ink-muted">{chart.note}</p>
      </section>
    </div>
  );
}

function Measure({ tip, text }: { tip: string; text: string }) {
  return (
    <div className="border-t border-border-subtle pt-3">
      <dt className="text-xs font-semibold tracking-[0.14em] uppercase">
        {tip}
      </dt>
      <dd className="mt-2 text-sm leading-relaxed text-ink-muted">{text}</dd>
    </div>
  );
}
