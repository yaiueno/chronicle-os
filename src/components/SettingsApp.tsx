import { Check, ExternalLink, Eye, EyeOff, PlugZap } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { UIStrings } from '../i18n/strings';
import { PROVIDER_DEFAULTS, testLLMConnection } from '../llm/client';
import type { Language, LLMConfig, LLMProvider } from '../types/world';

interface SettingsAppProps {
  config: LLMConfig;
  language: Language;
  strings: UIStrings;
  onSaveConfig: (next: LLMConfig) => void;
}

const MODEL_SUGGESTIONS: Record<
  LLMProvider,
  Array<{ id: string; badgeJa: string; badgeEn: string }>
> = {
  demo: [{ id: 'local-demo-engine', badgeJa: 'オフライン', badgeEn: 'Offline' }],
  'openai-compatible': [
    { id: 'google/gemini-2.5-flash', badgeJa: '高速・低価格', badgeEn: 'Fast' },
    { id: 'deepseek/deepseek-chat', badgeJa: '高コスパ', badgeEn: 'Budget' },
    { id: 'meta-llama/llama-3.3-70b-instruct:free', badgeJa: '無料枠', badgeEn: 'Free tier' },
    { id: 'anthropic/claude-3.5-sonnet', badgeJa: '高品質', badgeEn: 'Quality' },
  ],
  gemini: [
    { id: 'gemini-4-hydrogen', badgeJa: '最新・主力', badgeEn: 'Flagship' },
    { id: 'gemini-4-argon', badgeJa: '高速・推論', badgeEn: 'Fast reasoning' },
    { id: 'gemini-2.5-flash', badgeJa: '無料枠・軽量', badgeEn: 'Free tier' },
    { id: 'gemini-2.5-pro', badgeJa: '深層推論', badgeEn: 'Reasoning' },
  ],
  ollama: [
    { id: 'llama3.2', badgeJa: 'ローカル軽量', badgeEn: 'Local fast' },
    { id: 'qwen2.5:14b', badgeJa: '日本語強い', badgeEn: 'Multilingual' },
    { id: 'gemma3:12b', badgeJa: 'ローカル', badgeEn: 'Local' },
  ],
};

const PROVIDER_LINKS: Record<
  Exclude<LLMProvider, 'demo'>,
  { labelJa: string; labelEn: string; url: string }
> = {
  'openai-compatible': {
    labelJa: 'OpenRouter APIキーを取得（無料モデルあり）',
    labelEn: 'Get an OpenRouter API key (free models available)',
    url: 'https://openrouter.ai/keys',
  },
  gemini: {
    labelJa: 'Google AI Studio で Gemini キーを取得（無料枠あり）',
    labelEn: 'Get a Gemini API key via Google AI Studio (free tier)',
    url: 'https://aistudio.google.com/apikey',
  },
  ollama: {
    labelJa: 'Ollama ダウンロード・CORS起動手順',
    labelEn: 'Ollama Download & CORS Setup',
    url: 'https://ollama.com/download',
  },
};

export function SettingsApp({
  config,
  language,
  strings,
  onSaveConfig,
}: SettingsAppProps) {
  const [draft, setDraft] = useState<LLMConfig>(config);

  useEffect(() => {
    setDraft(config);
  }, [config]);
  const [showKey, setShowKey] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const handleSelectProvider = (provider: LLMProvider) => {
    const defaults = PROVIDER_DEFAULTS[provider];
    setDraft((prev) => ({
      ...prev,
      provider,
      baseUrl: defaults.baseUrl,
      model: defaults.model,
    }));
    setTestResult(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig(draft);
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 2000);
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await testLLMConnection(draft, language);
    setTestResult({ ok: res.ok, message: res.message });
    setTesting(false);
  };

  const providerCards: Array<{ id: LLMProvider; title: string; desc: string }> = [
    { id: 'demo', title: strings.settings.providerDemo, desc: strings.settings.providerDemoDesc },
    {
      id: 'openai-compatible',
      title: strings.settings.providerOpenAI,
      desc: strings.settings.providerOpenAIDesc,
    },
    { id: 'gemini', title: strings.settings.providerGemini, desc: strings.settings.providerGeminiDesc },
    { id: 'ollama', title: strings.settings.providerOllama, desc: strings.settings.providerOllamaDesc },
  ];

  const guide = draft.provider !== 'demo' ? PROVIDER_LINKS[draft.provider] : null;

  return (
    <form onSubmit={handleSave} className="flex-1 min-h-0 overflow-y-auto p-4 space-y-5">
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold m-0" style={{ color: 'var(--ink-muted)' }}>
          {strings.settings.providerHeading}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {providerCards.map((card) => {
            const active = draft.provider === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleSelectProvider(card.id)}
                className="text-left p-3 rounded border space-y-1 cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent-primary-soft)' : 'var(--bg-elevated)',
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                }}
              >
                <div className="text-xs font-bold">{card.title}</div>
                <div className="text-[11px] leading-snug" style={{ color: 'var(--ink-muted)' }}>
                  {card.desc}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {draft.provider !== 'demo' && (
        <section
          className="p-4 rounded border space-y-3"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {guide && (
            <div className="flex items-center justify-between gap-2 pb-2 border-b text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
              <span style={{ color: 'var(--ink-muted)' }}>{strings.settings.getKeyLabel}</span>
              <a
                href={guide.url}
                target="_blank"
                rel="noreferrer"
                className="font-medium flex items-center gap-1 hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                <span>{language === 'ja' ? guide.labelJa : guide.labelEn}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            </div>
          )}

          <label className="block space-y-1 text-xs">
            <span style={{ color: 'var(--ink-muted)' }}>{strings.settings.baseUrlLabel}</span>
            <input
              type="url"
              value={draft.baseUrl}
              onChange={(e) => setDraft({ ...draft, baseUrl: e.target.value })}
              className="w-full rounded border px-3 py-1.5 text-sm font-mono-tabular"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--ink-primary)',
              }}
            />
          </label>

          {draft.provider !== 'ollama' && (
            <div className="space-y-1 text-xs">
              <span style={{ color: 'var(--ink-muted)' }}>{strings.settings.apiKeyLabel}</span>
              <div className="flex items-center gap-1.5">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={draft.apiKey}
                  onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
                  placeholder={draft.provider === 'gemini' ? 'AIza...' : 'sk-...'}
                  className="flex-1 rounded border px-3 py-1.5 text-sm font-mono-tabular"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--ink-primary)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowKey((s) => !s)}
                  aria-label="Toggle API key visibility"
                  className="p-2 rounded border cursor-pointer"
                  style={{ borderColor: 'var(--border-strong)' }}
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] m-0" style={{ color: 'var(--ink-muted)' }}>
                {strings.settings.apiKeyNote}
              </p>
            </div>
          )}

          <div className="space-y-1.5 text-xs">
            <span style={{ color: 'var(--ink-muted)' }}>{strings.settings.modelLabel}</span>
            <input
              type="text"
              value={draft.model}
              onChange={(e) => setDraft({ ...draft, model: e.target.value })}
              className="w-full rounded border px-3 py-1.5 text-sm font-mono-tabular"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--ink-primary)',
              }}
            />
            <div className="flex flex-wrap gap-1.5">
              {MODEL_SUGGESTIONS[draft.provider].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setDraft({ ...draft, model: m.id })}
                  className="px-2 py-0.5 rounded border text-[11px] flex items-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor:
                      draft.model === m.id ? 'var(--accent-primary-soft)' : 'var(--bg-surface)',
                    borderColor:
                      draft.model === m.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  }}
                >
                  <span className="font-mono-tabular">{m.id}</span>
                  <span
                    className="px-1 rounded text-[10px]"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--ink-muted)',
                    }}
                  >
                    {language === 'ja' ? m.badgeJa : m.badgeEn}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Simulation Language & Temperature */}
      <section
        className="p-4 rounded border grid grid-cols-1 sm:grid-cols-2 gap-4"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="space-y-1.5 text-xs">
          <div style={{ color: 'var(--ink-muted)' }}>{strings.settings.outputLangLabel}</div>
          <div className="flex gap-2">
            {(['ja', 'en'] as const).map((langOpt) => (
              <button
                key={langOpt}
                type="button"
                onClick={() => setDraft({ ...draft, outputLanguage: langOpt })}
                className="px-3 py-1.5 rounded border text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor:
                    draft.outputLanguage === langOpt
                      ? 'var(--accent-primary)'
                      : 'var(--bg-surface)',
                  borderColor:
                    draft.outputLanguage === langOpt
                      ? 'var(--accent-primary)'
                      : 'var(--border-strong)',
                  color: draft.outputLanguage === langOpt ? '#FFFFFF' : 'var(--ink-primary)',
                }}
              >
                {langOpt === 'ja' ? '日本語 (Japanese)' : 'English'}
              </button>
            ))}
          </div>
        </div>

        <label className="space-y-1.5 text-xs block">
          <div className="flex justify-between">
            <span style={{ color: 'var(--ink-muted)' }}>{strings.settings.temperatureLabel}</span>
            <span className="font-mono-tabular font-semibold">{draft.temperature.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.2"
            max="1.1"
            step="0.05"
            value={draft.temperature}
            onChange={(e) => setDraft({ ...draft, temperature: Number(e.target.value) })}
            className="w-full"
          />
        </label>
      </section>

      {/* Actions & Test Result */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="submit"
          className="px-4 py-2 rounded text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          <Check className="w-3.5 h-3.5" />
          <span>{savedFlag ? strings.settings.savedToast : strings.settings.saveBtn}</span>
        </button>

        <button
          type="button"
          disabled={testing}
          onClick={handleTest}
          className="px-4 py-2 rounded border text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <PlugZap className="w-3.5 h-3.5" />
          <span>{testing ? strings.settings.testing : strings.settings.testBtn}</span>
        </button>
      </div>

      {testResult && (
        <div
          className="p-3 rounded border text-xs"
          style={{
            backgroundColor: testResult.ok
              ? 'var(--accent-positive-soft)'
              : 'var(--accent-signal-soft)',
            borderColor: testResult.ok ? 'var(--accent-positive)' : 'var(--accent-signal)',
            color: testResult.ok ? 'var(--accent-positive)' : 'var(--accent-signal)',
          }}
        >
          {testResult.message}
        </div>
      )}
    </form>
  );
}
