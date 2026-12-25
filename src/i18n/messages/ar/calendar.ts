import type { calendar as english } from '../en/calendar';
import type { InArabic } from '../message';

export const calendar = {
  'calendar.title': 'ما هو قادم',
  'calendar.intro':
    'رمضان والعيد والمهرجانات تحرّك المبيعات أكثر من أي سعر. هنا مواعيدها، وما فعلته بكل فئة في العامين الماضيين.',
  'calendar.view': 'أي فترة',
  'calendar.view.coming': 'الأشهر القادمة',
  'calendar.view.past': 'العامان الماضيان',
  'calendar.coming': 'القادم',
  'calendar.past': 'الماضي',
  'calendar.bandHint': 'اختر موسمًا لترى ما يفعله.',
  'calendar.in': {
    zero: 'اليوم',
    one: 'بعد يوم واحد',
    two: 'بعد يومين',
    few: 'بعد {count} أيام',
    many: 'بعد {count} يومًا',
    other: 'بعد {count} يوم',
  },
  'calendar.over': {
    zero: 'انتهى اليوم',
    one: 'انتهى قبل يوم واحد',
    two: 'انتهى قبل يومين',
    few: 'انتهى قبل {count} أيام',
    many: 'انتهى قبل {count} يومًا',
    other: 'انتهى قبل {count} يوم',
  },
  'calendar.now': 'اليوم هو اليوم {day} من {days}',
  'calendar.moon': 'القمر هو الذي يقرر: قد يتغير الموعد يومًا واحدًا.',
  'calendar.effects': 'ما يفعله بالمبيعات',
  'calendar.samePrices': 'بالأسعار نفسها',
  'calendar.noEffects': 'لا شيء يمكن تمييزه عن أسبوع عادي.',
  'calendar.effect': '{category}: {value}، وعلى الأرجح بين {low} و{high}',
  'calendar.effectUnsure': '{category}: {value}، وقد لا يكون شيئًا على الإطلاق (بين {low} و{high})',
  'calendar.about.ramadan':
    'في الأسبوع الذي يسبقه تمتلئ الخزائن بالأرز والزيت والمعلبات. وخلال الشهر يزيد بيع الحليب والعصائر والخبز، أما الليالي الأخيرة فللحلويات.',
  'calendar.about.eid_al_fitr':
    'ثلاثة أيام من الزيارات. تنفد الحلويات واللحوم والمشروبات سريعًا، ويبقى الأرز والمعلبات ومواد التنظيف على الرف لأن الخزائن ما زالت ممتلئة.',
  'calendar.about.eid_al_adha':
    'عيد الأضحى. لا أيام أخرى في السنة يُباع فيها هذا القدر من اللحوم، وتليها الحلويات والمشروبات.',
  'calendar.about.shopping_festival':
    'يملأ المراكز التجارية. أما في السوبرماركت فأثره قليل، في المقرمشات ومواد العناية.',
  'calendar.about.summer_surprises':
    'عروض في المراكز التجارية بينما تسافر عائلات كثيرة. لا يكاد السوبرماركت يشعر بها.',
  'calendar.about.white_friday': 'أسبوع من العروض في كل مكان. يملأ الناس مخازنهم بمواد التنظيف والعناية.',
  'calendar.about.back_to_school': 'تعود علب الغداء: خبز ومقرمشات ومشروبات وأدوات مدرسية.',
  'calendar.about.national_day': 'أيام عطلة مع الشواء والزيارات: يزيد بيع اللحوم والمشروبات والحلويات.',
  'calendar.about.pay_day':
    'حين تصل الرواتب يشتري الناس للأيام القادمة: الأرز والزيت ومواد التنظيف والعناية أكثر من أي شيء طازج.',
  'calendar.about.heat': 'من يونيو إلى سبتمبر يزيد بيع المياه والعصائر ويقل بيع الشاي والقهوة.',
} satisfies InArabic<typeof english>;
