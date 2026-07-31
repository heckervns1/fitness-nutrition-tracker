import { colors, spacing } from '@fittrack/design-tokens';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { InfoCard, PrimaryButton, Screen, SecondaryButton, sharedStyles } from '@/components/ui';
import { ApiError } from '@/features/auth/api-client';
import { useAuth } from '@/features/auth/auth-context';

export default function SignInScreen() {
  const router = useRouter();
  const { signIn, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [acceptedLegal, setAcceptedLegal] = useState(false);

  const submit = async () => {
    setError(null);
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail.includes('@')) return setError('Hãy nhập email hợp lệ.');
    if (!password) return setError('Hãy nhập mật khẩu.');
    if (mode === 'register' && password.length < 15) return setError('Mật khẩu mới cần ít nhất 15 ký tự.');
    if (mode === 'register' && password !== confirmation) return setError('Hai mật khẩu chưa trùng nhau.');
    if (mode === 'register' && !acceptedLegal) return setError('Bạn cần đọc và đồng ý thông báo quyền riêng tư cùng lưu ý sức khỏe.');
    setSubmitting(true);
    try {
      if (mode === 'register') {
        const response = await register(normalizedEmail, password);
        const devToken = response.devVerificationUrl
          ? new URL(response.devVerificationUrl).searchParams.get('token') ?? undefined
          : undefined;
        router.replace({ pathname: '/verify-email', params: { email: response.email, ...(devToken ? { token: devToken } : {}) } });
      } else {
        await signIn(normalizedEmail, password);
        router.replace('/');
      }
    } catch (caught) {
      if (caught instanceof ApiError && caught.code === 'EMAIL_NOT_VERIFIED') {
        router.push({ pathname: '/verify-email', params: { email: normalizedEmail } });
      } else {
        setError(caught instanceof ApiError ? caught.message : 'Không thể đăng nhập lúc này.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return <Screen>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.brand}>FITTRACK VN</Text>
        <Text style={sharedStyles.title}>{mode === 'login' ? 'Chào bạn quay lại' : 'Tạo tài khoản của bạn'}</Text>
        <Text style={sharedStyles.subtitle}>Kế hoạch, bữa ăn, buổi tập và cân nặng được tách riêng theo tài khoản và đồng bộ với PostgreSQL.</Text>
      </View>
      <InfoCard style={styles.form}>
        <Text style={styles.label}>EMAIL</Text>
        <TextInput accessibilityLabel="Email" autoCapitalize="none" autoComplete="email" keyboardType="email-address" value={email} onChangeText={setEmail} placeholder="ban@example.com" placeholderTextColor={colors.disabled} style={styles.input}/>
        <Text style={styles.label}>MẬT KHẨU</Text>
        <TextInput accessibilityLabel="Mật khẩu" autoCapitalize="none" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} secureTextEntry value={password} onChangeText={setPassword} placeholder={mode === 'login' ? 'Mật khẩu của bạn' : 'Ít nhất 15 ký tự'} placeholderTextColor={colors.disabled} style={styles.input}/>
        {mode === 'register' ? <><Text style={styles.label}>NHẬP LẠI MẬT KHẨU</Text><TextInput accessibilityLabel="Nhập lại mật khẩu" autoCapitalize="none" secureTextEntry value={confirmation} onChangeText={setConfirmation} placeholder="Nhập lại mật khẩu" placeholderTextColor={colors.disabled} style={styles.input}/></> : null}
        {mode === 'register' ? <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: acceptedLegal }} onPress={() => setAcceptedLegal((value) => !value)} style={styles.consentRow}>
          <View style={[styles.checkbox, acceptedLegal && styles.checkboxChecked]}><Text style={styles.checkmark}>{acceptedLegal ? '✓' : ''}</Text></View>
          <Text style={styles.consentText}>Tôi đồng ý Thông báo quyền riêng tư v2026-07-31 và hiểu FitTrack chỉ hỗ trợ theo dõi, không chẩn đoán hay thay thế bác sĩ. Tôi sẽ dừng tập và tìm trợ giúp y tế khi có đau ngực, ngất, khó thở bất thường hoặc chấn thương.</Text>
        </Pressable> : null}
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        <PrimaryButton label={submitting ? 'Đang xử lý...' : mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'} disabled={submitting} onPress={submit}/>
      </InfoCard>
      {mode === 'login' ? <SecondaryButton label="Quên mật khẩu?" onPress={() => router.push('/forgot-password')}/> : null}
      <SecondaryButton label={mode === 'login' ? 'Chưa có tài khoản? Đăng ký' : 'Đã có tài khoản? Đăng nhập'} onPress={() => { setMode((current) => current === 'login' ? 'register' : 'login'); setError(null); }}/>
      <Text style={styles.note}>Mật khẩu được băm chậm trên máy chủ; ứng dụng không lưu mật khẩu. Phiên trên iPhone/Android nằm trong vùng lưu trữ bảo mật của thiết bị.</Text>
    </KeyboardAvoidingView>
  </Screen>;
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', gap: spacing.lg },
  hero: { gap: spacing.sm },
  brand: { color: colors.primaryStrong, fontSize: 13, fontWeight: '900', letterSpacing: 1.6 },
  form: { gap: spacing.sm },
  label: { color: colors.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  input: { minHeight: 50, borderWidth: 1, borderColor: colors.border, borderRadius: 14, paddingHorizontal: spacing.md, color: colors.text, backgroundColor: colors.white, fontSize: 16 },
  error: { color: '#A52A2A', fontSize: 13, fontWeight: '700', lineHeight: 19 },
  consentRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, paddingVertical: spacing.xs },
  checkbox: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  checkboxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkmark: { color: colors.white, fontWeight: '900' },
  consentText: { flex: 1, color: colors.textMuted, fontSize: 12, lineHeight: 18 },
  note: { color: colors.textMuted, fontSize: 12, lineHeight: 18, textAlign: 'center' },
});
