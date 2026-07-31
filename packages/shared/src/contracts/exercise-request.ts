import { z } from 'zod';

export const exerciseRequestStatusSchema = z.enum([
  'PENDING',
  'REVIEWING',
  'NEEDS_INFO',
  'APPROVED',
  'REJECTED',
]);

export type ExerciseRequestStatus = z.infer<typeof exerciseRequestStatusSchema>;

const optionalTrimmed = (maximum: number) => z.string().trim().max(maximum).optional().transform((value) => value || undefined);

export const exerciseRequestFieldsSchema = z.object({
  exerciseName: z.string().trim().min(2, 'Tên bài tập cần ít nhất 2 ký tự.').max(120),
  machineName: optionalTrimmed(120),
  videoUrl: optionalTrimmed(2048).refine(
    (value) => !value || /^https?:\/\/[^\s]+$/i.test(value),
    'Liên kết video phải bắt đầu bằng http:// hoặc https://.',
  ),
  notes: optionalTrimmed(2000),
});

export const exerciseRequestAdminUpdateSchema = z.object({
  status: exerciseRequestStatusSchema,
  adminNotes: z.string().trim().max(2000).optional().transform((value) => value || undefined),
});

export type ExerciseRequestDto = {
  id: string;
  exerciseName: string;
  machineName: string | null;
  videoUrl: string | null;
  notes: string | null;
  hasPhoto: boolean;
  status: ExerciseRequestStatus;
  adminNotes: string | null;
  submittedAt: string;
  updatedAt: string;
  reviewedAt: string | null;
  submitter?: { id: string; email: string };
};
