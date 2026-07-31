import { colors, spacing } from '@fittrack/design-tokens';
import { getWeeklyWeightSummaries, type TrainingGoal } from '@fittrack/shared';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { InfoCard, PrimaryButton, Screen, SecondaryButton, sharedStyles } from '@/components/ui';
import { useAuth } from '@/features/auth/auth-context';
import { useFitnessData } from '@/features/data/fitness-data-context';
import { getProgramName, getProgramOptions, useOnboarding } from '@/features/onboarding/onboarding-context';

const goalLabels: Record<TrainingGoal, string> = { fat_loss: 'Giảm mỡ, giữ cơ', muscle_gain: 'Tăng cơ', maintenance: 'Duy trì' };
function dateKey(value: string | Date) { const date = new Date(value); return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`; }

export default function TodayScreen() {
  const { user, signOut } = useAuth();
  const router = useRouter(); const { completedProfile, resetOnboarding } = useOnboarding();
  const { foodEntries, workoutSessions, weightEntries, nutritionRecommendation: recommendation, adaptiveNutrition } = useFitnessData();
  if (!completedProfile) return <Screen><Text style={sharedStyles.title}>Cần tạo hồ sơ mới</Text><Text style={sharedStyles.subtitle}>Luồng mới cần cân nặng, dữ liệu ước tính và thiết bị trước khi sinh kế hoạch.</Text><PrimaryButton label="Bắt đầu" onPress={() => router.replace('/')}/></Screen>;

  if (!recommendation) return <Screen><Text style={sharedStyles.title}>Đang tính mục tiêu</Text></Screen>;
  const activeWeightEntries = weightEntries.filter((entry) => new Date(entry.recordedAt).getTime() >= new Date(completedProfile.completedAt).getTime());
  const program = getProgramOptions(completedProfile.availableDays.length).find((option) => option.id === completedProfile.selectedProgramId);
  const programName = program?.name ?? getProgramName(completedProfile.selectedProgramId);
  const today = new Date(); const todayKey = dateKey(today);
  const todayEntries = foodEntries.filter((entry) => dateKey(entry.loggedAt) === todayKey);
  const todayCalories = todayEntries.reduce((sum, entry) => sum + entry.calories, 0);
  const todayProtein = todayEntries.reduce((sum, entry) => sum + entry.protein, 0);
  const activeWorkout = workoutSessions.find((session) => !session.completedAt);
  const completedWorkouts = workoutSessions.filter((session) => session.completedAt);
  const activityDays = new Set([...foodEntries.map((entry) => dateKey(entry.loggedAt)), ...completedWorkouts.map((session) => dateKey(session.completedAt ?? session.startedAt)), ...activeWeightEntries.map((entry) => dateKey(entry.recordedAt))]);
  let streak = 0; const cursor = new Date(today); while (activityDays.has(dateKey(cursor))) { streak += 1; cursor.setDate(cursor.getDate() - 1); }
  // Cung 1 phep tinh voi man Tien do: can nhieu lan trong ngay van chi dong gop 1 trung binh ngay.
  const weeklyWeights = getWeeklyWeightSummaries(activeWeightEntries);
  const currentWeek = weeklyWeights.at(-1);
  const previousWeek = weeklyWeights.at(-2);
  const currentAverage = currentWeek?.averageKg ?? null;
  const weeklyChange = currentWeek && previousWeek ? currentWeek.averageKg - previousWeek.averageKg : null;
  const restart = () => { resetOnboarding(); router.replace('/'); };

  return <Screen>
    <View style={styles.topRow}><View><Text style={sharedStyles.eyebrow}>{new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' }).format(today).toUpperCase()}</Text><Text style={sharedStyles.title}>Hôm nay của bạn</Text></View><View style={styles.streak}><Text style={styles.streakValue}>🔥 {streak}</Text><Text style={styles.streakLabel}>ngày liên tiếp</Text></View></View>
    <InfoCard style={styles.targetCard}><View style={styles.cardTopRow}><Text style={styles.cardEyebrow}>MỤC TIÊU DINH DƯỠNG ƯỚC TÍNH</Text><Text style={styles.goalBadge}>{goalLabels[completedProfile.goal]}</Text></View><Text style={styles.targetTitle}>{recommendation.targetCalories} kcal/ngày</Text><Text style={styles.targetMeta}>Protein {recommendation.proteinGrams}g ({recommendation.proteinPerKg}g/kg) · Carb {recommendation.carbsGrams}g · Fat {recommendation.fatGrams}g</Text><Text style={styles.targetNote}>Nền {recommendation.baseDailyCalories} + hoạt động {recommendation.activityCaloriesPerDay} = maintenance {recommendation.maintenanceCalories} kcal. Mục tiêu {recommendation.calorieAdjustment >= 0 ? '+' : ''}{recommendation.calorieAdjustment} kcal, gồm hiệu chỉnh xu hướng {adaptiveNutrition.enabled ? `${adaptiveNutrition.calorieAdjustment >= 0 ? '+' : ''}${adaptiveNutrition.calorieAdjustment}` : 'đang tắt'} kcal. Hôm nay: {Math.round(todayCalories)} kcal · {Math.round(todayProtein)}g protein.</Text></InfoCard>
    <InfoCard><View style={styles.cardTopRow}><View><Text style={sharedStyles.sectionTitle}>Xu hướng cân nặng tuần</Text><Text style={sharedStyles.body}>{currentAverage === null ? 'Chưa có lần cân tuần này.' : `${currentAverage.toFixed(1)} kg từ ${currentWeek?.distinctDays ?? 0} ngày cân (${currentWeek?.measurementCount ?? 0} lần).`}</Text></View>{weeklyChange !== null ? <Text style={styles.change}>{weeklyChange > 0 ? '+' : ''}{weeklyChange.toFixed(1)} kg</Text> : null}</View><Text style={styles.trendNote}>{weeklyChange === null ? 'Cần ít nhất dữ liệu ở hai tuần để kết luận xu hướng; không diễn giải từ một chênh lệch trong ngày.' : 'So với trung bình tuần trước. Hiệu chỉnh tự động chỉ dùng hai tuần đã kết thúc và đủ dữ liệu.'}</Text></InfoCard>
    <View style={styles.sectionHeader}><Text style={sharedStyles.sectionTitle}>Việc chính hôm nay</Text><Text style={sharedStyles.body}>Ghi nhanh nhưng vẫn đủ dữ liệu để tính xu hướng.</Text></View>
    <Pressable accessibilityRole="button" onPress={() => router.push('/nutrition')} style={styles.actionCard}><View style={[styles.actionIcon, styles.nutritionIcon]}><Text style={styles.actionIconLabel}>N</Text></View><View style={styles.actionCopy}><Text style={styles.actionTitle}>Ghi bữa ăn</Text><Text style={styles.actionDescription}>{todayEntries.length ? `${todayEntries.length} món · ${Math.round(todayCalories)} kcal` : 'Chọn thực phẩm rồi mới chọn hàm lượng.'}</Text></View><Text style={styles.chevron}>›</Text></Pressable>
    <Pressable accessibilityRole="button" onPress={() => router.push('/training')} style={styles.actionCard}><View style={[styles.actionIcon, styles.trainingIcon]}><Text style={styles.actionIconLabel}>T</Text></View><View style={styles.actionCopy}><Text style={styles.actionTitle}>{activeWorkout ? 'Tiếp tục buổi tập' : 'Mở lịch tập'}</Text><Text style={styles.actionDescription}>{activeWorkout ? 'Timer và log set đang hoạt động.' : `${programName} · ${completedProfile.equipmentIds.length} thiết bị · ${completedWorkouts.length} buổi đã lưu.`}</Text></View><Text style={styles.chevron}>›</Text></Pressable>
    <SecondaryButton label="Thiết lập lại hồ sơ & thiết bị" onPress={restart}/>
    <InfoCard><Text style={sharedStyles.sectionTitle}>Tài khoản</Text><Text style={sharedStyles.body}>{user?.email}</Text><SecondaryButton label="Đăng xuất" onPress={() => void signOut()}/></InfoCard>
  </Screen>;
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md }, streak: { alignItems: 'center', padding: spacing.md, borderRadius: 18, backgroundColor: '#FFF0D9' }, streakValue: { color: '#8A4F18', fontSize: 20, fontWeight: '900' }, streakLabel: { color: '#8A4F18', fontSize: 10, fontWeight: '700' },
  targetCard: { backgroundColor: colors.primaryStrong, borderColor: colors.primaryStrong }, cardTopRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.md }, cardEyebrow: { color: '#CDE8D4', fontSize: 11, fontWeight: '800', letterSpacing: 1 }, goalBadge: { overflow: 'hidden', paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: 999, color: colors.primaryStrong, backgroundColor: colors.white, fontSize: 11, fontWeight: '800' }, targetTitle: { color: colors.white, fontSize: 28, fontWeight: '900' }, targetMeta: { color: colors.white, fontWeight: '800' }, targetNote: { color: '#DDEDE1', lineHeight: 20 }, change: { color: colors.primaryStrong, fontSize: 20, fontWeight: '900' }, trendNote: { color: colors.textMuted, fontSize: 12, lineHeight: 18 }, sectionHeader: { gap: spacing.xs },
  actionCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: 18, backgroundColor: colors.surface }, actionIcon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 14 }, nutritionIcon: { backgroundColor: '#FFF0D9' }, trainingIcon: { backgroundColor: colors.primarySoft }, actionIconLabel: { color: colors.text, fontWeight: '900' }, actionCopy: { flex: 1, gap: 3 }, actionTitle: { color: colors.text, fontSize: 16, fontWeight: '800' }, actionDescription: { color: colors.textMuted, fontSize: 13, lineHeight: 18 }, chevron: { color: colors.primary, fontSize: 28 },
});
