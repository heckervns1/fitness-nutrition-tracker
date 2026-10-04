import { colors, spacing } from '@fittrack/design-tokens';
import { parseDecimalInput, type BarcodeProduct } from '@fittrack/shared';
import { CameraView, type BarcodeScanningResult, useCameraPermissions } from 'expo-camera';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { InfoCard, Pill, PrimaryButton, Screen, SecondaryButton, sharedStyles } from '@/components/ui';
import { ApiError, apiRequest } from '@/features/auth/api-client';
import { useFitnessData } from '@/features/data/fitness-data-context';

type Editor = { name: string; calories: string; protein: string; carbs: string; fat: string; amount: string };
type LookupResponse = { product: BarcodeProduct; cached: boolean };

const BARCODE_LENGTHS = new Set([8, 12, 13, 14]);
const emptyEditor: Editor = { name: '', calories: '', protein: '', carbs: '', fat: '', amount: '100' };

function normalizeScannedCode(raw: string) {
  const clean = raw.trim();
  if (/^\d+$/.test(clean) && BARCODE_LENGTHS.has(clean.length)) return clean;
  const candidates = clean.match(/\d{8,14}/g) ?? [];
  return candidates.find((candidate) => BARCODE_LENGTHS.has(candidate.length)) ?? null;
}

function numberText(value: number | null) {
  return value === null ? '' : String(value);
}

function round(value: number) {
  return Math.round(value * 10) / 10;
}

export default function BarcodeScannerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mealId?: string }>();
  const { meals, addFoodEntry } = useFitnessData();
  const initialMealId = typeof params.mealId === 'string' && meals.some((meal) => meal.id === params.mealId) ? params.mealId : meals[0]?.id;
  const [mealId, setMealId] = useState(initialMealId ?? 'breakfast');
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraActive, setCameraActive] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [product, setProduct] = useState<BarcodeProduct | null>(null);
  const [editor, setEditor] = useState<Editor>(emptyEditor);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedName, setSavedName] = useState<string | null>(null);
  const scanLock = useRef(false);

  const mealName = meals.find((meal) => meal.id === mealId)?.name ?? 'bữa ăn';

  const lookup = async (raw: string) => {
    const barcode = normalizeScannedCode(raw);
    if (!barcode) {
      setError('Không nhận ra mã hợp lệ. Hãy nhập EAN-8, UPC-A, EAN-13 hoặc GTIN-14 dưới mã vạch.');
      scanLock.current = false;
      return;
    }
    setCameraActive(false);
    setManualCode(barcode);
    setError(null);
    setIsLoading(true);
    try {
      const response = await apiRequest<LookupResponse>(`/api/products/barcode/${encodeURIComponent(barcode)}`);
      setProduct(response.product);
      setEditor({
        name: response.product.displayName,
        calories: numberText(response.product.nutritionPer100.calories),
        protein: numberText(response.product.nutritionPer100.protein),
        carbs: numberText(response.product.nutritionPer100.carbs),
        fat: numberText(response.product.nutritionPer100.fat),
        amount: String(response.product.suggestedAmount ?? 100),
      });
    } catch (lookupError) {
      setProduct(null);
      setError(lookupError instanceof ApiError ? lookupError.message : 'Không thể tra cứu sản phẩm lúc này.');
    } finally {
      setIsLoading(false);
      scanLock.current = false;
    }
  };

  const onBarcodeScanned = ({ data }: BarcodeScanningResult) => {
    if (scanLock.current) return;
    scanLock.current = true;
    void lookup(data);
  };

  const startCamera = async () => {
    setError(null);
    const result = permission?.granted ? permission : await requestPermission();
    if (result.granted) setCameraActive(true);
    else setError('Chưa có quyền camera. Bạn vẫn có thể nhập dãy số dưới mã vạch.');
  };

  const save = () => {
    if (!product) return;
    const parsed = [editor.calories, editor.protein, editor.carbs, editor.fat, editor.amount].map(parseDecimalInput);
    if (!editor.name.trim() || parsed.some((value) => value === null || value < 0) || (parsed[4] ?? 0) <= 0) {
      // O trong k con bi hieu ngam la 0 nhu Number('') truoc day.
      setError('Hãy nhập tên, khối lượng lớn hơn 0 và đủ bốn chỉ số dinh dưỡng không âm (ô trống không được tính là 0).');
      return;
    }
    const [calories, protein, carbs, fat, amount] = parsed as number[];
    const scale = amount / 100;
    addFoodEntry({
      name: editor.name.trim(),
      mealId,
      quantityGrams: amount,
      quantityUnit: product.quantityUnit,
      calories: round(calories * scale),
      protein: round(protein * scale),
      carbs: round(carbs * scale),
      fat: round(fat * scale),
      source: 'open_food_facts_barcode',
      barcode: product.barcode,
      sourceLabel: product.source,
      sourceUrl: product.sourceUrl,
    });
    setSavedName(editor.name.trim());
    setProduct(null);
    setEditor(emptyEditor);
    setError(null);
  };

  const reset = () => {
    setProduct(null);
    setSavedName(null);
    setManualCode('');
    setEditor(emptyEditor);
    setError(null);
    scanLock.current = false;
  };

  return <Screen>
    <View style={styles.headerRow}><Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>‹</Text></Pressable><View style={styles.headerCopy}><Text style={sharedStyles.eyebrow}>DINH DƯỠNG</Text><Text style={sharedStyles.title}>Quét sản phẩm</Text></View></View>
    <Text style={sharedStyles.subtitle}>Quét QR, EAN hoặc UPC để điền nhanh dữ liệu. Luôn đối chiếu với nhãn trước khi lưu.</Text>

    <InfoCard><Text style={sharedStyles.sectionTitle}>Thêm vào bữa</Text><View style={sharedStyles.row}>{meals.map((meal) => <Pill key={meal.id} label={meal.name} selected={meal.id === mealId} onPress={() => setMealId(meal.id)} />)}</View></InfoCard>

    {savedName ? <InfoCard style={styles.successCard}><Text style={styles.successTitle}>✓ Đã thêm {savedName}</Text><Text style={sharedStyles.body}>Dữ liệu đã được chụp lại trong {mealName}; nguồn thay đổi sau này sẽ không ghi đè nhật ký.</Text><PrimaryButton label="Quét sản phẩm khác" onPress={reset}/><SecondaryButton label="Về dinh dưỡng" onPress={() => router.back()} /></InfoCard> : null}

    {!savedName && cameraActive && permission?.granted ? <View style={styles.cameraShell}><CameraView
      style={styles.camera}
      facing="back"
      barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'itf14', 'qr'] }}
      onBarcodeScanned={onBarcodeScanned}
    /><View pointerEvents="none" style={styles.finder}><View style={styles.finderBox}/><Text style={styles.cameraHint}>Đưa mã vào giữa khung</Text></View><Pressable accessibilityRole="button" onPress={() => setCameraActive(false)} style={styles.closeCamera}><Text style={styles.closeCameraText}>Dừng camera</Text></Pressable></View> : null}

    {!savedName && !cameraActive && !product ? <InfoCard>
      <PrimaryButton label="Mở camera quét mã" onPress={() => { void startCamera(); }} />
      <Text style={styles.or}>hoặc nhập mã dưới mã vạch</Text>
      <View style={styles.lookupRow}><TextInput accessibilityLabel="Mã sản phẩm" keyboardType="number-pad" autoCapitalize="none" value={manualCode} onChangeText={setManualCode} placeholder="Ví dụ: 3017620422003" placeholderTextColor={colors.disabled} style={styles.codeInput}/><Pressable accessibilityRole="button" accessibilityLabel="Tra cứu mã" disabled={isLoading} onPress={() => { scanLock.current = true; void lookup(manualCode); }} style={[styles.lookupButton, isLoading && styles.disabled]}>{isLoading ? <ActivityIndicator color={colors.white}/> : <Text style={styles.lookupButtonText}>Tra cứu</Text>}</Pressable></View>
      <Text style={styles.help}>Trên MacBook hoặc khi camera không khả dụng, nhập dãy 8, 12, 13 hoặc 14 số.</Text>
    </InfoCard> : null}

    {isLoading && cameraActive ? <InfoCard><ActivityIndicator color={colors.primary}/><Text style={styles.centered}>Đang tra cứu sản phẩm…</Text></InfoCard> : null}
    {error ? <View accessibilityRole="alert" style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}

    {!savedName && product ? <>
      <InfoCard style={styles.productCard}><View style={styles.productHeading}><View style={styles.productCopy}><Text style={sharedStyles.sectionTitle}>Kiểm tra sản phẩm</Text><Text style={styles.barcode}>Mã {product.barcode}</Text></View>{product.nutriScore ? <View style={styles.score}><Text style={styles.scoreLabel}>NUTRI-SCORE</Text><Text style={styles.scoreValue}>{product.nutriScore}</Text></View> : null}</View>
        <TextInput accessibilityLabel="Tên sản phẩm" value={editor.name} onChangeText={(name) => setEditor((current) => ({ ...current, name }))} style={styles.input}/>
        <Text style={styles.basis}>Dinh dưỡng trên {product.nutritionBasis === '100ml' ? '100 ml' : '100 g'}</Text>
        <View style={styles.grid}>{(['calories', 'protein', 'carbs', 'fat'] as const).map((field) => <View key={field} style={styles.field}><Text style={styles.fieldLabel}>{field === 'calories' ? 'Năng lượng (kcal)' : `${field === 'carbs' ? 'Carb' : field[0].toUpperCase() + field.slice(1)} (g)`}</Text><TextInput accessibilityLabel={`Dinh dưỡng ${field}`} keyboardType="decimal-pad" value={editor[field]} onChangeText={(value) => setEditor((current) => ({ ...current, [field]: value }))} placeholder="Bắt buộc" placeholderTextColor={colors.disabled} style={styles.input}/></View>)}</View>
        {product.servingSize ? <Text style={styles.help}>Khẩu phần trên nguồn: {product.servingSize}</Text> : null}
        {product.qualityWarnings.map((warning) => <Text key={warning} style={styles.warning}>⚠ {warning}</Text>)}
      </InfoCard>

      <InfoCard><Text style={sharedStyles.sectionTitle}>Khối lượng thực tế</Text><View style={styles.amountRow}><TextInput accessibilityLabel="Khối lượng thực tế" keyboardType="decimal-pad" value={editor.amount} onChangeText={(amount) => setEditor((current) => ({ ...current, amount }))} style={styles.amountInput}/><Text style={styles.amountUnit}>{product.quantityUnit}</Text></View><Text style={styles.help}>App sẽ nhân các giá trị trên 100 {product.quantityUnit} theo lượng bạn dùng.</Text><PrimaryButton label={`Thêm vào ${mealName}`} onPress={save}/><SecondaryButton label="Quét lại" onPress={reset}/></InfoCard>

      <InfoCard><Text style={styles.sourceTitle}>Nguồn: Open Food Facts</Text><Text style={styles.help}>Dữ liệu do cộng đồng đóng góp, có thể thiếu hoặc sai. Nhãn trên bao bì là căn cứ cần ưu tiên.</Text><Pressable accessibilityRole="link" onPress={() => { void Linking.openURL(product.sourceUrl); }}><Text style={styles.link}>Mở trang nguồn ↗</Text></Pressable></InfoCard>
    </> : null}
  </Screen>;
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md }, headerCopy: { flex: 1 }, back: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: colors.primarySoft }, backText: { color: colors.primaryStrong, fontSize: 36, lineHeight: 38 },
  successCard: { borderColor: colors.primary, backgroundColor: colors.primarySoft }, successTitle: { color: colors.primaryStrong, fontSize: 20, fontWeight: '900' },
  cameraShell: { height: 420, overflow: 'hidden', borderRadius: 22, backgroundColor: colors.text }, camera: { flex: 1 }, finder: { position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center', gap: spacing.md }, finderBox: { width: '78%', height: 145, borderWidth: 3, borderColor: colors.white, borderRadius: 18 }, cameraHint: { color: colors.white, fontWeight: '800' }, closeCamera: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md, minHeight: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.65)' }, closeCameraText: { color: colors.white, fontWeight: '800' },
  or: { color: colors.textMuted, textAlign: 'center', fontWeight: '700' }, lookupRow: { flexDirection: 'row', gap: spacing.sm }, codeInput: { flex: 1, minHeight: 52, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: 14, color: colors.text, backgroundColor: colors.background, fontSize: 16 }, lookupButton: { minWidth: 94, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: colors.primary }, lookupButtonText: { color: colors.white, fontWeight: '900' }, disabled: { opacity: 0.5 }, help: { color: colors.textMuted, fontSize: 12, lineHeight: 18 }, centered: { color: colors.textMuted, textAlign: 'center' },
  errorBox: { padding: spacing.md, borderWidth: 1, borderColor: '#D58B84', borderRadius: 14, backgroundColor: '#FFF0EE' }, errorText: { color: '#8E2F28', lineHeight: 20, fontWeight: '700' },
  productCard: { borderColor: colors.primary }, productHeading: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md }, productCopy: { flex: 1 }, barcode: { color: colors.textMuted, fontSize: 12 }, score: { alignItems: 'center', padding: spacing.sm, borderRadius: 12, backgroundColor: colors.primarySoft }, scoreLabel: { color: colors.textMuted, fontSize: 8, fontWeight: '800' }, scoreValue: { color: colors.primaryStrong, fontSize: 22, fontWeight: '900' }, input: { minHeight: 50, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: 14, color: colors.text, backgroundColor: colors.background }, basis: { color: colors.primaryStrong, fontWeight: '900' }, grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }, field: { width: '48%', gap: spacing.xs }, fieldLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '700' }, warning: { color: '#7A5517', fontSize: 12, lineHeight: 18 },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm }, amountInput: { width: 140, minHeight: 56, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.primary, borderRadius: 14, color: colors.text, backgroundColor: colors.background, fontSize: 22, fontWeight: '900' }, amountUnit: { color: colors.primaryStrong, fontSize: 18, fontWeight: '900' }, sourceTitle: { color: colors.text, fontWeight: '900' }, link: { color: colors.primary, fontWeight: '800' },
});
