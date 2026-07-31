import { colors, spacing } from '@fittrack/design-tokens';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { InfoCard, Pill, sharedStyles } from '@/components/ui';
import { getExerciseMedia } from '@/features/training/media';
import type { ExerciseSubstitution, SubstitutionSort } from '@/features/training/program';

const sortChoices: { value: SubstitutionSort; label: string }[] = [
  { value: 'recommended', label: 'Phù hợp nhất' },
  { value: 'hypertrophy', label: 'Hypertrophy' },
  { value: 'difficulty', label: 'Dễ thực hiện' },
  { value: 'low_fatigue', label: 'Ít mệt toàn thân' },
  { value: 'quick_setup', label: 'Setup nhanh' },
];

function level(value: number) { return `${value}/5`; }

export function SubstitutionPanel({
  title,
  originalName,
  options,
  sort,
  onSort,
  onSelect,
  onClose,
  blockedMessage,
}: {
  title: string;
  originalName: string;
  options: ExerciseSubstitution[];
  sort: SubstitutionSort;
  onSort: (sort: SubstitutionSort) => void;
  onSelect: (option: ExerciseSubstitution) => void;
  onClose: () => void;
  blockedMessage?: string;
}) {
  return <InfoCard style={styles.panel}>
    <View style={styles.header}>
      <View style={styles.headerCopy}>
        <Text style={sharedStyles.eyebrow}>THAY THẾ AN TOÀN THEO VAI TRÒ</Text>
        <Text style={sharedStyles.sectionTitle}>{title}</Text>
        <Text style={sharedStyles.body}>Đang đổi: {originalName}. Chỉ hiện bài cùng nhóm cơ chính, cùng vai trò chuyển động và dùng thiết bị bạn đã chọn.</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Đóng bảng đổi bài" onPress={onClose} style={styles.closeButton}>
        <Text style={styles.closeText}>×</Text>
      </Pressable>
    </View>

    {blockedMessage ? <Text style={styles.blocked}>{blockedMessage}</Text> : <>
      <Text style={styles.sortTitle}>SẮP XẾP THEO</Text>
      <View style={sharedStyles.row}>{sortChoices.map((choice) => <Pill key={choice.value} label={choice.label} selected={sort === choice.value} onPress={() => onSort(choice.value)}/>)}</View>
      <Text style={styles.disclaimer}>Điểm hypertrophy là heuristic về độ ổn định, khả năng tăng tải và biên độ hữu ích; không phải xếp hạng y khoa và không dựa vào EMG đơn lẻ.</Text>
      {options.length === 0 ? <Text style={styles.empty}>Không có bài tương đương nào phù hợp với thiết bị hiện đã tick. Hãy cập nhật danh sách thiết bị hoặc giữ bài hiện tại.</Text> : options.slice(0, 6).map((option) => {
        const media = getExerciseMedia(option.exercise);
        return <Pressable key={option.exercise.name} accessibilityRole="button" accessibilityLabel={`Đổi sang ${option.exercise.name}`} onPress={() => onSelect(option)} style={styles.option}>
          {media.image ? <Image accessibilityLabel={media.imageAlt} source={media.image} style={styles.thumb}/> : <View style={styles.thumbPending}><Text style={styles.thumbPendingText}>CHƯA CÓ{`\n`}MEDIA</Text></View>}
          <View style={styles.optionCopy}>
            <Text style={styles.optionName}>{option.exercise.name}</Text>
            <Text style={styles.optionMeta}>{option.exercise.repRange} reps · nghỉ {option.exercise.restSeconds}s · {option.equipment.join(' + ')}</Text>
            <Text style={styles.reason}>{option.reason}</Text>
            <View style={styles.scores}>
              <Text style={styles.score}>Hypertrophy {level(option.hypertrophyScore)}</Text>
              <Text style={styles.score}>Độ khó {level(option.difficulty)}</Text>
              <Text style={styles.score}>Mệt {level(option.fatigueCost)}</Text>
              <Text style={styles.score}>Setup {level(option.setupCost)}</Text>
            </View>
          </View>
          <Text style={styles.selectMark}>Chọn ›</Text>
        </Pressable>;
      })}
    </>}
  </InfoCard>;
}

const styles = StyleSheet.create({
  panel: { borderColor: '#D29A4A', backgroundColor: '#FFF8EE' },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  headerCopy: { flex: 1, gap: spacing.xs },
  closeButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 999, backgroundColor: colors.white },
  closeText: { color: colors.text, fontSize: 25, lineHeight: 28 },
  sortTitle: { color: colors.primary, fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  disclaimer: { color: colors.textMuted, fontSize: 11, lineHeight: 17 },
  blocked: { padding: spacing.md, borderRadius: 12, color: '#8A4F18', backgroundColor: '#FFF0D9', lineHeight: 19 },
  empty: { color: colors.textMuted, fontStyle: 'italic', lineHeight: 20 },
  option: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: 16, backgroundColor: colors.surface },
  thumb: { width: 68, height: 54, borderRadius: 10, backgroundColor: colors.primarySoft },
  thumbPending: { width: 68, height: 54, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 10, backgroundColor: colors.background },
  thumbPendingText: { color: colors.disabled, fontSize: 8, lineHeight: 10, textAlign: 'center', fontWeight: '800' },
  optionCopy: { flex: 1, gap: 3 },
  optionName: { color: colors.text, fontSize: 15, fontWeight: '900' },
  optionMeta: { color: colors.textMuted, fontSize: 11, lineHeight: 16 },
  reason: { color: colors.text, fontSize: 11, lineHeight: 16 },
  scores: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  score: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 999, color: colors.primaryStrong, backgroundColor: colors.primarySoft, fontSize: 9, fontWeight: '800' },
  selectMark: { color: colors.primaryStrong, fontSize: 12, fontWeight: '900' },
});
