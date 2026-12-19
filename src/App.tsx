import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { Loader2 } from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { FormulaLibrary } from './components/FormulaLibrary';
import { LearningTrackModal } from './components/LearningTrackModal';
import { Navbar } from './components/Navbar';
import { PortfolioProfile } from './components/PortfolioProfile';
import { PracticeWorkspace } from './components/PracticeWorkspace';
import { PromoFooter } from './components/PromoFooter';
import { RoadmapDashboard } from './components/RoadmapDashboard';
import { WelcomeAuth } from './components/WelcomeAuth';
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
  fetchUserLearningTrack,
  fetchUserProfileData,
  fetchUserProgressFromSupabase,
  saveCompletedExerciseToSupabase,
  saveUserLearningTrack,
} from './services/supabaseData';
import {
  AppScreen,
  CurriculumModule,
  FormulaCardItem,
  LearningTrack,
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

export default function App() {
  const [activeScreen, setActiveScreen] = useState<AppScreen>('roadmap');
  const [activeModuleId, setActiveModuleId] = useState<string>('m1-w1');
  const [activeExerciseId, setActiveExerciseId] = useState<string>('ex-w1-1');
  const [progress, setProgress] = useState<UserProgress>(EMPTY_PROGRESS);

  const [modules, setModules] = useState<CurriculumModule[]>(CURRICULUM_MODULES);
  const [exercises, setExercises] =
    useState<Record<string, PracticeExercise>>(PRACTICE_EXERCISES);
  const [formulas, setFormulas] = useState<FormulaCardItem[]>(FORMULA_LIBRARY);

  const [user, setUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [profileFullName, setProfileFullName] = useState<string | null>(null);
  const [learningTrack, setLearningTrack] = useState<LearningTrack | null>(null);
  const [trackChecked, setTrackChecked] = useState(false);
  const [trackModalOpen, setTrackModalOpen] = useState(false);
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
        setProgress(EMPTY_PROGRESS);
        setAvatarUrl(null);
        setProfileFullName(null);
        setLearningTrack(null);
        setTrackChecked(false);
        setTrackModalOpen(false);
        setActiveScreen('roadmap');
        return;
      }

      setProgress(EMPTY_PROGRESS);
      setTrackChecked(false);

      const [remote, profile, track] = await Promise.all([
        fetchUserProgressFromSupabase(currentUser.id),
        fetchUserProfileData(currentUser.id),
        fetchUserLearningTrack(currentUser.id),
      ]);

      if (!mounted) return;

      setAvatarUrl(profile.avatarUrl);
      setProfileFullName(profile.fullName);
      setLearningTrack(track);
      setTrackChecked(true);
      if (!track) {
        setTrackModalOpen(true);
      }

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

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        const sessionUser = data.session?.user ?? null;
        setUser(sessionUser);
        setAuthChecked(true);
        syncUserRemoteState(sessionUser);
      })
      .catch(() => {
        if (!mounted) return;
        setAuthChecked(true);
      });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!mounted) return;
        const sessionUser = session?.user ?? null;
        setUser(sessionUser);
        setAuthChecked(true);
        if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
          setActiveScreen('roadmap');
        }
        syncUserRemoteState(sessionUser);
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleOpenExercise = (exerciseId: string, moduleId?: string) => {
    if (!user) return;
    const resolvedModule =
      (moduleId ? modules.find((m) => m.id === moduleId) : undefined) ??
      modules.find((m) => m.exerciseIds.includes(exerciseId)) ??
      modules.find((m) => m.id === exercises[exerciseId]?.moduleId) ??
      modules.find((m) => m.exerciseIds.length > 0);
    if (resolvedModule) {
      setActiveModuleId(resolvedModule.id);
    }
    setActiveExerciseId(exerciseId);
    setActiveScreen('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (screen: AppScreen) => {
    if (!user) return;
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProgress(EMPTY_PROGRESS);
    setAvatarUrl(null);
    setProfileFullName(null);
    setLearningTrack(null);
    setTrackChecked(false);
    setTrackModalOpen(false);
    setActiveScreen('roadmap');
  };

  const handleSelectLearningTrack = (track: LearningTrack) => {
    setLearningTrack(track);
    setTrackChecked(true);
    setTrackModalOpen(false);
    if (user) {
      void saveUserLearningTrack(user.id, track);
    }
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

  if (!authChecked) {
    return (
      <div className="bg-surface text-on-surface font-body min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-emerald-deep font-label text-sm font-semibold">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-primary" aria-hidden="true" />
          <span>Memuat ExcelMastery...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <WelcomeAuth
        onAuthSuccess={() => {
          setActiveScreen('roadmap');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  const userDisplayName =
    profileFullName ||
    (user.user_metadata?.full_name as string | undefined) ||
    (user.email ? user.email.split('@')[0] : 'Pengguna');

  return (
    <div className="bg-surface text-on-surface font-body min-h-screen flex flex-col">
      <Navbar
        activeScreen={activeScreen}
        onNavigate={handleNavigate}
        xp={progress.xp}
        streakDays={progress.streakDays}
        userEmail={user.email ?? null}
        userDisplayName={userDisplayName}
        avatarUrl={avatarUrl}
        onOpenAuth={() => setAuthModalOpen(true)}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 flex flex-col">
        {activeScreen === 'roadmap' && (
          <RoadmapDashboard
            modules={modules}
            exercises={exercises}
            progress={progress}
            isAuthenticated={true}
            userDisplayName={userDisplayName}
            learningTrack={learningTrack}
            onOpenTrackModal={() => setTrackModalOpen(true)}
            onOpenExercise={handleOpenExercise}
          />
        )}

        {activeScreen === 'practice' && (
          <PracticeWorkspace
            modules={modules}
            activeModuleId={activeModuleId}
            exercises={exercises}
            exerciseId={activeExerciseId}
            completedExerciseIds={progress.completedExerciseIds}
            userDisplayName={userDisplayName}
            learningTrack={learningTrack}
            onSelectLearningTrack={handleSelectLearningTrack}
            onSelectExercise={setActiveExerciseId}
            onNextWeek={(nextModuleId, firstExerciseId) =>
              handleOpenExercise(firstExerciseId, nextModuleId)
            }
            onBackToRoadmap={() => handleNavigate('roadmap')}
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
            modules={modules}
            progress={progress}
            userId={user.id}
            userDisplayName={userDisplayName}
            userEmail={user.email ?? null}
            avatarUrl={avatarUrl}
            learningTrack={learningTrack}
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

      <LearningTrackModal
        isOpen={trackChecked && trackModalOpen}
        currentTrack={learningTrack}
        canDismiss={Boolean(learningTrack)}
        onSelect={handleSelectLearningTrack}
        onClose={() => setTrackModalOpen(false)}
      />
    </div>
  );
}

