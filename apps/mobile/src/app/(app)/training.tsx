import { colors, spacing } from '@fittrack/design-tokens';
import { parseDecimalInput, parseIntegerInput, type FocusVolumeStrategy, type TrainingMuscleGroup, type Weekday } from '@fittrack/shared';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Image, Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ChoiceCard, InfoCard, Pill, PrimaryButton, Screen, sharedStyles } from '@/components/ui';
import { type ExercisePlan, useFitnessData } from '@/features/data/fitness-data-context';
import { getProgramName, getProgramOptions, useOnboarding } from '@/features/onboarding/onboarding-context';
import { getExerciseMedia } from '@/features/training/media';
import { generateWeeklyProgram, getCardioPlan, getExerciseRationale, getExerciseSubstitutions, getWeeklyMuscleVolumes, muscleLabel, type ExerciseSubstitution, type SubstitutionSort } from '@/features/training/program';
import { SubstitutionPanel } from '@/features/training/substitution-panel';

const weekdayKeys: Weekday[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
// Chi goi trong event handler (bam nut), k goi luc render.
const currentTimeMs = () => Date.now();

function formatTime(seconds: number) { const safe = Math.max(0, seconds); return `${Math.floor(safe / 60).toString().padStart(2, '0')}:${(safe % 60).toString().padStart(2, '0')}`; }
function restReason(seconds: number) { return seconds >= 120 ? 'Compound nặng: ưu tiên giữ chất lượng set.' : seconds >= 90 ? 'Compound/máy: đủ hồi phục mà không kéo dài buổi.' : seconds >= 60 ? 'Bài phụ/isolation: nghỉ ngắn hơn.' : 'Core hoặc bài nhẹ.'; }
function assessPace(secondsPerRep: number) {
  if (secondsPerRep < 0.75) return { tone: 'warning' as const, label: 'Rất nhanh', detail: 'Kiểm tra lại biên độ, độ nảy và việc timer có bắt đầu muộn không.' };
  if (secondsPerRep <= 4) return { tone: 'good' as const, label: 'Nhịp phổ biến', detail: 'Nằm trong vùng thường dùng; vẫn ưu tiên kiểm soát và kỹ thuật.' };
  if (secondsPerRep <= 8) return { tone: 'neutral' as const, label: 'Chậm có kiểm soát', detail: 'Vẫn nằm trong khoảng có bằng chứng tăng cơ tương đương.' };
  return { tone: 'warning' as const, label: 'Rất chậm', detail: 'Có thể timer đã tính cả lúc dừng/đặt tạ; >10 giây/rep có bằng chứng kém thuận lợi hơn.' };
}

const muscleChoices: { value: TrainingMuscleGroup; label: string }[] = [
  { value: 'chest', label: 'Ngực' }, { value: 'back', label: 'Lưng' }, { value: 'shoulders', label: 'Vai' },
  { value: 'biceps', label: 'Biceps' }, { value: 'triceps', label: 'Triceps' }, { value: 'quads', label: 'Đùi trước' },
  { value: 'hamstrings', label: 'Đùi sau' }, { value: 'glutes', label: 'Mông' }, { value: 'calves', label: 'Bắp chân' }, { value: 'core', label: 'Core' },
];
const focusStrategies: { value: FocusVolumeStrategy; title: string; description: string }[] = [
  { value: 'redistribute', title: 'Giữ nguyên thời gian', description: 'Chuyển một phần set từ nhóm khác sang nhóm ưu tiên.' },
  { value: 'extend', title: 'Tăng thời gian', description: 'Giữ volume nền và thêm set hoặc bài trực tiếp cho nhóm ưu tiên.' },
];
type SwapTarget =
  | { scope: 'plan'; workoutId: string; exerciseIndex: number; original: ExercisePlan }
  | { scope: 'active'; exerciseId: string; original: ExercisePlan };
function overrideKey(planSignature: string, workoutId: string, exerciseIndex: number) { return `${planSignature}:${workoutId}:${exerciseIndex}`; }

export default function TrainingScreen() {
  const router = useRouter();
  const { completedProfile, updateTrainingPreferences } = useOnboarding();
  const { workoutSessions, workoutExerciseOverrides, startWorkout, setWorkoutExerciseOverride, clearWorkoutExerciseOverride, substituteExercise, addExerciseSet, removeLastExerciseSet, finishWorkout, discardWorkout } = useFitnessData();
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
  const [selectedWorkoutId, setSelectedWorkoutId] = useState<string | null>(null);
  const [load, setLoad] = useState(''); const [reps, setReps] = useState('');
  const [restEndsAt, setRestEndsAt] = useState<number | null>(null); const [clockNow, setClockNow] = useState(0);
  const [setError, setSetError] = useState<string | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [activeSet, setActiveSet] = useState<{ exerciseId: string; startedAt: number } | null>(null);
  const [lastPace, setLastPace] = useState<{ exerciseId: string; secondsPerRep: number; label: string; detail: string; tone: 'good' | 'neutral' | 'warning' } | null>(null);
  const [swapTarget, setSwapTarget] = useState<SwapTarget | null>(null);
  const [substitutionSort, setSubstitutionSort] = useState<SubstitutionSort>('recommended');

  const activeSession = workoutSessions.find((session) => !session.completedAt) ?? null;
  const completedSessions = workoutSessions.filter((session) => session.completedAt);
  const planSignature = completedProfile
    ? [completedProfile.completedAt, completedProfile.selectedProgramId, completedProfile.availableDays.join('-'), completedProfile.sessionDurationMinutes, completedProfile.focusMuscleGroups.join('-'), completedProfile.focusVolumeStrategy, completedProfile.equipmentIds.join('-')].join('|')
    : 'no-profile';
  const generatedWeeklyProgram = useMemo(() => completedProfile ? generateWeeklyProgram(completedProfile) : [], [completedProfile]);
  const weeklyProgram = useMemo(() => generatedWeeklyProgram.map((workout) => ({
    ...workout,
    exercises: workout.exercises.map((exercise, exerciseIndex) => workoutExerciseOverrides[overrideKey(planSignature, workout.id, exerciseIndex)] ?? exercise),
  })), [generatedWeeklyProgram, planSignature, workoutExerciseOverrides]);
  const focusedMuscles = useMemo(() => completedProfile?.focusMuscleGroups ?? [], [completedProfile?.focusMuscleGroups]);
  const weeklyVolumes = useMemo(() => getWeeklyMuscleVolumes(weeklyProgram, completedProfile?.goal ?? 'maintenance', focusedMuscles).filter((item) => item.weightedSets > 0), [completedProfile?.goal, focusedMuscles, weeklyProgram]);
  const todayWeekday = weekdayKeys[new Date().getDay()];
  const selectedWorkout = weeklyProgram.find((workout) => workout.id === selectedWorkoutId)
    ?? weeklyProgram.find((workout) => workout.weekday === todayWeekday)
    ?? weeklyProgram[0];
  const selectedProgram = completedProfile ? getProgramOptions(completedProfile.availableDays.length).find((option) => option.id === completedProfile.selectedProgramId) : null;
  const currentExercise = activeSession ? activeSession.exercises.find((exercise) => exercise.id === selectedExerciseId) ?? activeSession.exercises[0] : null;
  const totalSets = activeSession?.exercises.reduce((sum, exercise) => sum + exercise.sets.length, 0) ?? 0;
  const plannedSets = activeSession?.exercises.reduce((sum, exercise) => sum + exercise.targetSets, 0) ?? 0;
  const completion = plannedSets ? Math.min(100, Math.round(totalSets / plannedSets * 100)) : 0;
  const volume = activeSession?.exercises.reduce((sum, exercise) => sum + exercise.sets.reduce((setSum, set) => setSum + set.loadKg * set.reps, 0), 0) ?? 0;
  const elapsedSeconds = activeSession && clockNow > 0 ? Math.floor((clockNow - new Date(activeSession.startedAt).getTime()) / 1000) : 0;
  const setElapsedSeconds = activeSet && clockNow > 0 ? Math.max(0, Math.floor((clockNow - activeSet.startedAt) / 1000)) : 0;
  // Tinh tu moc thoi gian thay vi tru dan moi giay: app vao nen roi quay lai van dung.
  const restRemaining = restEndsAt && clockNow > 0 ? Math.max(0, Math.ceil((restEndsAt - clockNow) / 1000)) : 0;
  const swapExcludedNames = (() => {
    if (!swapTarget) return [];
    if (swapTarget.scope === 'active') return activeSession?.exercises.filter((exercise) => exercise.id !== swapTarget.exerciseId).map((exercise) => exercise.name) ?? [];
    return weeklyProgram.find((workout) => workout.id === swapTarget.workoutId)?.exercises
      .filter((_, exerciseIndex) => exerciseIndex !== swapTarget.exerciseIndex).map((exercise) => exercise.name) ?? [];
  })();
  const substitutionOptions = completedProfile && swapTarget
    ? getExerciseSubstitutions(completedProfile, swapTarget.original, substitutionSort, swapExcludedNames)
    : [];

  useEffect(() => {
    if (!activeSession) return;
    const timer = setInterval(() => setClockNow(Date.now()), 1000); return () => clearInterval(timer);
  }, [activeSession]);

  const previousExercise = currentExercise ? completedSessions.flatMap((session) => session.exercises).find((exercise) => exercise.name === currentExercise.name) : null;
  const previousSet = currentExercise ? previousExercise?.sets[currentExercise.sets.length] ?? previousExercise?.sets.at(-1) : null;
  const parsedLoad = parseDecimalInput(load);
  const parsedReps = parseIntegerInput(reps);
  const inputError = (() => {
    if (parsedLoad === null || parsedLoad < 0 || parsedLoad > 2000) return 'Tải cần là số từ 0 đến 2000 kg (ví dụ 22,5).';
    if (parsedReps === null || parsedReps <= 0 || parsedReps > 1000) return 'Số reps cần là số nguyên lớn hơn 0.';
    return null;
  })();
  const startSet = () => {
    if (!currentExercise || currentExercise.sets.length >= currentExercise.targetSets || restRemaining > 0) return;
    setSetError(null); setRestEndsAt(null);
    setActiveSet({ exerciseId: currentExercise.id, startedAt: Date.now() }); setClockNow(Date.now());
  };
  const finishSet = () => {
    if (!activeSet) return;
    const exercise = activeSession?.exercises.find((item) => item.id === activeSet.exerciseId);
    if (!exercise) return;
    // Reps chi biet sau khi tap xong nen cho nhap/sua trong luc set dang chay, kiem tra o day.
    if (inputError || parsedLoad === null || parsedReps === null) { setSetError(inputError); return; }
    const now = currentTimeMs();
    const durationSeconds = Math.max(1, Math.round((now - activeSet.startedAt) / 1000)); const secondsPerRep = durationSeconds / parsedReps;
    addExerciseSet(exercise.id, parsedLoad, parsedReps, durationSeconds); setLastPace({ exerciseId: exercise.id, secondsPerRep, ...assessPace(secondsPerRep) }); setActiveSet(null); setReps(''); setSetError(null);
    setClockNow(now); setRestEndsAt(now + exercise.restSeconds * 1000);
  };
  const toggleFocusMuscle = (muscle: TrainingMuscleGroup) => {
    if (!completedProfile) return;
    const next = focusedMuscles.includes(muscle)
      ? focusedMuscles.filter((item) => item !== muscle)
      : focusedMuscles.length < 2 ? [...focusedMuscles, muscle] : focusedMuscles;
    setSwapTarget(null);
    updateTrainingPreferences({ focusMuscleGroups: next, focusVolumeStrategy: completedProfile.focusVolumeStrategy ?? 'redistribute' });
  };
  const setFocusStrategy = (focusVolumeStrategy: FocusVolumeStrategy) => {
    if (!completedProfile) return;
    setSwapTarget(null);
    updateTrainingPreferences({ focusMuscleGroups: focusedMuscles, focusVolumeStrategy });
  };
  const applySubstitution = (option: ExerciseSubstitution) => {
    if (!swapTarget) return;
    if (swapTarget.scope === 'plan') {
      setWorkoutExerciseOverride(overrideKey(planSignature, swapTarget.workoutId, swapTarget.exerciseIndex), option.exercise);
    } else {
      const exercise = activeSession?.exercises.find((item) => item.id === swapTarget.exerciseId);
      if (!exercise || exercise.sets.length > 0 || activeSet) return;
      substituteExercise(swapTarget.exerciseId, option.exercise);
      setLoad(''); setReps(''); setLastPace(null);
    }
    setSwapTarget(null);
  };
  const swapBlockedMessage = swapTarget?.scope === 'active'
    ? activeSet ? 'Hãy hoàn tất set đang thực hiện trước. Ứng dụng không đổi bài giữa một set.'
      : activeSession?.exercises.find((exercise) => exercise.id === swapTarget.exerciseId)?.sets.length
        ? 'Bài này đã có set được log nên không thể thay trong cùng snapshot. Hãy giữ bài để lịch sử tải và PR không bị gán sang bài khác.'
        : undefined
    : undefined;

  if (!activeSession) return <Screen>
    <View style={styles.heading}><Text style={sharedStyles.eyebrow}>LỊCH TẬP CẢ TUẦN</Text><Text style={sharedStyles.title}>{selectedProgram?.name ?? getProgramName(completedProfile?.selectedProgramId ?? '')}</Text><Text style={sharedStyles.subtitle}>{selectedProgram?.summary ?? 'Lịch cũ được giữ nguyên và hiển thị theo rule tuần mới.'} {completedProfile?.goal === 'muscle_gain' ? 'Bài được chọn để phân phối volume hypertrophy, không xoay ngẫu nhiên.' : completedProfile?.goal === 'fat_loss' ? 'Resistance training giữ vai trò bảo toàn khối nạc; cardio được ghép riêng theo sở thích.' : 'Ưu tiên tính đều đặn và phủ đủ nhóm cơ.'}</Text></View>
    {completedProfile ? <InfoCard style={styles.focusCard}><Text style={sharedStyles.sectionTitle}>Ưu tiên nhóm cơ</Text><Text style={sharedStyles.body}>Chọn tối đa 2 nhóm. Thay đổi này chỉ tác động lịch được sinh cho tương lai; buổi đang tập và lịch sử không bị viết lại.</Text><View style={sharedStyles.row}>{muscleChoices.map((item) => <Pill key={item.value} label={item.label} selected={focusedMuscles.includes(item.value)} onPress={() => toggleFocusMuscle(item.value)}/>)}</View>{focusedMuscles.length > 0 ? <View style={styles.strategyList}>{focusStrategies.map((item) => <ChoiceCard key={item.value} {...item} selected={(completedProfile.focusVolumeStrategy ?? 'redistribute') === item.value} onPress={() => setFocusStrategy(item.value)}/>)}</View> : <Text style={styles.focusHint}>Chưa ưu tiên nhóm cơ nào · lịch đang cân bằng.</Text>}</InfoCard> : null}
    <InfoCard><Text style={sharedStyles.sectionTitle}>Tổng quan tuần</Text><Text style={sharedStyles.body}>Chạm bất kỳ buổi nào để xem toàn bộ bài, set, reps và thời gian nghỉ trước khi bắt đầu.</Text><View style={styles.weekGrid}>{weeklyProgram.map((workout) => <Pressable key={workout.id} accessibilityRole="button" accessibilityLabel={`Xem ${workout.title}`} onPress={() => setSelectedWorkoutId(workout.id)} style={[styles.weekCard, selectedWorkout?.id === workout.id && styles.weekCardSelected]}><Text style={styles.weekDay}>{workout.dayLabel}</Text><Text style={styles.weekFocus}>{workout.title.split(' · ')[1]}</Text><Text style={styles.weekMeta}>{workout.exercises.length} bài · {workout.exercises.reduce((sum, exercise) => sum + exercise.targetSets, 0)} set · ~{workout.estimatedMinutes} phút</Text><Text numberOfLines={2} style={styles.weekPreview}>{workout.exercises.slice(0, 2).map((exercise) => exercise.name).join(' · ')}</Text></Pressable>)}</View><View style={styles.volumeSection}><Text style={styles.volumeTitle}>VOLUME THEO NHÓM CƠ</Text><Text style={styles.volumeNote}>Set trực tiếp tính 1; cơ phụ trong compound tính 0,5. Nhóm ưu tiên có dải cao hơn, nhưng volume thực tế vẫn phải điều chỉnh theo hồi phục.</Text><View style={styles.volumeGrid}>{weeklyVolumes.map((item) => <View key={item.muscle} style={[styles.volumePill, focusedMuscles.includes(item.muscle) && styles.volumePillFocused]}><Text style={styles.volumeValue}>{item.weightedSets % 1 === 0 ? item.weightedSets : item.weightedSets.toFixed(1)}</Text><Text style={styles.volumeLabel}>{item.label}{focusedMuscles.includes(item.muscle) ? ' · Ưu tiên' : ''}</Text><Text style={styles.volumeRange}>dải {item.targetRange[0]}–{item.targetRange[1]}</Text></View>)}</View></View></InfoCard>
    {selectedWorkout ? <InfoCard style={styles.templateCard}><View style={styles.detailHeader}><View><Text style={styles.templateEyebrow}>CHI TIẾT {selectedWorkout.dayLabel}</Text><Text style={sharedStyles.sectionTitle}>{selectedWorkout.title}</Text></View><Text style={styles.focusBadge}>{selectedWorkout.focus.toUpperCase()}</Text></View><Text style={styles.rationale}>{selectedWorkout.rationale}</Text><Text style={styles.templateEyebrow}>~{selectedWorkout.estimatedMinutes} PHÚT · {selectedWorkout.exercises.length} BÀI · {selectedWorkout.exercises.reduce((sum, exercise) => sum + exercise.targetSets, 0)} WORK SET</Text>{selectedWorkout.exercises.map((exercise, index) => {
      const media = getExerciseMedia(exercise);
      const slotOverrideKey = overrideKey(planSignature, selectedWorkout.id, index);
      const hasOverride = Boolean(workoutExerciseOverrides[slotOverrideKey]);
      return <View key={`${selectedWorkout.id}-${index}-${exercise.name}`} style={styles.templateExercise}>{media.image ? <Image accessibilityLabel={media.imageAlt} source={media.image} style={styles.exerciseThumb}/> : <View style={styles.mediaPending}><Text style={styles.mediaPendingText}>CHƯA CÓ{'\n'}MEDIA</Text></View>}<Text style={styles.exerciseOrder}>{index + 1}</Text><View style={styles.exerciseCopy}><Text style={styles.exerciseName}>{exercise.name}{hasOverride ? ' · Đã thay' : ''}</Text><Text style={styles.exerciseMeta}>{exercise.primaryMuscles.map(muscleLabel).join(' · ')} · {exercise.targetSets} set · {exercise.repRange} reps · nghỉ {exercise.restSeconds}s · 2–3 RIR</Text><Text style={styles.selectionReason}>{getExerciseRationale(exercise)}</Text><Text style={styles.restNote}>{restReason(exercise.restSeconds)}</Text></View><View style={styles.swapActions}><Pressable accessibilityRole="button" accessibilityLabel={`Đổi bài ${exercise.name}`} onPress={() => { setSubstitutionSort('recommended'); setSwapTarget({ scope: 'plan', workoutId: selectedWorkout.id, exerciseIndex: index, original: exercise }); }} style={styles.swapButton}><Text style={styles.swapButtonText}>Đổi bài</Text></Pressable>{hasOverride ? <Pressable accessibilityRole="button" accessibilityLabel={`Khôi phục bài gốc thay cho ${exercise.name}`} onPress={() => clearWorkoutExerciseOverride(slotOverrideKey)} style={styles.restoreButton}><Text style={styles.restoreButtonText}>Khôi phục</Text></Pressable> : null}</View></View>;
    })}<Text style={styles.imageCaption}>Media chỉ xuất hiện khi khớp chính xác tên bài. Bài chưa được kiểm tra sẽ không mượn ảnh hoặc liên kết của bài khác.</Text><PrimaryButton label={`Bắt đầu buổi ${selectedWorkout.dayLabel}`} onPress={() => startWorkout(selectedWorkout.exercises, selectedWorkout.estimatedMinutes, selectedWorkout.title, selectedWorkout.weekday)}/></InfoCard> : null}
    {swapTarget?.scope === 'plan' ? <SubstitutionPanel title="Chọn bài thay trong lịch" originalName={swapTarget.original.name} options={substitutionOptions} sort={substitutionSort} onSort={setSubstitutionSort} onSelect={applySubstitution} onClose={() => setSwapTarget(null)}/> : null}
    {completedProfile?.goal === 'fat_loss' ? <InfoCard style={styles.cardioCard}><Text style={sharedStyles.sectionTitle}>Cardio trong tuần</Text><Text style={sharedStyles.body}>{getCardioPlan(completedProfile.cardioPreference)}</Text><Text style={styles.evidenceNote}>Ghép cardio với resistance training; tăng dần, không dùng cardio để “phạt” một bữa ăn.</Text></InfoCard> : null}
    <Text style={sharedStyles.sectionTitle}>Lịch sử & mức hoàn thành</Text>{completedSessions.length === 0 ? <Text style={sharedStyles.body}>Chưa có buổi hoàn thành.</Text> : completedSessions.slice(0, 5).map((session) => { const done = session.exercises.reduce((sum, exercise) => sum + exercise.sets.length, 0); const planned = session.exercises.reduce((sum, exercise) => sum + exercise.targetSets, 0); const percent = planned ? Math.round(done / planned * 100) : 0; return <View key={session.id} style={styles.historyRow}><View><Text style={styles.exerciseName}>{session.workoutName ?? 'Buổi tập'} · {new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit' }).format(new Date(session.completedAt ?? session.startedAt))}</Text><Text style={styles.exerciseMeta}>{done}/{planned} set · {percent}% kế hoạch</Text></View><Text style={styles.completedLabel}>{formatSessionDuration(session.startedAt, session.completedAt, session.plannedMinutes)}</Text></View>; })}
    <InfoCard style={styles.requestCard}><Text style={sharedStyles.sectionTitle}>Không thấy bài tập hoặc máy của bạn?</Text><Text style={sharedStyles.body}>Gửi tên bài, ảnh máy và video tham khảo. Đề xuất sẽ được nghiên cứu trước khi có thể xuất hiện trong hệ thống.</Text><PrimaryButton label="Yêu cầu thêm bài tập" onPress={() => router.push('/exercise-request')}/></InfoCard>
  </Screen>;

  const overTime = elapsedSeconds > activeSession.plannedMinutes * 60;
  const timePressure = elapsedSeconds > activeSession.plannedMinutes * 48 && completion < 75;
  return <Screen>
    <View style={styles.liveHeader}><View><Text style={sharedStyles.eyebrow}>LIVE WORKOUT</Text><Text style={sharedStyles.title}>{formatTime(elapsedSeconds)}</Text><Text style={styles.exerciseMeta}>Mục tiêu ≤ {activeSession.plannedMinutes}:00 · {completion}% set đã xong</Text></View><View style={[styles.liveBadge, overTime && styles.liveBadgeWarning]}><Text style={styles.liveBadgeText}>{totalSets}/{plannedSets} set</Text></View></View>
    {timePressure ? <Text style={styles.timeWarning}>Bạn đã dùng hơn 80% thời gian nhưng chưa hoàn tất 75% set. Giữ đúng thời gian nghỉ, hạn chế chờ máy hoặc bỏ bài phụ cuối nếu cần; không cắt kỹ thuật.</Text> : null}
    {restRemaining > 0 ? <InfoCard style={styles.timerCard}><Text style={styles.timerLabel}>NGHỈ GIỮA SET</Text><Text style={styles.timerValue}>{formatTime(restRemaining)}</Text><Text style={styles.timerHint}>{currentExercise ? restReason(currentExercise.restSeconds) : ''}</Text><View style={styles.timerActions}><Pressable accessibilityRole="button" onPress={() => setRestEndsAt((value) => (value ?? Date.now()) + 30_000)}><Text style={styles.timerAction}>＋30 giây</Text></Pressable><Pressable accessibilityRole="button" onPress={() => setRestEndsAt(null)}><Text style={styles.timerAction}>Bỏ qua</Text></Pressable></View></InfoCard> : null}
    {activeSet ? <InfoCard style={styles.workTimerCard}><Text style={styles.timerLabelDark}>SET ĐANG THỰC HIỆN</Text><Text style={styles.workTimerValue}>{formatTime(setElapsedSeconds)}</Text><Text style={styles.timerHintDark}>Timer có thể gồm cả thời gian lấy/đặt tạ; phản hồi nhịp rep chỉ là ước tính.</Text></InfoCard> : null}
    <View style={sharedStyles.row}>{activeSession.exercises.map((exercise) => <Pill key={exercise.id} label={`${exercise.name} ${exercise.sets.length}/${exercise.targetSets}`} selected={currentExercise?.id === exercise.id} onPress={() => { if (!activeSet) setSelectedExerciseId(exercise.id); }}/>)}</View>
    {currentExercise ? (() => {
      const media = getExerciseMedia(currentExercise);
      return <InfoCard>{media.image ? <Image accessibilityLabel={media.imageAlt} source={media.image} style={styles.exerciseHero}/> : <View style={styles.heroPending}><Text style={styles.heroPendingTitle}>Chưa có media đã xác minh</Text><Text style={styles.heroPendingCopy}>Ứng dụng không dùng ảnh hoặc video gần giống cho bài này.</Text></View>}<Text style={styles.imageCaption}>{media.image ? 'Minh họa đúng bài tập; vẫn không thay thế hướng dẫn trực tiếp.' : 'Media đang chờ kiểm tra tên bài, máy và quỹ đạo chuyển động.'}</Text><Text style={sharedStyles.sectionTitle}>{currentExercise.name}</Text><Text style={sharedStyles.body}>Mục tiêu {currentExercise.targetSets} set × {currentExercise.repRange} reps · nghỉ {currentExercise.restSeconds} giây. {restReason(currentExercise.restSeconds)}</Text><Text style={styles.selectionReason}>{getExerciseRationale(currentExercise)}</Text><Text style={styles.cue}>{media.cue}</Text>{media.guideUrl && media.guideLabel ? <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(media.guideUrl!)} style={styles.videoButton}><Text style={styles.videoButtonText}>↗ {media.guideLabel}</Text></Pressable> : <Text style={styles.guidePending}>Chưa có liên kết hướng dẫn khớp chính xác đã được kiểm tra.</Text>}{previousSet ? <Text style={styles.previous}>Buổi trước, set tương ứng: {previousSet.loadKg} kg × {previousSet.reps} — thử vượt bằng kỹ thuật tốt.</Text> : <Text style={styles.previous}>Chưa có dữ liệu buổi trước cho bài này.</Text>}<Pressable accessibilityRole="button" accessibilityLabel={`Đổi bài ${currentExercise.name} trong buổi tập`} onPress={() => { setSubstitutionSort('recommended'); setSwapTarget({ scope: 'active', exerciseId: currentExercise.id, original: currentExercise }); }} style={styles.liveSwapButton}><Text style={styles.liveSwapText}>Không có máy / máy đang bận · Đổi bài</Text></Pressable>
      <View style={styles.setInputRow}><View style={styles.inputGroup}><Text style={styles.inputLabel}>TẢI (KG)</Text><TextInput accessibilityLabel="Tải kilogram" keyboardType="decimal-pad" placeholder={previousSet ? String(previousSet.loadKg) : '0'} placeholderTextColor={colors.disabled} value={load} onChangeText={setLoad} style={styles.input}/></View><View style={styles.inputGroup}><Text style={styles.inputLabel}>REPS THỰC HIỆN</Text><TextInput accessibilityLabel="Số reps" keyboardType="number-pad" placeholder={previousSet ? String(previousSet.reps) : '10'} placeholderTextColor={colors.disabled} value={reps} onChangeText={setReps} style={styles.input}/></View></View>{activeSet ? <PrimaryButton label="Hoàn tất & lưu set" onPress={finishSet}/> : <PrimaryButton label={restRemaining > 0 ? `Đang nghỉ · ${formatTime(restRemaining)}` : currentExercise.sets.length >= currentExercise.targetSets ? 'Đã đủ set bài này' : totalSets > 0 ? 'Tập luyện · bắt đầu set tiếp theo' : 'Tập luyện · bắt đầu set'} disabled={restRemaining > 0 || currentExercise.sets.length >= currentExercise.targetSets} onPress={startSet}/>}
      {setError ? <Text accessibilityRole="alert" style={styles.setError}>{setError}</Text> : activeSet ? <Text style={styles.setHint}>Tập xong mới cần nhập số reps thực tế rồi bấm lưu.</Text> : null}
      {lastPace?.exerciseId === currentExercise.id ? <Text style={[styles.paceFeedback, lastPace.tone === 'warning' && styles.paceWarning]}>{lastPace.label} · {lastPace.secondsPerRep.toFixed(2)} giây/rep. {lastPace.detail}</Text> : null}
      {currentExercise.sets.map((set, index) => <View key={set.id} style={styles.loggedSet}><Text style={styles.setNumber}>Set {index + 1}</Text><Text style={styles.setValue}>{set.loadKg} kg × {set.reps}{set.durationSeconds ? ` · ${set.durationSeconds}s · ${set.secondsPerRep?.toFixed(2)}s/rep` : ''}</Text><Text style={set.isPersonalRecord ? styles.pr : styles.setDone}>{set.isPersonalRecord ? '🏆 PR' : '✓'}</Text></View>)}
      {currentExercise.sets.length > 0 && !activeSet ? <Pressable accessibilityRole="button" accessibilityLabel={`Xóa set cuối của ${currentExercise.name}`} onPress={() => removeLastExerciseSet(currentExercise.id)} style={styles.undoSet}><Text style={styles.undoSetText}>Xóa set cuối (nhập nhầm)</Text></Pressable> : null}
    </InfoCard>;
    })() : null}
    {swapTarget?.scope === 'active' ? <SubstitutionPanel title="Đổi tạm trong buổi này" originalName={swapTarget.original.name} options={substitutionOptions} sort={substitutionSort} onSort={setSubstitutionSort} onSelect={applySubstitution} onClose={() => setSwapTarget(null)} blockedMessage={swapBlockedMessage}/> : null}
    <InfoCard style={styles.finishCard}><Text style={sharedStyles.sectionTitle}>Kết thúc buổi tập</Text><Text style={sharedStyles.body}>{totalSets === 0 ? 'Hãy log ít nhất một set trước khi kết thúc.' : `${totalSets}/${plannedSets} set · ${completion}% · ${Math.round(volume)} kg volume`}</Text><PrimaryButton label="Kết thúc và lưu buổi tập" disabled={totalSets === 0} onPress={() => { setRestEndsAt(null); finishWorkout(); }}/>
      {confirmDiscard
        ? <View style={styles.discardBox}><Text style={styles.discardText}>{totalSets > 0 ? `Hủy buổi sẽ xóa ${totalSets} set đã ghi. Chắc chắn?` : 'Hủy buổi tập chưa có set nào?'}</Text><View style={sharedStyles.row}><Pressable accessibilityRole="button" onPress={() => { setConfirmDiscard(false); setActiveSet(null); setRestEndsAt(null); discardWorkout(); }} style={styles.discardConfirm}><Text style={styles.discardConfirmText}>Hủy buổi tập</Text></Pressable><Pressable accessibilityRole="button" onPress={() => setConfirmDiscard(false)} style={styles.discardKeep}><Text style={styles.discardKeepText}>Tiếp tục tập</Text></Pressable></View></View>
        : <Pressable accessibilityRole="button" onPress={() => setConfirmDiscard(true)}><Text style={styles.discardLink}>Hủy buổi tập (bấm nhầm / không tập nữa)</Text></Pressable>}
    </InfoCard>
    <Text style={styles.safety}>Dừng tập nếu đau ngực, khó thở bất thường, chóng mặt/ngất hoặc đau sắc; timer không thay thế đánh giá y khoa.</Text>
  </Screen>;
}

const styles = StyleSheet.create({
  heading: { gap: spacing.xs }, requestCard: { backgroundColor: '#EEF6EF' }, focusCard: { backgroundColor: '#FFF8EE' }, strategyList: { gap: spacing.sm }, focusHint: { color: colors.textMuted, fontSize: 12, fontStyle: 'italic' }, templateCard: { backgroundColor: '#F0F6F1' }, templateEyebrow: { color: colors.primary, fontSize: 12, fontWeight: '800', letterSpacing: 1 }, templateExercise: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border }, exerciseThumb: { width: 58, height: 46, borderRadius: 10, backgroundColor: colors.primarySoft }, mediaPending: { width: 58, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background }, mediaPendingText: { color: colors.disabled, fontSize: 8, lineHeight: 10, textAlign: 'center', fontWeight: '800' }, exerciseOrder: { width: 28, height: 28, paddingTop: 5, borderRadius: 999, color: colors.white, backgroundColor: colors.primary, textAlign: 'center', fontWeight: '800' }, exerciseCopy: { flex: 1, gap: 3 }, exerciseName: { color: colors.text, fontSize: 15, fontWeight: '800' }, exerciseMeta: { color: colors.textMuted, fontSize: 12, lineHeight: 18 }, selectionReason: { color: colors.text, fontSize: 11, lineHeight: 16 }, restNote: { color: colors.primaryStrong, fontSize: 11, lineHeight: 16 }, swapActions: { gap: spacing.xs }, swapButton: { paddingHorizontal: spacing.sm, paddingVertical: spacing.sm, borderWidth: 1, borderColor: colors.primary, borderRadius: 12, backgroundColor: colors.white }, swapButtonText: { color: colors.primaryStrong, fontSize: 11, fontWeight: '900' }, restoreButton: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: 10, backgroundColor: colors.background }, restoreButtonText: { color: colors.textMuted, fontSize: 10, textAlign: 'center', fontWeight: '800' },
  weekGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }, weekCard: { flexGrow: 1, width: 150, minHeight: 130, gap: spacing.xs, padding: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: 16, backgroundColor: colors.background }, weekCardSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft }, weekDay: { color: colors.primary, fontSize: 12, fontWeight: '900' }, weekFocus: { color: colors.text, fontSize: 17, fontWeight: '900' }, weekMeta: { color: colors.textMuted, fontSize: 12, fontWeight: '700' }, weekPreview: { color: colors.textMuted, fontSize: 11, lineHeight: 16 }, detailHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md }, focusBadge: { overflow: 'hidden', paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: 999, color: colors.primaryStrong, backgroundColor: colors.white, fontSize: 11, fontWeight: '900' }, rationale: { color: colors.textMuted, fontSize: 13, lineHeight: 19 },
  volumeSection: { gap: spacing.sm, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border }, volumeTitle: { color: colors.primary, fontSize: 12, fontWeight: '900', letterSpacing: 1 }, volumeNote: { color: colors.textMuted, fontSize: 12, lineHeight: 18 }, volumeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }, volumePill: { minWidth: 96, padding: spacing.sm, borderRadius: 14, backgroundColor: colors.primarySoft }, volumePillFocused: { borderWidth: 2, borderColor: '#D29A4A', backgroundColor: '#FFF3E3' }, volumeValue: { color: colors.primaryStrong, fontSize: 18, fontWeight: '900' }, volumeLabel: { color: colors.text, fontSize: 12, fontWeight: '800' }, volumeRange: { color: colors.textMuted, fontSize: 10 },
  cardioCard: { backgroundColor: '#FFF8EE' }, evidenceNote: { color: '#8A4F18', fontSize: 12, lineHeight: 18 }, historyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: 16, backgroundColor: colors.surface }, completedLabel: { color: colors.primary, fontWeight: '800' },
  liveHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, liveBadge: { padding: spacing.md, borderRadius: 999, backgroundColor: colors.primarySoft }, liveBadgeWarning: { backgroundColor: '#FFF0D9' }, liveBadgeText: { color: colors.primaryStrong, fontWeight: '900' }, timeWarning: { padding: spacing.md, borderRadius: 14, color: '#8A4F18', backgroundColor: '#FFF3E3', lineHeight: 20 },
  timerCard: { alignItems: 'center', backgroundColor: colors.primaryStrong, borderColor: colors.primaryStrong }, timerLabel: { color: '#CDE8D4', fontWeight: '800', letterSpacing: 1 }, timerValue: { color: colors.white, fontSize: 44, fontWeight: '900' }, timerHint: { color: '#DDEDE1', textAlign: 'center', fontSize: 12 }, timerActions: { flexDirection: 'row', gap: spacing.xl }, timerAction: { color: colors.white, fontWeight: '800' }, workTimerCard: { alignItems: 'center', backgroundColor: '#FFF3E3', borderColor: '#E6B66D' }, timerLabelDark: { color: '#8A4F18', fontWeight: '800', letterSpacing: 1 }, workTimerValue: { color: '#8A4F18', fontSize: 44, fontWeight: '900' }, timerHintDark: { color: '#8A4F18', textAlign: 'center', fontSize: 12 },
  exerciseHero: { width: '100%', height: 190, borderRadius: 16, backgroundColor: colors.primarySoft }, heroPending: { minHeight: 150, alignItems: 'center', justifyContent: 'center', gap: spacing.xs, padding: spacing.xl, borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background }, heroPendingTitle: { color: colors.text, fontSize: 16, fontWeight: '800' }, heroPendingCopy: { color: colors.textMuted, textAlign: 'center', fontSize: 12 }, imageCaption: { color: colors.textMuted, fontSize: 11, lineHeight: 16 }, cue: { color: colors.primaryStrong, padding: spacing.sm, borderRadius: 12, backgroundColor: colors.primarySoft, fontSize: 12, lineHeight: 18 }, videoButton: { alignItems: 'center', padding: spacing.md, borderWidth: 1, borderColor: colors.primary, borderRadius: 14 }, videoButtonText: { color: colors.primaryStrong, fontWeight: '800' }, guidePending: { color: colors.disabled, fontSize: 12, fontStyle: 'italic' }, previous: { color: colors.disabled, fontStyle: 'italic', fontSize: 13 }, liveSwapButton: { alignItems: 'center', padding: spacing.md, borderWidth: 1, borderColor: '#D29A4A', borderRadius: 14, backgroundColor: '#FFF8EE' }, liveSwapText: { color: '#8A4F18', fontSize: 12, fontWeight: '900' }, setInputRow: { flexDirection: 'row', gap: spacing.md }, inputGroup: { flex: 1, minWidth: 0, gap: spacing.xs }, inputLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '800' }, input: { minWidth: 0, minHeight: 50, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: 14, color: colors.text, backgroundColor: colors.background, fontSize: 18, fontWeight: '700' }, paceFeedback: { color: colors.primaryStrong, padding: spacing.md, borderRadius: 14, backgroundColor: colors.primarySoft, fontSize: 12, lineHeight: 18 }, paceWarning: { color: '#8A4F18', backgroundColor: '#FFF3E3' },
  setError: { color: '#A23D36', fontSize: 13, lineHeight: 19, fontWeight: '700' }, setHint: { color: colors.textMuted, fontSize: 12, lineHeight: 18 },
  undoSet: { alignSelf: 'flex-start', paddingVertical: spacing.xs }, undoSetText: { color: '#A23D36', fontSize: 12, fontWeight: '800' },
  discardLink: { color: colors.textMuted, fontSize: 13, fontWeight: '700', textAlign: 'center', paddingVertical: spacing.sm },
  discardBox: { gap: spacing.sm, padding: spacing.md, borderRadius: 14, backgroundColor: '#FFF0EE' }, discardText: { color: '#7A3E38', fontWeight: '700', lineHeight: 20 },
  discardConfirm: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 12, backgroundColor: '#A23D36' }, discardConfirmText: { color: colors.white, fontWeight: '800' },
  discardKeep: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 12, borderWidth: 1, borderColor: colors.border }, discardKeepText: { color: colors.text, fontWeight: '800' },
  loggedSet: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border }, setNumber: { color: colors.textMuted }, setValue: { flex: 1, color: colors.text, fontWeight: '800' }, setDone: { color: colors.primary, fontWeight: '900' }, pr: { color: '#9A5A20', fontWeight: '900' }, finishCard: { borderColor: colors.primary }, safety: { color: '#7A3E38', fontSize: 12, lineHeight: 18 },
});
function formatSessionDuration(startedAt: string, completedAt: string | null, plannedMinutes: number) {
  if (!completedAt) return 'Đang tập';
  const minutes = Math.round((new Date(completedAt).getTime() - new Date(startedAt).getTime()) / 60000);
  const plausibleMaximum = Math.max(360, plannedMinutes * 4);
  if (!Number.isFinite(minutes) || minutes < 1 || minutes > plausibleMaximum) return 'Không đủ dữ liệu thời lượng';
  return `${minutes} phút`;
}
