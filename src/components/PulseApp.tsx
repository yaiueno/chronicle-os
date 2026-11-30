import { Heart, Repeat2 } from 'lucide-react';
import { useState } from 'react';
import type { UIStrings } from '../i18n/strings';
import type { SocialSentiment, WorldState } from '../types/world';

interface PulseAppProps {
  world: WorldState;
  strings: UIStrings;
}

export function PulseApp({ world, strings }: PulseAppProps) {
  const [filter, setFilter] = useState<'all' | SocialSentiment>('all');
  const [likedIds, setLikedIds] = useState<Set<string>>(() => new Set());

  const toggleLike = (id: string) => {
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const posts = world.socialPosts.filter(
    (p) => filter === 'all' || p.sentiment === filter,
  );

  const sentimentBadge = (sentiment: SocialSentiment) => {
    switch (sentiment) {
      case 'support':
        return {
          label: strings.pulse.support,
          color: 'var(--accent-positive)',
          bg: 'var(--accent-positive-soft)',
        };
      case 'critical':
        return {
          label: strings.pulse.critical,
          color: 'var(--accent-signal)',
          bg: 'var(--accent-signal-soft)',
        };
      case 'alarmed':
        return {
          label: strings.pulse.alarmed,
          color: 'var(--accent-signal)',
          bg: 'var(--accent-signal-soft)',
        };
      default:
        return {
          label: strings.pulse.neutral,
          color: 'var(--accent-primary)',
          bg: 'var(--accent-primary-soft)',
        };
    }
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Stream Filter Bar */}
      <div
        className="px-3 py-1.5 border-b shrink-0 flex flex-wrap items-center gap-1"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {(['all', 'support', 'critical', 'alarmed', 'neutral'] as const).map((key) => {
          const label =
            key === 'all' ? strings.pulse.allFilter : strings.pulse[key];
          const active = filter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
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

      {/* Social Feed */}
      <div className="flex-1 min-h-0 overflow-y-auto divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
        {posts.map((post) => {
          const badge = sentimentBadge(post.sentiment);
          const liked = likedIds.has(post.id);

          return (
            <article
              key={post.id}
              className="px-3.5 py-3 space-y-1.5"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-semibold truncate">{post.author}</span>
                    <span className="text-[11px] font-mono-tabular" style={{ color: 'var(--ink-muted)' }}>
                      {post.handle}
                    </span>
                  </div>
                  <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                    {post.role} · T{post.turn}
                  </div>
                </div>

                <span
                  className="text-[10px] font-medium px-1.5 py-0.5 rounded shrink-0"
                  style={{ backgroundColor: badge.bg, color: badge.color }}
                >
                  {badge.label}
                </span>
              </div>

              <p className="text-[13px] leading-relaxed m-0">{post.content}</p>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <div className="flex flex-wrap gap-1">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-mono-tabular px-1.5 py-0.5 rounded"
                      style={{
                        backgroundColor: 'var(--bg-subtle)',
                        color: 'var(--ink-muted)',
                      }}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <div
                  className="flex items-center gap-3 text-[11px] font-mono-tabular shrink-0"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  <button
                    type="button"
                    onClick={() => toggleLike(post.id)}
                    className="flex items-center gap-1 cursor-pointer hover:opacity-80"
                    style={{ color: liked ? 'var(--accent-signal)' : 'inherit' }}
                  >
                    <Heart className="w-3 h-3" fill={liked ? 'currentColor' : 'none'} />
                    <span>{post.likes + (liked ? 1 : 0)}</span>
                  </button>
                  <span className="flex items-center gap-1">
                    <Repeat2 className="w-3 h-3" />
                    <span>{post.reposts}</span>
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
