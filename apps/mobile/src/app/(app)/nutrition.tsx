import { colors, spacing } from '@fittrack/design-tokens';
import { parseDecimalInput } from '@fittrack/shared';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { InfoCard, Pill, PrimaryButton, Screen, sharedStyles } from '@/components/ui';
import { useFitnessData } from '@/features/data/fitness-data-context';

type CatalogFood = { id: string; name: string; calories: number; protein: number; carbs: number; fat: number };
// Gia tri tham khao tren 100 g, lam tron tu USDA FoodData Central (SR Legacy). Mon nau that co the lech;
// day chua phai bang thanh phan thuc pham Viet Nam (can kiem tra license truoc khi import).
const catalog: CatalogFood[] = [
  { id: 'rice', name: 'Cơm trắng (chín)', calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  { id: 'brown-rice', name: 'Cơm gạo lứt (chín)', calories: 123, protein: 2.7, carbs: 25.6, fat: 1 },
  { id: 'rice-noodle', name: 'Bún / bánh phở (sợi đã luộc)', calories: 108, protein: 1.8, carbs: 24, fat: 0.2 },
  { id: 'white-bread', name: 'Bánh mì trắng', calories: 266, protein: 8.9, carbs: 49, fat: 3.3 },
  { id: 'oats', name: 'Yến mạch (khô)', calories: 389, protein: 16.9, carbs: 66.3, fat: 6.9 },
  { id: 'sweet-potato', name: 'Khoai lang luộc', calories: 76, protein: 1.4, carbs: 17.7, fat: 0.1 },
  { id: 'potato', name: 'Khoai tây luộc', calories: 86, protein: 1.7, carbs: 20, fat: 0.1 },
  { id: 'corn', name: 'Bắp (ngô) luộc', calories: 96, protein: 3.4, carbs: 21, fat: 1.5 },
  { id: 'chicken', name: 'Ức gà (chín)', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { id: 'chicken-thigh', name: 'Đùi gà bỏ da (chín)', calories: 209, protein: 26, carbs: 0, fat: 10.9 },
  { id: 'pork-tenderloin', name: 'Thịt heo thăn (chín)', calories: 143, protein: 26, carbs: 0, fat: 3.5 },
  { id: 'beef-90', name: 'Thịt bò xay 90% nạc (chín)', calories: 217, protein: 26, carbs: 0, fat: 11.8 },
  { id: 'salmon', name: 'Cá hồi (chín)', calories: 206, protein: 22, carbs: 0, fat: 12.4 },
  { id: 'tilapia', name: 'Cá rô phi (chín)', calories: 128, protein: 26, carbs: 0, fat: 2.7 },
  { id: 'tuna-can', name: 'Cá ngừ hộp ngâm nước (để ráo)', calories: 116, protein: 25.5, carbs: 0, fat: 0.8 },
  { id: 'shrimp', name: 'Tôm luộc', calories: 99, protein: 24, carbs: 0.2, fat: 0.3 },
  { id: 'egg', name: 'Trứng gà (cả quả)', calories: 155, protein: 13, carbs: 1.1, fat: 11 },
  { id: 'egg-white', name: 'Lòng trắng trứng gà', calories: 52, protein: 10.9, carbs: 0.7, fat: 0.2 },
  { id: 'tofu', name: 'Đậu phụ', calories: 76, protein: 8, carbs: 1.9, fat: 4.8 },
  { id: 'milk', name: 'Sữa tươi không đường', calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3 },
  { id: 'soy-milk', name: 'Sữa đậu nành không đường', calories: 33, protein: 2.9, carbs: 1.7, fat: 1.6 },
  { id: 'greek-yogurt', name: 'Sữa chua Hy Lạp không đường, ít béo', calories: 59, protein: 10.2, carbs: 3.6, fat: 0.4 },
  { id: 'peanut-butter', name: 'Bơ đậu phộng', calories: 588, protein: 25, carbs: 20, fat: 50 },
  { id: 'peanuts', name: 'Đậu phộng rang', calories: 585, protein: 23.7, carbs: 21.5, fat: 49.7 },
  { id: 'almonds', name: 'Hạnh nhân', calories: 579, protein: 21, carbs: 21.6, fat: 49.9 },
  { id: 'cooking-oil', name: 'Dầu ăn thực vật', calories: 884, protein: 0, carbs: 0, fat: 100 },
  { id: 'banana', name: 'Chuối', calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
  { id: 'apple', name: 'Táo', calories: 52, protein: 0.3, carbs: 13.8, fat: 0.2 },
  { id: 'orange', name: 'Cam', calories: 47, protein: 0.9, carbs: 11.8, fat: 0.1 },
  { id: 'mango', name: 'Xoài chín', calories: 60, protein: 0.8, carbs: 15, fat: 0.4 },
  { id: 'watermelon', name: 'Dưa hấu', calories: 30, protein: 0.6, carbs: 7.6, fat: 0.2 },
  { id: 'broccoli', name: 'Bông cải xanh luộc', calories: 35, protein: 2.4, carbs: 7.2, fat: 0.4 },
  { id: 'water-spinach', name: 'Rau muống luộc', calories: 20, protein: 2.1, carbs: 3.7, fat: 0.2 },
  { id: 'cabbage', name: 'Bắp cải luộc', calories: 23, protein: 1.3, carbs: 5.5, fat: 0.1 },
  { id: 'tomato', name: 'Cà chua', calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2 },
  { id: 'cucumber', name: 'Dưa leo', calories: 15, protein: 0.7, carbs: 3.6, fat: 0.1 },
];
// Bo dau de go "uc ga" van ra "Ức gà".
function searchKey(value: string) { return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim(); }
const DEFAULT_VISIBLE_FOODS = 8;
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
  const [formError, setFormError] = useState<string | null>(null);

  const todayEntries = useMemo(() => foodEntries.filter((entry) => new Date(entry.loggedAt).toDateString() === new Date().toDateString()), [foodEntries]);
  const totals = useMemo(() => todayEntries.reduce((sum, entry) => ({ calories: sum.calories + entry.calories, protein: sum.protein + entry.protein, carbs: sum.carbs + entry.carbs, fat: sum.fat + entry.fat }), { calories: 0, protein: 0, carbs: 0, fat: 0 }), [todayEntries]);
  const parsedGrams = parseDecimalInput(quantity);
  const gramsValid = parsedGrams !== null && parsedGrams > 0 && parsedGrams <= 5000;
  const grams = gramsValid ? parsedGrams : 0;
  const preview = selectedFood && gramsValid ? { calories: round(selectedFood.calories * grams / 100), protein: round(selectedFood.protein * grams / 100), carbs: round(selectedFood.carbs * grams / 100), fat: round(selectedFood.fat * grams / 100) } : null;
  const mealName = (id: string) => meals.find((meal) => meal.id === id)?.name ?? 'Bữa ăn';

  const saveSelected = () => {
    if (!selectedFood || !preview || !gramsValid) return setFormError('Khối lượng cần là số từ 1 đến 5000 g, ví dụ 150 hoặc 150,5.');
    addFoodEntry({ name: selectedFood.name, mealId, quantityGrams: grams, ...preview, source: 'demo_catalog' });
    setSelectedFood(null); setQuantity('100'); setFormError(null);
  };
  const saveCustom = () => {
    const values = [custom.calories, custom.protein, custom.carbs, custom.fat].map(parseDecimalInput);
    if (!custom.name.trim()) return setFormError('Hãy nhập tên thực phẩm.');
    if (values.some((value) => value === null || value < 0)) return setFormError('kcal, protein, carb và fat cần là số không âm (dùng dấu chấm hoặc phẩy đều được).');
    if (!gramsValid) return setFormError('Khối lượng cần là số từ 1 đến 5000 g.');
    const [calories, protein, carbs, fat] = values as number[];
    if (calories > 900 || protein + carbs + fat > 100) return setFormError('Giá trị trên 100 g không hợp lý: tối đa 900 kcal và tổng protein + carb + fat không quá 100 g.');
    const scale = grams / 100;
    addFoodEntry({ name: custom.name.trim(), mealId, quantityGrams: grams, calories: round(calories * scale), protein: round(protein * scale), carbs: round(carbs * scale), fat: round(fat * scale), source: 'user_created' });
    setCustom({ name: '', calories: '', protein: '', carbs: '', fat: '' }); setQuantity('100'); setFormError(null);
  };

  return <Screen>
    <View style={styles.heading}><Text style={sharedStyles.eyebrow}>DINH DƯỠNG · HÔM NAY</Text><Text style={sharedStyles.title}>{Math.round(totals.calories)} kcal</Text><Text style={sharedStyles.subtitle}>{target ? `Mục tiêu ${target.targetCalories} kcal · nền ${target.baseDailyCalories} + hoạt động ${target.activityCaloriesPerDay} · hiệu chỉnh ${adaptiveNutrition.enabled ? `${adaptiveNutrition.calorieAdjustment >= 0 ? '+' : ''}${adaptiveNutrition.calorieAdjustment}` : 'tắt'} kcal · protein ${target.proteinPerKg}g/kg theo ${target.referenceWeightKg.toFixed(1)} kg` : 'Hoàn tất hồ sơ để có mục tiêu.'}</Text></View>
    <View style={styles.macroRow}>{[['Protein', totals.protein, target?.proteinGrams], ['Carb', totals.carbs, target?.carbsGrams], ['Fat', totals.fat, target?.fatGrams]].map(([label, value, goal]) => <View key={String(label)} style={styles.macroCard}><Text style={styles.macroValue}>{round(Number(value))}g</Text><Text style={styles.macroLabel}>{label}{goal ? ` / ${goal}g` : ''}</Text></View>)}</View>

    <InfoCard><Text style={sharedStyles.sectionTitle}>1. Chọn bữa</Text><View style={sharedStyles.row}>{meals.map((meal) => <Pill key={meal.id} label={meal.name} selected={mealId === meal.id} onPress={() => setMealId(meal.id)} />)}</View>
      <View style={styles.inputRow}><TextInput accessibilityLabel="Tên bữa mới" value={newMealName} onChangeText={setNewMealName} placeholder="Ví dụ: Bữa phụ sau tập" placeholderTextColor={colors.disabled} style={styles.input}/><Pressable accessibilityRole="button" accessibilityLabel="Tạo bữa mới" onPress={() => { const id = addMeal(newMealName); if (id) { setMealId(id); setNewMealName(''); } }} style={styles.smallButton}><Text style={styles.smallButtonText}>＋ Tạo bữa</Text></Pressable></View>
    </InfoCard>

    <InfoCard><Text style={sharedStyles.sectionTitle}>2. Chọn thực phẩm</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Quét mã sản phẩm" onPress={() => router.push({ pathname: '/barcode-scanner', params: { mealId } })} style={styles.scanButton}><View style={styles.scanIcon}><Text style={styles.scanIconText}>▦</Text></View><View style={styles.scanCopy}><Text style={styles.scanTitle}>Quét QR / mã vạch sản phẩm</Text><Text style={styles.scanDescription}>Điền nhanh kcal, protein, carb và fat rồi kiểm tra lại trước khi lưu.</Text></View><Text style={styles.scanArrow}>›</Text></Pressable>
      <TextInput accessibilityLabel="Tìm thực phẩm" value={query} onChangeText={setQuery} placeholder="Tìm món..." placeholderTextColor={colors.disabled} style={styles.input}/><Text style={styles.sourceNote}>Giá trị tham khảo trên 100 g (USDA FoodData Central); món nấu thực tế có thể khác. Không thấy món? Tạo thực phẩm cá nhân bên dưới.</Text>
      {(query.trim() ? catalog.filter((food) => searchKey(food.name).includes(searchKey(query))) : catalog.slice(0, DEFAULT_VISIBLE_FOODS)).map((food) => <Pressable key={food.id} accessibilityRole="button" accessibilityLabel={`Chọn ${food.name}`} onPress={() => { setSelectedFood(food); setQuantity('100'); }} style={[styles.foodRow, selectedFood?.id === food.id && styles.foodSelected]}><View><Text style={styles.foodName}>{food.name}</Text><Text style={styles.foodMeta}>100 g · {food.calories} kcal · P {food.protein} · C {food.carbs} · F {food.fat}</Text></View><Text style={styles.selectLabel}>{selectedFood?.id === food.id ? 'Đã chọn' : 'Chọn'}</Text></Pressable>)}
      {!query.trim() ? <Text style={styles.sourceNote}>Đang hiện {DEFAULT_VISIBLE_FOODS}/{catalog.length} món phổ biến · gõ tên để tìm thêm (không cần dấu).</Text> : null}
    </InfoCard>

    {selectedFood && preview ? <InfoCard style={styles.portionCard}><Text style={sharedStyles.sectionTitle}>3. Chọn hàm lượng</Text><Text style={styles.foodName}>{selectedFood.name}</Text><View style={styles.inputRow}><TextInput accessibilityLabel="Khối lượng gram" keyboardType="decimal-pad" value={quantity} onChangeText={setQuantity} style={styles.quantityInput}/><Text style={styles.unit}>g</Text></View><Text style={styles.preview}>{preview.calories} kcal · Protein {preview.protein}g · Carb {preview.carbs}g · Fat {preview.fat}g</Text><PrimaryButton label={`Thêm vào ${mealName(mealId)}`} onPress={saveSelected}/></InfoCard> : null}
    {selectedFood && !gramsValid ? <Text accessibilityRole="alert" style={styles.formError}>Khối lượng cần là số từ 1 đến 5000 g, ví dụ 150 hoặc 150,5.</Text> : null}

    <InfoCard><Text style={sharedStyles.sectionTitle}>Tạo thực phẩm cá nhân</Text><Text style={sharedStyles.body}>Nhập đầy đủ dinh dưỡng trên 100 g từ nhãn sản phẩm; sau đó chọn khối lượng thực tế.</Text>
      <TextInput accessibilityLabel="Tên thực phẩm tự nhập" value={custom.name} onChangeText={(value) => setCustom((item) => ({ ...item, name: value }))} placeholder="Tên thực phẩm" placeholderTextColor={colors.disabled} style={styles.input}/>
      <View style={styles.customGrid}>{(['calories', 'protein', 'carbs', 'fat'] as const).map((field) => <TextInput key={field} accessibilityLabel={`Tự nhập ${field}`} keyboardType="decimal-pad" value={custom[field]} onChangeText={(value) => setCustom((item) => ({ ...item, [field]: value }))} placeholder={field === 'calories' ? 'kcal / 100g' : `${field} g / 100g`} placeholderTextColor={colors.disabled} style={styles.customInput}/>)}</View>
      <View style={styles.inputRow}><TextInput accessibilityLabel="Khối lượng món tự nhập gram" keyboardType="decimal-pad" value={quantity} onChangeText={setQuantity} style={styles.quantityInput}/><Text style={styles.unit}>g thực tế</Text></View><PrimaryButton label={`Lưu vào ${mealName(mealId)}`} disabled={!custom.name || !custom.calories || !custom.protein || !custom.carbs || !custom.fat} onPress={saveCustom}/>
      {formError ? <Text accessibilityRole="alert" style={styles.formError}>{formError}</Text> : null}
    </InfoCard>

    <Text style={sharedStyles.sectionTitle}>Nhật ký hôm nay</Text>{meals.map((meal) => { const entries = todayEntries.filter((entry) => entry.mealId === meal.id); if (!entries.length) return null; return <InfoCard key={meal.id}><Text style={styles.mealTitle}>{meal.name}</Text>{entries.map((entry) => <View key={entry.id} style={styles.entryRow}><View style={styles.entryCopy}><Text style={styles.foodName}>{entry.name}</Text><Text style={styles.foodMeta}>{entry.quantityGrams}{entry.quantityUnit ?? 'g'} · {Math.round(entry.calories)} kcal · P {entry.protein} · C {entry.carbs} · F {entry.fat}</Text>{entry.barcode ? <Text style={styles.entrySource}>Mã {entry.barcode} · {entry.sourceLabel}</Text> : null}</View><Pressable accessibilityRole="button" accessibilityLabel={`Xóa ${entry.name}`} onPress={() => removeFoodEntry(entry.id)}><Text style={styles.remove}>Xóa</Text></Pressable></View>)}</InfoCard>; })}
  </Screen>;
}

const styles = StyleSheet.create({
  heading: { gap: spacing.xs }, macroRow: { flexDirection: 'row', gap: spacing.sm }, macroCard: { flex: 1, padding: spacing.md, borderRadius: 16, backgroundColor: colors.primarySoft }, macroValue: { color: colors.primaryStrong, fontSize: 18, fontWeight: '800' }, macroLabel: { color: colors.textMuted, fontSize: 11 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm }, formError: { color: '#A23D36', fontSize: 13, lineHeight: 19, fontWeight: '700' },
  input: { flex: 1, minWidth: 0, minHeight: 48, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: 14, color: colors.text, backgroundColor: colors.background },
  smallButton: { flexShrink: 0, padding: spacing.md, borderRadius: 14, backgroundColor: colors.primarySoft }, smallButtonText: { color: colors.primaryStrong, fontWeight: '800' }, sourceNote: { color: colors.textMuted, fontSize: 12 },
  scanButton: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderWidth: 1, borderColor: colors.primary, borderRadius: 16, backgroundColor: colors.primarySoft }, scanIcon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.primary }, scanIconText: { color: colors.white, fontSize: 25, fontWeight: '900' }, scanCopy: { flex: 1, gap: 2 }, scanTitle: { color: colors.primaryStrong, fontSize: 16, fontWeight: '900' }, scanDescription: { color: colors.textMuted, fontSize: 12, lineHeight: 18 }, scanArrow: { color: colors.primaryStrong, fontSize: 30 },
  foodRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: 14 }, foodSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft }, foodName: { color: colors.text, fontWeight: '800' }, foodMeta: { color: colors.textMuted, fontSize: 12, lineHeight: 18 }, selectLabel: { color: colors.primary, fontWeight: '800' },
  portionCard: { borderColor: colors.primary }, quantityInput: { width: 110, minHeight: 50, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: 14, color: colors.text, backgroundColor: colors.background, fontSize: 18, fontWeight: '800' }, unit: { color: colors.textMuted, fontWeight: '700' }, preview: { color: colors.primaryStrong, fontSize: 16, fontWeight: '800' },
  customGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }, customInput: { width: '48%', minWidth: 0, minHeight: 48, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: 14, color: colors.text, backgroundColor: colors.background }, mealTitle: { color: colors.primaryStrong, fontSize: 18, fontWeight: '900' }, entryRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border }, entryCopy: { flex: 1 }, entrySource: { color: colors.primaryStrong, fontSize: 11, marginTop: 2 }, remove: { color: '#A23D36', fontWeight: '700' },
});
