import {
  CURRICULUM_MODULES,
  FORMULA_LIBRARY,
  PRACTICE_EXERCISES,
} from '../data/curriculum';
import {
  isValidLearningTrack,
  loadLocalLearningTrack,
  saveLocalLearningTrack,
} from '../data/learningTracks';
import { supabase } from '../lib/supabase';
import {
  CurriculumModule,
  FormulaCardItem,
  FormulaCategory,
  GridCell,
  LearningTrack,
  ModuleStatus,
  MonthId,
  PracticeExercise,
} from '../types/excel';

type RawRow = Record<string, unknown>;

function normalizeMonthId(raw: RawRow): MonthId {
  const val = String(raw.month_id ?? raw.monthId ?? raw.month ?? 'month-1')
    .toLowerCase()
    .trim();
  if (val === '2' || val === 'month-2' || val.includes('2')) return 'month-2';
  if (val === '3' || val === 'month-3' || val.includes('3')) return 'month-3';
  return 'month-1';
}

function normalizeStatus(raw: RawRow): ModuleStatus {
  const val = String(raw.status ?? 'locked')
    .toLowerCase()
    .trim();
  if (val === 'completed') return 'completed';
  if (val === 'in_progress' || val === 'in-progress' || val === 'active') {
    return 'in_progress';
  }
  return 'locked';
}

function normalizeCategory(
  rawCat: unknown
): Exclude<FormulaCategory, 'All'> {
  const val = String(rawCat ?? 'Dasar').trim();
  const valid: Exclude<FormulaCategory, 'All'>[] = [
    'Dasar',
    'Logika',
    'Lookup',
    'Teks',
    'Dynamic Arrays',
  ];
  const matched = valid.find((c) => c.toLowerCase() === val.toLowerCase());
  return matched ?? 'Dasar';
}

export async function fetchModulesWithFallback(): Promise<{
  modules: CurriculumModule[];
  fromSupabase: boolean;
}> {
  try {
    const { data, error } = await supabase.from('modules').select('*');
    if (error || !data || data.length === 0) {
      return { modules: CURRICULUM_MODULES, fromSupabase: false };
    }

    const mapped: CurriculumModule[] = (data as RawRow[]).map((row, idx) => {
      const id = String(row.id ?? row.slug ?? `module-${idx + 1}`);
      const fallback = CURRICULUM_MODULES.find((m) => m.id === id);

      const weekNum =
        typeof row.week_number === 'number'
          ? row.week_number
          : typeof row.week === 'number'
            ? row.week
            : undefined;

      const rawExerciseIds = Array.isArray(row.exercise_ids)
        ? row.exercise_ids.map(String)
        : Array.isArray(row.exerciseIds)
          ? row.exerciseIds.map(String)
          : [];

      // Keep canonical per-week exercise alignment for built-in modules
      // so stale Supabase rows never mix exercises from other weeks/months.
      const exerciseIds = fallback
        ? fallback.exerciseIds
        : rawExerciseIds;

      return {
        id,
        monthId: fallback ? fallback.monthId : normalizeMonthId(row),
        weekLabel: fallback
          ? fallback.weekLabel
          : String(
              row.week_label ??
                row.weekLabel ??
                (weekNum ? `Week ${weekNum}` : `Week ${idx + 1}`)
            ),
        title: String(row.title ?? fallback?.title ?? 'Modul Excel'),
        description: String(
          fallback?.description ?? row.description ?? ''
        ),
        totalLessons: fallback
          ? fallback.totalLessons
          : Number(row.total_lessons ?? row.totalLessons ?? 6),
        baseCompletedLessons: Number(
          row.completed_lessons ??
            row.base_completed_lessons ??
            row.baseCompletedLessons ??
            fallback?.baseCompletedLessons ??
            0
        ),
        status: row.status ? normalizeStatus(row) : fallback?.status ?? 'locked',
        exerciseIds,
      };
    });

    // Guarantee stable module order matching canonical roadmap if built-in IDs exist
    const orderMap = new Map(CURRICULUM_MODULES.map((m, i) => [m.id, i]));
    mapped.sort((a, b) => {
      const aOrder = orderMap.get(a.id) ?? 999;
      const bOrder = orderMap.get(b.id) ?? 999;
      return aOrder - bOrder;
    });

    // Ensure every built-in module is present even if Supabase only has a subset
    const existingIds = new Set(mapped.map((m) => m.id));
    for (const fallbackMod of CURRICULUM_MODULES) {
      if (!existingIds.has(fallbackMod.id)) {
        mapped.push(fallbackMod);
      }
    }
    mapped.sort((a, b) => {
      const aOrder = orderMap.get(a.id) ?? 999;
      const bOrder = orderMap.get(b.id) ?? 999;
      return aOrder - bOrder;
    });

    return { modules: mapped, fromSupabase: true };
  } catch {
    return { modules: CURRICULUM_MODULES, fromSupabase: false };
  }
}

export async function fetchExercisesWithFallback(): Promise<{
  exercises: Record<string, PracticeExercise>;
  fromSupabase: boolean;
}> {
  try {
    const { data, error } = await supabase.from('exercises').select('*');
    if (error || !data || data.length === 0) {
      return { exercises: PRACTICE_EXERCISES, fromSupabase: false };
    }

    const merged: Record<string, PracticeExercise> = { ...PRACTICE_EXERCISES };
    const rows = data as RawRow[];

    rows.forEach((row, idx) => {
      const id = String(row.id ?? row.slug ?? `ex-${idx + 1}`);
      const fallback = PRACTICE_EXERCISES[id];

      const rawGrid = (row.grid_data ?? row.grid) as
        | Record<string, GridCell>
        | undefined;
      const grid: Record<string, GridCell> =
        fallback
          ? fallback.grid
          : rawGrid && typeof rawGrid === 'object'
            ? rawGrid
            : PRACTICE_EXERCISES['ex-w1-1'].grid;

      const highlightTokens = Array.isArray(row.highlight_tokens)
        ? row.highlight_tokens.map(String)
        : Array.isArray(row.highlightTokens)
          ? row.highlightTokens.map(String)
          : fallback?.highlightTokens ?? ['F2'];

      merged[id] = {
        id,
        moduleId: fallback
          ? fallback.moduleId
          : String(row.module_id ?? row.moduleId ?? 'm1-w1'),
        monthLabel: fallback
          ? fallback.monthLabel
          : String(row.month_label ?? row.monthLabel ?? 'Month 1: Dasar'),
        weekLabel: fallback
          ? fallback.weekLabel
          : String(row.week_label ?? row.weekLabel ?? 'Week 1'),
        lessonLabel: fallback
          ? fallback.lessonLabel
          : String(
              row.lesson_label ??
                row.lessonLabel ??
                row.formula_name ??
                `Latihan ${idx + 1}`
            ),
        shortLabel: fallback?.shortLabel,
        lessonIndex: fallback
          ? fallback.lessonIndex
          : Number(row.lesson_index ?? row.lessonIndex ?? idx + 1),
        totalInSet: fallback
          ? fallback.totalInSet
          : Number(row.total_in_set ?? row.totalInSet ?? rows.length),
        title: String(fallback?.title ?? row.title ?? 'Latihan Excel'),
        instruction: String(
          fallback?.instruction ?? row.instruction ?? ''
        ),
        highlightTokens: fallback ? fallback.highlightTokens : highlightTokens,
        targetCell: String(
          fallback?.targetCell ?? row.target_cell ?? row.targetCell ?? 'F2'
        ),
        expectedOutputDisplay: String(
          fallback?.expectedOutputDisplay ??
            row.expected_output_display ??
            row.expected_output ??
            row.expectedOutputDisplay ??
            ''
        ),
        expectedNumericValue:
          fallback?.expectedNumericValue !== undefined
            ? fallback.expectedNumericValue
            : row.expected_numeric_value !== undefined &&
                row.expected_numeric_value !== null
              ? Number(row.expected_numeric_value)
              : undefined,
        expectedTextValue:
          fallback?.expectedTextValue !== undefined
            ? fallback.expectedTextValue
            : row.expected_text_value !== undefined &&
                row.expected_text_value !== null
              ? String(row.expected_text_value)
              : undefined,
        hintExplanation: String(
          fallback?.hintExplanation ??
            row.hint_explanation ??
            row.hintExplanation ??
            'Gunakan rumus Excel sesuai instruksi:'
        ),
        hintFormula: String(
          fallback?.hintFormula ?? row.hint_formula ?? row.hintFormula ?? ''
        ),
        initialFormula: fallback
          ? fallback.initialFormula
          : String(row.initial_formula ?? row.initialFormula ?? ''),
        defaultSolved: fallback
          ? fallback.defaultSolved
          : Boolean(row.default_solved ?? false),
        successTitle: String(
          fallback?.successTitle ??
            row.success_title ??
            row.successTitle ??
            'Tepat sekali! Rumus Anda benar'
        ),
        successDetail: String(
          fallback?.successDetail ??
            row.success_detail ??
            row.successDetail ??
            'Hasil perhitungan sesuai dengan expected output.'
        ),
        errorDetail: String(
          fallback?.errorDetail ??
            row.error_detail ??
            row.errorDetail ??
            'Periksa kembali referensi sel dan sintaks rumus Anda.'
        ),
        xpReward: Number(
          fallback?.xpReward ?? row.xp_reward ?? row.xpReward ?? 50
        ),
        formatAsNumber:
          fallback?.formatAsNumber !== undefined
            ? fallback.formatAsNumber
            : row.format_as_number !== undefined
              ? Boolean(row.format_as_number)
              : true,
        grid,
        prevExerciseId: fallback
          ? fallback.prevExerciseId
          : (row.prev_exercise_id as string | undefined),
        nextExerciseId: fallback
          ? fallback.nextExerciseId
          : (row.next_exercise_id as string | undefined),
        segmentTag: fallback?.segmentTag,
        recommendedTracks: fallback?.recommendedTracks,
      };
    });

    return { exercises: merged, fromSupabase: true };
  } catch {
    return { exercises: PRACTICE_EXERCISES, fromSupabase: false };
  }
}

export async function fetchFormulasWithFallback(): Promise<{
  formulas: FormulaCardItem[];
  fromSupabase: boolean;
}> {
  try {
    const { data, error } = await supabase.from('formula_library').select('*');
    if (error || !data || data.length === 0) {
      return { formulas: FORMULA_LIBRARY, fromSupabase: false };
    }

    const mapped: FormulaCardItem[] = (data as RawRow[]).map((row, idx) => {
      const id = String(row.id ?? row.slug ?? `formula-${idx + 1}`);
      const name = String(row.name ?? row.title ?? 'FORMULA');
      const fallback = FORMULA_LIBRARY.find(
        (f) => f.id === id || f.name.toLowerCase() === name.toLowerCase()
      );

      return {
        id,
        name,
        category: normalizeCategory(row.category ?? fallback?.category),
        description: String(row.description ?? fallback?.description ?? ''),
        syntax: String(row.syntax ?? fallback?.syntax ?? ''),
        exerciseId: String(
          row.exercise_id ??
            row.exerciseId ??
            fallback?.exerciseId ??
            'ex-w2-4'
        ),
      };
    });

    return { formulas: mapped, fromSupabase: true };
  } catch {
    return { formulas: FORMULA_LIBRARY, fromSupabase: false };
  }
}

export interface RemoteProgressSnapshot {
  completedExerciseIds: string[];
  earnedXp: number;
  todayXp: number;
  streakDays: number;
}

function getLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function calculateStreakDays(activeDateKeys: Set<string>, hasAnyCompleted: boolean): number {
  if (activeDateKeys.size === 0) {
    return hasAnyCompleted ? 1 : 0;
  }

  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  const todayKey = getLocalDateKey(cursor);
  if (!activeDateKeys.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!activeDateKeys.has(getLocalDateKey(cursor))) {
      return 1;
    }
  }

  let streak = 0;
  while (activeDateKeys.has(getLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export async function fetchUserProgressFromSupabase(
  userId: string
): Promise<RemoteProgressSnapshot | null> {
  try {
    const { data, error } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', userId);

    if (error || !data) return null;

    const completedSet = new Set<string>();
    const xpByExercise = new Map<string, number>();
    const activeDates = new Set<string>();
    const todayKey = getLocalDateKey(new Date());
    let todayXp = 0;
    let legacyTotalXp = 0;

    for (const row of data as RawRow[]) {
      const isDone = row.completed !== false;
      if (row.exercise_id && isDone) {
        const exId = String(row.exercise_id);
        completedSet.add(exId);

        const rowXp = typeof row.xp_earned === 'number' ? row.xp_earned : 0;
        const prevXp = xpByExercise.get(exId) ?? 0;
        if (rowXp > prevXp) {
          xpByExercise.set(exId, rowXp);
        }

        if (typeof row.completed_at === 'string') {
          const parsed = new Date(row.completed_at);
          if (!Number.isNaN(parsed.getTime())) {
            const dateKey = getLocalDateKey(parsed);
            activeDates.add(dateKey);
            if (dateKey === todayKey && rowXp > prevXp) {
              todayXp += rowXp - prevXp;
            }
          }
        }
      }

      if (Array.isArray(row.completed_exercise_ids)) {
        for (const id of row.completed_exercise_ids) {
          completedSet.add(String(id));
        }
      }

      if (typeof row.xp === 'number') {
        legacyTotalXp = Math.max(legacyTotalXp, row.xp);
      }
    }

    let summedXp = 0;
    for (const val of xpByExercise.values()) {
      summedXp += val;
    }

    const earnedXp = Math.max(summedXp, legacyTotalXp);
    const streakDays = calculateStreakDays(activeDates, completedSet.size > 0);

    return {
      completedExerciseIds: Array.from(completedSet),
      earnedXp,
      todayXp,
      streakDays,
    };
  } catch {
    return null;
  }
}

export async function saveCompletedExerciseToSupabase(
  userId: string,
  exerciseId: string,
  xpEarned: number,
  formulaSubmitted: string
): Promise<boolean> {
  try {
    const payload = {
      user_id: userId,
      exercise_id: exerciseId,
      completed: true,
      xp_earned: xpEarned,
      formula_submitted: formulaSubmitted,
      completed_at: new Date().toISOString(),
    };

    const { error: upsertError } = await supabase
      .from('user_progress')
      .upsert(payload, { onConflict: 'user_id,exercise_id' });

    if (!upsertError) return true;

    // Fallback if table has no composite unique constraint on (user_id, exercise_id)
    const { data: existing } = await supabase
      .from('user_progress')
      .select('id')
      .eq('user_id', userId)
      .eq('exercise_id', exerciseId)
      .maybeSingle();

    if (existing?.id) {
      const { error: updateErr } = await supabase
        .from('user_progress')
        .update({
          completed: true,
          xp_earned: xpEarned,
          formula_submitted: formulaSubmitted,
          completed_at: new Date().toISOString(),
        })
        .eq('id', existing.id);
      return !updateErr;
    }

    const { error: insertErr } = await supabase
      .from('user_progress')
      .insert(payload);
    return !insertErr;
  } catch {
    return false;
  }
}

export interface UserProfileRecord {
  avatarUrl: string | null;
  fullName: string | null;
}

export function isSafeHttpUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function fetchUserProfileData(
  userId: string
): Promise<UserProfileRecord> {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('avatar_url, full_name')
      .eq('id', userId)
      .maybeSingle();

    if (!error && data) {
      const url = typeof data.avatar_url === 'string' ? data.avatar_url : null;
      const name = typeof data.full_name === 'string' ? data.full_name : null;
      return {
        avatarUrl: isSafeHttpUrl(url) ? url : null,
        fullName: name,
      };
    }

    // Fallback if profiles table keys by user_id
    const { data: altData, error: altError } = await supabase
      .from('profiles')
      .select('avatar_url, full_name')
      .eq('user_id', userId)
      .maybeSingle();

    if (!altError && altData) {
      const url =
        typeof altData.avatar_url === 'string' ? altData.avatar_url : null;
      const name =
        typeof altData.full_name === 'string' ? altData.full_name : null;
      return {
        avatarUrl: isSafeHttpUrl(url) ? url : null,
        fullName: name,
      };
    }

    return { avatarUrl: null, fullName: null };
  } catch {
    return { avatarUrl: null, fullName: null };
  }
}

const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_IMAGE_EXT = new Set(['jpg', 'jpeg', 'png', 'webp']);
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

export interface AvatarUploadResult {
  success: boolean;
  avatarUrl?: string;
  errorMessage?: string;
}

export async function uploadProfileAvatar(
  userId: string,
  file: File
): Promise<AvatarUploadResult> {
  const rawExt = file.name.split('.').pop()?.toLowerCase() ?? '';
  const mimeOk = ALLOWED_IMAGE_MIME.has(file.type.toLowerCase());
  const extOk = ALLOWED_IMAGE_EXT.has(rawExt);

  if (!mimeOk && !extOk) {
    return {
      success: false,
      errorMessage:
        'Format file tidak didukung. Pilih gambar JPG, JPEG, PNG, atau WEBP.',
    };
  }

  if (file.size > MAX_AVATAR_BYTES) {
    return {
      success: false,
      errorMessage: 'Ukuran gambar maksimal 2MB. Silakan pilih file yang lebih kecil.',
    };
  }

  const ext = extOk
    ? rawExt
    : file.type === 'image/png'
      ? 'png'
      : file.type === 'image/webp'
        ? 'webp'
        : 'jpg';
  const filePath = `${userId}/avatar.${ext}`;

  try {
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, {
        upsert: true,
        contentType: file.type || `image/${ext === 'jpg' ? 'jpeg' : ext}`,
      });

    if (uploadError) {
      return {
        success: false,
        errorMessage: `Gagal mengunggah gambar: ${uploadError.message}`,
      };
    }

    const { data: urlData } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    if (!urlData?.publicUrl || !isSafeHttpUrl(urlData.publicUrl)) {
      return {
        success: false,
        errorMessage: 'Gagal mendapatkan URL publik foto profil dari penyimpanan.',
      };
    }

    const freshUrl = `${urlData.publicUrl}?t=${Date.now()}`;

    // Save avatar_url to profiles table (try id first, fallback to user_id)
    const { error: upsertByIdError } = await supabase
      .from('profiles')
      .upsert(
        {
          id: userId,
          avatar_url: freshUrl,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );

    if (upsertByIdError) {
      const { error: updateByIdError } = await supabase
        .from('profiles')
        .update({ avatar_url: freshUrl })
        .eq('id', userId);

      if (updateByIdError) {
        const { error: upsertByUserIdError } = await supabase
          .from('profiles')
          .upsert(
            {
              user_id: userId,
              avatar_url: freshUrl,
            },
            { onConflict: 'user_id' }
          );

        if (upsertByUserIdError) {
          return {
            success: false,
            errorMessage: `Foto terunggah, namun gagal menyimpan ke tabel profiles: ${upsertByUserIdError.message}`,
          };
        }
      }
    }

    return {
      success: true,
      avatarUrl: freshUrl,
    };
  } catch {
    return {
      success: false,
      errorMessage: 'Terjadi gangguan jaringan saat mengunggah foto profil.',
    };
  }
}

export interface AvatarDeleteResult {
  success: boolean;
  errorMessage?: string;
}

function extractStoragePathFromPublicUrl(
  publicUrl: string | null | undefined,
  userId: string
): string | null {
  if (!publicUrl) return null;
  try {
    const parsed = new URL(publicUrl);
    const marker = '/storage/v1/object/public/avatars/';
    const idx = parsed.pathname.indexOf(marker);
    if (idx !== -1) {
      const extracted = decodeURIComponent(
        parsed.pathname.slice(idx + marker.length)
      );
      if (extracted.startsWith(`${userId}/`)) {
        return extracted;
      }
    }
  } catch {
    // Ignore malformed URLs
  }
  return null;
}

export async function deleteProfileAvatar(
  userId: string,
  currentAvatarUrl?: string | null
): Promise<AvatarDeleteResult> {
  try {
    const pathsToRemove = new Set<string>();

    const extractedPath = extractStoragePathFromPublicUrl(
      currentAvatarUrl,
      userId
    );
    if (extractedPath) {
      pathsToRemove.add(extractedPath);
    }

    const { data: listedFiles } = await supabase.storage
      .from('avatars')
      .list(userId);
    if (Array.isArray(listedFiles)) {
      for (const item of listedFiles) {
        if (item.name) {
          pathsToRemove.add(`${userId}/${item.name}`);
        }
      }
    }

    if (pathsToRemove.size === 0) {
      for (const ext of ALLOWED_IMAGE_EXT) {
        pathsToRemove.add(`${userId}/avatar.${ext}`);
      }
    }

    if (pathsToRemove.size > 0) {
      const { error: removeError } = await supabase.storage
        .from('avatars')
        .remove(Array.from(pathsToRemove));

      if (removeError) {
        return {
          success: false,
          errorMessage: `Gagal menghapus file foto dari penyimpanan: ${removeError.message}`,
        };
      }
    }

    const { data: updatedById, error: updateByIdError } = await supabase
      .from('profiles')
      .update({ avatar_url: null })
      .eq('id', userId)
      .select('id');

    if (updateByIdError || !updatedById || updatedById.length === 0) {
      const { data: updatedByUserId, error: updateByUserIdError } =
        await supabase
          .from('profiles')
          .update({ avatar_url: null })
          .eq('user_id', userId)
          .select('user_id');

      const idMatched = !updateByIdError && Boolean(updatedById?.length);
      const userIdMatched =
        !updateByUserIdError && Boolean(updatedByUserId?.length);

      if (!idMatched && !userIdMatched && updateByIdError && updateByUserIdError) {
        return {
          success: false,
          errorMessage: `Foto terhapus, namun gagal memperbarui tabel profiles: ${updateByIdError.message}`,
        };
      }
    }

    return { success: true };
  } catch {
    return {
      success: false,
      errorMessage: 'Terjadi gangguan jaringan saat menghapus foto profil.',
    };
  }
}

// =========================================================================
// Learning Track Sync (Supabase profiles.learning_track + localStorage fallback)
// =========================================================================
export async function fetchUserLearningTrack(
  userId: string
): Promise<LearningTrack | null> {
  const local = loadLocalLearningTrack(userId);
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('learning_track')
      .eq('id', userId)
      .maybeSingle();

    if (!error && data && isValidLearningTrack(data.learning_track)) {
      saveLocalLearningTrack(userId, data.learning_track);
      return data.learning_track;
    }

    const { data: altData, error: altError } = await supabase
      .from('profiles')
      .select('learning_track')
      .eq('user_id', userId)
      .maybeSingle();

    if (!altError && altData && isValidLearningTrack(altData.learning_track)) {
      saveLocalLearningTrack(userId, altData.learning_track);
      return altData.learning_track;
    }
  } catch {
    // Graceful fallback when column learning_track does not exist in Supabase
  }
  return local;
}

export async function saveUserLearningTrack(
  userId: string,
  track: LearningTrack
): Promise<void> {
  saveLocalLearningTrack(userId, track);
  try {
    const { error } = await supabase
      .from('profiles')
      .update({ learning_track: track })
      .eq('id', userId);
    if (error) {
      await supabase
        .from('profiles')
        .update({ learning_track: track })
        .eq('user_id', userId);
    }
  } catch {
    // Gracefully stay saved in localStorage if column does not exist
  }
}


