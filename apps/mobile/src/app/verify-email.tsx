import { colors, spacing } from '@fittrack/design-tokens';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';

import { InfoCard, PrimaryButton, Screen, SecondaryButton, sharedStyles } from '@/components/ui';
import { ApiError, apiRequest } from '@/features/auth/api-client';
import { useAuth } from '@/features/auth/auth-context';

export default function VerifyEmailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string; token?: string }>();
  const { verifyEmail } = useAuth();
  const [email, setEmail] = useState(typeof params.email === 'string' ? params.email : '');
  const [token, setToken] = useState(typeof params.token === 'string' ? params.token : '');
  const [message, setMessage] = useState<string | null>(token ? 'Môi trường local đã nạp liên kết kiểm thử. Hãy xác minh để tiếp tục.' : null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const resend = async () => {
    const normalized = email.trim().toLowerCase();
    if (!normalized.includes('@')) return setError('Hãy nhập email hợp lệ.');
    setBusy(true); setError(null); setMessage(null);
    try {
      const response = await apiRequest<{ message: string; devVerificationUrl?: string }>('/api/auth/resend-verification', {
        method: 'POST', body: JSON.stringify({ email: normalized }),
      });
      setMessage(response.message);
      if (response.devVerificationUrl) {
        const devToken = new URL(response.devVerificationUrl).searchParams.get('token');
        if (devToken) {
          setToken(devToken);
          setMessage(`${response.message} Môi trường local đã nạp liên kết kiểm thử.`);
        }
      }
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Không thể gửi liên kết lúc này.');
    } finally { setBusy(false); }
  };

  const verify = async () => {
    if (token.length < 32) return setError('Liên kết xác minh không hợp lệ.');
    setBusy(true); setError(null);
    try {
      await verifyEmail(token);
      router.replace('/');
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Không thể xác minh email lúc này.');
    } finally { setBusy(false); }
  };

  return <Screen>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <View style={styles.hero}>
        <Text style={sharedStyles.eyebrow}>BẢO MẬT TÀI KHOẢN</Text>
        <Text style={sharedStyles.title}>Xác minh email</Text>
        <Text style={sharedStyles.subtitle}>{token
          ? 'Liên kết chỉ dùng một lần. Xác minh xong, app mới tạo phiên đăng nhập và bắt đầu onboarding.'
          : 'Mở liên kết trong email hoặc yêu cầu gửi lại. Phản hồi luôn giống nhau để không làm lộ tài khoản.'}</Text>
      </View>
      <InfoCard style={styles.form}>
        {token ? <>
          {email ? <Text style={styles.account}>Tài khoản: {email}</Text> : null}
          <PrimaryButton label={busy ? 'Đang xác minh...' : 'Xác minh và tiếp tục'} disabled={busy} onPress={verify}/>
        </> : <>
          <Text style={styles.label}>EMAIL</Text>
          <TextInput accessibilityLabel="Email cần xác minh" autoCapitalize="none" autoComplete="email" keyboardType="email-address" value={email} onChangeText={setEmail} placeholder="ban@example.com" placeholderTextColor={colors.disabled} style={styles.input}/>
          <PrimaryButton label={busy ? 'Đang gửi...' : 'Gửi lại liên kết'} disabled={busy} onPress={resend}/>
        </>}
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        {message ? <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text> : null}
      </InfoCard>
      {token ? <SecondaryButton label="Yêu cầu liên kết khác" onPress={() => { setToken(''); setError(null); setMessage(null); }}/> : null}
      <SecondaryButton label="Quay lại đăng nhập" onPress={() => router.replace('/sign-in')}/>
    </KeyboardAvoidingView>
  </Screen>;
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', gap: spacing.lg },
  hero: { gap: spacing.sm },
  form: { gap: spacing.sm },
  label: { color: colors.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  input: { minHeight: 50, borderWidth: 1, borderColor: colors.border, borderRadius: 14, paddingHorizontal: spacing.md, color: colors.text, backgroundColor: colors.white, fontSize: 16 },
  account: { color: colors.text, fontSize: 14, fontWeight: '700' },
  error: { color: '#A52A2A', fontSize: 13, fontWeight: '700', lineHeight: 19 },
  message: { color: colors.primaryStrong, fontSize: 13, fontWeight: '700', lineHeight: 19 },
});
