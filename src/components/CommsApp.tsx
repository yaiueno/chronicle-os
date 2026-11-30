import { Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { UIStrings } from '../i18n/strings';
import type { WorldState } from '../types/world';

interface CommsAppProps {
  world: WorldState;
  strings: UIStrings;
  isSending: boolean;
  onSelectCharacter: (characterId: string) => void;
  onSendMessage: (characterId: string, text: string) => void;
}

export function CommsApp({
  world,
  strings,
  isSending,
  onSelectCharacter,
  onSendMessage,
}: CommsAppProps) {
  const [selectedId, setSelectedId] = useState<string>(world.characters[0]?.id ?? '');
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (!world.characters.some((c) => c.id === selectedId)) {
      setSelectedId(world.characters[0]?.id ?? '');
    }
  }, [world.id, world.characters, selectedId]);

  const activeChar = world.characters.find((c) => c.id === selectedId) ?? world.characters[0];

  const handleSelect = (id: string) => {
    setSelectedId(id);
    onSelectCharacter(id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !activeChar || isSending) return;
    onSendMessage(activeChar.id, text);
    setDraft('');
  };

  return (
    <div className="flex flex-col md:flex-row h-full min-h-0">
      {/* Envoy Roster */}
      <aside
        className="w-full md:w-60 shrink-0 border-b md:border-b-0 md:border-r overflow-y-auto max-h-44 md:max-h-none"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div
          className="px-3 py-2 text-xs font-semibold border-b"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-muted)' }}
        >
          {strings.comms.roster}
        </div>
        <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
          {world.characters.map((char) => {
            const isSelected = activeChar?.id === char.id;
            return (
              <button
                key={char.id}
                type="button"
                onClick={() => handleSelect(char.id)}
                className="w-full text-left px-3 py-2.5 flex items-start gap-2.5 cursor-pointer transition-colors"
                style={{
                  backgroundColor: isSelected ? 'var(--bg-elevated)' : 'transparent',
                }}
              >
                <span
                  className="w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-xs font-semibold text-white mt-0.5"
                  style={{ backgroundColor: char.avatarColor }}
                >
                  {char.name.slice(0, 1)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold truncate">{char.name}</span>
                    {char.unread > 0 && (
                      <span
                        className="px-1.5 py-0.2 rounded-full text-[10px] font-mono-tabular text-white shrink-0"
                        style={{ backgroundColor: 'var(--accent-signal)' }}
                      >
                        {char.unread}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] truncate" style={{ color: 'var(--ink-muted)' }}>
                    {char.title}
                  </div>
                  <div className="text-[10px] font-mono-tabular mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                    {strings.comms.trust}: {char.trust >= 0 ? `+${char.trust}` : char.trust}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Active Thread */}
      <div className="flex-1 min-h-0 flex flex-col">
        {activeChar ? (
          <>
            <div
              className="px-4 py-2.5 border-b shrink-0 flex items-center justify-between gap-3"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="min-w-0">
                <div className="text-sm font-bold truncate">{activeChar.name}</div>
                <div className="text-xs truncate" style={{ color: 'var(--ink-muted)' }}>
                  {activeChar.bio}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                  {strings.comms.trust}
                </div>
                <div
                  className="text-xs font-mono-tabular font-semibold"
                  style={{
                    color:
                      activeChar.trust >= 20
                        ? 'var(--accent-positive)'
                        : activeChar.trust < 0
                          ? 'var(--accent-signal)'
                          : 'var(--ink-primary)',
                  }}
                >
                  {activeChar.trust >= 0 ? `+${activeChar.trust}` : activeChar.trust}
                </div>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
              {activeChar.messages.map((msg) => {
                const isPlayer = msg.sender === 'player';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isPlayer ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className="max-w-[85%] rounded-md px-3.5 py-2.5 border text-sm leading-relaxed"
                      style={{
                        backgroundColor: isPlayer
                          ? 'var(--accent-primary)'
                          : 'var(--bg-elevated)',
                        borderColor: isPlayer
                          ? 'var(--accent-primary)'
                          : 'var(--border-subtle)',
                        color: isPlayer ? '#FFFFFF' : 'var(--ink-primary)',
                      }}
                    >
                      <div className="whitespace-pre-line">{msg.text}</div>
                      <div
                        className="mt-1 text-[10px] font-mono-tabular opacity-75"
                      >
                        {msg.date} · T{msg.turn}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-3 border-t shrink-0 flex items-center gap-2"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={strings.comms.placeholder}
                disabled={isSending}
                className="flex-1 rounded border px-3 py-2 text-sm focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink-primary)',
                }}
              />
              <button
                type="submit"
                disabled={isSending || !draft.trim()}
                className="px-3.5 py-2 rounded text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSending ? strings.comms.sending : strings.comms.send}</span>
              </button>
            </form>
          </>
        ) : (
          <div className="p-6 text-xs" style={{ color: 'var(--ink-muted)' }}>
            {strings.comms.noSelection}
          </div>
        )}
      </div>
    </div>
  );
}
