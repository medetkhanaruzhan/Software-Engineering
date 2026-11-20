import { Bot, Sparkles } from 'lucide-react';
import type { ExplainAvailabilityOutput } from '@/lib/explanation';

interface ExplainSectionProps {
  onExplain: () => void;
  isLoading: boolean;
  explanation: ExplainAvailabilityOutput | null;
}

export default function ExplainSection({
  onExplain,
  isLoading,
  explanation,
}: ExplainSectionProps) {
  return (
    <div className="mt-4 space-y-3">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onExplain}
          disabled={isLoading}
          aria-label="Explain Availability"
          className="inline-flex items-center gap-2 rounded-xl bg-plum-800 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-plum-900 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4 text-rose-300" />
          {isLoading ? 'Generating explanation...' : 'Explain Availability'}
        </button>
      </div>

      {explanation && (
        <section
          aria-label="AI Explanation (Simulated)"
          data-testid="ai-explanation-section"
          className="rounded-[20px] border border-plum-200/70 bg-gradient-to-br from-plum-50/80 via-white/90 to-rose-50/80 p-5 shadow-sm backdrop-blur-sm"
        >
          <div className="flex items-center justify-between gap-2 border-b border-plum-100/60 pb-2.5">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-plum-900">
              <Bot className="h-4 w-4 text-rose-500" />
              AI Explanation (Simulated)
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${
                explanation.source === 'mock-llm'
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {explanation.source === 'mock-llm' ? 'Simulated LLM' : 'Deterministic Fallback'}
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-plum-800">
            {explanation.explanation}
          </p>

          <p className="mt-2 text-[11px] text-plum-400">
            Assistant summary generated locally without external network or LLM APIs.
          </p>
        </section>
      )}
    </div>
  );
}
