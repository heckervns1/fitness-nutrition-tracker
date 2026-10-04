import { colors, spacing } from '@fittrack/design-tokens';
import type { ExerciseRequestDto, ExerciseRequestStatus } from '@fittrack/shared';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { InfoCard, PrimaryButton, Screen, SecondaryButton, sharedStyles } from '@/components/ui';
import { ApiError, apiRequest } from '@/features/auth/api-client';

const MAX_PHOTO_BYTES = 4 * 1024 * 1024; // Vercel gioi han body 4.5 MB
const statusLabels: Record<ExerciseRequestStatus, string> = {
  PENDING: 'Chờ xem',
  REVIEWING: 'Đang nghiên cứu',
  NEEDS_INFO: 'Cần bổ sung',
  APPROVED: 'Đã chấp nhận để sàng lọc',
  REJECTED: 'Chưa phù hợp',
};

export default function ExerciseRequestScreen() {
  const router = useRouter();
  const [exerciseName, setExerciseName] = useState('');
  const [machineName, setMachineName] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [requests, setRequests] = useState<ExerciseRequestDto[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    void apiRequest<{ requests: ExerciseRequestDto[] }>('/api/exercise-requests')
      .then((response) => { if (active) setRequests(response.requests); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const acceptAsset = (asset: ImagePicker.ImagePickerAsset) => {
    if (asset.fileSize && asset.fileSize > MAX_PHOTO_BYTES) {
      Alert.alert('Ảnh quá lớn', 'Hãy chọn ảnh không quá 4 MB.');
      return;
    }
    setPhoto(asset);
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Cần quyền camera', 'Bạn vẫn có thể chọn ảnh sẵn có từ thư viện.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.6,
      cameraType: ImagePicker.CameraType.back,
    });
    if (!result.canceled) acceptAsset(result.assets[0]);
  };

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.6,
    });
    if (!result.canceled) acceptAsset(result.assets[0]);
  };

  const submit = async () => {
    if (exerciseName.trim().length < 2) {
      setMessage('Hãy nhập tên bài tập (ít nhất 2 ký tự).');
      return;
    }
    setSubmitting(true);
    setMessage('Đang gửi đề xuất…');
    try {
      const form = new FormData();
      form.append('exerciseName', exerciseName.trim());
      if (machineName.trim()) form.append('machineName', machineName.trim());
      if (videoUrl.trim()) form.append('videoUrl', videoUrl.trim());
      if (notes.trim()) form.append('notes', notes.trim());
      if (photo) {
        if (photo.file) {
          form.append('photo', photo.file);
        } else {
          form.append('photo', {
            uri: photo.uri,
            name: photo.fileName ?? `exercise-machine-${Date.now()}.jpg`,
            type: photo.mimeType ?? 'image/jpeg',
          } as unknown as Blob);
        }
      }
      const response = await apiRequest<{ request: ExerciseRequestDto }>('/api/exercise-requests', {
        method: 'POST',
        body: form,
      });
      setRequests((current) => [response.request, ...current]);
      setExerciseName('');
      setMachineName('');
      setVideoUrl('');
      setNotes('');
      setPhoto(null);
      setMessage(`Đã gửi · mã ${response.request.id.slice(0, 8)} · ${statusLabels[response.request.status]}.`);
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : 'Không thể gửi đề xuất lúc này.');
    } finally {
      setSubmitting(false);
    }
  };

  return <Screen>
    <View style={styles.header}>
      <Pressable accessibilityRole="button" onPress={() => router.back()}><Text style={styles.back}>‹ Quay lại</Text></Pressable>
      <Text style={sharedStyles.eyebrow}>ĐỀ XUẤT BÀI TẬP</Text>
      <Text style={sharedStyles.title}>Gửi máy hoặc bài bạn chưa thấy</Text>
      <Text style={sharedStyles.subtitle}>Thông tin sẽ vào hàng chờ nghiên cứu. Bài chỉ được thêm vào hệ thống sau khi kiểm tra nhóm cơ, kỹ thuật, rủi ro và nguồn hướng dẫn.</Text>
    </View>

    <InfoCard style={styles.formCard}>
      <Field label="Tên bài tập *" value={exerciseName} onChangeText={setExerciseName} placeholder="Ví dụ: Plate-loaded high row" maxLength={120} />
      <Field label="Tên máy hoặc dụng cụ" value={machineName} onChangeText={setMachineName} placeholder="Nhãn trên máy, hãng hoặc kiểu máy (nếu biết)" maxLength={120} />
      <View style={styles.field}>
        <Text style={styles.label}>Ảnh máy tập</Text>
        {photo ? <><Image source={{ uri: photo.uri }} style={styles.preview} resizeMode="contain" /><Text style={styles.photoMeta}>{photo.fileName ?? 'Ảnh đã chọn'}{photo.fileSize ? ` · ${(photo.fileSize / 1024 / 1024).toFixed(1)} MB` : ''}</Text></> : <View style={styles.emptyPhoto}><Text style={styles.emptyPhotoText}>Chưa có ảnh · không bắt buộc</Text></View>}
        <View style={styles.photoActions}><View style={styles.action}><PrimaryButton label="Chụp ảnh máy" onPress={() => void takePhoto()} /></View><View style={styles.action}><PrimaryButton label="Chọn từ thư viện" onPress={() => void pickPhoto()} /></View></View>
        {photo ? <SecondaryButton label="Bỏ ảnh" onPress={() => setPhoto(null)} /> : null}
        <Text style={styles.privacy}>Tránh chụp khuôn mặt, thẻ tên, mã QR/serial cá nhân hoặc người xung quanh. Máy chủ sẽ chuẩn hóa ảnh và loại metadata trước khi lưu.</Text>
      </View>
      <Field label="Video cách tập (nếu có)" value={videoUrl} onChangeText={setVideoUrl} placeholder="https://youtube.com/..." maxLength={2048} autoCapitalize="none" keyboardType="url" />
      <View style={styles.field}><Text style={styles.label}>Thông tin giúp nghiên cứu</Text><TextInput style={[styles.input, styles.textarea]} value={notes} onChangeText={setNotes} placeholder="Cách setup, hướng chuyển động, mức tạ, cảm giác nhóm cơ…" multiline maxLength={2000} textAlignVertical="top" /><Text style={styles.counter}>{notes.length}/2000</Text></View>
      <PrimaryButton label={submitting ? 'Đang gửi…' : 'Gửi đề xuất'} onPress={() => void submit()} disabled={submitting || exerciseName.trim().length < 2} />
      {message ? <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text> : null}
    </InfoCard>

    <InfoCard>
      <Text style={sharedStyles.sectionTitle}>Đề xuất gần đây của bạn</Text>
      <Text style={sharedStyles.body}>Trạng thái giúp bạn biết đề xuất đang ở đâu; “chấp nhận” chưa đồng nghĩa bài đã được phát hành.</Text>
      {requests.length === 0 ? <Text style={styles.emptyHistory}>Bạn chưa gửi đề xuất nào.</Text> : requests.map((item) => <View key={item.id} style={styles.historyRow}><View style={styles.historyCopy}><Text style={styles.historyName}>{item.exerciseName}</Text><Text style={styles.historyMeta}>{new Date(item.submittedAt).toLocaleDateString('vi-VN')} · {item.hasPhoto ? 'Có ảnh' : 'Không ảnh'} · {item.videoUrl ? 'Có video' : 'Không video'}</Text>{item.adminNotes ? <Text style={styles.adminNote}>Phản hồi: {item.adminNotes}</Text> : null}</View><Text style={styles.status}>{statusLabels[item.status]}</Text></View>)}
    </InfoCard>
  </Screen>;
}

function Field({ label, ...props }: { label: string } & React.ComponentProps<typeof TextInput>) {
  return <View style={styles.field}><Text style={styles.label}>{label}</Text><TextInput {...props} style={styles.input} /></View>;
}

const styles = StyleSheet.create({
  header: { gap: spacing.xs },
  back: { color: colors.primaryStrong, fontSize: 15, fontWeight: '800', paddingVertical: spacing.sm },
  formCard: { backgroundColor: '#F0F6F1' },
  field: { gap: spacing.xs },
  label: { color: colors.text, fontSize: 14, fontWeight: '800' },
  input: { minHeight: 50, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderWidth: 1, borderColor: colors.border, borderRadius: 14, color: colors.text, backgroundColor: colors.surface, fontSize: 15 },
  textarea: { minHeight: 110 },
  counter: { color: colors.textMuted, fontSize: 11, textAlign: 'right' },
  preview: { width: '100%', height: 220, borderRadius: 16, backgroundColor: colors.background },
  photoMeta: { color: colors.textMuted, fontSize: 11 },
  emptyPhoto: { minHeight: 110, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border, borderRadius: 16, backgroundColor: colors.background },
  emptyPhotoText: { color: colors.textMuted, fontWeight: '700' },
  photoActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  action: { flexGrow: 1, minWidth: 150 },
  privacy: { color: '#7A5330', fontSize: 11, lineHeight: 17 },
  message: { color: colors.primaryStrong, padding: spacing.md, borderRadius: 12, backgroundColor: colors.primarySoft, fontSize: 13, fontWeight: '700', lineHeight: 19 },
  emptyHistory: { color: colors.textMuted, fontStyle: 'italic' },
  historyRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
  historyCopy: { flex: 1, gap: 3 },
  historyName: { color: colors.text, fontSize: 15, fontWeight: '800' },
  historyMeta: { color: colors.textMuted, fontSize: 11 },
  adminNote: { color: colors.primaryStrong, fontSize: 12, lineHeight: 17 },
  status: { maxWidth: 110, overflow: 'hidden', paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: 999, color: colors.primaryStrong, backgroundColor: colors.primarySoft, fontSize: 11, fontWeight: '900', textAlign: 'center' },
});
