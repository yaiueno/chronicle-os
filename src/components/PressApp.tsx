import { useState } from 'react';
import type { UIStrings } from '../i18n/strings';
import type { NewsArticle, WorldState } from '../types/world';

interface PressAppProps {
  world: WorldState;
  strings: UIStrings;
}

export function PressApp({ world, strings }: PressAppProps) {
  const [severityFilter, setSeverityFilter] = useState<'all' | NewsArticle['severity']>('all');

  const articles = world.news.filter(
    (item) => severityFilter === 'all' || item.severity === severityFilter,
  );

  const leadArticle = articles[0];
  const restArticles = articles.slice(1);

  const severityLabel = (sev: NewsArticle['severity']) => {
    if (sev === 'breaking') return strings.press.breaking;
    if (sev === 'major') return strings.press.major;
    return strings.press.minor;
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Masthead & Filter */}
      <div
        className="px-3.5 py-2 border-b shrink-0 flex items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <span className="font-serif-editorial font-bold text-sm truncate">
          {world.pressName}
        </span>

        <div className="flex items-center gap-1 shrink-0">
          {(['all', 'breaking', 'major'] as const).map((f) => {
            const label =
              f === 'all'
                ? strings.press.allTab
                : f === 'breaking'
                  ? strings.press.breaking
                  : strings.press.major;
            const active = severityFilter === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setSeverityFilter(f)}
                className="px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                  color: active ? 'var(--ink-primary)' : 'var(--ink-muted)',
                  border: active ? '1px solid var(--border-subtle)' : '1px solid transparent',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Broadsheet Content */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-3.5">
        {leadArticle && (
          <article
            className="pb-3.5 border-b space-y-1.5"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1.5">
                <span
                  className="px-1.5 py-0.5 rounded font-semibold text-white"
                  style={{
                    backgroundColor:
                      leadArticle.severity === 'breaking'
                        ? 'var(--accent-signal)'
                        : 'var(--accent-primary)',
                  }}
                >
                  {severityLabel(leadArticle.severity)}
                </span>
                <span style={{ color: 'var(--ink-muted)' }}>{leadArticle.outlet}</span>
              </div>
              <span className="font-mono-tabular" style={{ color: 'var(--ink-muted)' }}>
                {leadArticle.date} · T{leadArticle.turn}
              </span>
            </div>

            <h3 className="font-serif-editorial text-base font-bold leading-snug m-0">
              {leadArticle.headline}
            </h3>

            <p
              className="font-serif-editorial text-[13px] leading-relaxed m-0"
              style={{ color: 'var(--ink-primary)' }}
            >
              {leadArticle.summary}
            </p>
          </article>
        )}

        <div className="space-y-3">
          {restArticles.map((article) => (
            <article
              key={article.id}
              className="p-2.5 rounded border space-y-1"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span
                  className="font-medium"
                  style={{
                    color:
                      article.severity === 'breaking'
                        ? 'var(--accent-signal)'
                        : 'var(--accent-primary)',
                  }}
                >
                  {severityLabel(article.severity)} · {article.outlet}
                </span>
                <span className="font-mono-tabular" style={{ color: 'var(--ink-muted)' }}>
                  {article.date}
                </span>
              </div>
              <h4 className="font-serif-editorial text-sm font-semibold leading-snug m-0">
                {article.headline}
              </h4>
              <p className="text-xs leading-relaxed m-0" style={{ color: 'var(--ink-muted)' }}>
                {article.summary}
              </p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
