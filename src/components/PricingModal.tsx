import { X, Check, Crown, Zap, Infinity as InfinityIcon, Loader2 } from 'lucide-react';
import { useEffect } from 'react';

interface PricingModalProps {
  onClose: () => void;
  currentPlan: 'free' | 'pro' | 'lifetime';
}

interface Tier {
  id: 'free' | 'pro' | 'lifetime';
  name: string;
  price: string;
  period: string;
  tagline: string;
  icon: typeof Crown;
  highlight: boolean;
  cta: string;
  features: { label: string; included: boolean }[];
}

const TIERS: Tier[] = [
  {
    id: 'free',
    name: 'Free',
    price: '€0',
    period: 'forever',
    tagline: 'Everything you need to start tracking',
    icon: Zap,
    highlight: false,
    cta: 'Your current plan',
    features: [
      { label: 'Unlimited session logging', included: true },
      { label: 'Core statistics & bankroll chart', included: true },
      { label: 'Goals & bankroll rules', included: true },
      { label: 'Badges, challenges & levels', included: true },
      { label: 'Heatmap — last 3 months', included: true },
      { label: 'AI Coach — first insight', included: true },
      { label: 'Full-year heatmap', included: false },
      { label: 'All AI Coach insights', included: false },
      { label: 'CSV export & shareable stats card', included: false },
      { label: 'Pro-exclusive legendary badges', included: false },
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '€7',
    period: 'per month',
    tagline: 'The complete coaching experience',
    icon: Crown,
    highlight: true,
    cta: 'Upgrade to Pro',
    features: [
      { label: 'Unlimited session logging', included: true },
      { label: 'Core statistics & bankroll chart', included: true },
      { label: 'Goals & bankroll rules', included: true },
      { label: 'Badges, challenges & levels', included: true },
      { label: 'Full 12-month heatmap', included: true },
      { label: 'All AI Coach insights (up to 8)', included: true },
      { label: 'CSV export & shareable stats card', included: true },
      { label: 'Pro-exclusive legendary badges', included: true },
      { label: '1.25× XP multiplier', included: true },
      { label: 'Priority support', included: true },
    ],
  },
  {
    id: 'lifetime',
    name: 'Lifetime',
    price: '€99',
    period: 'one-time payment',
    tagline: 'Everything in Pro, forever — less than 15 months of Pro',
    icon: InfinityIcon,
    highlight: false,
    cta: 'Get Lifetime',
    features: [
      { label: 'Everything in Pro, forever', included: true },
      { label: 'No recurring payments, ever', included: true },
      { label: 'Founding member badge', included: true },
      { label: 'All future Pro features included', included: true },
      { label: 'Early access to new tools', included: true },
    ],
  },
];

export function PricingModal({ onClose, currentPlan }: PricingModalProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const handleCta = (tierId: Tier['id']) => {
    if (tierId === 'free') return;
    // Billing isn't connected yet — show an interest list message instead.
    const interested = tierId === 'pro'
      ? 'Pro'
      : 'Lifetime';
    alert(
      `${interested} plan — coming soon!\n\nOnline payments aren't connected yet. Email contact@pokerbankroll.pt to join the early-access list and lock in founding-member pricing.`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] flex flex-col bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 animate-[scaleIn_0.2s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Choose your plan
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Upgrade anytime. Your data, streaks and levels are always yours.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
            {TIERS.map((tier) => {
              const Icon = tier.icon;
              const isCurrent =
                (tier.id === 'free' && currentPlan === 'free') ||
                (tier.id === 'pro' && currentPlan === 'pro') ||
                (tier.id === 'lifetime' && currentPlan === 'lifetime');
              return (
                <div
                  key={tier.id}
                  className={`relative flex flex-col rounded-xl border p-6 transition-all ${
                    tier.highlight
                      ? 'border-blue-500 dark:border-blue-400 shadow-lg shadow-blue-500/10 bg-gradient-to-b from-blue-50 to-white dark:from-blue-950/40 dark:to-gray-800 md:-my-2 md:py-8'
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                  }`}
                >
                  {tier.highlight && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wide">
                      Most Popular
                    </span>
                  )}
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${tier.highlight ? 'bg-blue-600' : 'bg-gray-100 dark:bg-gray-700'}`}>
                      <Icon className={`w-5 h-5 ${tier.highlight ? 'text-white' : 'text-gray-600 dark:text-gray-300'}`} />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                      {tier.name}
                    </h3>
                  </div>
                  <div className="mb-1">
                    <span className="text-3xl font-bold text-gray-900 dark:text-white">
                      {tier.price}
                    </span>{' '}
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {tier.period}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-5">
                    {tier.tagline}
                  </p>
                  <ul className="space-y-2.5 flex-1">
                    {tier.features.map((f) => (
                      <li key={f.label} className="flex items-start gap-2 text-sm">
                        {f.included ? (
                          <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                        ) : (
                          <X className="w-4 h-4 text-gray-300 dark:text-gray-600 flex-shrink-0 mt-0.5" />
                        )}
                        <span
                          className={
                            f.included
                              ? 'text-gray-700 dark:text-gray-300'
                              : 'text-gray-400 dark:text-gray-600'
                          }
                        >
                          {f.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => handleCta(tier.id)}
                    disabled={isCurrent}
                    className={`mt-6 w-full py-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:cursor-not-allowed ${
                      isCurrent
                        ? 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                        : tier.highlight
                          ? 'bg-blue-600 hover:bg-blue-700 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200'
                    }`}
                  >
                    {isCurrent ? (
                      <>
                        <Check className="w-4 h-4" />
                        Current plan
                      </>
                    ) : (
                      tier.cta
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex items-center gap-2 justify-center text-xs text-gray-400 dark:text-gray-500">
            <Loader2 className="w-3 h-3 animate-spin" />
            Online payments are coming soon — early supporters lock in founding pricing.
          </div>
        </div>
      </div>
    </div>
  );
}
