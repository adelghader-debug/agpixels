// Wording and demo figures. Every label comes from the app as it is today; names and amounts are made up.
const tie = (m, s) => `<span class="tie">${m}${s}</span>`;                       // an amount and the mark behind it stay on one line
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
    way: { left: '{m} left', by: (d) => `by ${d}`, share: 'Share of auto-savings', rest: (n) => (n ? `${n}% stays in your wallet` : 'All 100% are shared out'), less: 'Less', more: 'More', pic: 'Change picture', pick: 'Choose a picture', ok: 'Done', which: 'How much?', talk: 'Talk to me',
      today: 'Completed today', then: 'Next goal', next: 'Your next goal', nextP: 'Tell me what it is, what it costs and by when.', nextB: 'Tell me about it', yes: (b) => `Raise to ${b}%`, no: 'Not now',
      hint: (m, a, b, n) => `Only ${m} left! Raise its share from ${a}% to ${b}% and you get there ${{ 2: 'twice', 3: 'three times' }[n]} as fast.`, hint2: (m, b, n) => `Only ${m} left! With a ${b}% share you get there ${{ 2: 'twice', 3: 'three times' }[n]} as fast.`, raised: (b, n) => `Done. ${b}% of your auto-savings now go to ${n ? `"${n}"` : 'this goal'}.`, reached: 'You made it! This goal is complete.', starts: 'This is where the road begins. Every riyal brings you closer.' },
    talk: { h: 'Wafer AI assistant', ph: 'Write to me', send: 'Send', what: 'What are you saving for?', tip: 'One sentence is enough, with the amount and the date if you know them.', eg: ['Trip to Japan, 12,000 by June 2027', 'A new laptop', 'Umrah with my parents'],
      cost: (n) => `${n}, good idea. How much will it cost?`, costs: ['3,000', '5,000', '10,000'], when: 'By when would you like to have it?', whens: ['In 6 months', 'In a year', 'No date'], look: 'Which picture fits it best?', ok: 'Here it is. Shall I put it on your road?', other: ['Another amount', 'Another date', 'Another picture'], cost2: 'What amount shall I write down?', fix: 'All right. What should I change?', name2: 'What shall I call it?',
      goal: (n, m) => `${m} to go for "${n}". What can I do for you?`, done: (n) => `"${n}" is complete. Well done! Where do we go next?`, can: ['Raise its share', 'New goal'], raise: (a, n) => `Right now ${a}% of your auto-savings go to ${n ? `"${n}"` : 'this goal'}. How much should it be?`, most: (b, n) => `Done. I gave ${n ? `"${n}"` : 'it'} the ${b}% that were possible, now all 100% are shared out.`, none: 'All 100% are shared out already. Take a little from another goal first.',
      left: (n, a, b, m) => `You have ${a} of ${b} for "${n}". ${m} to go.`, help: 'I can create a goal, raise its share, change its picture, or tell you how much is left.', hi: 'Hello! What can I do for you?', salam: 'Wa alaikum assalam! What can I do for you?', thx: 'You are welcome!', pay: (b) => `Adding money stays in your hands: tap "${b}" on the goal.`, count: (n, x, m) => `You have ${n} ${n === 1 ? 'goal' : 'goals'} on your road. The closest is "${x}": ${m} to go.`, total: (m) => `So far you have saved ${tie(m, '.')}`, worn: (n) => `Done. "${n}" has a new picture.`, nodate: 'No date', auto: (n) => `${n}% of auto-savings` },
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
    way: { left: 'متبقٍ {m}', by: (d) => `حتى ${d}`, share: 'الحصة من الادخار التلقائي', rest: (n) => (n ? `${n}% تبقى في محفظتك` : 'تم توزيع 100% بالكامل'), less: 'أقل', more: 'أكثر', pic: 'تغيير الصورة', pick: 'اختر صورة', ok: 'تم', which: 'كم المبلغ؟', talk: 'تحدّث معي',
      today: 'اكتمل اليوم', then: 'الهدف التالي', next: 'هدفك القادم', nextP: 'أخبرني ما هو، وكم يكلّف، ومتى تريده.', nextB: 'أخبرني عنه', yes: (b) => `ارفعها إلى ${b}%`, no: 'ليس الآن',
      hint: (m, a, b, n) => `لم يتبقَّ سوى ${tie(m, '!')} ارفع حصة هذا الهدف من ${a}% إلى ${b}% لتصل أسرع ${{ 2: 'بمرتين', 3: 'بثلاث مرات' }[n]}.`, hint2: (m, b, n) => `لم يتبقَّ سوى ${tie(m, '!')} بحصة ${b}% تصل أسرع ${{ 2: 'بمرتين', 3: 'بثلاث مرات' }[n]}.`, raised: (b, n) => `تم. ${b}% من ادخارك التلقائي يذهب الآن إلى ${n ? `هدف «${n}»` : 'هذا الهدف'}.`, reached: 'مبروك! اكتمل هدفك.', starts: 'من هنا يبدأ الطريق. كل ريال يقرّبك خطوة.' },
    talk: { h: 'مساعد وافر الذكي', ph: 'اكتب لي', send: 'إرسال', what: 'ما هدفك القادم؟', tip: 'تكفي جملة واحدة، مع المبلغ والتاريخ إن كنت تعرفهما.', eg: ['رحلة إلى اليابان، 12,000 ريال حتى يونيو 2027', 'لابتوب جديد', 'عمرة مع والديّ'],
      cost: (n) => `${n}، فكرة جميلة. كم سيكلّف؟`, costs: ['3,000', '5,000', '10,000'], when: 'متى تريد الوصول إليه؟', whens: ['خلال 6 أشهر', 'خلال سنة', 'بدون تاريخ'], look: 'أي صورة تناسبه أكثر؟', ok: 'هذا هو هدفك. هل أضعه على طريقك؟', other: ['مبلغ آخر', 'تاريخ آخر', 'صورة أخرى'], cost2: 'ما المبلغ الذي أكتبه؟', fix: 'حسناً، ماذا تريد أن أغيّر؟', name2: 'ماذا أسمّيه؟',
      goal: (n, m) => `متبقٍ ${m} على هدف «${n}». بماذا أساعدك؟`, done: (n) => `اكتمل هدف «${n}». أحسنت! ما وجهتنا التالية؟`, can: ['ارفع حصته', 'هدف جديد'], raise: (a, n) => `يذهب الآن ${a}% من ادخارك التلقائي إلى ${n ? `هدف «${n}»` : 'هذا الهدف'}. كم تريد أن تكون حصته؟`, most: (b, n) => `تم. ${n ? `أعطيت هدف «${n}»` : 'أعطيته'} ${b}% وهي أعلى نسبة ممكنة، وبذلك تم توزيع 100% بالكامل.`, none: 'تم توزيع 100% بالكامل. خفّض حصة هدف آخر أولاً.',
      left: (n, a, b, m) => `لديك ${a} من ${b} في هدف «${n}». متبقٍ ${tie(m, '.')}`, help: 'أستطيع إنشاء هدف، أو رفع حصته، أو تغيير صورته، أو إخبارك كم تبقّى.', hi: 'أهلاً بك! بماذا أساعدك؟', salam: 'وعليكم السلام! بماذا أساعدك؟', thx: 'على الرحب والسعة!', pay: (b) => `إضافة المال تبقى بيدك: اضغط «${b}» عند الهدف.`, count: (n, x, m) => `لديك ${{ 1: 'هدف واحد', 2: 'هدفان' }[n] || `${n} ${n < 11 ? 'أهداف' : 'هدفاً'}`} على طريقك. أقربها «${x}»، متبقٍ ${tie(m, '.')}`, total: (m) => `إجمالي مدخراتك حتى الآن ${tie(m, '.')}`, worn: (n) => `تم. تغيّرت صورة هدف «${n}».`, nodate: 'بدون تاريخ', auto: (n) => `${n}% من الادخار التلقائي` },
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
  { en: 'Trip to AlUla', ar: 'رحلة إلى العُلا', now: 1900, of: 2000, pic: 'trip', auto: 10, by: [2027, 3] }, { en: 'New car', ar: 'سيارة جديدة', now: 2800, of: 7000, pic: 'car', auto: 10 }, { en: 'New home', ar: 'بيت جديد', now: 2000, of: 25000, pic: 'home', auto: 10 },
  { en: 'Mother\'s Day gift', ar: 'هدية عيد الأم', now: 270, of: 300, pic: 'gift', auto: 5, by: [2027, 3, 21] }, { en: 'University fees', ar: 'رسوم الجامعة', now: 1230, of: 3000, pic: 'cap', auto: 10, by: [2027, 9] }, { en: 'Family Umrah', ar: 'عمرة مع العائلة', now: 300, of: 3000, pic: 'umrah', auto: 5 },
  { en: 'Emergency fund', ar: 'صندوق الطوارئ', now: 780, of: 1000, pic: 'fund', auto: 5 }, { en: 'Camping gear', ar: 'عدة التخييم', now: 252, of: 600, pic: 'camp', auto: 5, by: [2027, 2] },
];
// auto: the goal's share of every automatic saving in percent. All shares together are never more than 100, the rest stays in the wallet. by: year, month, day
export const free = () => 100 - GOALS.reduce((a, g) => a + g.auto, 0), PICS = ['trip', 'car', 'home', 'gift', 'cap', 'umrah', 'fund', 'camp', 'bike', 'sofa'];
export const DONE = [                                                             // completed goals, the latest first
  { en: 'New bike', ar: 'دراجة جديدة', now: 1200, of: 1200, on: { en: '12 October', ar: '12 أكتوبر' }, pic: 'bike' }, { en: 'New sofa', ar: 'كنب جديد', now: 2800, of: 2800, on: { en: '3 August', ar: '3 أغسطس' }, pic: 'sofa' },
];
const START = JSON.stringify([GOALS, DONE]); export const restart = () => { const [a, b] = JSON.parse(START); GOALS.splice(0, GOALS.length, ...a); DONE.splice(0, DONE.length, ...b); };          // the figures as they were at the beginning
// everything saved, 9,532 at the start, and the next milestone. A goal that is completed today still counts, its money is there until it is spent.
export const saved = () => GOALS.reduce((a, g) => a + g.now, 0) + DONE.reduce((a, g) => a + (g.kept ? g.now : 0), 0), mark = () => Math.max(10000, (Math.floor(saved() / 5000) + 1) * 5000);
export const day = (d, l) => (l === 'ar' ? `${d} ديسمبر` : `${d} December`);
export const MONTHS = { en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'] };
export const date = ([y, m, d], l, short) => { const n = MONTHS[l][m - 1]; if (short && l === 'ar') return `${d ? d + '/' : ''}${m}/${y}`; return `${d ? d + ' ' : ''}${short && l === 'en' && n.length > 4 ? n.slice(0, 3) : n} ${y}`; };
