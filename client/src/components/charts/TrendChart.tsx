import type { FC } from "react";
import type { ChartRow } from "./BarChart";

/**
 * Multi-series line/area chart in plain SVG, replacing recharts on
 * /work/performance — its last user, and ~124 kB gzipped for one chart.
 *
 * The SVG is stretched to the plot (`preserveAspectRatio="none"`) with
 * non-scaling strokes, so nothing is measured or re-rendered on resize. The
 * dots and labels are HTML, because stretching would distort them. As in
 * BarChart, the hover readout is the native `title`, and the plot is one
 * `role="img"` with a written summary.
 */

export interface TrendSeries {
  key: string;
  label: string;
  /** Resolved colour string (from useChartPalette). */
  color: string;
}

export interface TrendChartProps {
  data: ChartRow[];
  xKey: string;
  series: TrendSeries[];
  min: number;
  max: number;
  /** Plot height in px, excluding the axis labels and legend. */
  height?: number;
  ariaLabel: string;
}

const TrendChart: FC<TrendChartProps> = ({
  data,
  xKey,
  series,
  min,
  max,
  height = 260,
  ariaLabel,
}) => {
  // Each point sits in the middle of its column, so the labels below line up.
  const x = (i: number) => ((i + 0.5) / data.length) * 100;
  const y = (v: number) => 100 - ((v - min) / (max - min)) * 100;
  const ticks = [0, 1, 2, 3].map((i) => Math.round(min + ((max - min) * i) / 3));

  return (
    <div>
      <div className="flex" style={{ height }}>
        <div
          className="relative w-8 shrink-0 text-xs tabular-nums text-light-text-secondary dark:text-dark-text-secondary"
          aria-hidden="true"
        >
          {ticks.map((t) => (
            <span
              key={t}
              className="absolute right-2 -translate-y-1/2"
              style={{ top: `${y(t)}%` }}
            >
              {t}
            </span>
          ))}
        </div>

        <div className="relative flex-1" role="img" aria-label={ariaLabel}>
          {ticks.map((t) => (
            <span
              key={t}
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-light-border dark:border-dark-border"
              style={{ top: `${y(t)}%` }}
            />
          ))}

          <svg
            className="absolute inset-0 h-full w-full overflow-visible"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {series.map((s) => {
              const line = data
                .map((row, i) => `${x(i)},${y(Number(row[s.key]))}`)
                .join(" L ");
              return (
                <g key={s.key}>
                  <path
                    d={`M ${line} L ${x(data.length - 1)},100 L ${x(0)},100 Z`}
                    fill={s.color}
                    opacity={0.08}
                  />
                  <path
                    d={`M ${line}`}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={2.5}
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              );
            })}
          </svg>

          {data.map((row, i) =>
            series.map((s) => (
              <span
                key={`${s.key}-${i}`}
                title={`${row[xKey]} — ${row[s.key]} ${s.label}`}
                className="absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  left: `${x(i)}%`,
                  top: `${y(Number(row[s.key]))}%`,
                  background: s.color,
                }}
              />
            )),
          )}
        </div>
      </div>

      <div
        className="ml-8 flex pt-2 text-xs text-light-text-secondary dark:text-dark-text-secondary"
        aria-hidden="true"
      >
        {data.map((row) => (
          <span key={String(row[xKey])} className="flex-1 text-center">
            {String(row[xKey])}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 pt-3 text-[11px] text-light-text-secondary dark:text-dark-text-secondary">
        {series.map((s) => (
          <span key={s.key} className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: s.color }}
            />
            {s.label}
          </span>
        ))}
      </div>
    </div>
  );
};

export default TrendChart;
