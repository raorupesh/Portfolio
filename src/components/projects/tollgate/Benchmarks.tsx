import { useState } from 'react';
import type { BenchmarkView } from '../../../assets/projects/tollgate/data';
import { benchmarkViews } from '../../../assets/projects/tollgate/data';
import styles from './Benchmarks.module.css';

const MAX_BAR = 520;
const VIEW_WIDTH = 600;
const ROW_HEIGHT = 78;

function barWidth(value: number, scale: number) {
  return Math.max(0, (value / scale) * MAX_BAR);
}

export default function Benchmarks() {
  const [viewId, setViewId] = useState<BenchmarkView['id']>('processing');
  const view = benchmarkViews.find((item) => item.id === viewId) ?? benchmarkViews[0];

  if (!view) return null;

  return (
    <div>
      <fieldset className={styles.toolbar}>
        <legend className="sr-only">Benchmark view</legend>
        {benchmarkViews.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === viewId}
            onClick={() => setViewId(item.id)}
            className={styles.toggle}
          >
            {item.label}
          </button>
        ))}
      </fieldset>

      <div aria-live="polite">
        <p className={styles.description}>{view.description}</p>

        <div className={styles.rows}>
          {view.rows.map((row) => {
            const pairMax = Math.max(row.before.value, row.after.value);
            const scale = view.scaleMax ?? (pairMax === 0 ? 1 : pairMax);
            const beforeWidth = barWidth(row.before.value, scale);
            const afterWidth = barWidth(row.after.value, scale);

            return (
              <div key={`${view.id}-${row.id}`} className={styles.row}>
                <div className={styles.head}>
                  <h3 className={styles.label}>{row.label}</h3>
                  <span className={styles.delta}>{row.delta}</span>
                </div>

                <svg
                  viewBox={`0 0 ${VIEW_WIDTH} ${ROW_HEIGHT}`}
                  className={styles.chart}
                  aria-hidden="true"
                  focusable="false"
                >
                  <text x="0" y="12" className={styles.series}>
                    {view.beforeLabel}
                  </text>
                  <rect
                    key={`${view.id}-${row.id}-before`}
                    x="0"
                    y="18"
                    width={beforeWidth}
                    height="16"
                    rx="4"
                    className={`${styles.bar} ${styles.barBefore}`}
                  />
                  <text x={beforeWidth + 8} y="31" className={`${styles.value} ${styles.valueBefore}`}>
                    {row.before.display}
                  </text>

                  <text x="0" y="50" className={styles.series}>
                    {view.afterLabel}
                  </text>
                  <rect
                    key={`${view.id}-${row.id}-after`}
                    x="0"
                    y="56"
                    width={afterWidth}
                    height="16"
                    rx="4"
                    className={`${styles.bar} ${styles.barAfter}`}
                  />
                  <text x={afterWidth + 8} y="69" className={`${styles.value} ${styles.valueAfter}`}>
                    {row.after.display}
                  </text>
                </svg>

                <span className="sr-only">
                  {`${view.beforeLabel}: ${row.before.display}. ${view.afterLabel}: ${row.after.display}. ${row.delta}.`}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
