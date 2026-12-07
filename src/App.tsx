import { useState, useEffect, useRef } from 'react';
import { useAuth } from './hooks/useAuth';
import { usePokerSessions } from './hooks/usePokerSessions';
import { useDarkMode } from './hooks/useDarkMode';
import { AuthScreen } from './components/AuthScreen';
import { SessionForm } from './components/SessionForm';
import { Statistics } from './components/Statistics';
import { BankrollChart } from './components/BankrollChart';
import { HeatmapCalendar } from './components/HeatmapCalendar';
import { TournamentRadarChart } from './components/TournamentRadarChart';
import { TournamentStats } from './components/TournamentStats';
import { SiteDistribution } from './components/SiteDistribution';
import { SessionHistory } from './components/SessionHistory';
import { supabase } from './lib/supabase';
import { Moon, Sun, LogOut, User } from 'lucide-react';
import { LoadingScreen } from './components/LoadingScreen';
import { Footer } from './components/Footer';
import { LegalModal, type LegalSection } from './components/LegalModal';
import { useBankrollGoals } from './hooks/useBankrollGoals';
import { usePlan } from './hooks/usePlan';
import { PricingModal } from './components/PricingModal';
import { GoalsPanel } from './components/GoalsPanel';
import { GoalsSettingsModal } from './components/GoalsSettingsModal';
import { ProgressionPanel } from './components/ProgressionPanel';
import { BadgesPanel } from './components/BadgesPanel';
import { ChallengesPanel } from './components/ChallengesPanel';
import { CoachInsights } from './components/CoachInsights';

function App() {
  const { user, loading: authLoading } = useAuth();
  const { sessions, loading: sessionsLoading, addSession, deleteSession } = usePokerSessions(user);
  const { isDark, toggleDarkMode } = useDarkMode();
  const [menuOpen, setMenuOpen] = useState(false);
  const [legalSection, setLegalSection] = useState<LegalSection | null>(null);
  const [goalsOpen, setGoalsOpen] = useState(false);
  const { goals, loading: goalsLoading, saving, saveGoals } = useBankrollGoals(user);
  const { plan, isPro, loading: planLoading } = usePlan(user);
  const [pricingOpen, setPricingOpen] = useState(false);
  const openPricing = () => setPricingOpen(true);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [menuOpen]);

  if (authLoading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <AuthScreen isDark={isDark} toggleDarkMode={toggleDarkMode} onOpenPricing={openPricing} />;
  }

  if (sessionsLoading) {
    return <LoadingScreen message="Loading your poker sessions..." />;
  }

  const handleSignOut = async () => {
    setMenuOpen(false);
    await supabase.auth.signOut();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <button
        onClick={toggleDarkMode}
        className="fixed top-6 right-6 p-3 bg-white dark:bg-gray-800 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 z-40 border border-gray-200 dark:border-gray-700"
        title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {isDark ? (
          <Sun className="w-6 h-6 text-yellow-500" />
        ) : (
          <Moon className="w-6 h-6 text-gray-700" />
        )}
      </button>

      {!isPro && !planLoading && (
        <button
          onClick={openPricing}
          className="fixed top-20 right-6 z-40 flex items-center gap-1.5 px-3 py-2 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 text-white text-xs font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all"
          title="Upgrade to Pro"
        >
          <Crown className="w-4 h-4" />
          PRO
        </button>
      )}

      <div ref={menuRef} className="fixed top-6 right-20 z-40">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="p-3 bg-white dark:bg-gray-800 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 border border-gray-200 dark:border-gray-700"
          title="Account"
        >
          <User className="w-5 h-5 text-gray-700 dark:text-gray-300" />
        </button>
        {menuOpen && (
          <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {user.email}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 flex items-center gap-1">
                {isPro ? (
                  <>
                    <Crown className="w-3 h-3 text-amber-500" />
                    <span className="capitalize">{plan} member</span>
                  </>
                ) : (
                  'Free plan'
                )}
              </p>
            </div>
            {!isPro && (
              <button
                onClick={() => {
                  setMenuOpen(false);
                  openPricing();
                }}
                className="w-full px-4 py-3 text-left text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors flex items-center gap-2 font-medium"
              >
                <Crown className="w-4 h-4" />
                Upgrade to Pro
              </button>
            )}
            <button
              onClick={handleSignOut}
              className="w-full px-4 py-3 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        )}
      </div>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Poker Bankroll Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track your poker sessions, analyze your performance, and manage your bankroll
          </p>
        </header>

        <div className="space-y-6">
          <ProgressionPanel sessions={sessions} isPro={isPro} />

          {!goalsLoading && (
            <GoalsPanel
              sessions={sessions}
              goals={goals}
              onEdit={() => setGoalsOpen(true)}
            />
          )}

          <Statistics
            sessions={sessions}
            bankrollGoal={goals ? parseFloat(goals.target_bankroll.toString()) : 10000}
          />

          <BankrollChart
            sessions={sessions}
            bankrollGoal={goals ? parseFloat(goals.target_bankroll.toString()) : 10000}
          />

          <HeatmapCalendar sessions={sessions} isPro={isPro} onUpgrade={openPricing} />

          <TournamentRadarChart sessions={sessions} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TournamentStats sessions={sessions} />
            <SiteDistribution sessions={sessions} />
          </div>

          <CoachInsights sessions={sessions} isPro={isPro} onUpgrade={openPricing} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <BadgesPanel sessions={sessions} isPro={isPro} onUpgrade={openPricing} />
            <ChallengesPanel sessions={sessions} isPro={isPro} />
          </div>

          <SessionHistory sessions={sessions} onDelete={deleteSession} />
        </div>
      </div>

      <SessionForm onSubmit={addSession} />

      <Footer onOpenSection={setLegalSection} onOpenPricing={openPricing} />
      <LegalModal section={legalSection} onClose={() => setLegalSection(null)} />
      {goalsOpen && (
        <GoalsSettingsModal
          goals={goals}
          saving={saving}
          onSave={saveGoals}
          onClose={() => setGoalsOpen(false)}
        />
      )}
      {pricingOpen && (
        <PricingModal currentPlan={plan} onClose={() => setPricingOpen(false)} />
      )}
    </div>
  );
}

export default App;
