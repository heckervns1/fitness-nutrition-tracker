import type { ImageSourcePropType } from 'react-native';

import type { ExercisePlan } from '@/features/data/fitness-data-context';

type ExerciseMedia = {
  image?: ImageSourcePropType;
  imageAlt?: string;
  cue: string;
  guideUrl?: string;
  guideLabel?: string;
};

const exactMedia: Record<string, Omit<ExerciseMedia, 'cue'>> = {
  'Bench Press': {
    image: require('../../../assets/images/training/push-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí bắt đầu và kết thúc của Bench Press',
    guideUrl: 'https://www.acefitness.org/resources/everyone/exercise-library/5/chest-press/',
    guideLabel: 'Hướng dẫn Bench Press · ACE',
  },
  'Back Squat': {
    image: require('../../../assets/images/training/lower-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí bắt đầu và kết thúc của Back Squat',
  },
  'Seated Cable Row': {
    image: require('../../../assets/images/training/pull-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí bắt đầu và kết thúc của Seated Cable Row',
    guideUrl: 'https://www.acefitness.org/resources/everyone/exercise-library/168/seated-row/',
    guideLabel: 'Hướng dẫn Seated Row · ACE',
  },
  'Lat Pulldown': {
    image: require('../../../assets/images/training/lat-pulldown-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí bắt đầu và kết thúc của Lat Pulldown',
    guideUrl: 'https://www.acefitness.org/resources/everyone/exercise-library/158/seated-lat-pulldown/',
    guideLabel: 'Hướng dẫn Lat Pulldown · ACE',
  },
  'Machine Shoulder Press': {
    image: require('../../../assets/images/training/machine-shoulder-press-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí bắt đầu và kết thúc của Machine Shoulder Press',
    guideUrl: 'https://www.acefitness.org/resources/everyone/exercise-library/186/seated-shoulder-press/',
    guideLabel: 'Hướng dẫn Shoulder Press · ACE',
  },
  'Cable Lateral Raise': {
    image: require('../../../assets/images/training/cable-lateral-raise-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí bắt đầu và kết thúc của Cable Lateral Raise',
  },
  'Incline Dumbbell Curl': {
    image: require('../../../assets/images/training/incline-dumbbell-curl-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí bắt đầu và kết thúc của Incline Dumbbell Curl',
  },
  'Romanian Deadlift': {
    image: require('../../../assets/images/training/romanian-deadlift-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí bắt đầu và cuối biên độ của Romanian Deadlift với thanh đòn',
  },
  'Seated Leg Curl': {
    image: require('../../../assets/images/training/seated-leg-curl-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí duỗi và gập gối trên máy Seated Leg Curl',
  },
  'Leg Extension': {
    image: require('../../../assets/images/training/leg-extension-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí gập và duỗi gối trên máy Leg Extension',
  },
  'Standing Calf Raise': {
    image: require('../../../assets/images/training/standing-calf-raise-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí hạ và nâng gót trên máy Standing Calf Raise',
  },
  'Cable Pallof Press': {
    image: require('../../../assets/images/training/cable-pallof-press-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí giữ tay trước ngực và đẩy tay ra của Cable Pallof Press',
  },
  'Machine Chest Press': {
    image: require('../../../assets/images/training/machine-chest-press-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí bắt đầu và kết thúc của Machine Chest Press',
  },
  'One-arm Dumbbell Row': {
    image: require('../../../assets/images/training/one-arm-dumbbell-row-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí hạ và kéo tạ của One-arm Dumbbell Row có ghế hỗ trợ',
  },
  'Pull-up / Assisted Pull-up': {
    image: require('../../../assets/images/training/assisted-pull-up-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí treo và kéo người lên của Assisted Pull-up với dây hỗ trợ',
  },
  'Dumbbell Overhead Press': {
    image: require('../../../assets/images/training/dumbbell-overhead-press-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí tạ ngang vai và đẩy tạ qua đầu của Dumbbell Overhead Press',
  },
  'Barbell Hip Thrust': {
    image: require('../../../assets/images/training/barbell-hip-thrust-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí hạ và duỗi hông của Barbell Hip Thrust với lưng trên tựa ghế',
  },
  'Cable Fly': {
    image: require('../../../assets/images/training/cable-fly-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí mở và khép tay của Cable Fly giữa hai trụ cáp',
  },
  'Dumbbell Fly': {
    image: require('../../../assets/images/training/dumbbell-fly-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí khép và mở tay của Dumbbell Fly trên ghế phẳng',
  },
  'Overhead Cable Triceps Extension': {
    image: require('../../../assets/images/training/overhead-cable-triceps-extension-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí gập và duỗi khuỷu của Overhead Cable Triceps Extension',
  },
  'Cable Reverse Fly': {
    image: require('../../../assets/images/training/cable-reverse-fly-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí bắt chéo và mở tay của Cable Reverse Fly giữa hai trụ cáp',
  },
  'Leg Press': {
    image: require('../../../assets/images/training/leg-press-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí hạ và đẩy bàn trượt của máy Leg Press 45 độ',
  },
  'Cable Curl': {
    image: require('../../../assets/images/training/cable-curl-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí duỗi và gập khuỷu của Cable Curl với thanh thẳng',
  },
  'Dumbbell Overhead Triceps Extension': {
    image: require('../../../assets/images/training/dumbbell-overhead-triceps-extension-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí hạ và nâng một tạ của Dumbbell Overhead Triceps Extension',
  },
};

const generatedMedia: Record<string, Omit<ExerciseMedia, 'cue'>> = {
  'Goblet Squat': {
    image: require('../../../assets/images/training/goblet-squat-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Goblet Squat',
  },
  'Tempo Bodyweight Squat': {
    image: require('../../../assets/images/training/tempo-bodyweight-squat-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Tempo Bodyweight Squat',
  },
  'Bulgarian Split Squat': {
    image: require('../../../assets/images/training/bulgarian-split-squat-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Bulgarian Split Squat',
  },
  'Dumbbell Romanian Deadlift': {
    image: require('../../../assets/images/training/dumbbell-romanian-deadlift-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Dumbbell Romanian Deadlift',
  },
  'Cable Pull-through': {
    image: require('../../../assets/images/training/cable-pull-through-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Cable Pull-through',
  },
  'Single-leg Glute Bridge': {
    image: require('../../../assets/images/training/single-leg-glute-bridge-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Single-leg Glute Bridge',
  },
  'Barbell Good Morning': {
    image: require('../../../assets/images/training/barbell-good-morning-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Barbell Good Morning',
  },
  'Dumbbell Hip Thrust': {
    image: require('../../../assets/images/training/dumbbell-hip-thrust-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Dumbbell Hip Thrust',
  },
  'Single-leg Hip Thrust': {
    image: require('../../../assets/images/training/single-leg-hip-thrust-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Single-leg Hip Thrust',
  },
  'Frog Pump': {
    image: require('../../../assets/images/training/frog-pump-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Frog Pump',
  },
  'Dumbbell Bench Press': {
    image: require('../../../assets/images/training/dumbbell-bench-press-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Dumbbell Bench Press',
  },
  'Push-up': {
    image: require('../../../assets/images/training/push-up-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Push-up',
  },
  'Incline Dumbbell Press': {
    image: require('../../../assets/images/training/incline-dumbbell-press-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Incline Dumbbell Press',
  },
  'Dumbbell Floor Press': {
    image: require('../../../assets/images/training/dumbbell-floor-press-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Dumbbell Floor Press',
  },
  'Barbell Overhead Press': {
    image: require('../../../assets/images/training/barbell-overhead-press-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Barbell Overhead Press',
  },
  'Pike Push-up': {
    image: require('../../../assets/images/training/pike-push-up-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Pike Push-up',
  },
  'Arnold Press': {
    image: require('../../../assets/images/training/arnold-press-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Arnold Press',
  },
  'Band Overhead Press': {
    image: require('../../../assets/images/training/band-overhead-press-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Band Overhead Press',
  },
  'Cable Lat Pulldown': {
    image: require('../../../assets/images/training/cable-lat-pulldown-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Cable Lat Pulldown',
  },
  'Prone Lat Sweep': {
    image: require('../../../assets/images/training/prone-lat-sweep-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Prone Lat Sweep',
  },
  'Chin-up / Assisted Chin-up': {
    image: require('../../../assets/images/training/assisted-chin-up-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Chin-up / Assisted Chin-up',
  },
  'Band Lat Pulldown': {
    image: require('../../../assets/images/training/band-lat-pulldown-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Band Lat Pulldown',
  },
  'Cable Row': {
    image: require('../../../assets/images/training/cable-row-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Cable Row',
  },
  'Prone W Raise': {
    image: require('../../../assets/images/training/prone-w-raise-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Prone W Raise',
  },
  'Chest-supported Dumbbell Row': {
    image: require('../../../assets/images/training/chest-supported-dumbbell-row-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Chest-supported Dumbbell Row',
  },
  'Barbell Bent-over Row': {
    image: require('../../../assets/images/training/barbell-bent-over-row-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Barbell Bent-over Row',
  },
  'Band Row': {
    image: require('../../../assets/images/training/band-row-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Band Row',
  },
  'Push-up dài biên độ': {
    image: require('../../../assets/images/training/deficit-push-up-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Push-up dài biên độ',
  },
  'Band Chest Fly': {
    image: require('../../../assets/images/training/band-chest-fly-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Band Chest Fly',
  },
  'Dumbbell Lateral Raise': {
    image: require('../../../assets/images/training/dumbbell-lateral-raise-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Dumbbell Lateral Raise',
  },
  'Wall Lateral Raise Isometric': {
    image: require('../../../assets/images/training/wall-lateral-raise-isometric-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Wall Lateral Raise Isometric',
  },
  'Lean-away Dumbbell Lateral Raise': {
    image: require('../../../assets/images/training/lean-away-dumbbell-lateral-raise-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Lean-away Dumbbell Lateral Raise',
  },
  'Dumbbell Reverse Fly': {
    image: require('../../../assets/images/training/dumbbell-reverse-fly-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Dumbbell Reverse Fly',
  },
  'Prone Reverse Fly': {
    image: require('../../../assets/images/training/prone-reverse-fly-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Prone Reverse Fly',
  },
  'Band Face Pull': {
    image: require('../../../assets/images/training/band-face-pull-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Band Face Pull',
  },
  'Band Curl': {
    image: require('../../../assets/images/training/band-curl-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Band Curl',
  },
  'Self-resisted Curl': {
    image: require('../../../assets/images/training/self-resisted-curl-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Self-resisted Curl',
  },
  'Dumbbell Hammer Curl': {
    image: require('../../../assets/images/training/dumbbell-hammer-curl-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Dumbbell Hammer Curl',
  },
  'Barbell Curl': {
    image: require('../../../assets/images/training/barbell-curl-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Barbell Curl',
  },
  'Band Overhead Triceps Extension': {
    image: require('../../../assets/images/training/band-overhead-triceps-extension-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Band Overhead Triceps Extension',
  },
  'Close-grip Push-up': {
    image: require('../../../assets/images/training/close-grip-push-up-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Close-grip Push-up',
  },
  'Cable Triceps Pushdown': {
    image: require('../../../assets/images/training/cable-triceps-pushdown-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Cable Triceps Pushdown',
  },
  'Dumbbell Skull Crusher': {
    image: require('../../../assets/images/training/dumbbell-skull-crusher-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Dumbbell Skull Crusher',
  },
  'Front-foot Elevated Split Squat': {
    image: require('../../../assets/images/training/front-foot-elevated-split-squat-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Front-foot Elevated Split Squat',
  },
  'Reverse Lunge': {
    image: require('../../../assets/images/training/reverse-lunge-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Reverse Lunge',
  },
  'Band Leg Curl': {
    image: require('../../../assets/images/training/band-leg-curl-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Band Leg Curl',
  },
  'Sliding Leg Curl': {
    image: require('../../../assets/images/training/sliding-leg-curl-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Sliding Leg Curl',
  },
  'Nordic Hamstring Curl': {
    image: require('../../../assets/images/training/nordic-hamstring-curl-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Nordic Hamstring Curl',
  },
  'Dumbbell Standing Calf Raise': {
    image: require('../../../assets/images/training/dumbbell-standing-calf-raise-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Dumbbell Standing Calf Raise',
  },
  'Single-leg Standing Calf Raise': {
    image: require('../../../assets/images/training/single-leg-standing-calf-raise-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Single-leg Standing Calf Raise',
  },
  'Seated Dumbbell Calf Raise': {
    image: require('../../../assets/images/training/seated-dumbbell-calf-raise-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Seated Dumbbell Calf Raise',
  },
  'Weighted Dead Bug': {
    image: require('../../../assets/images/training/weighted-dead-bug-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Weighted Dead Bug',
  },
  'Dead Bug': {
    image: require('../../../assets/images/training/dead-bug-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Dead Bug',
  },
  'Side Plank': {
    image: require('../../../assets/images/training/side-plank-guide.jpg') as ImageSourcePropType,
    imageAlt: 'Hai vị trí kỹ thuật của Side Plank',
  },
};

function cueFor(exercise: Pick<ExercisePlan, 'name' | 'primaryMuscles'>) {
  const exactCues: Record<string, string> = {
    'Bench Press': 'Giữ bàn chân ổn định, bả vai tựa chắc trên ghế và kiểm soát thanh tạ ở cả hai chiều.',
    'Back Squat': 'Giữ bàn chân ổn định, thân người có kiểm soát và chỉ dùng biên độ bạn duy trì được kỹ thuật.',
    'Seated Cable Row': 'Giữ thân người ổn định, kéo khuỷu tay về sau mà không giật lưng để lấy đà.',
    'Lat Pulldown': 'Giữ thân gần thẳng, kéo khuỷu tay xuống và đưa thanh về ngực trên, không kéo ra sau gáy.',
    'Machine Shoulder Press': 'Tựa lưng vào đệm, giữ cổ tay trung tính và không ưỡn lưng để hoàn tất rep.',
    'Cable Lateral Raise': 'Giữ thân yên, khuỷu hơi gập và nâng cánh tay sang bên đến khoảng ngang vai.',
    'Incline Dumbbell Curl': 'Giữ lưng trên ghế dốc và cánh tay trên tương đối yên, không đưa vai ra trước để lấy đà.',
    'Romanian Deadlift': 'Đẩy hông ra sau, giữ thanh sát chân và dừng biên độ trước khi lưng mất vị trí trung tính.',
    'Seated Leg Curl': 'Giữ hông và lưng tựa máy, gập gối có kiểm soát rồi trả tạ mà không bật chồng tạ.',
    'Leg Extension': 'Căn trục máy gần trục gối, duỗi gối có kiểm soát và không đá tạ bằng quán tính.',
    'Standing Calf Raise': 'Giữ gối gần thẳng, hạ gót có kiểm soát rồi nâng bằng cổ chân thay vì nhún cả người.',
    'Cable Pallof Press': 'Đứng chắc, giữ xương sườn và hông hướng thẳng, đẩy tay ra mà không để cáp kéo xoay người.',
    'Machine Chest Press': 'Căn tay cầm ngang giữa ngực, giữ lưng tựa đệm và đẩy mà không nhô vai ra trước.',
    'One-arm Dumbbell Row': 'Giữ thân và hông ổn định trên ghế, kéo khuỷu về phía hông thay vì xoay người lấy đà.',
    'Pull-up / Assisted Pull-up': 'Bắt đầu từ vị trí vai được kiểm soát, kéo khuỷu xuống và tránh đạp chân tạo đà.',
    'Dumbbell Overhead Press': 'Giữ lưng tựa ghế, xương sườn kiểm soát và cổ tay chồng trên khuỷu khi đẩy.',
    'Barbell Hip Thrust': 'Tựa lưng trên chắc vào ghế, giữ cằm thu nhẹ và duỗi hông mà không ưỡn lưng dưới.',
    'Cable Fly': 'Giữ khuỷu hơi gập và gần như cố định, khép tay bằng vai thay vì biến động tác thành press.',
    'Dumbbell Fly': 'Giữ khuỷu hơi gập và gần như cố định, mở tay trong biên độ vai kiểm soát được rồi khép theo vòng cung.',
    'Overhead Cable Triceps Extension': 'Giữ cánh tay trên gần tai và tương đối yên, chỉ duỗi khuỷu mà không ưỡn lưng.',
    'Cable Reverse Fly': 'Giữ thân yên và khuỷu hơi gập, mở tay bằng vai sau mà không biến động tác thành row.',
    'Leg Press': 'Giữ hông và lưng tựa đệm, hạ bàn trượt trong biên độ kiểm soát được và không khóa gối khi đẩy.',
    'Cable Curl': 'Giữ cánh tay trên sát thân, gập khuỷu có kiểm soát và không ngả người để kéo thanh.',
    'Dumbbell Overhead Triceps Extension': 'Giữ cánh tay trên gần tai, hạ một tạ sau đầu bằng khuỷu rồi duỗi mà không ưỡn lưng.',
  };
  if (exactCues[exercise.name]) return exactCues[exercise.name];
  const muscles = new Set(exercise.primaryMuscles);
  if (['quads', 'hamstrings', 'glutes', 'calves', 'core'].some((muscle) => muscles.has(muscle))) {
    return 'Giữ bàn chân hoặc điểm tựa ổn định, kiểm soát biên độ và không đổi kỹ thuật để chạy theo số rep.';
  }
  if (['back', 'biceps'].some((muscle) => muscles.has(muscle))) {
    return 'Giữ thân người ổn định, kéo có kiểm soát và tránh lấy đà.';
  }
  return 'Giữ vai ổn định, kiểm soát cả chiều xuống và không nảy tạ.';
}

export function getExerciseMedia(exercise: Pick<ExercisePlan, 'name' | 'primaryMuscles'>): ExerciseMedia {
  const media = exactMedia[exercise.name] ?? generatedMedia[exercise.name];
  const guideUrl = media?.guideUrl ?? `https://www.youtube.com/results?search_query=${encodeURIComponent(`${exercise.name} exercise proper form tutorial`)}`;
  return {
    ...media,
    guideUrl,
    guideLabel: media?.guideLabel ?? `Tìm video đúng tên · ${exercise.name}`,
    cue: cueFor(exercise),
  };
}
