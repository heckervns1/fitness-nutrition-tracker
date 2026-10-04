import { colors, spacing } from '@fittrack/design-tokens';
import {
  getNutritionRecommendation,
  estimateRestingCalories,
  parseDecimalInput,
  parseIntegerInput,
  type BiologicalSex,
  type CardioPreference,
  type EquipmentId,
  type GoalPace,
  type FocusVolumeStrategy,
  type PlannedActivity,
  type SessionDuration,
  type TrainingGoal,
  type TrainingLocation,
  type TrainingMuscleGroup,
  type Weekday,
} from '@fittrack/shared';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ChoiceCard, InfoCard, Pill, PrimaryButton, Screen, SecondaryButton, sharedStyles, StepProgress } from '@/components/ui';
import { useFitnessData } from '@/features/data/fitness-data-context';
import { getProgramOptions, PROFILE_LIMITS, useOnboarding } from '@/features/onboarding/onboarding-context';

const goals: { value: TrainingGoal; title: string; description: string }[] = [
  { value: 'fat_loss', title: 'Giảm mỡ, giữ cơ', description: 'Thâm hụt vừa phải, đủ protein, resistance training và cardio tùy chọn.' },
  { value: 'muscle_gain', title: 'Tăng cơ', description: 'Thặng dư có kiểm soát và volume hypertrophy tăng dần.' },
  { value: 'maintenance', title: 'Duy trì', description: 'Giữ cân quanh mức hiện tại và xây thói quen bền vững.' },
];

const paces: { value: GoalPace; title: string; description: string }[] = [
  { value: 'slow', title: 'Chậm · dễ duy trì', description: 'Biến động nhỏ, dễ giữ hiệu suất và đánh giá xu hướng.' },
  { value: 'moderate', title: 'Vừa · khuyến nghị', description: 'Cân bằng tốc độ với khả năng duy trì và hồi phục.' },
  { value: 'fast', title: 'Nhanh · rủi ro cao hơn', description: 'Tăng nhanh dễ kèm thêm mỡ; giảm nhanh tăng nguy cơ mất khối nạc và hụt hiệu suất.' },
];

const weekdays: { value: Weekday; label: string }[] = [
  { value: 'mon', label: 'T2' }, { value: 'tue', label: 'T3' }, { value: 'wed', label: 'T4' },
  { value: 'thu', label: 'T5' }, { value: 'fri', label: 'T6' }, { value: 'sat', label: 'T7' }, { value: 'sun', label: 'CN' },
];
const durations: SessionDuration[] = [30, 60, 90];
const locations: { value: TrainingLocation; title: string }[] = [
  { value: 'home', title: 'Tại nhà' }, { value: 'small_gym', title: 'Phòng tập nhỏ' }, { value: 'full_gym', title: 'Phòng tập đầy đủ' },
];
const activityPresets = [
  { id: 'badminton-social', name: 'Cầu lông giao lưu', netMet: 4.5 },
  { id: 'badminton-competitive', name: 'Cầu lông cường độ cao', netMet: 7 },
  { id: 'gym', name: 'Tập gym', netMet: 2.5 },
  { id: 'running', name: 'Chạy bộ vừa', netMet: 7 },
  { id: 'cycling', name: 'Đạp xe vừa', netMet: 5.8 },
  { id: 'swimming', name: 'Bơi vừa', netMet: 5 },
  { id: 'football', name: 'Bóng đá giao lưu', netMet: 6 },
  { id: 'brisk-walking', name: 'Đi bộ nhanh', netMet: 2.8 },
];
const equipmentGroups: { title: string; items: { id: EquipmentId; label: string }[] }[] = [
  { title: 'Cơ bản & tạ tự do', items: [
    { id: 'bodyweight', label: 'Bodyweight' }, { id: 'mat', label: 'Thảm' }, { id: 'resistance_band', label: 'Dây kháng lực' },
    { id: 'pull_up_bar', label: 'Xà đơn' }, { id: 'dumbbell', label: 'Dumbbell' }, { id: 'barbell', label: 'Barbell & đĩa tạ' },
    { id: 'squat_rack', label: 'Squat rack' }, { id: 'adjustable_bench', label: 'Ghế điều chỉnh' },
  ] },
  { title: 'Cable & máy thân trên', items: [
    { id: 'cable_station', label: 'Cable station' }, { id: 'lat_pulldown', label: 'Lat pulldown' }, { id: 'seated_row', label: 'Seated row' },
    { id: 'chest_press', label: 'Chest press' }, { id: 'shoulder_press', label: 'Shoulder press' },
  ] },
  { title: 'Máy thân dưới', items: [
    { id: 'leg_press', label: 'Leg press' }, { id: 'leg_extension', label: 'Leg extension' }, { id: 'leg_curl', label: 'Leg curl' }, { id: 'calf_raise', label: 'Calf raise' },
  ] },
  { title: 'Cardio', items: [
    { id: 'treadmill', label: 'Máy chạy bộ' }, { id: 'stationary_bike', label: 'Xe đạp tại chỗ' }, { id: 'elliptical', label: 'Elliptical' },
  ] },
];
const cardioChoices: { value: CardioPreference; title: string; description: string }[] = [
  { value: 'none', title: 'Chưa muốn thêm cardio', description: 'Chỉ lên resistance training; có thể đổi sau.' },
  { value: 'walking', title: 'Đi bộ nhanh', description: 'Tác động thấp, dễ hồi phục.' },
  { value: 'running', title: 'Chạy bộ', description: 'Cardio mạnh hơn; cần tăng dần để quản lý tải.' },
  { value: 'cycling', title: 'Xe đạp', description: 'Tác động thấp, phù hợp ghép ngày nhẹ.' },
  { value: 'mixed', title: 'Linh hoạt', description: 'Luân phiên đi bộ, chạy hoặc xe đạp.' },
];
const muscleChoices: { value: TrainingMuscleGroup; label: string }[] = [
  { value: 'chest', label: 'Ngực' }, { value: 'back', label: 'Lưng' }, { value: 'shoulders', label: 'Vai' },
  { value: 'biceps', label: 'Biceps' }, { value: 'triceps', label: 'Triceps' }, { value: 'quads', label: 'Đùi trước' },
  { value: 'hamstrings', label: 'Đùi sau' }, { value: 'glutes', label: 'Mông' }, { value: 'calves', label: 'Bắp chân' }, { value: 'core', label: 'Core' },
];
const focusStrategies: { value: FocusVolumeStrategy; title: string; description: string }[] = [
  { value: 'redistribute', title: 'Giữ nguyên thời gian', description: 'Tăng set nhóm ưu tiên và giảm nhẹ volume nhóm khác; tổng thời lượng gần như không đổi.' },
  { value: 'extend', title: 'Tăng thời gian buổi tập', description: 'Giữ volume nền của nhóm khác và thêm set/bài cho nhóm ưu tiên.' },
];

const stepTitles = ['Cân nặng khởi tạo', 'Mục tiêu & tốc độ', 'Calories nền', 'Thể thao & hoạt động', 'Lịch thực tế', 'Thiết bị đang có', 'Xác nhận kế hoạch'];

export default function OnboardingScreen() {
  const router = useRouter();
  const { draft, updateDraft, completeOnboarding, completedProfile, isHydrated, isEditing, cancelEditing } = useOnboarding();
  const { addInitialWeight, addWeightEntry } = useFitnessData();
  const [step, setStep] = useState(0);
  const [weightText, setWeightText] = useState(draft.startingWeightKg ? String(draft.startingWeightKg) : '');
  const [ageText, setAgeText] = useState(draft.age ? String(draft.age) : '');
  const [heightText, setHeightText] = useState(draft.heightCm ? String(draft.heightCm) : '');
  const [customActivityName, setCustomActivityName] = useState('');
  const [customActivityHours, setCustomActivityHours] = useState('');
  const [customActivityCalories, setCustomActivityCalories] = useState('');

  const programOptions = useMemo(() => getProgramOptions(draft.availableDays.length), [draft.availableDays.length]);
  const recommendation = useMemo(() => {
    if (!draft.startingWeightKg || !draft.goal || !draft.goalPace || !draft.age || !draft.heightCm || !draft.biologicalSex) return null;
    return getNutritionRecommendation({
      startingWeightKg: draft.startingWeightKg, goal: draft.goal, goalPace: draft.goalPace,
      age: draft.age, heightCm: draft.heightCm, biologicalSex: draft.biologicalSex, plannedActivities: draft.plannedActivities,
    });
  }, [draft]);

  useEffect(() => { if (isHydrated && completedProfile && !isEditing) router.replace('/today'); }, [completedProfile, isEditing, isHydrated, router]);
  if (!isHydrated) return <Screen><Text style={sharedStyles.title}>Đang tải dữ liệu...</Text></Screen>;

  const weightValid = Boolean(draft.startingWeightKg && draft.startingWeightKg >= PROFILE_LIMITS.minWeightKg && draft.startingWeightKg <= PROFILE_LIMITS.maxWeightKg);
  const ageValid = Boolean(draft.age && draft.age >= PROFILE_LIMITS.minAge && draft.age <= PROFILE_LIMITS.maxAge);
  const heightValid = Boolean(draft.heightCm && draft.heightCm >= PROFILE_LIMITS.minHeightCm && draft.heightCm <= PROFILE_LIMITS.maxHeightCm);
  const weightHint = weightText.trim() && !weightValid
    ? (parseDecimalInput(weightText) === null ? 'Chỉ nhập số, ví dụ 68.5 hoặc 68,5.' : `Cân nặng cần trong khoảng ${PROFILE_LIMITS.minWeightKg}–${PROFILE_LIMITS.maxWeightKg} kg.`)
    : null;
  const bodyHint = ageText.trim() && !ageValid
    ? (draft.age !== null && draft.age < PROFILE_LIMITS.minAge
      ? 'FitTrack chưa hỗ trợ tính mục tiêu tự động cho người dưới 18 tuổi. Hãy hỏi ý kiến bác sĩ hoặc chuyên gia dinh dưỡng.'
      : `Tuổi cần là số nguyên trong khoảng ${PROFILE_LIMITS.minAge}–${PROFILE_LIMITS.maxAge}.`)
    : heightText.trim() && !heightValid ? `Chiều cao cần trong khoảng ${PROFILE_LIMITS.minHeightCm}–${PROFILE_LIMITS.maxHeightCm} cm.` : null;

  const canContinue = [
    weightValid,
    Boolean(draft.goal && draft.goalPace),
    Boolean(ageValid && heightValid && draft.biologicalSex),
    draft.plannedActivities.every((activity) => activity.hoursPerWeek > 0 && activity.caloriesPerHour > 0),
    Boolean(draft.availableDays.length && draft.sessionDurationMinutes && draft.trainingLocation),
    draft.equipmentIds.length > 0,
    Boolean(draft.selectedProgramId),
  ][step];

  const toggleEquipment = (id: EquipmentId) => updateDraft({
    equipmentIds: draft.equipmentIds.includes(id) ? draft.equipmentIds.filter((item) => item !== id) : [...draft.equipmentIds, id],
    selectedProgramId: null,
  });
  const toggleDay = (day: Weekday) => updateDraft({
    availableDays: draft.availableDays.includes(day) ? draft.availableDays.filter((item) => item !== day) : draft.availableDays.length < 6 ? [...draft.availableDays, day] : draft.availableDays,
    selectedProgramId: null,
  });
  const toggleActivityPreset = (preset: typeof activityPresets[number]) => {
    const selected = draft.plannedActivities.some((activity) => activity.id === preset.id);
    if (selected) return updateDraft({ plannedActivities: draft.plannedActivities.filter((activity) => activity.id !== preset.id) });
    const caloriesPerHour = Math.round((preset.netMet * (draft.startingWeightKg ?? 60)) / 10) * 10;
    updateDraft({ plannedActivities: [...draft.plannedActivities, { id: preset.id, name: preset.name, hoursPerWeek: 1, caloriesPerHour, source: 'preset' }] });
  };
  const toggleFocusMuscle = (muscle: TrainingMuscleGroup) => updateDraft({
    focusMuscleGroups: draft.focusMuscleGroups.includes(muscle)
      ? draft.focusMuscleGroups.filter((item) => item !== muscle)
      : draft.focusMuscleGroups.length < 2 ? [...draft.focusMuscleGroups, muscle] : draft.focusMuscleGroups,
  });
  const updateActivity = (id: string, patch: Partial<PlannedActivity>) => updateDraft({ plannedActivities: draft.plannedActivities.map((activity) => activity.id === id ? { ...activity, ...patch } : activity) });
  const addCustomActivity = () => {
    const hoursPerWeek = parseDecimalInput(customActivityHours); const caloriesPerHour = parseDecimalInput(customActivityCalories); const name = customActivityName.trim();
    if (!name || hoursPerWeek === null || hoursPerWeek <= 0 || hoursPerWeek > 100 || caloriesPerHour === null || caloriesPerHour <= 0 || caloriesPerHour > 3000) return;
    updateDraft({ plannedActivities: [...draft.plannedActivities, { id: `custom-${draft.plannedActivities.length}-${name.toLowerCase().replace(/\s+/g, '-')}`, name, hoursPerWeek, caloriesPerHour, source: 'custom' }] });
    setCustomActivityName(''); setCustomActivityHours(''); setCustomActivityCalories('');
  };
  const continueFlow = () => {
    if (!canContinue) return;
    if (step < stepTitles.length - 1) return setStep((value) => value + 1);
    const previousWeight = completedProfile?.startingWeightKg;
    const wasEditing = isEditing;
    if (completeOnboarding() && draft.startingWeightKg) {
      // Sua ho so: chi them 1 lan can thu cong neu so can doi, k ghi de lan can khoi tao.
      if (!wasEditing) addInitialWeight(draft.startingWeightKg);
      else if (previousWeight !== draft.startingWeightKg) addWeightEntry(draft.startingWeightKg);
      router.replace('/today');
    }
  };
  const leaveEditing = () => { cancelEditing(); router.replace('/today'); };

  return <Screen>
    <View style={styles.brandRow}><Text style={styles.brand}>{isEditing ? 'CHỈNH SỬA HỒ SƠ' : 'FITTRACK VN'}</Text><Text style={styles.stepLabel}>{step + 1}/{stepTitles.length}</Text></View>
    <StepProgress current={step + 1} total={stepTitles.length} />
    <View style={styles.heading}><Text style={sharedStyles.eyebrow}>BƯỚC {step + 1}</Text><Text style={sharedStyles.title}>{stepTitles[step]}</Text></View>

    {step === 0 ? <InfoCard>
      <Text style={sharedStyles.body}>Nhập lần cân đầu tiên. App sẽ dùng trung bình tuần, không đánh giá tiến độ từ một lần cân đơn lẻ.</Text>
      <View style={styles.inlineInput}><TextInput accessibilityLabel="Cân nặng khởi tạo kilogram" keyboardType="decimal-pad" value={weightText} onChangeText={(value) => { setWeightText(value); updateDraft({ startingWeightKg: parseDecimalInput(value) }); }} placeholder="Ví dụ 68.5" placeholderTextColor={colors.disabled} style={styles.input}/><Text style={styles.unit}>kg</Text></View>
      {weightHint ? <Text accessibilityRole="alert" style={styles.hint}>{weightHint}</Text> : null}
    </InfoCard> : null}

    {step === 1 ? <View style={styles.options}>
      {goals.map((item) => <ChoiceCard key={item.value} {...item} selected={draft.goal === item.value} onPress={() => updateDraft({ goal: item.value })} />)}
      <Text style={sharedStyles.sectionTitle}>Tốc độ mong muốn</Text>
      {paces.map((item) => <ChoiceCard key={item.value} {...item} selected={draft.goalPace === item.value} onPress={() => updateDraft({ goalPace: item.value })} />)}
      <Text style={styles.warning}>Nhanh không đồng nghĩa tốt hơn: tăng cân nhanh thường tăng thêm mỡ; giảm nhanh có thể làm giảm khối nạc, hiệu suất và khả năng duy trì.</Text>
    </View> : null}

    {step === 2 ? <View style={styles.options}>
      <InfoCard><Text style={sharedStyles.body}>Mifflin–St Jeor cần tuổi, chiều cao và giới tính sinh học để ước tính năng lượng nghỉ. Đây không phải phép đo chuyển hóa trực tiếp.</Text>
        <TextInput accessibilityLabel="Tuổi" keyboardType="number-pad" value={ageText} onChangeText={(value) => { setAgeText(value); updateDraft({ age: parseIntegerInput(value) }); }} placeholder="Tuổi (18–80)" placeholderTextColor={colors.disabled} style={styles.input}/>
        <TextInput accessibilityLabel="Chiều cao centimeter" keyboardType="decimal-pad" value={heightText} onChangeText={(value) => { setHeightText(value); updateDraft({ heightCm: parseDecimalInput(value) }); }} placeholder="Chiều cao cm" placeholderTextColor={colors.disabled} style={styles.input}/>
        {bodyHint ? <Text accessibilityRole="alert" style={styles.hint}>{bodyHint}</Text> : null}
      </InfoCard>
      <Text style={sharedStyles.sectionTitle}>Giới tính dùng cho công thức</Text>
      {([{ value: 'female', title: 'Nữ' }, { value: 'male', title: 'Nam' }] as { value: BiologicalSex; title: string }[]).map((item) => <ChoiceCard key={item.value} title={item.title} selected={draft.biologicalSex === item.value} onPress={() => updateDraft({ biologicalSex: item.value })} />)}
      {draft.startingWeightKg && draft.age && draft.heightCm && draft.biologicalSex ? <InfoCard style={styles.baseCard}><Text style={styles.baseEyebrow}>CÔNG ĐOẠN 1 · CHƯA CỘNG THỂ THAO</Text><Text style={styles.baseValue}>{Math.round(estimateRestingCalories({ weightKg: draft.startingWeightKg, heightCm: draft.heightCm, age: draft.age, biologicalSex: draft.biologicalSex }))} kcal nghỉ/ngày</Text><Text style={sharedStyles.body}>Calories nền sinh hoạt: khoảng {Math.round(estimateRestingCalories({ weightKg: draft.startingWeightKg, heightCm: draft.heightCm, age: draft.age, biologicalSex: draft.biologicalSex }) * 1.2 / 10) * 10} kcal/ngày. Bước sau mới cộng hoạt động có kế hoạch.</Text></InfoCard> : null}
      <Text style={styles.medical}>Nếu dưới 18 tuổi, đang mang thai/cho con bú, có bệnh thận, tiểu đường, bệnh nền, chế độ ăn điều trị hoặc tiền sử rối loạn ăn uống: không dùng mục tiêu tự động này; hãy trao đổi với bác sĩ/chuyên gia dinh dưỡng.</Text>
    </View> : null}

    {step === 3 ? <View style={styles.options}>
      <Text style={sharedStyles.subtitle}>Tick hoạt động thường làm, sau đó nhập tổng số giờ mỗi tuần. Calories/giờ là ước tính ròng và có thể sửa theo đồng hồ hoặc dữ liệu của bạn.</Text>
      <View style={sharedStyles.row}>{activityPresets.map((preset) => <Pill key={preset.id} label={preset.name} selected={draft.plannedActivities.some((activity) => activity.id === preset.id)} onPress={() => toggleActivityPreset(preset)}/>)}</View>
      {draft.plannedActivities.map((activity) => <InfoCard key={activity.id}><View style={styles.activityHeader}><Text style={sharedStyles.sectionTitle}>{activity.name}</Text><Pressable accessibilityRole="button" onPress={() => updateDraft({ plannedActivities: draft.plannedActivities.filter((item) => item.id !== activity.id) })}><Text style={styles.removeActivity}>Xóa</Text></Pressable></View><View style={styles.activityInputs}><View style={styles.activityInputGroup}><Text style={styles.inputLabel}>GIỜ/TUẦN</Text><TextInput accessibilityLabel={`Số giờ ${activity.name} mỗi tuần`} keyboardType="decimal-pad" value={String(activity.hoursPerWeek)} onChangeText={(value) => updateActivity(activity.id, { hoursPerWeek: Math.min(100, parseDecimalInput(value) ?? 0) })} style={styles.input}/></View><View style={styles.activityInputGroup}><Text style={styles.inputLabel}>KCAL RÒNG/GIỜ</Text><TextInput accessibilityLabel={`Calories mỗi giờ ${activity.name}`} keyboardType="number-pad" value={String(activity.caloriesPerHour)} onChangeText={(value) => updateActivity(activity.id, { caloriesPerHour: Math.min(3000, parseDecimalInput(value) ?? 0) })} style={styles.input}/></View></View><Text style={styles.activityTotal}>≈ {Math.round(activity.hoursPerWeek * activity.caloriesPerHour / 7)} kcal/ngày tính trung bình tuần</Text></InfoCard>)}
      <InfoCard><Text style={sharedStyles.sectionTitle}>Hoạt động không có trong danh sách</Text><TextInput accessibilityLabel="Tên hoạt động tự nhập" value={customActivityName} onChangeText={setCustomActivityName} placeholder="Ví dụ: leo núi" placeholderTextColor={colors.disabled} style={styles.input}/><View style={styles.activityInputs}><TextInput accessibilityLabel="Số giờ hoạt động tự nhập mỗi tuần" keyboardType="decimal-pad" value={customActivityHours} onChangeText={setCustomActivityHours} placeholder="Giờ/tuần" placeholderTextColor={colors.disabled} style={[styles.input, styles.activityInputGroup]}/><TextInput accessibilityLabel="Calories hoạt động tự nhập mỗi giờ" keyboardType="number-pad" value={customActivityCalories} onChangeText={setCustomActivityCalories} placeholder="kcal ròng/giờ" placeholderTextColor={colors.disabled} style={[styles.input, styles.activityInputGroup]}/></View><PrimaryButton label="Thêm hoạt động" disabled={!customActivityName.trim() || !((parseDecimalInput(customActivityHours) ?? 0) > 0) || !((parseDecimalInput(customActivityCalories) ?? 0) > 0)} onPress={addCustomActivity}/></InfoCard>
      {recommendation ? <InfoCard style={styles.activitySummary}><Text style={styles.baseEyebrow}>CÔNG ĐOẠN 2</Text><Text style={styles.baseValue}>+{recommendation.activityCaloriesPerDay} kcal hoạt động/ngày</Text><Text style={sharedStyles.body}>Maintenance mới: {recommendation.baseDailyCalories} nền + {recommendation.activityCaloriesPerDay} hoạt động = {recommendation.maintenanceCalories} kcal/ngày.</Text></InfoCard> : null}
    </View> : null}

    {step === 4 ? <View style={styles.options}>
      <Text style={sharedStyles.sectionTitle}>Ngày có thể tập</Text><View style={sharedStyles.row}>{weekdays.map((day) => <Pill key={day.value} label={day.label} selected={draft.availableDays.includes(day.value)} onPress={() => toggleDay(day.value)} />)}</View>
      <Text style={sharedStyles.body}>{draft.availableDays.length} buổi/tuần · tối đa 6</Text>
      <Text style={sharedStyles.sectionTitle}>Ngân sách thời gian</Text><View style={sharedStyles.row}>{durations.map((value) => <Pill key={value} label={`${value} phút`} selected={draft.sessionDurationMinutes === value} onPress={() => updateDraft({ sessionDurationMinutes: value, selectedProgramId: null })} />)}</View>
      <Text style={sharedStyles.sectionTitle}>Nơi tập chính</Text>{locations.map((item) => <ChoiceCard key={item.value} title={item.title} selected={draft.trainingLocation === item.value} onPress={() => updateDraft({ trainingLocation: item.value, selectedProgramId: null })} />)}
    </View> : null}

    {step === 5 ? <View style={styles.options}>
      <Text style={sharedStyles.subtitle}>Chỉ tick đúng thiết bị bạn thực sự có. Generator sẽ không đưa bài cần máy chưa chọn.</Text>
      <Image source={require('../../assets/images/training/equipment-guide.jpg')} resizeMode="cover" style={styles.equipmentGuide}/>
      <Text style={styles.imageCaption}>Ảnh minh họa để nhận diện nhóm thiết bị phổ biến; hãy tick theo máy thực tế tại phòng tập.</Text>
      {equipmentGroups.map((group) => <InfoCard key={group.title}><Text style={sharedStyles.sectionTitle}>{group.title}</Text><View style={sharedStyles.row}>{group.items.map((item) => <Pill key={item.id} label={item.label} selected={draft.equipmentIds.includes(item.id)} onPress={() => toggleEquipment(item.id)} />)}</View></InfoCard>)}
      {draft.goal === 'fat_loss' ? <><Text style={sharedStyles.sectionTitle}>Bạn muốn ghép cardio nào?</Text>{cardioChoices.map((item) => <ChoiceCard key={item.value} {...item} selected={draft.cardioPreference === item.value} onPress={() => updateDraft({ cardioPreference: item.value })} />)}</> : null}
    </View> : null}

    {step === 6 ? <View style={styles.options}>
      {recommendation ? <InfoCard style={styles.targetCard}><Text style={styles.targetEyebrow}>MỤC TIÊU DINH DƯỠNG ƯỚC TÍNH</Text><Text style={styles.targetCalories}>{recommendation.targetCalories} kcal/ngày</Text><Text style={styles.targetMacros}>Protein {recommendation.proteinGrams}g ({recommendation.proteinPerKg}g/kg) · Carb {recommendation.carbsGrams}g · Fat {recommendation.fatGrams}g</Text><Text style={styles.targetNote}>{recommendation.baseDailyCalories} calories nền + {recommendation.activityCaloriesPerDay} từ hoạt động = maintenance {recommendation.maintenanceCalories} kcal. Mục tiêu chênh {recommendation.calorieAdjustment >= 0 ? '+' : ''}{recommendation.calorieAdjustment} kcal; đánh giá lại bằng trung bình cân nặng sau 2–3 tuần.</Text></InfoCard> : null}
      <Text style={sharedStyles.sectionTitle}>Chọn cấu trúc lịch</Text>{programOptions.map((item) => <ChoiceCard key={item.id} title={`${item.name}${item.recommended ? ' · Khuyến nghị' : ''}`} description={`${item.split}. ${item.summary} Dùng ${draft.equipmentIds.length} thiết bị đã tick.`} selected={draft.selectedProgramId === item.id} onPress={() => updateDraft({ selectedProgramId: item.id })} />)}
      <InfoCard><Text style={sharedStyles.sectionTitle}>Nhóm cơ muốn ưu tiên</Text><Text style={sharedStyles.body}>Không bắt buộc · chọn tối đa 2 nhóm. Generator đặt mục tiêu cộng tối đa 3–4 set trực tiếp/tuần cho mỗi nhóm trong giới hạn thời gian và hồi phục, rồi hiển thị volume thực tế.</Text><View style={sharedStyles.row}>{muscleChoices.map((item) => <Pill key={item.value} label={item.label} selected={draft.focusMuscleGroups.includes(item.value)} onPress={() => toggleFocusMuscle(item.value)}/>)}</View></InfoCard>
      {draft.focusMuscleGroups.length > 0 ? <><Text style={sharedStyles.sectionTitle}>Bù ngân sách volume</Text>{focusStrategies.map((item) => <ChoiceCard key={item.value} {...item} selected={draft.focusVolumeStrategy === item.value} onPress={() => updateDraft({ focusVolumeStrategy: item.value })}/>)}</> : null}
      <Text style={styles.medical}>Dừng tập và tìm trợ giúp phù hợp nếu đau ngực, khó thở bất thường, chóng mặt/ngất hoặc đau sắc. App không chẩn đoán hay điều trị chấn thương.</Text>
    </View> : null}

    <View style={styles.footer}>{step > 0 ? <SecondaryButton label="Quay lại" onPress={() => setStep((value) => value - 1)} /> : null}<PrimaryButton label={step === stepTitles.length - 1 ? (isEditing ? 'Lưu thay đổi' : 'Tạo kế hoạch') : 'Tiếp tục'} disabled={!canContinue} onPress={continueFlow}/>{isEditing ? <SecondaryButton label="Hủy chỉnh sửa" onPress={leaveEditing}/> : null}</View>
  </Screen>;
}

const styles = StyleSheet.create({
  equipmentGuide: { width: '100%', height: 180, borderRadius: 18, backgroundColor: colors.primarySoft }, imageCaption: { color: colors.textMuted, fontSize: 12, lineHeight: 18 },
  baseCard: { backgroundColor: colors.primarySoft }, baseEyebrow: { color: colors.primaryStrong, fontSize: 11, fontWeight: '900', letterSpacing: 1 }, baseValue: { color: colors.primaryStrong, fontSize: 22, fontWeight: '900' }, activityHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md }, removeActivity: { color: '#A13F36', fontWeight: '800' }, activityInputs: { flexDirection: 'row', gap: spacing.md }, activityInputGroup: { flex: 1, minWidth: 0 }, inputLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '800' }, activityTotal: { color: colors.primaryStrong, fontSize: 12, fontWeight: '800' }, activitySummary: { backgroundColor: '#FFF8EE' },
  brandRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { color: colors.text, fontWeight: '900', letterSpacing: 1.2 }, stepLabel: { color: colors.textMuted, fontWeight: '700' },
  heading: { gap: spacing.xs }, options: { gap: spacing.md }, footer: { marginTop: 'auto', gap: spacing.xs, paddingTop: spacing.lg },
  inlineInput: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  hint: { color: '#8A4F18', fontSize: 13, lineHeight: 19, fontWeight: '700' },
  input: { flex: 1, minWidth: 0, minHeight: 50, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: 14, color: colors.text, backgroundColor: colors.background, fontSize: 17 },
  unit: { color: colors.textMuted, fontWeight: '800' }, warning: { color: '#8A4F18', backgroundColor: '#FFF3E3', padding: spacing.md, borderRadius: 14, lineHeight: 21 },
  medical: { color: '#7A3E38', backgroundColor: '#FFF0EE', padding: spacing.md, borderRadius: 14, fontSize: 13, lineHeight: 20 },
  targetCard: { backgroundColor: colors.primaryStrong, borderColor: colors.primaryStrong }, targetEyebrow: { color: '#CDE8D4', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  targetCalories: { color: colors.white, fontSize: 27, fontWeight: '900' }, targetMacros: { color: colors.white, fontSize: 15, fontWeight: '700' }, targetNote: { color: '#DDEDE1', lineHeight: 20 },
});
