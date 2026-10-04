import { colors, spacing } from '@fittrack/design-tokens';
import { useState } from 'react';
import { Platform, Share, StyleSheet, Text, TextInput, View } from 'react-native';

import { InfoCard, PrimaryButton, Screen, SecondaryButton, sharedStyles } from '@/components/ui';
import { ApiError, apiRequest } from '@/features/auth/api-client';
import { useAuth } from '@/features/auth/auth-context';
import { useFitnessData } from '@/features/data/fitness-data-context';
import { useOnboarding } from '@/features/onboarding/onboarding-context';

const syncLabels = {
  loading: 'Đang kiểm tra', syncing: 'Đang đồng bộ', synced: 'Đã đồng bộ',
  offline: 'Chưa kết nối được – dữ liệu vẫn lưu trên máy và sẽ tự gửi khi có mạng',
  conflict: 'Xung đột lặp lại – app đang giữ dữ liệu trên máy này',
  error: 'Máy chủ từ chối dữ liệu – hãy xuất dữ liệu và báo lỗi',
} as const;

export default function SettingsScreen() {
  const { user, signOut, clearSession } = useAuth();
  const onboarding = useOnboarding();
  const fitness = useFitnessData();
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const exportData = async () => {
    setBusy(true); setMessage(null);
    try {
      const payload = await apiRequest<unknown>('/api/account/export');
      const serialized = JSON.stringify(payload, null, 2);
      if (Platform.OS === 'web') {
        const url = URL.createObjectURL(new Blob([serialized], { type: 'application/json' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = `fittrack-data-${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
        URL.revokeObjectURL(url);
      } else {
        await Share.share({ title: 'Dữ liệu FitTrack VN', message: serialized });
      }
      setMessage('Đã tạo bản xuất. Hãy lưu ở nơi bạn tin cậy vì tệp chứa dữ liệu sức khỏe cá nhân.');
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : 'Không thể xuất dữ liệu lúc này.');
    } finally { setBusy(false); }
  };

  const deleteAccount = async () => {
    if (!user || confirmation.trim().toLowerCase() !== user.email) {
      setMessage('Nhập đúng email tài khoản để xác nhận xóa vĩnh viễn.');
      return;
    }
    setBusy(true); setMessage(null);
    try {
      await apiRequest('/api/account', { method: 'DELETE' });
      await clearSession();
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : 'Không thể xóa tài khoản lúc này.');
      setBusy(false);
    }
  };

  const latestSync = [onboarding.lastSyncedAt, fitness.lastSyncedAt].filter(Boolean).sort().at(-1);
  const hasConflict = onboarding.syncStatus === 'conflict' || fitness.syncStatus === 'conflict';
  const hasError = onboarding.syncStatus === 'error' || fitness.syncStatus === 'error';
  const combined = hasError ? 'error' : hasConflict ? 'conflict' : onboarding.syncStatus === 'offline' || fitness.syncStatus === 'offline' ? 'offline'
    : onboarding.syncStatus === 'syncing' || fitness.syncStatus === 'syncing' ? 'syncing'
      : onboarding.syncStatus === 'loading' || fitness.syncStatus === 'loading' ? 'loading' : 'synced';

  return <Screen>
    <View><Text style={sharedStyles.eyebrow}>TÀI KHOẢN & QUYỀN RIÊNG TƯ</Text><Text style={sharedStyles.title}>Cài đặt</Text></View>
    <InfoCard style={styles.card}>
      <Text style={styles.heading}>{user?.email}</Text>
      <Text style={[styles.status, (hasConflict || hasError) && styles.warning]}>{syncLabels[combined]}</Text>
      <Text style={sharedStyles.body}>{latestSync ? `Lần gần nhất: ${new Date(latestSync).toLocaleString('vi-VN')}` : 'Chưa có lần đồng bộ thành công.'}</Text>
      {hasConflict ? <Text style={styles.warning}>Hai thiết bị đang sửa cùng lúc. App sẽ tự gộp dữ liệu và thử lại; không cần đăng xuất. Nếu trạng thái này kéo dài, hãy xuất dữ liệu JSON để giữ bản sao.</Text> : null}
    </InfoCard>
    <InfoCard style={styles.card}>
      <Text style={styles.heading}>Dữ liệu của bạn</Text>
      <Text style={sharedStyles.body}>Bản xuất gồm hồ sơ, cân nặng, dinh dưỡng, lịch tập, đồng thuận và các đề xuất bài tập; không gồm mật khẩu hay token phiên.</Text>
      <PrimaryButton label={busy ? 'Đang xử lý...' : 'Xuất dữ liệu JSON'} disabled={busy} onPress={exportData}/>
    </InfoCard>
    <InfoCard style={styles.card}>
      <Text style={styles.heading}>Lưu ý sức khỏe</Text>
      <Text style={sharedStyles.body}>FitTrack cung cấp ước tính và nhật ký, không chẩn đoán bệnh. Dừng tập và tìm trợ giúp y tế khi đau ngực, ngất, khó thở bất thường hoặc đau/chấn thương tăng dần. Người mang thai, có bệnh nền, rối loạn ăn uống hoặc đang dùng thuốc nên trao đổi với chuyên gia phù hợp trước khi đổi mạnh chế độ ăn hay tập.</Text>
      <Text style={styles.version}>Thông báo quyền riêng tư và lưu ý sức khỏe: v2026-07-31</Text>
    </InfoCard>
    <SecondaryButton label="Đăng xuất" onPress={() => void signOut()}/>
    <InfoCard style={{ ...styles.card, ...styles.dangerCard }}>
      <Text style={styles.dangerTitle}>Xóa tài khoản vĩnh viễn</Text>
      <Text style={sharedStyles.body}>Thao tác xóa tài khoản, phiên đăng nhập, dữ liệu theo dõi và ảnh đề xuất bài tập. Không thể hoàn tác.</Text>
      <TextInput accessibilityLabel="Email xác nhận xóa" autoCapitalize="none" value={confirmation} onChangeText={setConfirmation} placeholder={user?.email ?? 'Email tài khoản'} placeholderTextColor={colors.disabled} style={styles.input}/>
      <PrimaryButton label={busy ? 'Đang xử lý...' : 'Xóa tài khoản'} disabled={busy || confirmation.trim().toLowerCase() !== user?.email} onPress={deleteAccount}/>
    </InfoCard>
    {message ? <Text accessibilityRole="alert" style={styles.message}>{message}</Text> : null}
  </Screen>;
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  heading: { color: colors.text, fontSize: 18, fontWeight: '800' },
  status: { color: colors.primaryStrong, fontSize: 14, fontWeight: '800' },
  warning: { color: '#9A5A00', fontSize: 13, lineHeight: 19, fontWeight: '700' },
  version: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  dangerCard: { borderColor: '#E2A8A8' },
  dangerTitle: { color: '#A52A2A', fontSize: 18, fontWeight: '900' },
  input: { minHeight: 50, borderWidth: 1, borderColor: colors.border, borderRadius: 14, paddingHorizontal: spacing.md, color: colors.text, backgroundColor: colors.white, fontSize: 15 },
  message: { color: colors.text, fontSize: 13, lineHeight: 19, fontWeight: '700' },
});
