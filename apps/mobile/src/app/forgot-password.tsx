import { colors, spacing } from '@fittrack/design-tokens';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';

import { InfoCard, PrimaryButton, Screen, SecondaryButton, sharedStyles } from '@/components/ui';
import { ApiError, apiRequest } from '@/features/auth/api-client';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ token?: string }>();
  const [email, setEmail] = useState('');
  const [token, setToken] = useState(typeof params.token === 'string' ? params.token : '');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const requestReset = async () => {
    const normalized = email.trim().toLowerCase();
    if (!normalized.includes('@')) return setError('Hãy nhập email hợp lệ.');
    setBusy(true); setError(null); setMessage(null);
    try {
      const response = await apiRequest<{ message: string; devResetUrl?: string }>('/api/auth/forgot-password', {
        method: 'POST', body: JSON.stringify({ email: normalized }),
      });
      setMessage(response.message);
      if (response.devResetUrl) {
        const devToken = new URL(response.devResetUrl).searchParams.get('token');
        if (devToken) { setToken(devToken); setMessage(`${response.message} Môi trường local đã nạp token kiểm thử.`); }
      }
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Không thể gửi yêu cầu lúc này.');
    } finally { setBusy(false); }
  };

  const resetPassword = async () => {
    if (password.length < 15) return setError('Mật khẩu mới cần ít nhất 15 ký tự.');
    if (password !== confirmation) return setError('Hai mật khẩu chưa trùng nhau.');
    setBusy(true); setError(null);
    try {
      const response = await apiRequest<{ message: string }>('/api/auth/reset-password', {
        method: 'POST', body: JSON.stringify({ token, password }),
      });
      setMessage(response.message);
      setToken(''); setPassword(''); setConfirmation('');
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Không thể đổi mật khẩu lúc này.');
    } finally { setBusy(false); }
  };

  return <Screen>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <View style={styles.hero}>
        <Text style={sharedStyles.eyebrow}>BẢO MẬT TÀI KHOẢN</Text>
        <Text style={sharedStyles.title}>{token ? 'Đặt mật khẩu mới' : 'Quên mật khẩu'}</Text>
        <Text style={sharedStyles.subtitle}>{token ? 'Liên kết chỉ dùng được một lần. Sau khi đổi, mọi phiên đăng nhập cũ sẽ bị thu hồi.' : 'Nhập email tài khoản. Phản hồi luôn giống nhau để không làm lộ email nào đã đăng ký.'}</Text>
      </View>
      <InfoCard style={styles.form}>
        {!token ? <>
          <Text style={styles.label}>EMAIL</Text>
          <TextInput accessibilityLabel="Email khôi phục" autoCapitalize="none" autoComplete="email" keyboardType="email-address" value={email} onChangeText={setEmail} placeholder="ban@example.com" placeholderTextColor={colors.disabled} style={styles.input}/>
          <PrimaryButton label={busy ? 'Đang xử lý...' : 'Gửi hướng dẫn'} disabled={busy} onPress={requestReset}/>
        </> : <>
          <Text style={styles.label}>MẬT KHẨU MỚI</Text>
          <TextInput accessibilityLabel="Mật khẩu mới" autoCapitalize="none" autoComplete="new-password" secureTextEntry value={password} onChangeText={setPassword} placeholder="Ít nhất 15 ký tự" placeholderTextColor={colors.disabled} style={styles.input}/>
          <Text style={styles.label}>NHẬP LẠI MẬT KHẨU</Text>
          <TextInput accessibilityLabel="Nhập lại mật khẩu mới" autoCapitalize="none" secureTextEntry value={confirmation} onChangeText={setConfirmation} placeholder="Nhập lại mật khẩu" placeholderTextColor={colors.disabled} style={styles.input}/>
          <PrimaryButton label={busy ? 'Đang đổi...' : 'Đổi mật khẩu'} disabled={busy} onPress={resetPassword}/>
        </>}
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        {message ? <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text> : null}
      </InfoCard>
      {token ? <SecondaryButton label="Yêu cầu liên kết khác" onPress={() => { setToken(''); setMessage(null); setError(null); }}/> : null}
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
  error: { color: '#A52A2A', fontSize: 13, fontWeight: '700', lineHeight: 19 },
  message: { color: colors.primaryStrong, fontSize: 13, fontWeight: '700', lineHeight: 19 },
});
