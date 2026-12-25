import type { rules as english } from '../en/rules';
import type { InArabic } from '../message';

export const rules = {
  'rules.title': 'القواعد التي يلتزم بها كل سعر',
  'rules.intro': 'يبحث ثمن عن أسعار أفضل داخل هذه الحدود فقط، ولا يستطيع أحد أن يعتمد سعرًا خارجها.',
  'rules.saved': 'حُفظت القواعد',
  'rules.savedWhen': 'تسري من هذه الليلة، حين تُحسب الأسعار التالية.',
  'rules.usual': 'القواعد المعتادة',
  'rules.onlyManager': 'مدير التسعير وحده يغيّر القواعد. وهنا ترى ما تعنيه كل قاعدة.',
  'rules.changed': {
    zero: 'لم تتغير أي قاعدة',
    one: 'تغيرت قاعدة واحدة ولم تُحفظ بعد',
    two: 'تغيرت قاعدتان ولم تُحفظا بعد',
    few: 'تغيرت {count} قواعد ولم تُحفظ بعد',
    many: 'تغيرت {count} قاعدة ولم تُحفظ بعد',
    other: 'تغيرت {count} قاعدة ولم تُحفظ بعد',
  },
  'rules.was': 'كانت {value}',
  'rules.usually': 'المعتاد {value}',

  'rules.group.price': 'إلى أي حد يمكن أن يصل السعر',
  'rules.group.priceHint': 'لا يخرج اقتراح عن هذه الحدود مهما كان ربحه.',
  'rules.group.shelf': 'كم مرة يتغير الرف',
  'rules.group.shelfHint': 'يثق المتسوقون بالرف الهادئ.',
  'rules.group.proof': 'متى يستحق سعر جديد أن يُقترح',
  'rules.group.proofHint': 'ثقة أقل تعني اقتراحات أكثر، وخطأً أكثر بينها.',

  'rules.name.least_margin_percent': 'أقل هامش',
  'rules.what.least_margin_percent': 'يغطي كل سعر تكلفة المنتج والضريبة، وفوقهما هذا القدر على الأقل.',
  'rules.means.least_margin_percent': 'ما يكلّف {cost} يقف على الرف بسعر {lowest} أو أكثر.',
  'rules.name.known_value_percent': 'أسعار يعرفها الجميع',
  'rules.what.known_value_percent':
    'الحليب والأرز والبيض والماء: يقارنها الناس بين المتاجر. يجوز أن تكون أغلى من متوسط المتاجر الأخرى بهذا القدر لا أكثر.',
  'rules.means.known_value_percent': 'إذا كان متوسط سعر الآخرين {others} فسعرنا {most} على الأكثر.',
  'rules.name.price_level_percent': 'السلة كلها',
  'rules.what.price_level_percent':
    'كم يجوز أن تغلو الأسعار مجتمعة فوق ما تفسره التكاليف. لا ينبغي أن يأتي الربح من متجر أغلى.',
  'rules.means.price_level_zero': 'ترتفع الأسعار مجتمعة بقدر ارتفاع التكاليف فقط.',
  'rules.means.price_level_more': 'يجوز أن ترتفع الأسعار مجتمعة {percent}% أكثر من التكاليف.',
  'rules.means.price_level_less': 'يجب أن تبقى الأسعار مجتمعة أقل بنسبة {percent}% مما تفسره التكاليف.',
  'rules.name.largest_markdown_percent': 'أكبر تخفيض',
  'rules.what.largest_markdown_percent':
    'لا تُخفَّض المنتجات الطازجة أكثر من ذلك أبدًا، ولا حتى في يومها الأخير.',
  'rules.means.largest_markdown_percent': 'ما سعره المعتاد {price} لا يقل سعره أبدًا عن {lowest}.',
  'rules.name.permission': 'زيادات تحتاج إلى تصريح',
  'rules.what.permission':
    'السلع الأساسية مثل البيض والأرز والحليب والزيت والخبز لا تغلو إلا بتصريح من وزارة الاقتصاد.',
  'rules.means.permission_on':
    'يجوز أن يقترح ثمن زيادة كهذه، ويقول حينها إنها تحتاج إلى تصريح، وعلى أحد أن يطلبه.',
  'rules.means.permission_off': 'لا يقترح ثمن رفع أسعارها أبدًا، بل خفضها فقط.',

  'rules.name.largest_step_percent': 'أكبر خطوة',
  'rules.what.largest_step_percent': 'أقصى ما يتحركه السعر في المرة الواحدة، صعودًا أو نزولًا.',
  'rules.means.largest_step_percent': 'من {price} يكون السعر التالي بين {low} و{high}.',
  'rules.name.rest_days': 'الراحة بين تغييرين',
  'rules.what.rest_days': 'المدة التي يبقى فيها السعر كما هو بعد كل تغيير، مهما حدث.',
  'rules.means.rest_days': {
    zero: 'لا يتغير السعر نفسه خلال السنة.',
    one: 'يتغير السعر نفسه مرة واحدة في السنة على الأكثر.',
    two: 'يتغير السعر نفسه مرتين في السنة على الأكثر.',
    few: 'يتغير السعر نفسه {count} مرات في السنة على الأكثر.',
    many: 'يتغير السعر نفسه {count} مرة في السنة على الأكثر.',
    other: 'يتغير السعر نفسه {count} مرة في السنة على الأكثر.',
  },
  'rules.name.labels_per_night': 'التغييرات لكل متجر في الليلة',
  'rules.what.labels_per_night':
    'عدد البطاقات التي يغيرها متجر واحد في ليلة واحدة. إن زادت فالأعلى قيمة أولًا.',
  'rules.means.labels_per_night': {
    zero: 'لا يجد المتجر أي سعر جديد في الصباح.',
    one: 'يجد المتجر في الصباح سعرًا جديدًا واحدًا على الأكثر.',
    two: 'يجد المتجر في الصباح سعرين جديدين على الأكثر.',
    few: 'يجد المتجر في الصباح {count} أسعار جديدة على الأكثر.',
    many: 'يجد المتجر في الصباح {count} سعرًا جديدًا على الأكثر.',
    other: 'يجد المتجر في الصباح {count} سعر جديد على الأكثر.',
  },

  'rules.name.sure_percent': 'مدى الثقة المطلوبة من ثمن',
  'rules.what.sure_percent': 'لا يُقترح سعر إلا إذا كان أفضل من سعر اليوم بهذه الثقة على الأقل.',
  'rules.means.sure_percent':
    'من كل 100 سعر كهذا ينبغي أن يربح {good} على الأقل أكثر من قبل، وقد يسوء {bad} على الأكثر.',
} satisfies InArabic<typeof english>;
