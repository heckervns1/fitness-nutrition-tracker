import { colors, spacing } from '@fittrack/design-tokens';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { InfoCard, Pill, PrimaryButton, Screen, sharedStyles } from '@/components/ui';
import { useFitnessData } from '@/features/data/fitness-data-context';

type CatalogFood = { id: string; name: string; calories: number; protein: number; carbs: number; fat: number };
const catalog: CatalogFood[] = [
  { id: 'rice', name: 'Cơm trắng chín', calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  { id: 'chicken', name: 'Ức gà chín', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { id: 'egg', name: 'Trứng gà', calories: 155, protein: 13, carbs: 1.1, fat: 11 },
  { id: 'banana', name: 'Chuối', calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
  { id: 'milk', name: 'Sữa tươi không đường', calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3 },
  { id: 'tofu', name: 'Đậu phụ', calories: 76, protein: 8, carbs: 1.9, fat: 4.8 },
];
function round(value: number) { return Math.round(value * 10) / 10; }

export default function NutritionScreen() {
  const router = useRouter();
  const { meals, foodEntries, addMeal, addFoodEntry, removeFoodEntry, nutritionRecommendation: target, adaptiveNutrition } = useFitnessData();
  const [mealId, setMealId] = useState(meals[0]?.id ?? 'breakfast');
  const [newMealName, setNewMealName] = useState('');
  const [query, setQuery] = useState('');
  const [selectedFood, setSelectedFood] = useState<CatalogFood | null>(null);
  const [quantity, setQuantity] = useState('100');
  const [custom, setCustom] = useState({ name: '', calories: '', protein: '', carbs: '', fat: '' });

  const todayEntries = useMemo(() => foodEntries.filter((entry) => new Date(entry.loggedAt).toDateString() === new Date().toDateString()), [foodEntries]);
  const totals = useMemo(() => todayEntries.reduce((sum, entry) => ({ calories: sum.calories + entry.calories, protein: sum.protein + entry.protein, carbs: sum.carbs + entry.carbs, fat: sum.fat + entry.fat }), { calories: 0, protein: 0, carbs: 0, fat: 0 }), [todayEntries]);
  const grams = Number(quantity) > 0 ? Number(quantity) : 100;
  const preview = selectedFood ? { calories: round(selectedFood.calories * grams / 100), protein: round(selectedFood.protein * grams / 100), carbs: round(selectedFood.carbs * grams / 100), fat: round(selectedFood.fat * grams / 100) } : null;
  const mealName = (id: string) => meals.find((meal) => meal.id === id)?.name ?? 'Bữa ăn';

  const saveSelected = () => {
    if (!selectedFood || !preview || grams <= 0) return;
    addFoodEntry({ name: selectedFood.name, mealId, quantityGrams: grams, ...preview, source: 'demo_catalog' });
    setSelectedFood(null); setQuantity('100');
  };
  const saveCustom = () => {
    const values = [custom.calories, custom.protein, custom.carbs, custom.fat].map(Number);
    if (!custom.name.trim() || values.some((value) => !Number.isFinite(value) || value < 0) || grams <= 0) return;
    const scale = grams / 100;
    addFoodEntry({ name: custom.name.trim(), mealId, quantityGrams: grams, calories: round(values[0] * scale), protein: round(values[1] * scale), carbs: round(values[2] * scale), fat: round(values[3] * scale), source: 'user_created' });
    setCustom({ name: '', calories: '', protein: '', carbs: '', fat: '' }); setQuantity('100');
  };

  return <Screen>
    <View style={styles.heading}><Text style={sharedStyles.eyebrow}>DINH DƯỠNG · HÔM NAY</Text><Text style={sharedStyles.title}>{Math.round(totals.calories)} kcal</Text><Text style={sharedStyles.subtitle}>{target ? `Mục tiêu ${target.targetCalories} kcal · nền ${target.baseDailyCalories} + hoạt động ${target.activityCaloriesPerDay} · hiệu chỉnh ${adaptiveNutrition.enabled ? `${adaptiveNutrition.calorieAdjustment >= 0 ? '+' : ''}${adaptiveNutrition.calorieAdjustment}` : 'tắt'} kcal · protein ${target.proteinPerKg}g/kg theo ${target.referenceWeightKg.toFixed(1)} kg` : 'Hoàn tất hồ sơ để có mục tiêu.'}</Text></View>
    <View style={styles.macroRow}>{[['Protein', totals.protein, target?.proteinGrams], ['Carb', totals.carbs, target?.carbsGrams], ['Fat', totals.fat, target?.fatGrams]].map(([label, value, goal]) => <View key={String(label)} style={styles.macroCard}><Text style={styles.macroValue}>{round(Number(value))}g</Text><Text style={styles.macroLabel}>{label}{goal ? ` / ${goal}g` : ''}</Text></View>)}</View>

    <InfoCard><Text style={sharedStyles.sectionTitle}>1. Chọn bữa</Text><View style={sharedStyles.row}>{meals.map((meal) => <Pill key={meal.id} label={meal.name} selected={mealId === meal.id} onPress={() => setMealId(meal.id)} />)}</View>
      <View style={styles.inputRow}><TextInput accessibilityLabel="Tên bữa mới" value={newMealName} onChangeText={setNewMealName} placeholder="Ví dụ: Bữa phụ sau tập" placeholderTextColor={colors.disabled} style={styles.input}/><Pressable accessibilityRole="button" accessibilityLabel="Tạo bữa mới" onPress={() => { const id = addMeal(newMealName); if (id) { setMealId(id); setNewMealName(''); } }} style={styles.smallButton}><Text style={styles.smallButtonText}>＋ Tạo bữa</Text></Pressable></View>
    </InfoCard>

    <InfoCard><Text style={sharedStyles.sectionTitle}>2. Chọn thực phẩm</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Quét mã sản phẩm" onPress={() => router.push({ pathname: '/barcode-scanner', params: { mealId } })} style={styles.scanButton}><View style={styles.scanIcon}><Text style={styles.scanIconText}>▦</Text></View><View style={styles.scanCopy}><Text style={styles.scanTitle}>Quét QR / mã vạch sản phẩm</Text><Text style={styles.scanDescription}>Điền nhanh kcal, protein, carb và fat rồi kiểm tra lại trước khi lưu.</Text></View><Text style={styles.scanArrow}>›</Text></Pressable>
      <TextInput accessibilityLabel="Tìm thực phẩm" value={query} onChangeText={setQuery} placeholder="Tìm món..." placeholderTextColor={colors.disabled} style={styles.input}/><Text style={styles.sourceNote}>Giá trị hiển thị mặc định trên 100 g · catalog demo cần đối chiếu nguồn trước beta.</Text>
      {catalog.filter((food) => food.name.toLocaleLowerCase('vi-VN').includes(query.trim().toLocaleLowerCase('vi-VN'))).map((food) => <Pressable key={food.id} accessibilityRole="button" accessibilityLabel={`Chọn ${food.name}`} onPress={() => { setSelectedFood(food); setQuantity('100'); }} style={[styles.foodRow, selectedFood?.id === food.id && styles.foodSelected]}><View><Text style={styles.foodName}>{food.name}</Text><Text style={styles.foodMeta}>100 g · {food.calories} kcal · P {food.protein} · C {food.carbs} · F {food.fat}</Text></View><Text style={styles.selectLabel}>{selectedFood?.id === food.id ? 'Đã chọn' : 'Chọn'}</Text></Pressable>)}
    </InfoCard>

    {selectedFood && preview ? <InfoCard style={styles.portionCard}><Text style={sharedStyles.sectionTitle}>3. Chọn hàm lượng</Text><Text style={styles.foodName}>{selectedFood.name}</Text><View style={styles.inputRow}><TextInput accessibilityLabel="Khối lượng gram" keyboardType="decimal-pad" value={quantity} onChangeText={setQuantity} style={styles.quantityInput}/><Text style={styles.unit}>g</Text></View><Text style={styles.preview}>{preview.calories} kcal · Protein {preview.protein}g · Carb {preview.carbs}g · Fat {preview.fat}g</Text><PrimaryButton label={`Thêm vào ${mealName(mealId)}`} onPress={saveSelected}/></InfoCard> : null}

    <InfoCard><Text style={sharedStyles.sectionTitle}>Tạo thực phẩm cá nhân</Text><Text style={sharedStyles.body}>Nhập đầy đủ dinh dưỡng trên 100 g từ nhãn sản phẩm; sau đó chọn khối lượng thực tế.</Text>
      <TextInput accessibilityLabel="Tên thực phẩm tự nhập" value={custom.name} onChangeText={(value) => setCustom((item) => ({ ...item, name: value }))} placeholder="Tên thực phẩm" placeholderTextColor={colors.disabled} style={styles.input}/>
      <View style={styles.customGrid}>{(['calories', 'protein', 'carbs', 'fat'] as const).map((field) => <TextInput key={field} accessibilityLabel={`Tự nhập ${field}`} keyboardType="decimal-pad" value={custom[field]} onChangeText={(value) => setCustom((item) => ({ ...item, [field]: value }))} placeholder={field === 'calories' ? 'kcal / 100g' : `${field} g / 100g`} placeholderTextColor={colors.disabled} style={styles.customInput}/>)}</View>
      <View style={styles.inputRow}><TextInput accessibilityLabel="Khối lượng món tự nhập gram" keyboardType="decimal-pad" value={quantity} onChangeText={setQuantity} style={styles.quantityInput}/><Text style={styles.unit}>g thực tế</Text></View><PrimaryButton label={`Lưu vào ${mealName(mealId)}`} disabled={!custom.name || !custom.calories || !custom.protein || !custom.carbs || !custom.fat} onPress={saveCustom}/>
    </InfoCard>

    <Text style={sharedStyles.sectionTitle}>Nhật ký hôm nay</Text>{meals.map((meal) => { const entries = todayEntries.filter((entry) => entry.mealId === meal.id); if (!entries.length) return null; return <InfoCard key={meal.id}><Text style={styles.mealTitle}>{meal.name}</Text>{entries.map((entry) => <View key={entry.id} style={styles.entryRow}><View style={styles.entryCopy}><Text style={styles.foodName}>{entry.name}</Text><Text style={styles.foodMeta}>{entry.quantityGrams}{entry.quantityUnit ?? 'g'} · {Math.round(entry.calories)} kcal · P {entry.protein} · C {entry.carbs} · F {entry.fat}</Text>{entry.barcode ? <Text style={styles.entrySource}>Mã {entry.barcode} · {entry.sourceLabel}</Text> : null}</View><Pressable accessibilityRole="button" accessibilityLabel={`Xóa ${entry.name}`} onPress={() => removeFoodEntry(entry.id)}><Text style={styles.remove}>Xóa</Text></Pressable></View>)}</InfoCard>; })}
  </Screen>;
}

const styles = StyleSheet.create({
  heading: { gap: spacing.xs }, macroRow: { flexDirection: 'row', gap: spacing.sm }, macroCard: { flex: 1, padding: spacing.md, borderRadius: 16, backgroundColor: colors.primarySoft }, macroValue: { color: colors.primaryStrong, fontSize: 18, fontWeight: '800' }, macroLabel: { color: colors.textMuted, fontSize: 11 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm }, input: { flex: 1, minHeight: 48, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: 14, color: colors.text, backgroundColor: colors.background },
  smallButton: { padding: spacing.md, borderRadius: 14, backgroundColor: colors.primarySoft }, smallButtonText: { color: colors.primaryStrong, fontWeight: '800' }, sourceNote: { color: colors.textMuted, fontSize: 12 },
  scanButton: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderWidth: 1, borderColor: colors.primary, borderRadius: 16, backgroundColor: colors.primarySoft }, scanIcon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.primary }, scanIconText: { color: colors.white, fontSize: 25, fontWeight: '900' }, scanCopy: { flex: 1, gap: 2 }, scanTitle: { color: colors.primaryStrong, fontSize: 16, fontWeight: '900' }, scanDescription: { color: colors.textMuted, fontSize: 12, lineHeight: 18 }, scanArrow: { color: colors.primaryStrong, fontSize: 30 },
  foodRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: 14 }, foodSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft }, foodName: { color: colors.text, fontWeight: '800' }, foodMeta: { color: colors.textMuted, fontSize: 12, lineHeight: 18 }, selectLabel: { color: colors.primary, fontWeight: '800' },
  portionCard: { borderColor: colors.primary }, quantityInput: { width: 110, minHeight: 50, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: 14, color: colors.text, backgroundColor: colors.background, fontSize: 18, fontWeight: '800' }, unit: { color: colors.textMuted, fontWeight: '700' }, preview: { color: colors.primaryStrong, fontSize: 16, fontWeight: '800' },
  customGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }, customInput: { width: '48%', minHeight: 48, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: 14, color: colors.text, backgroundColor: colors.background }, mealTitle: { color: colors.primaryStrong, fontSize: 18, fontWeight: '900' }, entryRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border }, entryCopy: { flex: 1 }, entrySource: { color: colors.primaryStrong, fontSize: 11, marginTop: 2 }, remove: { color: '#A23D36', fontWeight: '700' },
});
