// Wording and demo figures. Every label comes from the app as it is today; names and amounts are made up.
export const T = {
  en: {
    dir: 'ltr', hello: 'Welcome, {n}', gender: 'Gender', man: 'Male', woman: 'Female', rest: (n) => `${n} more goal${n > 1 ? 's' : ''}`, done: (n) => `${n} completed`, current: 'Current goals', reached: (d) => `Completed ${d}`,
    says: [['Your savings are <br>taking shape.', 'Small moves. Real momentum.'], ['Your goals are <br>getting closer.', 'Every riyal brings you a step closer.'], ['The road ahead <br>is clear.', 'Step by step, you get there.']], behind: ['You\'ve come <br>a long way.', 'Every goal here is one you reached.'],
    total: 'Total Saved', add: 'Add money', wallet: 'View wallet',
    coll: 'Savings Collection', avail: 'Available to collect', auto: 'Auto-collection active', collect: 'Collect now',
    remain: '{m} remaining until automatic collection', eligible: '5 eligible transactions counted toward automatic collection.',
    goals: 'Your goals', allGoals: 'View all goals', of: 'of', addFrom: 'Add from savings', create: 'Create goal', createSub: 'Start a new savings plan', pgoal: 'Personal goal', open: 'No withdrawal restrictions',
    potential: 'Potential Savings', opp: '1 opportunity', streak: '12-day streak', streakSub: '2 days until 14-day streak', best: 'Best: 12',
    next: 'Next milestone', refer: 'Refer a friend & earn {m}', earned: 'Earned {m} from 1 referral', copied: 'Copied!', copy: 'Copy',
    recent: 'Recent Transactions', viewAll: 'View All', saving: 'Saving:',
    login: { h: 'Welcome back', sub: 'Sign in to continue with your savings and goals.', in: 'Sign In', up: 'Create Account', email: 'Email address', pass: 'Password', go: 'Sign In', forgot: 'Forgot password?', verify: 'Didn\'t receive the verification email?', help: 'Can\'t sign in? Get help', show: 'Show password',
      steps: ['Credentials accepted', 'Security check complete', 'Authenticated'], back: 'Welcome back to Wafer!', closer: 'A little closer to your goals.', skip: 'Skip' },
    nav: { dash: 'Dashboard', tx: 'Transactions', sav: 'My Savings', me: 'My Profile', goals: 'Saving Goals', withdraw: 'Withdrawal Request', cards: 'Payment Cards', set: 'Savings Settings', ach: 'Achievements', ref: 'Referrals', bank: 'Bank Accounts', st: 'Statement', inv: 'Invoices', bell: 'Notifications', contact: 'Contact Us', lang: 'Language', look: 'Appearance', out: 'Sign Out', buy: 'Add Purchase', close: 'Close', back: 'Back', main: 'Main navigation', dark: 'Dark', light: 'Light' },
    groups: { dash: 'Dashboard', sav: 'Savings', bank: 'Banking', help: 'Account & Help' },
    cards: { h: 'Saved Cards', sub: 'Saved cards for auto-saving', def: 'Default', set: 'Set as default', rm: 'Remove', rmT: 'Remove Card', rmQ: 'Remove this saved card?', cancel: 'Cancel', add: 'Add Card', okDef: 'Default card updated', okAdd: 'Card saved!', okRm: 'Card removed', how: 'How does auto-saving work?',
      howT: 'Each time a purchase exceeds your set threshold, a small savings amount is automatically charged from your card and added to your savings balance.' },
    soon: 'This part is not in the sample yet',
  },
  ar: {
    dir: 'rtl', hello: 'أهلاً بك، {n}', gender: 'الجنس', man: 'ذكر', woman: 'أنثى', rest: (n) => (n === 1 ? 'هدف آخر' : n === 2 ? 'هدفان آخران' : `${n} أهداف أخرى`), done: (n) => (n === 1 ? 'هدف مكتمل' : n === 2 ? 'هدفان مكتملان' : n < 11 ? `${n} أهداف مكتملة` : `${n} هدفاً مكتملاً`), current: 'الأهداف الحالية', reached: (d) => `اكتمل في ${d}`,
    says: [['مدخراتك تتشكل.', 'خطوات صغيرة. زخم حقيقي.'], ['أهدافك تقترب.', 'كل ريال يقرّبك خطوة.'], ['الطريق أمامك واضح.', 'خطوة بخطوة نصل.']], behind: ['قطعت شوطاً كبيراً.', 'كل هدف هنا وصلت إليه خطوة بخطوة.'],
    total: 'إجمالي المدخرات', add: 'إضافة مبلغ', wallet: 'عرض المحفظة',
    coll: 'تحصيل المدخرات', avail: 'متاح للتحصيل', auto: 'التحصيل التلقائي نشط', collect: 'تحصيل الآن',
    remain: '{m} متبقٍ حتى التحصيل التلقائي', eligible: '5 عمليات مؤهلة محسوبة ضمن التحصيل التلقائي.',
    goals: 'أهدافك', allGoals: 'عرض جميع الأهداف', of: 'من', addFrom: 'أضف من مدخراتك', create: 'إنشاء هدف', createSub: 'ابدأ خطة ادخار جديدة', pgoal: 'هدف شخصي', open: 'بدون قيود سحب',
    potential: 'فرص ادخار إضافية', opp: 'فرصة واحدة', streak: '12 يوماً متتالياً', streakSub: 'يومان للوصول إلى 14', best: 'أعلى: 12',
    next: 'هدفك التالي', refer: 'ادعُ صديقاً واكسب {m}', earned: 'كسبت {m} من 1 إحالة', copied: 'تم النسخ!', copy: 'نسخ',
    recent: 'آخر العمليات', viewAll: 'عرض الكل', saving: 'مبلغ الادخار:',
    login: { h: 'مرحباً بعودتك', sub: 'سجّل الدخول لمتابعة مدخراتك وأهدافك.', in: 'تسجيل الدخول', up: 'إنشاء حساب جديد', email: 'البريد الإلكتروني', pass: 'كلمة المرور', go: 'دخول', forgot: 'نسيت كلمة المرور؟', verify: 'لم يصلك بريد التأكيد؟', help: 'لا تستطيع تسجيل الدخول؟ اطلب المساعدة', show: 'إظهار كلمة المرور',
      steps: ['تم قبول بيانات الدخول', 'اكتمل فحص الأمان', 'تم تسجيل الدخول'], back: 'مرحباً بعودتك إلى وافر', closer: 'خطوة أقرب إلى أهدافك.', skip: 'تخطي' },
    nav: { dash: 'لوحة التحكم', tx: 'العمليات', sav: 'مدخراتي', me: 'الملف الشخصي', goals: 'أهداف الادخار', withdraw: 'طلب سحب', cards: 'بطاقات الدفع', set: 'إعدادات الادخار', ach: 'الإنجازات', ref: 'الإحالة والمكافآت', bank: 'الحسابات البنكية', st: 'كشف الحساب', inv: 'الفواتير', bell: 'الإشعارات', contact: 'اتصل بنا', lang: 'اللغة', look: 'المظهر', out: 'تسجيل الخروج', buy: 'إضافة مشتريات', close: 'إغلاق', back: 'رجوع', main: 'التنقل الرئيسي', dark: 'داكن', light: 'فاتح' },
    groups: { dash: 'لوحة التحكم', sav: 'الادخار', bank: 'البنوك', help: 'الحساب والمساعدة' },
    cards: { h: 'البطاقات المحفوظة', sub: 'بطاقاتك المحفوظة للادخار التلقائي', def: 'الافتراضي', set: 'تعيين كافتراضي', rm: 'حذف', rmT: 'حذف البطاقة', rmQ: 'هل تريد حذف هذه البطاقة المحفوظة؟', cancel: 'إلغاء', add: 'إضافة بطاقة', okDef: 'تم تعيين البطاقة الافتراضية', okAdd: 'تمت إضافة البطاقة!', okRm: 'تم حذف البطاقة', how: 'كيف يعمل الادخار التلقائي؟',
      howT: 'عند كل عملية شراء تتجاوز الحد الذي تحدده، يُخصَم مبلغ ادخار صغير تلقائياً من بطاقتك ويُضاف إلى رصيد مدخراتك.' },
    soon: 'هذا الجزء غير مشمول في النموذج',
  },
};
// the five purchases waiting to be collected, newest first (9.00 + 4.00 + 8.00 + 5.50 + 3.00 = 29.50)
// ic: a small picture of the kind of shop; the app knows the kind of every purchase
export const TX = [
  { en: 'Corner Coffee', ar: 'مقهى الزاوية', ic: 'coffee', d: 14, amt: 21, s: 9 }, { en: 'Fresh Market', ar: 'السوق الطازج', ic: 'shopping-basket', d: 13, amt: 186, s: 4 },
  { en: 'Al Noor Pharmacy', ar: 'صيدلية النور', ic: 'pill', d: 11, amt: 42, s: 8 }, { en: 'Olive Tree Restaurant', ar: 'مطعم شجرة الزيتون', ic: 'utensils', d: 9, amt: 94.5, s: 5.5 },
  { en: 'Desert Road Fuel', ar: 'محطة طريق الصحراء', ic: 'fuel', d: 6, amt: 67, s: 3 },
];
export const BARS = [...TX].reverse();                                           // left to right on screen: oldest to newest
// whose account it is: the app knows it from the profile, and the person on the road follows
export const WHO = { woman: { en: 'Sara Ahmed', ar: 'سارة أحمد', code: 'SARA-7Q4' }, man: { en: 'Fahad Ahmed', ar: 'فهد أحمد', code: 'FAHD-7Q4' } };
export const GOALS = [                                                            // three to a stretch of the road: one that is close, one half way, one far ahead
  { en: 'Trip to AlUla', ar: 'رحلة إلى العُلا', now: 1900, of: 2000, pic: 'trip' }, { en: 'New car', ar: 'سيارة جديدة', now: 2800, of: 7000, pic: 'car' }, { en: 'New home', ar: 'بيت جديد', now: 2000, of: 25000, pic: 'home' },
  { en: 'Mother\'s Day gift', ar: 'هدية عيد الأم', now: 270, of: 300, pic: 'gift' }, { en: 'University fees', ar: 'رسوم الجامعة', now: 1230, of: 3000, pic: 'cap' }, { en: 'Family Umrah', ar: 'عمرة مع العائلة', now: 300, of: 3000, pic: 'umrah' },
  { en: 'Emergency fund', ar: 'صندوق الطوارئ', now: 780, of: 1000, pic: 'fund' }, { en: 'Camping gear', ar: 'عدة التخييم', now: 252, of: 600, pic: 'camp' },
];
export const SAVED = GOALS.reduce((a, g) => a + g.now, 0), NEXT = 10000;                 // everything saved: 9,532, and the next milestone
export const DONE = [                                                             // completed goals, the latest first
  { en: 'New bike', ar: 'دراجة جديدة', now: 1200, of: 1200, on: { en: '12 October', ar: '12 أكتوبر' }, pic: 'bike' }, { en: 'New sofa', ar: 'كنب جديد', now: 2800, of: 2800, on: { en: '3 August', ar: '3 أغسطس' }, pic: 'sofa' },
];
export const day = (d, l) => (l === 'ar' ? `${d} ديسمبر` : `${d} December`);
