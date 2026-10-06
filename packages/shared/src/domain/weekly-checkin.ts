export type WeeklyCheckinStatus = 'ready' | 'manage_fatigue' | 'safety_hold';

export type WeeklyCheckinInput = {
  sleepQuality: number;
  fatigue: number;
  soreness: number;
  unusualPain: boolean;
  nutritionAdherencePercent: number;
};

export type WeeklyCheckinEvaluation = {
  status: WeeklyCheckinStatus;
  headline: string;
  message: string;
};

export function startOfLocalWeek(value = new Date()) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  const mondayOffset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - mondayOffset);
  return date.toISOString();
}

export function evaluateWeeklyCheckin(input: WeeklyCheckinInput): WeeklyCheckinEvaluation {
  if (input.unusualPain) {
    return {
      status: 'safety_hold',
      headline: 'Ưu tiên an toàn',
      message: 'Đừng cố tập khi đang đau. Bỏ bài gây đau và đi khám nếu đau nặng, kéo dài hoặc bị sưng, tê.',
    };
  }

  if (input.sleepQuality <= 2 || input.fatigue >= 4 || input.soreness >= 4) {
    return {
      status: 'manage_fatigue',
      headline: 'Tuần này nên tập nhẹ hơn',
      message: 'Không cần cố tăng tạ. Có thể bớt 1 set ở bài phụ và ngủ nhiều hơn.',
    };
  }

  if (input.nutritionAdherencePercent < 60) {
    return {
      status: 'manage_fatigue',
      headline: 'Ưu tiên tính đều đặn',
      message: 'Tuần này chưa theo được kế hoạch. Thử đặt mục tiêu dễ hơn một chút cho tuần sau.',
    };
  }

  return {
    status: 'ready',
    headline: 'Có thể tiếp tục kế hoạch',
    message: 'Mọi thứ đang ổn. Cứ tiếp tục lịch hiện tại.',
  };
}
