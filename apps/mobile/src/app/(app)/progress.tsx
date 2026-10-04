import { colors, spacing } from '@fittrack/design-tokens';
import { getWeeklyWeightSummaries, parseDecimalInput, parseIntegerInput, startOfLocalWeek } from '@fittrack/shared';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { InfoCard, Pill, PrimaryButton, Screen, sharedStyles } from '@/components/ui';
import { useFitnessData } from '@/features/data/fitness-data-context';
import { useOnboarding } from '@/features/onboarding/onboarding-context';

type RangeOption = 'all' | 7 | 30 | 90;

function dayStart(value: Date) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

function signed(value: number, digits = 1) {
  return `${value > 0 ? '+' : ''}${value.toFixed(digits)}`;
}

export default function ProgressScreen() {
  const { completedProfile } = useOnboarding();
  const {
    weightEntries,
    addWeightEntry,
    workoutSessions,
    adaptiveNutrition,
    adaptiveNutritionEvaluation,
    nutritionRecommendation,
    setAdaptiveNutritionEnabled,
    weeklyCheckins,
    saveWeeklyCheckin,
  } = useFitnessData();
  const [weight, setWeight] = useState('');
  const [rangeOption, setRangeOption] = useState<RangeOption>('all');
  const [sleepQuality, setSleepQuality] = useState(3);
  const [fatigue, setFatigue] = useState(3);
  const [soreness, setSoreness] = useState(2);
  const [unusualPain, setUnusualPain] = useState(false);
  const [nutritionAdherence, setNutritionAdherence] = useState('80');
  const [checkinNote, setCheckinNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const todayTime = dayStart(new Date()).getTime();
  const joinedAtTime = dayStart(new Date(completedProfile?.completedAt ?? new Date())).getTime();
  const activeWeightEntries = useMemo(
    () => weightEntries.filter((entry) => new Date(entry.recordedAt).getTime() >= new Date(completedProfile?.completedAt ?? 0).getTime()),
    [completedProfile?.completedAt, weightEntries],
  );
  const accountAgeDays = Math.max(1, Math.floor((todayTime - joinedAtTime) / 86_400_000) + 1);
  const rangeStartTime = rangeOption === 'all'
    ? joinedAtTime
    : Math.max(joinedAtTime, todayTime - (rangeOption - 1) * 86_400_000);
  // Bieu do ve trung binh tung ngay (1 cot/ngay) de can nhieu lan/ngay hay dung lau dai k lam tran man hinh.
  const chartEntries = useMemo(() => {
    const byDay = new Map<number, number[]>();
    for (const entry of activeWeightEntries) {
      const time = new Date(entry.recordedAt).getTime();
      if (time < rangeStartTime || time >= todayTime + 86_400_000) continue;
      const day = dayStart(new Date(entry.recordedAt)).getTime();
      byDay.set(day, [...(byDay.get(day) ?? []), entry.weightKg]);
    }
    return [...byDay.entries()]
      .sort(([left], [right]) => left - right)
      .map(([day, values]) => ({ id: String(day), recordedAt: new Date(day).toISOString(), weightKg: Math.round(values.reduce((sum, value) => sum + value, 0) / values.length * 10) / 10 }));
  }, [activeWeightEntries, rangeStartTime, todayTime]);

  // Trung binh tung ngay truoc, roi moi tinh trung binh tuan de 1 ngay can nhieu lan k bi nang hon.
  const weekly = useMemo(() => getWeeklyWeightSummaries(activeWeightEntries), [activeWeightEntries]);
  const latestWeek = weekly.at(-1);
  const previousWeek = weekly.at(-2);
  const weeklyChange = latestWeek && previousWeek ? latestWeek.averageKg - previousWeek.averageKg : null;
  const values = chartEntries.map((entry) => entry.weightKg);
  const min = values.length ? Math.min(...values) : 0;
  const max = values.length ? Math.max(...values) : 0;
  const completedWorkouts = workoutSessions.filter((session) => session.completedAt).length;
  const latestAdjustment = adaptiveNutrition.history.at(-1);
  const currentWeekStart = startOfLocalWeek();
  const currentWeekCheckin = [...weeklyCheckins].reverse().find((item) => item.weekStart === currentWeekStart);

  const saveWeight = () => {
    const value = parseDecimalInput(weight);
    if (value === null || value < 30 || value > 300) return setFormError('Cân nặng cần là số từ 30 đến 300 kg, ví dụ 68,5.');
    addWeightEntry(Math.round(value * 10) / 10);
    setWeight(''); setFormError(null);
  };

  const submitWeeklyCheckin = () => {
    const adherence = parseIntegerInput(nutritionAdherence);
    if (adherence === null || adherence < 0 || adherence > 100) return setFormError('Mức bám kế hoạch cần là số nguyên từ 0 đến 100.');
    setFormError(null);
    saveWeeklyCheckin({
      sleepQuality,
      fatigue,
      soreness,
      unusualPain,
      nutritionAdherencePercent: Math.round(adherence),
      note: checkinNote,
    });
  };

  return <Screen>
    <View style={styles.heading}>
      <Text style={sharedStyles.eyebrow}>TIẾN ĐỘ</Text>
      <Text style={sharedStyles.title}>Trung bình tuần mới là tín hiệu chính</Text>
      <Text style={sharedStyles.subtitle}>Một lần cân có thể đổi vì nước, glycogen, thức ăn và thời điểm đo. App lấy trung bình từng ngày trước khi so sánh tuần.</Text>
    </View>

    <View style={styles.statsRow}>
      <View style={styles.statCard}><Text style={styles.statValue}>{latestWeek ? latestWeek.averageKg.toFixed(1) : '—'}</Text><Text style={styles.statLabel}>kg trung bình tuần gần nhất</Text></View>
      <View style={styles.statCard}><Text style={styles.statValue}>{weeklyChange === null ? '—' : signed(weeklyChange)}</Text><Text style={styles.statLabel}>kg so với tuần trước</Text></View>
      <View style={styles.statCard}><Text style={styles.statValue}>{completedWorkouts}</Text><Text style={styles.statLabel}>buổi tập hoàn thành</Text></View>
    </View>

    <InfoCard style={styles.checkinCard}>
      <View style={styles.cardHeader}>
        <View style={styles.cardCopy}>
          <Text style={sharedStyles.sectionTitle}>Check-in hồi phục tuần</Text>
          <Text style={sharedStyles.body}>Mỗi tuần một lần. App dùng tín hiệu tự báo cáo để đưa cảnh báo bảo thủ, không tự chẩn đoán hoặc âm thầm sửa lịch đã tập.</Text>
        </View>
        {currentWeekCheckin ? <View style={styles.savedBadge}><Text style={styles.savedBadgeText}>Đã lưu tuần này</Text></View> : null}
      </View>

      <RatingRow label="Chất lượng ngủ" hint="1 rất kém · 5 rất tốt" value={sleepQuality} min={1} onChange={setSleepQuality}/>
      <RatingRow label="Mức mệt" hint="1 thấp · 5 rất cao" value={fatigue} min={1} onChange={setFatigue}/>
      <RatingRow label="Đau mỏi cơ" hint="0 không đau mỏi · 5 rất cao" value={soreness} min={0} onChange={setSoreness}/>

      <View style={styles.questionBlock}>
        <Text style={styles.questionLabel}>Có đau bất thường, đau nhói hoặc đau khớp?</Text>
        <View style={sharedStyles.row}>
          <Pill label="Không" selected={!unusualPain} onPress={() => setUnusualPain(false)}/>
          <Pill label="Có" selected={unusualPain} onPress={() => setUnusualPain(true)}/>
        </View>
      </View>

      <View style={styles.questionBlock}>
        <Text style={styles.questionLabel}>Mức bám kế hoạch dinh dưỡng</Text>
        <View style={styles.inputRow}>
          <TextInput accessibilityLabel="Phần trăm tuân thủ dinh dưỡng" keyboardType="number-pad" placeholder="80" placeholderTextColor={colors.disabled} value={nutritionAdherence} onChangeText={setNutritionAdherence} style={styles.input}/>
          <Text style={styles.unit}>%</Text>
        </View>
      </View>

      <TextInput accessibilityLabel="Ghi chú check-in" multiline maxLength={500} placeholder="Ghi chú thêm: lịch ngủ, stress, đau ở đâu..." placeholderTextColor={colors.disabled} value={checkinNote} onChangeText={setCheckinNote} style={[styles.input, styles.noteInput]}/>
      <PrimaryButton label={currentWeekCheckin ? 'Cập nhật check-in tuần này' : 'Lưu check-in tuần'} onPress={submitWeeklyCheckin}/>
      {formError ? <Text accessibilityRole="alert" style={styles.formError}>{formError}</Text> : null}

      {currentWeekCheckin ? <View style={[styles.checkinResult, currentWeekCheckin.status === 'safety_hold' ? styles.safetyResult : currentWeekCheckin.status === 'manage_fatigue' ? styles.fatigueResult : styles.readyResult]}>
        <Text style={styles.checkinHeadline}>{currentWeekCheckin.headline}</Text>
        <Text style={styles.ruleText}>{currentWeekCheckin.message}</Text>
      </View> : null}
    </InfoCard>

    <InfoCard style={styles.adaptiveCard}>
      <View style={styles.cardHeader}>
        <View style={styles.cardCopy}><Text style={sharedStyles.sectionTitle}>Hiệu chỉnh dinh dưỡng tự động</Text><Text style={sharedStyles.body}>{adaptiveNutrition.enabled ? 'Đang bật' : 'Đang tắt'} · hiện tại {adaptiveNutrition.calorieAdjustment >= 0 ? '+' : ''}{adaptiveNutrition.calorieAdjustment} kcal/ngày</Text></View>
        <Pill label={adaptiveNutrition.enabled ? 'Tắt' : 'Bật'} selected={adaptiveNutrition.enabled} onPress={() => setAdaptiveNutritionEnabled(!adaptiveNutrition.enabled)}/>
      </View>
      <Text style={styles.adaptiveTarget}>{nutritionRecommendation ? `${nutritionRecommendation.targetCalories} kcal/ngày · P ${nutritionRecommendation.proteinGrams}g · C ${nutritionRecommendation.carbsGrams}g · F ${nutritionRecommendation.fatGrams}g` : 'Chưa có mục tiêu dinh dưỡng.'}</Text>
      <Text style={styles.ruleText}>{adaptiveNutritionEvaluation?.message ?? 'Cần hoàn tất hồ sơ để đánh giá.'}</Text>
      {adaptiveNutritionEvaluation?.weeklyChangePercent !== null && adaptiveNutritionEvaluation?.weeklyChangePercent !== undefined
        ? <Text style={styles.ruleText}>Tốc độ {signed(adaptiveNutritionEvaluation.weeklyChangePercent, 2)}%/tuần · dải mục tiêu {adaptiveNutritionEvaluation.targetRangePercent[0]}% đến {adaptiveNutritionEvaluation.targetRangePercent[1]}%.</Text>
        : null}
      <Text style={styles.guardrail}>Điều kiện: 2 tuần liền đã kết thúc, mỗi tuần ≥4 ngày cân, tuần mới nhất ≥5 ngày ghi ăn và kcal thực tế nằm trong ±15% mục tiêu. Mỗi tuần chỉ đổi 1 lần, 100–150 kcal; tổng hiệu chỉnh tối đa ±300 kcal.</Text>
      {latestAdjustment ? <View style={styles.historyNote}><Text style={styles.historyTitle}>Lần đánh giá gần nhất</Text><Text style={styles.ruleText}>{latestAdjustment.reason} {latestAdjustment.targetCaloriesBefore} → {latestAdjustment.targetCaloriesAfter} kcal.</Text></View> : null}
      <Text style={styles.medicalNote}>Đây là ước tính hỗ trợ tự theo dõi, không phải chẩn đoán hay đơn dinh dưỡng. Tắt tự động và hỏi bác sĩ/chuyên gia nếu cân thay đổi bất thường, có thai/cho con bú, dưới 18 tuổi, có bệnh nền hoặc rối loạn ăn uống.</Text>
    </InfoCard>

    <InfoCard>
      <Text style={sharedStyles.sectionTitle}>Ghi cân nặng</Text>
      <Text style={sharedStyles.body}>Cân trong điều kiện tương tự nếu có thể, ví dụ buổi sáng sau vệ sinh.</Text>
      <View style={styles.inputRow}><TextInput accessibilityLabel="Cân nặng kilogram" keyboardType="decimal-pad" placeholder="Ví dụ 68.5" placeholderTextColor={colors.disabled} value={weight} onChangeText={setWeight} style={styles.input}/><Text style={styles.unit}>kg</Text></View>
      <PrimaryButton label="Lưu cân nặng" disabled={!weight} onPress={saveWeight}/>
      {formError ? <Text accessibilityRole="alert" style={styles.formError}>{formError}</Text> : null}
    </InfoCard>

    <InfoCard>
      <Text style={sharedStyles.sectionTitle}>Khoảng thời gian biểu đồ</Text>
      <View style={sharedStyles.row}>
        <Pill label={`Từ khi bắt đầu · ${accountAgeDays} ngày`} selected={rangeOption === 'all'} onPress={() => setRangeOption('all')}/>
        {([7, 30, 90] as const).map((days) => accountAgeDays >= days
          ? <Pill key={days} label={`${days} ngày`} selected={rangeOption === days} onPress={() => setRangeOption(days)}/>
          : <View key={days} style={styles.disabledPill}><Text style={styles.disabledPillText}>{days} ngày · chưa đủ dữ liệu</Text></View>)}
      </View>
      <Text style={styles.rangeNote}>Không thể chọn trước ngày bắt đầu {new Intl.DateTimeFormat('vi-VN').format(new Date(joinedAtTime))} hoặc sau hôm nay.</Text>
      {chartEntries.length ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chart}>{chartEntries.map((entry) => {
        const spread = Math.max(max - min, 1);
        const height = 36 + (entry.weightKg - min) / spread * 72;
        return <View key={entry.id} style={styles.barColumn}><Text style={styles.barValue}>{entry.weightKg}</Text><View style={[styles.bar, { height }]}/><Text style={styles.barDate}>{new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit' }).format(new Date(entry.recordedAt))}</Text></View>;
      })}</ScrollView> : <Text style={sharedStyles.body}>Chưa có lần cân trong khoảng hợp lệ.</Text>}
    </InfoCard>

    <InfoCard>
      <Text style={sharedStyles.sectionTitle}>Bảng trung bình theo tuần</Text>
      {weekly.length ? weekly.slice(-8).reverse().map((item, index) => <View key={item.weekStart} style={styles.weekRow}>
        <View><Text style={styles.weekTitle}>Tuần từ {new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit' }).format(new Date(item.weekStart))}</Text><Text style={styles.weekMeta}>{item.distinctDays} ngày · {item.measurementCount} lần cân · {item.isComplete ? 'đã kết thúc' : 'đang diễn ra'}</Text></View>
        <Text style={styles.weekAverage}>{item.averageKg.toFixed(1)} kg{index === 0 && weeklyChange !== null ? ` · ${signed(weeklyChange)}` : ''}</Text>
      </View>) : <Text style={sharedStyles.body}>Chưa đủ dữ liệu.</Text>}
    </InfoCard>
  </Screen>;
}

function RatingRow({ label, hint, value, min, onChange }: { label: string; hint: string; value: number; min: 0 | 1; onChange: (value: number) => void }) {
  return <View style={styles.questionBlock}>
    <View style={styles.ratingHeader}><Text style={styles.questionLabel}>{label}</Text><Text style={styles.ratingHint}>{hint}</Text></View>
    <View style={styles.ratingScale} accessibilityRole="radiogroup">
      {Array.from({ length: 6 - min }, (_, index) => index + min).map((option) => <Pressable
        key={option}
        accessibilityLabel={`${label} ${option}`}
        accessibilityRole="radio"
        accessibilityState={{ checked: value === option }}
        onPress={() => onChange(option)}
        style={({ pressed }) => [styles.ratingOption, value === option && styles.ratingOptionSelected, pressed && styles.ratingOptionPressed]}>
        <Text style={[styles.ratingOptionText, value === option && styles.ratingOptionTextSelected]}>{option}</Text>
      </Pressable>)}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  heading: { gap: spacing.xs },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  statCard: { flexGrow: 1, minWidth: 140, padding: spacing.md, borderRadius: 16, backgroundColor: colors.primarySoft },
  statValue: { color: colors.primaryStrong, fontSize: 24, fontWeight: '900' },
  statLabel: { color: colors.textMuted, fontSize: 11 },
  adaptiveCard: { borderColor: colors.primary },
  checkinCard: { borderColor: colors.primary },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.md },
  cardCopy: { flex: 1 },
  adaptiveTarget: { color: colors.primaryStrong, fontSize: 17, fontWeight: '900' },
  ruleText: { color: colors.textMuted, fontSize: 13, lineHeight: 19 },
  guardrail: { padding: spacing.sm, borderRadius: 12, color: colors.text, backgroundColor: colors.primarySoft, fontSize: 12, lineHeight: 18 },
  historyNote: { gap: 2, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border },
  historyTitle: { color: colors.text, fontWeight: '800' },
  medicalNote: { color: '#8A4F18', fontSize: 11, lineHeight: 17 },
  questionBlock: { gap: spacing.xs },
  questionLabel: { color: colors.text, fontWeight: '800' },
  ratingHeader: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: spacing.xs },
  ratingHint: { color: colors.textMuted, fontSize: 11 },
  ratingScale: { flexDirection: 'row', gap: spacing.xs },
  ratingOption: { flex: 1, minWidth: 36, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 999, backgroundColor: colors.surface },
  ratingOptionSelected: { borderColor: colors.primary, backgroundColor: colors.primary },
  ratingOptionPressed: { opacity: 0.75 },
  ratingOptionText: { color: colors.text, fontSize: 14, fontWeight: '800' },
  ratingOptionTextSelected: { color: colors.white },
  noteInput: { minHeight: 88, paddingTop: spacing.md, textAlignVertical: 'top' },
  checkinResult: { gap: spacing.xs, padding: spacing.md, borderRadius: 14, borderWidth: 1 },
  readyResult: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  fatigueResult: { backgroundColor: '#FFF6DC', borderColor: '#D9A625' },
  safetyResult: { backgroundColor: '#FFF0EE', borderColor: '#C8645A' },
  checkinHeadline: { color: colors.text, fontSize: 16, fontWeight: '900' },
  savedBadge: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: 999, backgroundColor: colors.primarySoft },
  savedBadgeText: { color: colors.primaryStrong, fontSize: 12, fontWeight: '800' },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  input: { flex: 1, minWidth: 0, minHeight: 50, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: 14, color: colors.text, backgroundColor: colors.background, fontSize: 18, fontWeight: '700' },
  unit: { color: colors.textMuted, fontWeight: '700' },
  disabledPill: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 999, backgroundColor: '#ECEFEC' },
  disabledPillText: { color: colors.disabled, fontSize: 13, fontWeight: '700' },
  rangeNote: { color: colors.textMuted, fontSize: 12 },
  chart: { flexGrow: 1, minHeight: 170, flexDirection: 'row', alignItems: 'flex-end', gap: spacing.xs, paddingTop: spacing.md },
  barColumn: { width: 42, flexGrow: 1, alignItems: 'center', gap: 5 },
  formError: { color: '#A23D36', fontSize: 13, lineHeight: 19, fontWeight: '700' },
  bar: { width: '60%', maxWidth: 28, borderRadius: 8, backgroundColor: colors.primary },
  barValue: { color: colors.text, fontSize: 10, fontWeight: '700' },
  barDate: { color: colors.textMuted, fontSize: 9 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border },
  weekTitle: { color: colors.text, fontWeight: '700' },
  weekMeta: { color: colors.textMuted, fontSize: 12 },
  weekAverage: { color: colors.primaryStrong, fontWeight: '900' },
});
