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
      message: 'Không cố tập xuyên qua cơn đau bất thường. Tạm bỏ động tác gây đau và tìm chuyên gia y tế nếu đau dữ dội, kéo dài hoặc kèm sưng, yếu hay tê.',
    };
  }

  if (input.sleepQuality <= 2 || input.fatigue >= 4 || input.soreness >= 4) {
    return {
      status: 'manage_fatigue',
      headline: 'Tuần này nên quản lý mệt mỏi',
      message: 'Giữ kỹ thuật sạch, không cố lập PR. Có thể giảm 1 set ở bài phụ hoặc giữ nguyên tải và dừng sớm hơn 1–2 rep nếu cảm giác hồi phục kém.',
    };
  }

  if (input.nutritionAdherencePercent < 60) {
    return {
      status: 'manage_fatigue',
      headline: 'Ưu tiên tính đều đặn',
      message: 'Chưa nên tăng độ khó chỉ dựa trên một tuần. Hãy làm kế hoạch ăn và tập dễ tuân thủ hơn, rồi đánh giá lại ở check-in tiếp theo.',
    };
  }

  return {
    status: 'ready',
    headline: 'Có thể tiếp tục kế hoạch',
    message: 'Các tín hiệu tự báo cáo đang ổn. Tiếp tục lịch hiện tại và chỉ tăng tải hoặc rep khi kỹ thuật vẫn kiểm soát tốt.',
  };
}
