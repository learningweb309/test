// @ts-nocheck
/* ملاحظات ونصائح مخصّصة لكل قاعدة (٩٠ قاعدة) — المفتاح: «معرّف الباب-رقم القاعدة» */
export const NOTE_KINDS = {
  golden: { label: "القاعدة الذهبية", icon: "🔑" },
  mistake: { label: "خطأ شائع", icon: "⚠️" },
  memo: { label: "حيلة للحفظ", icon: "🧠" },
  talk: { label: "في المحادثة", icon: "🗣️" },
  write: { label: "في الكتابة", icon: "✍️" },
  compare: { label: "قارن بين", icon: "⚖️" },
  exam: { label: "للاختبارات", icon: "🎯" },
  tip: { label: "نصيحة", icon: "💡" },
};

export const GRAMMAR_NOTES = {
  /* ───────────── أزمنة الأفعال ───────────── */
  "tenses-0": [
    ["golden", "نضيف s أو es للفعل مع he / she / it فقط: She works. أما I / you / we / they فنستخدم الفعل كما هو: They work."],
    ["mistake", "في النفي والسؤال نستخدم does مع he/she/it ثم نعيد الفعل إلى أصله: She doesn't work — وليس She doesn't works."],
    ["memo", "ظروف التكرار علامة هذا الزمن: always, usually, often, every day, on Mondays."],
  ],
  "tenses-1": [
    ["golden", "الصيغة هي am / is / are + الفعل مع ing، ويدل على شيء يحدث الآن أو في هذه الفترة: I am studying."],
    ["mistake", "أفعال الحالة مثل know, want, love, understand لا تأتي غالباً بصيغة المستمر: نقول I know — لا I am knowing."],
    ["talk", "يُستخدم أيضاً للخطط القريبة المرتّبة: We are meeting at 6 تعني أن الموعد محدد فعلاً."],
  ],
  "tenses-2": [
    ["golden", "نربط به الماضي بالحاضر: الحدث انتهى لكن أثره أو خبرته مستمرة. I have lost my keys = ما زالت المفاتيح مفقودة."],
    ["mistake", "لا نضع معه وقتاً ماضياً محدداً: نقول I saw him yesterday — ولا نقول I have seen him yesterday."],
    ["compare", "have been إلى مكان تعني ذهب وعاد، أما have gone فتعني ذهب ولم يرجع بعد: She has gone to Dubai = هي الآن هناك."],
  ],
  "tenses-3": [
    ["golden", "نستخدمه عندما يبدأ الفعل في الماضي ويستمر حتى الآن مع التركيز على المدة: I have been learning English for two years."],
    ["compare", "I have lived here = حقيقة عامة، أما I have been living here lately فتوحي بأن الوضع مؤقت أو متجدد."],
    ["memo", "ابحث عن for (مدة) وsince (نقطة بداية) وall day وlately وrecently — فهي تقودك لهذا الزمن."],
  ],
  "tenses-4": [
    ["golden", "الماضي البسيط لحدث بدأ وانتهى في وقت معروف: I visited Madinah in 2022. الفعل المنتظم يأخذ ed والشاذ يُحفظ."],
    ["mistake", "بعد did نستخدم المصدر دائماً: Did she go? — وليس Did she went?. وهو أشهر خطأ في هذا الزمن."],
    ["tip", "اقرأ نهاية ed بثلاث طرق: /t/ في worked و/d/ في played و/ɪd/ في wanted — راجع باب نطق ed."],
  ],
  "tenses-5": [
    ["golden", "يصف حدثاً كان مستمراً في لحظة ماضية محددة: At 8 pm I was watching TV."],
    ["compare", "When + ماضٍ بسيط يقطع حدثاً مستمراً: I was cooking when she called. أما while فيتبعها المستمر غالباً."],
    ["write", "استخدمه في السرد لوصف الخلفية (الجو، الناس، ما كان يجري) ثم انتقل للماضي البسيط للأحداث الرئيسية."],
  ],
  "tenses-6": [
    ["golden", "نستخدمه لحدث وقع قبل حدث ماضٍ آخر، فيُعرف أيهما أسبق: When I arrived, the film had started."],
    ["memo", "ارسم خطاً زمنياً: had + V3 للحدث الأقدم، والماضي البسيط للحدث الأحدث."],
    ["exam", "تكثر معه كلمات: already, just, before, by the time, after — لاحظها في أسئلة الإكمال."],
  ],
  "tenses-7": [
    ["golden", "يعبّر عن حدث استمر مدة قبل نقطة ماضية: She had been waiting for an hour when the bus came."],
    ["compare", "had waited يركز على اكتمال الانتظار، أما had been waiting فيركز على طول المدة والاستمرار."],
    ["write", "مفيد في المقالات والقصص لشرح سبب حالة في الماضي: His eyes were red because he had been crying."],
  ],
  "tenses-8": [
    ["golden", "will + المصدر بلا to للقرارات اللحظية والتوقعات والوعود: I'll help you. It will rain tomorrow."],
    ["mistake", "لا نقول will to go ولا will goes؛ بعد will يأتي المصدر وحده مهما كان الفاعل."],
    ["talk", "المختصر I'll / we'll / she'll شائع جداً في الكلام، وللنفي won't = will not."],
  ],
  "tenses-9": [
    ["golden", "نستخدم going to للخطط والنيّات المسبقة، وللتوقع المبني على دليل نراه الآن: Look at those clouds — it's going to rain."],
    ["compare", "قرار لحظي: I'll take it (will). قرار سابق: I'm going to buy a car next month (going to)."],
    ["talk", "في الكلام السريع تُنطق going to غالباً gonna، لكن اكتبها كاملة في الكتابة الرسمية."],
  ],
  "tenses-10": [
    ["golden", "will be + ing لحدث سيكون جارياً في وقت محدد من المستقبل: This time tomorrow I will be flying to London."],
    ["talk", "أسلوب مهذب للسؤال عن الخطط دون ضغط: Will you be using the car tonight? أنعم من Will you use…؟"],
    ["mistake", "لا تستخدمه مع أفعال الحالة؛ استبدل بـ will + المصدر: I will know the result — لا will be knowing."],
  ],
  "tenses-11": [
    ["golden", "will have + V3 لحدث سيكتمل قبل وقت في المستقبل: By 2030 I will have finished my degree."],
    ["memo", "علامته الأشهر by + وقت مستقبلي: by next week, by the end of the year, by then."],
    ["compare", "will finish = سننتهي (في لحظة ما)، أما will have finished فتعني أن الانتهاء سيكون قد تم قبل ذلك الموعد."],
  ],

  /* ───────────── أجزاء الكلام ───────────── */
  "pos-0": [
    ["golden", "الاسم المعدود المفرد يحتاج أداة تعريف أو تنكير: a book / the book، ولا نقول book وحدها في الجملة العادية."],
    ["mistake", "أسماء غير معدودة مثل advice وwater وinformation لا تُجمع بـ s ولا يسبقها a/an."],
    ["tip", "الأسماء المركبة أحياناً تُكتب منفصلة (bus stop) أو بشرطة أو ملتصقة (toothbrush) — راجع القاموس عند الشك."],
  ],
  "pos-1": [
    ["golden", "ضمير الفاعل قبل الفعل (I, he, we) وضمير المفعول بعده (me, him, us): She called me."],
    ["mistake", "لا نكرّر الفاعل: My friend he lives here خطأ؛ الصحيح My friend lives here."],
    ["compare", "its (ملكية) ≠ it's (it is أو it has): The cat licked its paw. It's cute."],
  ],
  "pos-2": [
    ["golden", "كل جملة تحتاج فعلاً؛ والفعل يتغير بحسب الزمن والفاعل: I go / he goes / I went / I have gone."],
    ["memo", "احفظ الأفعال الشاذة على ثلاثة أعمدة (go–went–gone) واقرأها بصوت عالٍ مع كل مراجعة."],
    ["compare", "الفعل المساعد (do, be, have) لا يحمل معنى بنفسه، أما الفعل الرئيسي فيحمله: I do my homework (الأول مساعد في النفي، والثاني رئيسي)."],
  ],
  "pos-3": [
    ["golden", "الصفة لا تتغير بالجمع ولا بالتأنيث: a tall boy / tall girls."],
    ["mistake", "الصفة تسبق الاسم: a red car — وليس a car red كما في العربية."],
    ["compare", "bored = يشعر بالملل، boring = مُمِلّ: صفات ed للشعور وصفات ing للمصدر المسبّب."],
  ],
  "pos-4": [
    ["golden", "الظرف يصف الفعل أو الصفة أو ظرفاً آخر، وغالباً نصنعه بإضافة ly: slow → slowly."],
    ["mistake", "good صفة وwell ظرف: She sings well — لا She sings good. وhard وfast صفتان وظرفان بالشكل نفسه."],
    ["tip", "موضع الظرف مرن، لكن ظرف التكرار يأتي قبل الفعل الرئيسي: I often walk to work."],
  ],
  "pos-5": [
    ["golden", "حرف الجر يأتي قبل اسم أو ضمير أو V-ing: interested in music / good at swimming."],
    ["mistake", "لا تترجم حرف الجر حرفياً من العربية؛ نقول married to وlisten to وwait for ولكل تعبير حرفه."],
    ["memo", "تعلّم الفعل مع حرفه كوحدة واحدة: depend on, look for, arrive at."],
  ],
  "pos-6": [
    ["golden", "and للإضافة وbut للتعارض وor للاختيار وso للنتيجة وbecause للسبب."],
    ["mistake", "لا تستخدم although وbut معاً: Although it was cold, we went out — دون but في الجزء الثاني."],
    ["write", "ضع فاصلة قبل and / but / so عندما تربط جملتين كاملتين: I was tired, so I slept early."],
  ],
  "pos-7": [
    ["golden", "أدوات التعجب تعبّر عن الشعور وتُتبع بعلامة التعجب: Wow! That's amazing!"],
    ["write", "قلّل منها في الكتابة الأكاديمية أو الرسمية، واستعمل علامة التعجب بحذر."],
    ["talk", "نبرة الصوت تغيّر المعنى: Oh! (مفاجأة) / Oh… (تردد أو خيبة أمل) / Ooh! (إعجاب)."],
  ],

  /* ───────────── الأسماء والأدوات ───────────── */
  "nouns-0": [
    ["golden", "a/an لأول مرة نذكر فيها شيئاً غير محدد، وthe عندما يكون معروفاً للمتحدث والسامع: I saw a dog. The dog was big."],
    ["mistake", "الحكم بالصوت لا بالحرف: an hour (h صامتة) لكن a university (تبدأ بصوت y)."],
    ["compare", "نقول the sun وthe moon لأنهما فريدان، ونقول play the piano لكن play football بلا أداة."],
  ],
  "nouns-1": [
    ["golden", "الجمع المنتظم يأخذ s، والمنتهي بـ s, x, ch, sh يأخذ es: boxes, watches, classes."],
    ["memo", "الأسماء المنتهية بحرف ساكن + y تتحول إلى ies: city → cities، أما حرف علة + y فتبقى: day → days."],
    ["mistake", "جموع شاذة تُحفظ: man → men, woman → women, child → children, person → people."],
  ],
  "nouns-2": [
    ["golden", "المعدود يقبل العدّ والجمع (apple/apples)، وغير المعدود لا يقبلهما (water, rice, money)."],
    ["compare", "many / few للمعدود، much / little لغير المعدود، وa lot of للنوعين."],
    ["tip", "لعدّ غير المعدود استخدم وحدة قياس: a glass of water, a slice of bread, a piece of news."],
  ],
  "nouns-3": [
    ["golden", "’s للأشخاص والحيوانات: Sara's bag. وof للأشياء: the door of the room."],
    ["mistake", "في الجمع المنتهي بـ s نضع الفاصلة العليا فقط: the teachers' room، أما الجمع الشاذ فيأخذ ’s: children's toys."],
    ["tip", "أماكن وأوقات كثيرة تأخذ ’s أيضاً: today's news, a week's holiday, the doctor's."],
  ],
  "nouns-4": [
    ["compare", "a few = بعض (إيجابي): I have a few friends. أما few وحدها فتعني القليل جداً (سلبي)."],
    ["golden", "some في الجمل المثبتة وany في النفي والسؤال: I have some, I don't have any."],
    ["talk", "في العروض والطلبات نستخدم some في السؤال أيضاً: Would you like some tea?"],
  ],
  "nouns-5": [
    ["golden", "this/these للقريب (مفرد/جمع) وthat/those للبعيد: this book, those books."],
    ["mistake", "صفة الملكية تسبق الاسم مباشرة (my book)، أما ضمير الملكية فيقف وحده (mine). لا تقل the my book."],
    ["memo", "الجمع يحتاج جمعاً: these + جمع، those + جمع — لا this books."],
  ],

  /* ───────────── الصفات والظروف ───────────── */
  "adjadv-0": [
    ["golden", "الصفة القصيرة + er + than: taller than. والطويلة more + صفة + than: more expensive than."],
    ["memo", "قاعدة الإملاء: big → bigger (تكرار الحرف الأخير)، happy → happier (y تصبح i)."],
    ["mistake", "لا تجمع الطريقتين: more taller خطأ، والصحيح taller. والشاذ: good → better, bad → worse."],
  ],
  "adjadv-1": [
    ["golden", "نضع the قبل صيغة التفضيل: the tallest, the most interesting."],
    ["tip", "نستخدم عادةً in مع المجموعات والأماكن (the best in the class) وof مع الجمع (the best of all)."],
    ["mistake", "لا تقل the most best؛ التفضيل صيغة واحدة فقط: the best."],
  ],
  "adjadv-2": [
    ["golden", "عند تعدد الصفات يكون الترتيب المعتاد: رأي ← حجم ← عمر ← شكل ← لون ← أصل ← مادة: a lovely small old round red Turkish wooden table."],
    ["memo", "تذكّر OSASCOMP: Opinion, Size, Age, Shape, Colour, Origin, Material, Purpose."],
    ["talk", "في الواقع نادراً ما نجمع أكثر من ثلاث صفات؛ اختر الأهم فقط."],
  ],
  "adjadv-3": [
    ["golden", "ظرف التكرار قبل الفعل الرئيسي وبعد be: She always smiles. She is always happy."],
    ["mistake", "never تحمل معنى النفي بنفسها فلا نضيف not: I never eat meat — وليس I don't never eat."],
    ["memo", "النسب التقريبية: always 100% · usually 80% · often 60% · sometimes 40% · rarely 10% · never 0%."],
  ],
  "adjadv-4": [
    ["compare", "too = أكثر من اللازم (سلبي): too expensive. enough = كافٍ بعد الصفة: tall enough. very = شدة محايدة."],
    ["golden", "enough تأتي بعد الصفة (old enough) وقبل الاسم (enough money)."],
    ["mistake", "لا تقل too much good؛ استخدم very good أو really good للمدح."],
  ],
  "adjadv-5": [
    ["golden", "so + صفة/ظرف: so tired. such + (a/an) + صفة + اسم: such a long day."],
    ["compare", "so… that وsuch… that تعبّران عن نتيجة: It was so cold that we stayed home."],
    ["talk", "للتعجب في الكلام: It's so good! / What a great idea! / Such a shame!"],
  ],

  /* ───────────── الأفعال المساعدة والنمطية ───────────── */
  "modals-0": [
    ["golden", "can للقدرة الحالية وcould للقدرة في الماضي أو للطلب المهذب: Could you help me?"],
    ["mistake", "لا نضيف to ولا s بعد can: He can swim — لا He cans to swim."],
    ["talk", "Could أكثر أدباً من Can في الطلبات؛ وMay I أكثر رسمية."],
  ],
  "modals-1": [
    ["golden", "may وmight للاحتمال: It may rain. وmight توحي باحتمال أضعف."],
    ["compare", "may للاحتمال أو الإذن الرسمي (May I come in?)، أما might فتُستعمل للاحتمال غالباً."],
    ["write", "في الكتابة الأكاديمية استخدمها للتحفظ في الادعاءات: The results may suggest…"],
  ],
  "modals-2": [
    ["compare", "mustn't = ممنوع، don't have to = لا داعي (ليس ملزماً). فرق كبير في المعنى!"],
    ["golden", "must للإلزام الداخلي أو القوي، وhave to للإلزام الخارجي (قانون أو عمل)."],
    ["mistake", "لا يوجد must في الماضي؛ نستخدم had to: Yesterday I had to work."],
  ],
  "modals-3": [
    ["golden", "should للنصيحة المعتادة: You should rest. وought to مشابهة لكنها أقل شيوعاً."],
    ["compare", "should (نصيحة) أخف من must (إلزام) وأقوى من could (اقتراح)."],
    ["talk", "للنصح بلباقة: If I were you, I'd… / Why don't you…? / You might want to…"],
  ],
  "modals-4": [
    ["compare", "I used to play = كنت ألعب (عادة قديمة انتهت). I am used to playing = تعوّدت على اللعب (V-ing). فرق واضح!"],
    ["golden", "would للعادة الماضية (حركات متكررة فقط) وused to للحالات والعادات معاً."],
    ["mistake", "في النفي والسؤال: Did you use to…? / I didn't use to… — بلا d في use."],
  ],
  "modals-5": [
    ["golden", "المبني للمجهول عندما يهمنا الفعل أو المفعول أكثر من الفاعل: The window was broken."],
    ["memo", "المعادلة: be بالزمن المناسب + V3. is made / was made / will be made / has been made."],
    ["write", "شائع في الكتابة العلمية والتقارير: The samples were analysed… بدل We analysed…"],
  ],

  /* ───────────── الجمل الشرطية والكلام المنقول ───────────── */
  "conditionals-0": [
    ["golden", "للحقائق العلمية والعادات الثابتة: If you heat ice, it melts. ويمكن استبدال if بـ when بالمعنى نفسه."],
    ["memo", "مضارع + مضارع: لا will في أي طرف."],
    ["tip", "يمكن بدء الجواب بأمر: If you feel dizzy, sit down."],
  ],
  "conditionals-1": [
    ["golden", "احتمال حقيقي في المستقبل: If it rains, we will stay home."],
    ["mistake", "لا نضع will بعد if: If it rains — وليس If it will rain."],
    ["compare", "unless = if not: Unless you hurry, you'll be late (= If you don't hurry…)."],
  ],
  "conditionals-2": [
    ["golden", "موقف خيالي أو غير محتمل الآن: If I had more time, I would learn French."],
    ["mistake", "لا نضع would في جملة الشرط: If I had — وليس If I would have."],
    ["talk", "للنصيحة بأدب: If I were you, I would apply now. (نستخدم were مع جميع الضمائر)"],
  ],
  "conditionals-3": [
    ["golden", "عن ماضٍ لم يحدث وندم أو تخيّل: If I had studied, I would have passed."],
    ["memo", "had + V3 في الشرط، وwould have + V3 في الجواب."],
    ["compare", "قارن: If I had time (الآن، غير واقعي) — If I had had time (ماضٍ، غير واقعي)."],
  ],
  "conditionals-4": [
    ["golden", "في الكلام المنقول نرجع بالزمن خطوة للوراء غالباً: “I am tired” → He said (that) he was tired."],
    ["memo", "تتغير الضمائر والظروف: now → then, here → there, today → that day, tomorrow → the next day."],
    ["mistake", "السؤال المنقول يصبح جملة خبرية: She asked where I lived — وليس where did I live."],
  ],

  /* ───────────── حروف الجر ───────────── */
  "prep-0": [
    ["golden", "at للوقت الدقيق (at 6, at noon)، on للأيام والتواريخ (on Friday)، in للفترات الأطول (in May, in 2025)."],
    ["mistake", "لا نستعمل حرفاً مع كلمات مثل tomorrow, yesterday, next week, last year: See you next week."],
    ["memo", "الهرم المقلوب: in (واسع) ← on (متوسط) ← at (دقيق)."],
  ],
  "prep-1": [
    ["golden", "in لشيء داخل مساحة (in the room, in London)، on فوق سطح (on the table)، at لنقطة محددة (at the door, at school)."],
    ["compare", "in the car لكن on the bus / on the train / on a plane — وسائل النقل الكبيرة تأخذ on."],
    ["tip", "at home وat work وat school تُستعمل بلا أداة تعريف."],
  ],
  "prep-2": [
    ["golden", "to للاتجاه، into للدخول، through للمرور داخل مكان، across للعبور من طرف لآخر."],
    ["mistake", "go home بلا to: I go home — وليس I go to home، لكن I go to school بحرف الجر."],
    ["compare", "arrive in + مدينة/دولة، arrive at + مكان محدد (the airport)، وget to مناسبة للاثنين."],
  ],
  "prep-3": [
    ["golden", "تعلّم الفعل أو الصفة مع حرفه الثابت: depend on, listen to, afraid of, married to."],
    ["mistake", "بعد حرف الجر يأتي اسم أو V-ing لا مصدر: look forward to meeting you — وليس to meet."],
    ["memo", "اكتب لنفسك قائمة أسبوعية من ٥ تراكيب جديدة وراجعها بعد ثلاثة أيام."],
  ],

  /* ───────────── بناء الجملة ───────────── */
  "sentence-0": [
    ["golden", "الجملة الإنجليزية تبدأ بالفاعل ثم الفعل ثم المفعول: Sara reads books. لا تبدأ بالفعل كما في العربية."],
    ["memo", "ترتيب التفاصيل: كيفية ثم مكان ثم زمان (Manner – Place – Time): She sang beautifully at home yesterday."],
    ["write", "يمكن تقديم الزمن للتركيز: Yesterday, she sang at home. وتوضع بعده فاصلة."],
  ],
  "sentence-1": [
    ["golden", "في الأسئلة يتقدم الفعل المساعد على الفاعل: Do you like tea? Can she come?"],
    ["mistake", "مع be لا نحتاج do: Are you ready? — وليس Do you are ready?"],
    ["tip", "Who / What إذا كانت فاعلاً لا تحتاج مساعداً: Who called you؟"],
  ],
  "sentence-2": [
    ["golden", "النفي بإضافة not بعد المساعد: She is not (isn't) here. ومع الأفعال العادية نستخدم do / does / did + not."],
    ["mistake", "بعد don't / doesn't / didn't يأتي المصدر فقط: He doesn't know — وليس He doesn't knows."],
    ["talk", "الاختصار طبيعي في الكلام: don't, can't, won't؛ أما في الكتابة الرسمية فاكتبها كاملة."],
  ],
  "sentence-3": [
    ["golden", "الجملة المثبتة يتبعها ذيل منفي: You like tea, don't you? والمنفية يتبعها ذيل مثبت: You don't like tea, do you?"],
    ["memo", "الذيل يكرّر المساعد نفسه والضمير: She can swim, can't she? They left, didn't they?"],
    ["talk", "نبرة صاعدة = سؤال حقيقي، ونبرة هابطة = طلب تأكيد فقط."],
  ],
  "sentence-4": [
    ["golden", "who للأشخاص، which للأشياء، that للاثنين (في الوصل المحدِّد)، whose للملكية، where للمكان."],
    ["write", "جمل الوصل غير المحدِّدة توضع بين فاصلتين ولا يُستخدم معها that: My car, which is red, is new."],
    ["tip", "يجوز حذف who/which/that إذا كان المفعول: The book (that) I read was great."],
  ],
  "sentence-5": [
    ["compare", "although / even though + جملة. despite / in spite of + اسم أو V-ing: Despite the rain, we went out."],
    ["write", "however وtherefore تبدأ جملة جديدة غالباً وتتبعها فاصلة: It was late. Therefore, we left."],
    ["mistake", "لا تضع but مع although في الجملة نفسها."],
  ],
  "sentence-6": [
    ["golden", "بعد أفعال مثل enjoy, avoid, finish, mind نستخدم V-ing، وبعد want, decide, hope نستخدم to + مصدر."],
    ["memo", "ضع في ذهنك: enjoy / finish / avoid / suggest + ing؛ want / need / plan / hope + to."],
    ["compare", "stop smoking = توقف عن التدخين، stop to smoke = توقف ليدخن. تغيّر الصيغة يغيّر المعنى."],
  ],

  /* ───────────── الأخطاء الشائعة ───────────── */
  "mistakes-0": [
    ["golden", "في الجملة الاسمية العربية لا يوجد فعل، أما بالإنجليزية فلا بد من be: She is a doctor."],
    ["memo", "I am · you are · he/she/it is · we/they are — احفظها كأغنية قصيرة."],
    ["tip", "اسأل نفسك بعد كتابة أي جملة: أين الفعل؟"],
  ],
  "mistakes-1": [
    ["golden", "have تصبح has مع he / she / it فقط في المضارع: She has a car."],
    ["mistake", "في النفي والسؤال يعود الفعل إلى have: She doesn't have — Does she have?"],
    ["compare", "She has been (مضارع تام) وShe had been (ماضٍ تام): لا تخلط بينهما."],
  ],
  "mistakes-2": [
    ["golden", "النفي المزدوج غير مقبول في الإنجليزية القياسية؛ استخدم أداة نفي واحدة فقط."],
    ["compare", "I don't have any money = I have no money. اختر إحدى الصيغتين لا الاثنتين معاً."],
    ["tip", "any / anything / anybody تأتي بعد النفي، وno / nothing / nobody تأتي مع فعل مثبت."],
  ],
  "mistakes-3": [
    ["golden", "كثير من الأفعال ترتبط بحرف جر ثابت: depend on, listen to, wait for, look at."],
    ["mistake", "أفعال بلا حرف جر: discuss the topic وenter the room وmarry her — وليس discuss about ولا enter into."],
    ["memo", "ادخل الفعل مع حرفه في جملة قصيرة تخصك لتثبيته."],
  ],
  "mistakes-4": [
    ["compare", "for + المدة (for 3 years) وsince + نقطة البداية (since 2021) — كلاهما مع المضارع التام."],
    ["golden", "اسأل: هل أقول كم المدة؟ → for. هل أقول متى بدأ؟ → since."],
    ["mistake", "لا نقول I live here since 2020؛ الصحيح I have lived here since 2020."],
  ],
  "mistakes-5": [
    ["golden", "say + الكلام: He said hello. وtell + شخص + الكلام: He told me the news."],
    ["mistake", "لا نقول He said me؛ إما He told me أو He said to me."],
    ["tip", "ثوابت: tell the truth, tell a lie, tell a story, say a prayer, say goodbye."],
  ],
  "mistakes-6": [
    ["golden", "الصفة تصف الاسم (careful driver) والظرف يصف الفعل (drives carefully)."],
    ["compare", "She looks happy (صفة بعد look) لكن She looks at me happily (ظرف يصف الطريقة)."],
    ["tip", "بعد أفعال الحواس والحالة مثل look, feel, sound, seem نستخدم صفة."],
  ],
  "mistakes-7": [
    ["golden", "do للأنشطة والأعمال العامة: do homework, do the dishes. وmake للإنتاج والإنشاء: make a cake, make a decision."],
    ["memo", "do the housework لكن make the bed؛ do a favour لكن make a mistake — ثوابت تُحفظ."],
    ["tip", "اجمع أمثلتك في جدولين وراجعهما كل أسبوع."],
  ],
  "mistakes-8": [
    ["golden", "كلمات مثل information, advice, furniture, news, luggage غير معدودة وتأخذ فعلاً مفرداً: The news is good."],
    ["tip", "للعدّ: a piece of advice, two pieces of furniture, an item of luggage."],
    ["mistake", "لا نقول informations ولا an advice؛ نقول some information وa piece of advice."],
  ],
  "mistakes-9": [
    ["golden", "في السؤال المباشر: كلمة الاستفهام ثم المساعد ثم الفاعل ثم الفعل: Where are you going?"],
    ["compare", "السؤال غير المباشر يرجع لترتيب الجملة الخبرية: Do you know where he lives? (لا where does he live)."],
    ["talk", "الاختصار الشائع في الكلام: Where're you going? وWhat's your name?"],
  ],

  /* ───────────── مهارات الكتابة ───────────── */
  "writing-0": [
    ["golden", "كل فقرة تبدأ بجملة رئيسية تعلن الفكرة، ثم تفاصيل تدعمها، ثم جملة ختامية تربط الفكرة بما بعدها."],
    ["write", "اكتب جملة رئيسية واحدة فقط لكل فقرة؛ إن ظهرت فكرتان فأنشئ فقرتين."],
    ["exam", "في كتابة PTE وIELTS يُقيَّم التماسك: استعمل روابط وضمائر تحيل للفكرة السابقة."],
  ],
  "writing-1": [
    ["golden", "الأسلوب الرسمي: I would like to… / I am writing to inform you. وغير الرسمي: Can I…? / Just letting you know."],
    ["mistake", "تجنّب الاختصارات والعامية في الرسائل الرسمية (don't, gonna, thx)."],
    ["compare", "get → obtain · ask for → request · buy → purchase · help → assist — ارفع مستوى الكلمات في الرسمي."],
  ],
  "writing-2": [
    ["golden", "Dear Mr Smith ينتهي بـ Yours sincerely، وDear Sir or Madam ينتهي بـ Yours faithfully."],
    ["write", "اذكر سبب الكتابة في الجملة الأولى مباشرة، ثم التفاصيل، ثم ما تتوقعه من المستلم."],
    ["tip", "الموضوع (Subject) واضح وقصير: Request for a refund — Order #2481."],
  ],
  "writing-3": [
    ["golden", "الروابط تجعل النص متماسكاً: للتسلسل (firstly, then)، للإضافة (moreover)، للتعارض (however)، للنتيجة (therefore)."],
    ["write", "ضع فاصلة بعد الرابط في بداية الجملة: However, the results were mixed."],
    ["mistake", "لا تكرّر الرابط نفسه كثيراً؛ نوّع بين and also / in addition / furthermore."],
  ],
  "writing-4": [
    ["golden", "النقطة تُنهي الجملة، والفاصلة تفصل بين أجزائها، والفاصلة المنقوطة تربط جملتين متقاربتين، والنقطتان تقدّمان قائمة أو شرحاً."],
    ["mistake", "لا تربط جملتين كاملتين بفاصلة فقط (comma splice)؛ استعمل نقطة أو فاصلة منقوطة أو رابطاً."],
    ["tip", "الحرف الكبير في بداية الجملة، وفي I، وأسماء الأعلام والأيام والأشهر."],
  ],
  "writing-5": [
    ["golden", "المقال: مقدمة (فكرة + رأيك) ← صلب (فقرتان أو ثلاث بحجة وتفصيل ومثال) ← خاتمة (تلخيص + رأي نهائي)."],
    ["write", "اكتب جملة الرأي أو الفكرة الرئيسية في آخر المقدمة (thesis) لتقود بها بقية النص."],
    ["exam", "راجع قبل التسليم: الإملاء، والفاصلة، وعدد الكلمات، وصحة اتفاق الفاعل والفعل."],
  ],

  /* ───────────── النطق واللفظ ───────────── */
  "pronunciation-0": [
    ["golden", "بعض الحروف تُكتب ولا تُنطق: know (k صامتة)، climb (b صامتة)، write (w صامتة)، night (gh صامتة)."],
    ["memo", "ضع الأمثلة في مجموعات: kn- (know, knife)، wr- (write, wrong)، -mb (lamb, thumb)."],
    ["tip", "اسمع الكلمة من الموقع أولاً ثم كرّرها؛ فالنطق لا يُستنتج دائماً من الكتابة."],
  ],
  "pronunciation-1": [
    ["golden", "/θ/ في think بلا اهتزاز في الحلق، و/ð/ في this باهتزاز. ضع طرف اللسان بين الأسنان فيهما."],
    ["mistake", "لا تقلبها إلى s أو z أو d: think ليست sink، وthis ليست dis."],
    ["memo", "ضع يدك على حنجرتك: تشعر بالاهتزاز في this وthe وmother، ولا تشعر به في think وthree وmouth."],
  ],
  "pronunciation-2": [
    ["golden", "كل كلمة متعددة المقاطع لها مقطع واحد منبور بقوة: PHO-to, pho-TO-gra-phy, pho-to-GRAPH-ic."],
    ["memo", "الكلمات المنتهية بـ -tion / -sion / -ic تكون النبرة قبلها مباشرة: edu-CA-tion, e-LEC-tric."],
    ["compare", "نبرة الاسم والفعل: REcord (اسم) — reCORD (فعل)، وPREsent — preSENT."],
  ],
  "pronunciation-3": [
    ["golden", "ينطق -ed بثلاث طرق: /t/ بعد الأصوات المهموسة (worked)، /d/ بعد المجهورة (played)، /ɪd/ بعد t وd (wanted)."],
    ["mistake", "لا تضف مقطعاً زائداً في played أو worked؛ هما كلمتان من مقطع واحد."],
    ["memo", "اختبر الصوت الأخير قبل ed: إن كان t أو d فاقرأها id، وإلا فهي t أو d بحسب الاهتزاز."],
  ],
  "pronunciation-4": [
    ["golden", "في الكلام الطبيعي تلتصق الكلمات: an apple تُنطق كأنها «anapple»، وwhat do you → «whaddaya»."],
    ["tip", "ابدأ بتقليد جمل قصيرة (shadowing): استمع جملة ثم كرّرها بنفس السرعة والنغمة."],
    ["exam", "في الاستماع لا تنتظر كل كلمة منفصلة؛ درّب أذنك على الكلمات الملتصقة."],
  ],
  "pronunciation-5": [
    ["golden", "الأزواج المتقاربة (ship/sheep) تُفرق بطول الصوت: الصوت الطويل /iː/ يُمَدّ، والقصير /ɪ/ سريع."],
    ["memo", "سجّل صوتك وأنت تقرأ الزوجين متتابعين، ثم اسمع هل يوجد فرق واضح بينهما."],
    ["tip", "لا تبالغ في المدّ؛ المطلوب فرق واضح لا مطّ زائد."],
  ],

  /* ───────────── صيغ متقدّمة ───────────── */
  "advanced-0": [
    ["golden", "نحوّل الجملة المعلومة إلى مبنية للمجهول: المفعول يصبح فاعلاً، ثم be + V3، والفاعل الأصلي اختياري بعد by."],
    ["write", "استعمله عندما يكون الفاعل غير مهم أو غير معروف: The bridge was built in 1990."],
    ["mistake", "لا تحذف be: The report written — خطأ، والصحيح The report was written."],
  ],
  "advanced-1": [
    ["golden", "tell يحتاج مفعولاً (He told me)، وsay لا يحتاجه مباشرة (He said that…)."],
    ["compare", "أفعال النقل: ask (سؤال)، suggest (اقتراح)، warn (تحذير)، promise (وعد) — لكل منها تركيب."],
    ["tip", "إن كان الحدث لا يزال صحيحاً الآن يمكن إبقاء الزمن كما هو: She said she lives in Cairo."],
  ],
  "advanced-2": [
    ["golden", "الشرط الثاني للموقف الخيالي: If + ماضٍ بسيط، would + مصدر."],
    ["talk", "للنصح: If I were you, I would… وهي صيغة مهذبة شائعة جداً."],
    ["compare", "could بدل would إذا قصدت الإمكان: If I had time, I could help (أستطيع)."],
  ],
  "advanced-3": [
    ["golden", "الشرط الثالث للتحسّر على ماضٍ: If + had + V3، would have + V3."],
    ["mistake", "لا تقل If I would have known؛ الصحيح If I had known."],
    ["tip", "يمكن قلب الجملة رسمياً: Had I known, I would have called (حذف if وتقديم had)."],
  ],
  "advanced-4": [
    ["golden", "جملة الوصل تعطي معلومة عن الاسم: The man who lives next door is a doctor."],
    ["write", "غير المحدِّدة بين فاصلتين وبـ which/who فقط، وتُحذف دون أن يختلّ المعنى."],
    ["mistake", "لا تكرّر الضمير بعد الوصل: The book which I read it — خطأ؛ الصحيح The book which I read."],
  ],
  "advanced-5": [
    ["golden", "بعد حرف الجر يأتي V-ing: good at cooking, interested in learning, instead of waiting."],
    ["mistake", "to قد تكون حرف جر: look forward to meeting you (V-ing)، وقد تكون أداة مصدر: want to meet (مصدر)."],
    ["memo", "اختبار سريع: إن استطعت وضع اسم بعد to فهي حرف جر (look forward to the trip)."],
  ],
  "advanced-6": [
    ["golden", "عند بدء الجملة بظرف نفي نقلب الفاعل والمساعد: Never have I seen such a view."],
    ["write", "تأثير أسلوبي قوي للتأكيد في المقالات والخطابات، لكن لا تكثر منه."],
    ["exam", "تظهر في أسئلة إعادة الصياغة: Hardly had she arrived when it started to rain."],
  ],
  "advanced-7": [
    ["golden", "have + مفعول + V3 تعني أن شخصاً آخر قام بالعمل لأجلك: I had my hair cut."],
    ["compare", "get something done أكثر عامية من have: I got my phone repaired."],
    ["mistake", "لا تستخدم V3 مع get للفاعل نفسه: I repaired it تعني أنني أنا من أصلحته."],
  ],
  "advanced-8": [
    ["golden", "نستعمل the لما هو معروف أو محدد، وa/an لغير المحدد المفرد، وبلا أداة (zero) للجمع وغير المعدود بمعناهما العام."],
    ["compare", "Life is hard (عام) — The life of a student is hard (محدد). وجود of أو صفة تخصيص غالباً يستدعي the."],
    ["tip", "لا the مع الوجبات واللغات والرياضات والمواد: have lunch, speak Arabic, play football."],
  ],
  "advanced-9": [
    ["golden", "نكرر المساعد نفسه في الذيل ونعكس الإثبات والنفي: He is late, isn't he?"],
    ["mistake", "مع I am نقول aren't I؟ لا amn't I."],
    ["talk", "Let's go, shall we؟ وOpen the door, will you؟ — ذيول خاصة بالاقتراح والأمر."],
  ],
  "advanced-10": [
    ["compare", "used to + مصدر = عادة قديمة. be/get used to + V-ing = متعوّد أو يتعوّد: I'm used to getting up early."],
    ["golden", "get used to تعبّر عن عملية التعوّد، وbe used to عن حالة التعوّد."],
    ["mistake", "لا تقل I used to going؛ بعد used to المصدر، وبعد be used to صيغة V-ing."],
  ],
  "advanced-11": [
    ["golden", "للاستنتاج: must (متأكد) · may/might/could (محتمل) · can't (مستحيل منطقياً)."],
    ["compare", "He must be at home = أرجّح أنه هناك. He has to be at home = لا بدّ (بدليل)."],
    ["memo", "للماضي نضيف have + V3: She must have forgotten. He can't have seen me."],
  ],
  "advanced-12": [
    ["golden", "ظرف التكرار قبل الفعل الرئيسي وبعد be: I always eat. She is always on time."],
    ["memo", "ترتيب التفاصيل: كيف ← أين ← متى."],
    ["write", "ابدأ الجملة بظرف الزمن للتنويع: Every morning, I go for a walk."],
  ],
  "advanced-13": [
    ["golden", "many / few مع المعدود الجمع، much / little مع غير المعدود، وa lot of / plenty of مع الاثنين."],
    ["compare", "fewer + معدود (fewer people) وless + غير معدود (less water)."],
    ["tip", "في النفي والسؤال نفضّل much/many، وفي الإثبات نفضّل a lot of: I have a lot of friends."],
  ],
};
