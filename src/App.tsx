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

const STORAGE_KEY = 'excelmastery_id_progress_v1';

const DEFAULT_PROGRESS: UserProgress = {
  xp: 2450,
  todayXp: 150,
  streakDays: 14,
  completedExerciseIds: ['ex-w1-1'],
  totalAttempts: 17,
  correctAttempts: 16,
};

function loadProgress(): UserProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      xp: typeof parsed.xp === 'number' ? parsed.xp : DEFAULT_PROGRESS.xp,
      todayXp:
        typeof parsed.todayXp === 'number'
          ? parsed.todayXp
          : DEFAULT_PROGRESS.todayXp,
      streakDays:
        typeof parsed.streakDays === 'number'
          ? parsed.streakDays
          : DEFAULT_PROGRESS.streakDays,
      completedExerciseIds: Array.isArray(parsed.completedExerciseIds)
        ? parsed.completedExerciseIds
        : DEFAULT_PROGRESS.completedExerciseIds,
      totalAttempts:
        typeof parsed.totalAttempts === 'number'
          ? parsed.totalAttempts
          : DEFAULT_PROGRESS.totalAttempts,
      correctAttempts:
        typeof parsed.correctAttempts === 'number'
          ? parsed.correctAttempts
          : DEFAULT_PROGRESS.correctAttempts,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [activeScreen, setActiveScreen] = useState<AppScreen>('roadmap');
  const [activeExerciseId, setActiveExerciseId] = useState<string>('ex-w2-4');
  const [progress, setProgress] = useState<UserProgress>(loadProgress);

  const [modules, setModules] = useState<CurriculumModule[]>(CURRICULUM_MODULES);
  const [exercises, setExercises] =
    useState<Record<string, PracticeExercise>>(PRACTICE_EXERCISES);
  const [formulas, setFormulas] = useState<FormulaCardItem[]>(FORMULA_LIBRARY);

  const [user, setUser] = useState<User | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [profileFullName, setProfileFullName] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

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
        setAvatarUrl(null);
        setProfileFullName(null);
        return;
      }

      const [remote, profile] = await Promise.all([
        fetchUserProgressFromSupabase(currentUser.id),
        fetchUserProfileData(currentUser.id),
      ]);

      if (!mounted) return;

      setAvatarUrl(profile.avatarUrl);
      setProfileFullName(profile.fullName);

      if (remote) {
        setProgress((prev) => {
          const mergedIds = Array.from(
            new Set([
              ...prev.completedExerciseIds,
              ...remote.completedExerciseIds,
            ])
          );
          const newlySyncedIds = remote.completedExerciseIds.filter(
            (id) => !prev.completedExerciseIds.includes(id)
          );
          const bonusXp =
            newlySyncedIds.length > 0
              ? Math.max(0, remote.earnedXp - (prev.xp - DEFAULT_PROGRESS.xp))
              : 0;
          return {
            ...prev,
            xp: prev.xp + bonusXp,
            completedExerciseIds: mergedIds,
          };
        });
      }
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

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [progress]);

  const handleOpenExercise = (exerciseId: string) => {
    setActiveExerciseId(exerciseId);
    setActiveScreen('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (screen: AppScreen) => {
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setAvatarUrl(null);
    setProfileFullName(null);
  };

  const handleExerciseAttempt = (
    exerciseId: string,
    isCorrect: boolean,
    xpReward: number,
    formulaSubmitted: string
  ) => {
    setProgress((prev) => {
      const alreadyCompleted = prev.completedExerciseIds.includes(exerciseId);
      const earnedXp = isCorrect && !alreadyCompleted ? xpReward : 0;
      const nextCompleted =
        isCorrect && !alreadyCompleted
          ? [...prev.completedExerciseIds, exerciseId]
          : prev.completedExerciseIds;

      return {
        ...prev,
        xp: prev.xp + earnedXp,
        todayXp: prev.todayXp + earnedXp,
        completedExerciseIds: nextCompleted,
        totalAttempts: prev.totalAttempts + 1,
        correctAttempts: prev.correctAttempts + (isCorrect ? 1 : 0),
      };
    });

    if (isCorrect && user) {
      saveCompletedExerciseToSupabase(
        user.id,
        exerciseId,
        xpReward,
        formulaSubmitted
      );
    }
  };

  const userDisplayName =
    profileFullName ||
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.email ? user.email.split('@')[0] : null);

  const navbarDisplayName = userDisplayName || 'Nadia Putri';

  return (
    <div className="bg-surface text-on-surface font-body min-h-screen flex flex-col">
      <Navbar
        activeScreen={activeScreen}
        onNavigate={handleNavigate}
        xp={progress.xp}
        streakDays={progress.streakDays}
        userEmail={user?.email ?? null}
        userDisplayName={navbarDisplayName}
        avatarUrl={avatarUrl}
        onOpenAuth={() => setAuthModalOpen(true)}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 flex flex-col">
        {activeScreen === 'roadmap' && (
          <RoadmapDashboard
            modules={modules}
            progress={progress}
            onOpenExercise={handleOpenExercise}
          />
        )}

        {activeScreen === 'practice' && (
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

        {activeScreen === 'profile' && (
          <PortfolioProfile
            progress={progress}
            userId={user?.id ?? null}
            userDisplayName={userDisplayName}
            userEmail={user?.email ?? null}
            avatarUrl={avatarUrl}
            onAvatarUpdated={setAvatarUrl}
            onGoToRoadmap={() => handleNavigate('roadmap')}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
        )}
      </main>

      <PromoFooter
        variant={activeScreen === 'profile' ? 'banner' : 'footer'}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}
