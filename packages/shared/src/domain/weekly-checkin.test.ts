import assert from 'node:assert/strict';
import test from 'node:test';

import { evaluateWeeklyCheckin, startOfLocalWeek } from './weekly-checkin';

test('đau bất thường luôn kích hoạt chặn an toàn', () => {
  const result = evaluateWeeklyCheckin({
    sleepQuality: 5,
    fatigue: 1,
    soreness: 1,
    unusualPain: true,
    nutritionAdherencePercent: 100,
  });

  assert.equal(result.status, 'safety_hold');
});

test('hồi phục kém không tự ý đổi lịch mà đưa khuyến nghị giảm tải bảo thủ', () => {
  const result = evaluateWeeklyCheckin({
    sleepQuality: 2,
    fatigue: 4,
    soreness: 3,
    unusualPain: false,
    nutritionAdherencePercent: 85,
  });

  assert.equal(result.status, 'manage_fatigue');
  assert.match(result.message, /không cần cố tăng tạ/i);
});

test('tín hiệu ổn cho phép tiếp tục kế hoạch', () => {
  const result = evaluateWeeklyCheckin({
    sleepQuality: 4,
    fatigue: 2,
    soreness: 2,
    unusualPain: false,
    nutritionAdherencePercent: 80,
  });

  assert.equal(result.status, 'ready');
});

test('tuần bắt đầu từ thứ hai theo giờ địa phương', () => {
  const monday = new Date(startOfLocalWeek(new Date(2026, 6, 31, 15, 30)));
  assert.equal(monday.getDay(), 1);
  assert.equal(monday.getHours(), 0);
});
