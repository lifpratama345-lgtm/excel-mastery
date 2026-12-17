import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { AuthModal } from './components/AuthModal';
import { FormulaLibrary } from './components/FormulaLibrary';
import { Navbar } from './components/Navbar';
import { PortfolioProfile } from './components/PortfolioProfile';
import { PracticeWorkspace } from './components/PracticeWorkspace';
import { PromoFooter } from './components/PromoFooter';
import { RoadmapDashboard } from './components/RoadmapDashboard';
import {
  CURRICULUM_MODULES,
  FORMULA_LIBRARY,
  PRACTICE_EXERCISES,
} from './data/curriculum';
import { supabase } from './lib/supabase';
import {
  fetchExercisesWithFallback,
  fetchFormulasWithFallback,
  fetchModulesWithFallback,
  fetchUserProfileData,
  fetchUserProgressFromSupabase,
  saveCompletedExerciseToSupabase,
} from './services/supabaseData';
import {
  AppScreen,
  CurriculumModule,
  FormulaCardItem,
  PracticeExercise,
  UserProgress,
} from './types/excel';

const EMPTY_PROGRESS: UserProgress = {
  xp: 0,
  todayXp: 0,
  streakDays: 0,
  completedExerciseIds: [],
  totalAttempts: 0,
  correctAttempts: 0,
};

const GUARD_AUTH_MESSAGE =
  'Silakan masuk atau daftar akun untuk mulai latihan dan menyimpan progresmu.';

function getAttemptsStorageKey(userId: string): string {
  return `excelmastery_id_attempts_v1_${userId}`;
}

function loadUserAttemptStats(userId: string): {
  totalAttempts: number;
  correctAttempts: number;
} {
  try {
    const raw = window.localStorage.getItem(getAttemptsStorageKey(userId));
    if (!raw) return { totalAttempts: 0, correctAttempts: 0 };
    const parsed = JSON.parse(raw) as {
      totalAttempts?: unknown;
      correctAttempts?: unknown;
    };
    return {
      totalAttempts:
        typeof parsed.totalAttempts === 'number' ? parsed.totalAttempts : 0,
      correctAttempts:
        typeof parsed.correctAttempts === 'number' ? parsed.correctAttempts : 0,
    };
  } catch {
    return { totalAttempts: 0, correctAttempts: 0 };
  }
}

function saveUserAttemptStats(
  userId: string,
  totalAttempts: number,
  correctAttempts: number
): void {
  try {
    window.localStorage.setItem(
      getAttemptsStorageKey(userId),
      JSON.stringify({ totalAttempts, correctAttempts })
    );
  } catch {
    // Ignore storage quota errors in restricted frames
  }
}

interface PendingDestination {
  screen: AppScreen;
  exerciseId?: string;
}

export default function App() {
  const [activeScreen, setActiveScreen] = useState<AppScreen>('roadmap');
  const [activeExerciseId, setActiveExerciseId] = useState<string>('ex-w2-4');
  const [progress, setProgress] = useState<UserProgress>(EMPTY_PROGRESS);

  const [modules, setModules] = useState<CurriculumModule[]>(CURRICULUM_MODULES);
  const [exercises, setExercises] =
    useState<Record<string, PracticeExercise>>(PRACTICE_EXERCISES);
  const [formulas, setFormulas] = useState<FormulaCardItem[]>(FORMULA_LIBRARY);

  const [user, setUser] = useState<User | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [profileFullName, setProfileFullName] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authPromptMessage, setAuthPromptMessage] = useState<string | null>(
    null
  );
  const [pendingDestination, setPendingDestination] =
    useState<PendingDestination | null>(null);

  // Load curriculum modules, exercises, and formula library from Supabase (with automatic fallback)
  useEffect(() => {
    let active = true;
    async function loadSupabaseContent() {
      const [modRes, exRes, formRes] = await Promise.all([
        fetchModulesWithFallback(),
        fetchExercisesWithFallback(),
        fetchFormulasWithFallback(),
      ]);
      if (!active) return;
      setModules(modRes.modules);
      setExercises(exRes.exercises);
      setFormulas(formRes.formulas);
    }
    loadSupabaseContent();
    return () => {
      active = false;
    };
  }, []);

  // Sync Supabase Auth session, user profile avatar, & remote user_progress
  useEffect(() => {
    let mounted = true;

    const syncUserRemoteState = async (currentUser: User | null) => {
      if (!currentUser) {
        setProgress(EMPTY_PROGRESS);
        setAvatarUrl(null);
        setProfileFullName(null);
        setActiveScreen((prev) =>
          prev === 'practice' || prev === 'profile' ? 'roadmap' : prev
        );
        return;
      }

      setProgress(EMPTY_PROGRESS);

      const [remote, profile] = await Promise.all([
        fetchUserProgressFromSupabase(currentUser.id),
        fetchUserProfileData(currentUser.id),
      ]);

      if (!mounted) return;

      setAvatarUrl(profile.avatarUrl);
      setProfileFullName(profile.fullName);

      const completedIds = remote?.completedExerciseIds ?? [];
      const savedAttempts = loadUserAttemptStats(currentUser.id);
      const totalAttempts = Math.max(
        savedAttempts.totalAttempts,
        completedIds.length
      );
      const correctAttempts = Math.max(
        savedAttempts.correctAttempts,
        completedIds.length
      );

      setProgress({
        xp: remote?.earnedXp ?? 0,
        todayXp: remote?.todayXp ?? 0,
        streakDays: remote?.streakDays ?? 0,
        completedExerciseIds: completedIds,
        totalAttempts,
        correctAttempts,
      });
    };

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      syncUserRemoteState(sessionUser);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!mounted) return;
        const sessionUser = session?.user ?? null;
        setUser(sessionUser);
        syncUserRemoteState(sessionUser);
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const openProtectedAuthModal = (destination: PendingDestination) => {
    setPendingDestination(destination);
    setAuthPromptMessage(GUARD_AUTH_MESSAGE);
    setAuthModalOpen(true);
  };

  const handleOpenLoginModal = () => {
    setPendingDestination(null);
    setAuthPromptMessage(null);
    setAuthModalOpen(true);
  };

  const handleCloseAuthModal = () => {
    setAuthModalOpen(false);
    setAuthPromptMessage(null);
    setPendingDestination(null);
  };

  const handleAuthSuccess = () => {
    setAuthPromptMessage(null);
    if (pendingDestination) {
      if (pendingDestination.exerciseId) {
        setActiveExerciseId(pendingDestination.exerciseId);
      }
      setActiveScreen(pendingDestination.screen);
      setPendingDestination(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenExercise = (exerciseId: string) => {
    if (!user) {
      openProtectedAuthModal({ screen: 'practice', exerciseId });
      return;
    }
    setActiveExerciseId(exerciseId);
    setActiveScreen('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (screen: AppScreen) => {
    if ((screen === 'practice' || screen === 'profile') && !user) {
      openProtectedAuthModal({ screen });
      return;
    }
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProgress(EMPTY_PROGRESS);
    setAvatarUrl(null);
    setProfileFullName(null);
    setActiveScreen((prev) =>
      prev === 'practice' || prev === 'profile' ? 'roadmap' : prev
    );
  };

  const handleExerciseAttempt = (
    exerciseId: string,
    isCorrect: boolean,
    xpReward: number,
    formulaSubmitted: string
  ) => {
    if (!user) return;

    setProgress((prev) => {
      const alreadyCompleted = prev.completedExerciseIds.includes(exerciseId);
      const earnedXp = isCorrect && !alreadyCompleted ? xpReward : 0;
      const nextCompleted =
        isCorrect && !alreadyCompleted
          ? [...prev.completedExerciseIds, exerciseId]
          : prev.completedExerciseIds;
      const nextTotalAttempts = prev.totalAttempts + 1;
      const nextCorrectAttempts = prev.correctAttempts + (isCorrect ? 1 : 0);

      saveUserAttemptStats(user.id, nextTotalAttempts, nextCorrectAttempts);

      return {
        ...prev,
        xp: prev.xp + earnedXp,
        todayXp: prev.todayXp + earnedXp,
        streakDays:
          prev.streakDays === 0 && isCorrect ? 1 : prev.streakDays,
        completedExerciseIds: nextCompleted,
        totalAttempts: nextTotalAttempts,
        correctAttempts: nextCorrectAttempts,
      };
    });

    if (isCorrect) {
      saveCompletedExerciseToSupabase(
        user.id,
        exerciseId,
        xpReward,
        formulaSubmitted
      );
    }
  };

  const isAuthenticated = Boolean(user);

  const userDisplayName = user
    ? profileFullName ||
      (user.user_metadata?.full_name as string | undefined) ||
      (user.email ? user.email.split('@')[0] : 'Pengguna')
    : null;

  const navbarDisplayName = userDisplayName || 'Pengguna';

  return (
    <div className="bg-surface text-on-surface font-body min-h-screen flex flex-col">
      <Navbar
        activeScreen={activeScreen}
        onNavigate={handleNavigate}
        xp={isAuthenticated ? progress.xp : 0}
        streakDays={isAuthenticated ? progress.streakDays : 0}
        userEmail={user?.email ?? null}
        userDisplayName={navbarDisplayName}
        avatarUrl={isAuthenticated ? avatarUrl : null}
        onOpenAuth={handleOpenLoginModal}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 flex flex-col">
        {(activeScreen === 'roadmap' ||
          ((activeScreen === 'practice' || activeScreen === 'profile') &&
            !isAuthenticated)) && (
          <RoadmapDashboard
            modules={modules}
            progress={progress}
            isAuthenticated={isAuthenticated}
            onOpenExercise={handleOpenExercise}
          />
        )}

        {activeScreen === 'practice' && isAuthenticated && (
          <PracticeWorkspace
            exercises={exercises}
            exerciseId={activeExerciseId}
            completedExerciseIds={progress.completedExerciseIds}
            onSelectExercise={setActiveExerciseId}
            onExerciseAttempt={handleExerciseAttempt}
          />
        )}

        {activeScreen === 'formulas' && (
          <FormulaLibrary
            formulas={formulas}
            onTryFormula={handleOpenExercise}
          />
        )}

        {activeScreen === 'profile' && isAuthenticated && (
          <PortfolioProfile
            modules={modules}
            progress={progress}
            userId={user?.id ?? null}
            userDisplayName={userDisplayName}
            userEmail={user?.email ?? null}
            avatarUrl={avatarUrl}
            onAvatarUpdated={setAvatarUrl}
            onGoToRoadmap={() => handleNavigate('roadmap')}
            onOpenAuth={handleOpenLoginModal}
          />
        )}
      </main>

      <PromoFooter
        variant={activeScreen === 'profile' ? 'banner' : 'footer'}
      />

      <AuthModal
        isOpen={authModalOpen}
        promptMessage={authPromptMessage}
        onClose={handleCloseAuthModal}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}

