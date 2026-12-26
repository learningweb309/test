/** Extra CEFR-graded material. Rows: word|Arabic|example  ·  base|past|participle|Arabic|sentence */
const rows = (s: string) => s.trim().split("\n").map((r) => r.trim().split("|"));
interface Grammar { t: string; x: string; ex: string[] }
const g = (t: string, x: string, ...ex: string[]): Grammar => ({ t, x, ex });
const level = (words: string, verbs: string, grammar: Grammar[]) => ({ words: rows(words), verbs: rows(verbs), grammar });

export const CEFR_EXTRA = {
  A1: level(
    `family|عائلة|My family is small.
house|منزل|Their house has a red door.
teacher|معلّم|Our teacher is very kind.
breakfast|فطور|I eat breakfast at seven.
apple|تفاحة|This apple is sweet.
chair|كرسي|The chair is next to the table.
morning|صباح|I walk in the morning.
friend|صديق|Sara is my best friend.
school|مدرسة|The school is near my home.
big|كبير|London is a big city.
cold|بارد|The milk is cold.
happy|سعيد|The children are happy today.
book|كتاب|This is my new book.
window|نافذة|Please open the window.
bread|خبز|We buy bread every day.
number|رقم|What is your phone number?
colour|لون|My favourite colour is blue.
shop|متجر|The shop opens at nine.
bus|حافلة|The bus is late.
week|أسبوع|There are seven days in a week.
mother|أم|My mother cooks rice.
clean|نظيف|The room is clean.
hungry|جائع|I am hungry now.
street|شارع|Our street is quiet.`,
    `be|was / were|been|يكون|I was at home yesterday.
go|went|gone|يذهب|We go to school by bus.
eat|ate|eaten|يأكل|He ate two eggs.
drink|drank|drunk|يشرب|She drinks tea in the morning.
have|had|had|يملك|I have one sister.
read|read|read|يقرأ|They read a story at night.
write|wrote|written|يكتب|Write your name here.
see|saw|seen|يرى|I can see the sea.
come|came|come|يأتي|Come and sit with us.
make|made|made|يصنع|My father makes coffee.
sleep|slept|slept|ينام|The baby sleeps a lot.
open|opened|opened|يفتح|He opened the door.
play|played|played|يلعب|We played football on Friday.
like|liked|liked|يحب|I like fresh juice.
buy|bought|bought|يشتري|She bought a bag.`,
    [
      g("Verb be: am / is / are", "نستخدم am مع I، و is مع المفرد الغائب، و are مع you / we / they.", "I am a student.", "He is from Jordan.", "We are ready."),
      g("There is / There are", "للإخبار عن وجود شيء: is للمفرد و are للجمع.", "There is a cat in the garden.", "There are three rooms in the flat."),
      g("Plural nouns", "نضيف s أو es للجمع، وبعض الأسماء شاذة.", "I have two brothers.", "The boxes are heavy.", "Five children are outside."),
      g("This / That / These / Those", "this و these للقريب، that و those للبعيد.", "This pen is mine.", "Those shoes are new."),
      g("Possessive adjectives", "my, your, his, her, our, their تأتي قبل الاسم.", "Her name is Lina.", "Their car is white."),
      g("Can for ability", "can + الفعل المجرد للقدرة، والنفي can't.", "I can swim.", "She can't drive."),
      g("Prepositions of place", "in داخل، on على، under تحت، next to بجانب.", "The keys are on the desk.", "The shoes are under the bed."),
      g("Wh- questions", "what للشيء، where للمكان، who للشخص، when للوقت.", "Where do you live?", "What time is it?"),
    ],
  ),
  A2: level(
    `holiday|عطلة|We had a lovely holiday in Aqaba.
ticket|تذكرة|A return ticket costs twelve pounds.
neighbour|جار|Our neighbour waters the plants.
weather|طقس|The weather was cloudy all day.
luggage|أمتعة|Please keep your luggage with you.
receipt|إيصال|Keep the receipt in case you return it.
expensive|غالٍ|That hotel is too expensive.
crowded|مزدحم|The market is crowded on Saturdays.
borrow|يستعير|Can I borrow your charger?
healthy|صحي|Vegetables are part of a healthy diet.
invitation|دعوة|Thank you for the invitation.
museum|متحف|The museum closes at five.
directions|إرشادات الطريق|He asked a stranger for directions.
recipe|وصفة طعام|This recipe is easy to follow.
tired|متعب|I felt tired after the flight.
exercise|تمرين|Daily exercise helps me sleep.
message|رسالة|I left a message for the doctor.
quiet|هادئ|The library is a quiet place.
advertisement|إعلان|I saw the job in an advertisement.
delay|تأخير|There was a short delay at the gate.
cheap|رخيص|Bus travel is cheap here.
dangerous|خطير|It is dangerous to run near the road.
comfortable|مريح|These seats are very comfortable.
village|قرية|My grandparents live in a village.`,
    `bring|brought|brought|يحضر|Please bring your passport.
catch|caught|caught|يلحق / يمسك|We caught the early train.
choose|chose|chosen|يختار|She chose the green dress.
feel|felt|felt|يشعر|I felt better after lunch.
forget|forgot|forgotten|ينسى|I have forgotten my password.
leave|left|left|يغادر|The plane left on time.
lose|lost|lost|يفقد|He lost his wallet in the park.
meet|met|met|يقابل|We met at the station.
pay|paid|paid|يدفع|Can I pay by card?
send|sent|sent|يرسل|I sent the photos last night.
spend|spent|spent|ينفق / يقضي|They spent a week in Cairo.
take|took|taken|يأخذ|It takes ten minutes to walk there.
wear|wore|worn|يرتدي|He wore a jacket because it was cold.
drive|drove|driven|يقود|Have you ever driven at night?
teach|taught|taught|يعلّم|My aunt taught me to cook.`,
    [
      g("Past simple", "لحدث انتهى في وقت محدد. الأفعال المنتظمة تأخذ -ed.", "We visited Petra last year.", "Did you call your mother?", "I didn't watch the match."),
      g("Past continuous", "was / were + verb-ing لحدث كان مستمرًا في الماضي.", "I was cooking when the phone rang.", "They were waiting outside."),
      g("Comparatives and superlatives", "-er / more للمقارنة بين اثنين، و -est / most للأفضلية.", "This road is shorter than that one.", "It is the most popular café in town."),
      g("Going to", "للخطط المقررة أو التوقع المبني على دليل.", "I am going to study medicine.", "Look at those clouds; it is going to rain."),
      g("Some and any", "some في الإثبات، و any في النفي والأسئلة غالبًا.", "There is some rice in the pot.", "Is there any milk?", "We don't have any eggs."),
      g("Should for advice", "should + الفعل المجرد لتقديم النصيحة.", "You should see a dentist.", "You shouldn't skip breakfast."),
      g("Adverbs of manner", "تصف كيف يحدث الفعل، وغالبًا تنتهي بـ -ly.", "Please speak slowly.", "She drives carefully."),
      g("Have to / Don't have to", "have to للضرورة، و don't have to لعدم الضرورة.", "I have to wake up early.", "You don't have to wear a tie."),
    ],
  ),
  B1: level(
    `achievement|إنجاز|Passing the exam was a real achievement.
environment|بيئة|Plastic waste damages the environment.
deadline|موعد نهائي|The deadline for the report is Monday.
volunteer|متطوع|She works as a volunteer at weekends.
confident|واثق|Practice made him more confident.
opportunity|فرصة|The course is a great opportunity to network.
opinion|رأي|In my opinion, the plan is realistic.
behaviour|سلوك|Good behaviour was rewarded.
convenient|ملائم|Online banking is very convenient.
pollution|تلوّث|Air pollution has fallen this year.
experience|خبرة|The job requires two years of experience.
salary|راتب|The salary depends on your qualifications.
encourage|يشجّع|Teachers encourage students to ask questions.
solution|حل|We found a simple solution to the problem.
community|مجتمع محلي|The new park benefits the whole community.
habit|عادة|Reading before bed is a useful habit.
although|رغم أن|Although it rained, the event continued.
available|متاح|The results will be available online.
increase|زيادة|There was an increase in bus passengers.
responsible|مسؤول|Who is responsible for the budget?
traditional|تقليدي|We tasted a traditional dish.
purpose|غرض|The purpose of the meeting is to agree on dates.
avoid|يتجنّب|I avoid driving during rush hour.
improvement|تحسّن|Your writing shows clear improvement.`,
    `achieve|achieved|achieved|يحقّق|She has achieved most of her goals.
become|became|become|يصبح|He became a nurse in 2021.
build|built|built|يبني|The bridge was built in two years.
draw|drew|drawn|يرسم / يستخلص|We drew a plan of the office.
grow|grew|grown|ينمو|The company has grown quickly.
hide|hid|hidden|يخفي|The file was hidden in another folder.
keep|kept|kept|يحتفظ|I kept a diary during the trip.
lend|lent|lent|يُعير|A colleague lent me her laptop.
manage|managed|managed|يدير / يتمكّن|We managed to finish before noon.
rise|rose|risen|يرتفع|Rents have risen this year.
shake|shook|shaken|يهزّ / يصافح|They shook hands after the interview.
suggest|suggested|suggested|يقترح|He suggested taking a short break.
apply|applied|applied|يتقدّم بطلب|I applied for a scholarship.
throw|threw|thrown|يرمي|Old food should be thrown away.
understand|understood|understood|يفهم|Once she explained it, I understood.`,
    [
      g("Present perfect vs past simple", "present perfect لخبرة أو أثر متصل بالحاضر، و past simple لوقت منتهٍ محدد.", "I have visited Istanbul twice.", "I visited Istanbul in 2019."),
      g("First conditional", "If + present simple, will + verb لنتيجة محتملة.", "If you revise tonight, you will feel calmer.", "We won't go if it snows."),
      g("Second conditional", "If + past simple, would + verb لموقف متخيَّل.", "If I had more time, I would learn the piano.", "What would you do if you lost your phone?"),
      g("Passive voice (present and past)", "be + past participle عندما يكون الفعل أهم من الفاعل.", "English is spoken in many countries.", "The road was closed yesterday."),
      g("Relative clauses", "who للأشخاص، which للأشياء، where للأماكن.", "The man who lives next door is a pilot.", "This is the café where we first met."),
      g("Gerunds and infinitives", "بعض الأفعال يتبعها -ing وبعضها to + verb.", "She enjoys painting.", "They decided to move house."),
      g("Reported statements", "ننقل الكلام مع إرجاع الزمن خطوة إلى الماضي غالبًا.", "He said he was busy.", "She told me she had finished."),
      g("Used to", "لعادة أو حالة في الماضي لم تعد قائمة.", "I used to live near the sea.", "Did you use to play chess?"),
    ],
  ),
  B2: level(
    `consequence|عاقبة|Cutting the budget had serious consequences.
accountability|مساءلة|Public reporting improves accountability.
controversial|مثير للجدل|The proposal remains controversial.
incentive|حافز|Tax relief is an incentive to invest.
reluctant|متردّد|Staff were reluctant to change the system.
feasible|قابل للتنفيذ|A four-day week may be feasible for some teams.
undermine|يُضعف|Constant interruptions undermine concentration.
widespread|واسع الانتشار|There is widespread support for cleaner transport.
priority|أولوية|Patient safety is our top priority.
assumption|افتراض|The forecast rests on a doubtful assumption.
resilient|قادر على التعافي|Small firms proved remarkably resilient.
drawback|عيب|The main drawback is the running cost.
perspective|منظور|Try to see it from the tenant's perspective.
comprehensive|شامل|We need a comprehensive review.
allege|يزعم|The report alleges that rules were ignored.
thrive|يزدهر|Native plants thrive in this climate.
scarcity|ندرة|Water scarcity affects farming decisions.
mitigate|يخفّف من|Trees help mitigate urban heat.
versatile|متعدد الاستعمالات|Bamboo is a versatile material.
notion|فكرة / تصوّر|The notion that talent is fixed is outdated.
prompt|يدفع إلى|The complaint prompted an internal inquiry.
substantial|كبير / معتبر|The upgrade required substantial funding.
overlook|يغفل|It is easy to overlook the hidden fees.
viable|قابل للاستمرار|Is the business model viable without grants?`,
    `arise|arose|arisen|ينشأ|Several problems have arisen since the merger.
bear|bore|borne|يتحمّل|Consumers bore most of the extra cost.
seek|sought|sought|يسعى إلى|The charity sought expert advice.
withdraw|withdrew|withdrawn|يسحب|The firm has withdrawn the product.
undertake|undertook|undertaken|يتولّى|Volunteers undertook the survey.
overcome|overcame|overcome|يتغلّب على|She overcame her fear of speaking.
forecast|forecast|forecast|يتنبأ|Analysts forecast slower growth.
spread|spread|spread|ينتشر|The rumour spread within hours.
shrink|shrank|shrunk|ينكمش|The glacier has shrunk dramatically.
upset|upset|upset|يُربك / يزعج|The strike upset our travel plans.
justify|justified|justified|يبرّر|Can the benefits justify the expense?
enforce|enforced|enforced|يطبّق بإلزام|The rule is rarely enforced.
acquire|acquired|acquired|يكتسب / يستحوذ|He acquired the skill on the job.
foresee|foresaw|foreseen|يتوقّع|Nobody foresaw such high demand.
sustain|sustained|sustained|يُديم|It is hard to sustain that pace.`,
    [
      g("Third conditional", "If + had + past participle, would have + past participle لماضٍ لم يحدث.", "If we had left earlier, we would have caught the ferry.", "She wouldn't have known if you hadn't told her."),
      g("Mixed conditionals", "شرط في الماضي ونتيجة في الحاضر.", "If I had taken that job, I would be living abroad now."),
      g("Past perfect continuous", "had been + verb-ing لمدة استمرت قبل لحظة ماضية.", "They had been arguing for an hour before anyone intervened."),
      g("Passive reporting structures", "It is said that… أو He is thought to… لنقل الآراء بموضوعية.", "It is widely believed that sleep aids memory.", "The painting is thought to be genuine."),
      g("Wish and if only", "past simple للحاضر، و past perfect للندم على الماضي.", "I wish I knew the answer.", "If only we had booked in advance."),
      g("Causative have / get", "have something done عندما يقوم غيرك بالعمل.", "We had the roof repaired.", "I need to get my eyes tested."),
      g("Linkers of contrast", "despite + اسم أو -ing، و although + جملة.", "Despite the noise, he kept working.", "The data is useful, whereas the chart is misleading."),
      g("Future perfect and continuous", "will have done للاكتمال، و will be doing للاستمرار.", "By June, I will have completed the course.", "This time tomorrow, we will be flying home."),
    ],
  ),
  C1: level(
    `ubiquitous|منتشر في كل مكان|Smartphones have become ubiquitous.
scrutiny|تدقيق|The findings came under close scrutiny.
exacerbate|يفاقم|Poor drainage may exacerbate flooding.
pragmatic|عملي واقعي|They took a pragmatic approach to reform.
disparity|تفاوت|The study highlights a disparity in access.
tentative|أوّلي / متحفّظ|Our conclusions are necessarily tentative.
inherent|متأصّل|Every forecast has inherent limitations.
galvanise|يستنهض|The verdict galvanised local campaigners.
meticulous|دقيق جدًا|Her meticulous notes saved the project.
paradigm|نموذج فكري|Remote sensing shifted the research paradigm.
contentious|خلافي|Land use is a contentious issue.
proliferation|تكاثر سريع|The proliferation of apps can confuse users.
detrimental|ضارّ|Chronic noise is detrimental to health.
bolster|يعزّز|New evidence bolsters the theory.
ostensibly|ظاهريًا|The change was ostensibly made to cut costs.
conducive|مساعِد على|A calm room is conducive to study.
impede|يعرقل|Red tape can impede innovation.
nascent|ناشئ|The nascent industry needs clear standards.
juxtapose|يضع جنبًا إلى جنب|The essay juxtaposes two rival accounts.
tangible|ملموس|The scheme has delivered tangible benefits.
reticent|متحفّظ في الكلام|He was reticent about his early career.
pervasive|متغلغل|Bias can be pervasive yet hard to detect.
curtail|يقلّص|The storm curtailed the ceremony.
discern|يميّز / يدرك|It is difficult to discern a clear trend.`,
    `uphold|upheld|upheld|يؤيّد / يصون|The court upheld the original decision.
forgo|forwent|forgone|يتخلّى عن|Many forwent a holiday to save money.
underlie|underlay|underlain|يكمن وراء|A lack of trust underlies the dispute.
beset|beset|beset|يحيق بـ|The project was beset by delays.
cast|cast|cast|يُلقي|The audit cast doubt on the figures.
overturn|overturned|overturned|ينقض|The ruling was overturned on appeal.
wield|wielded|wielded|يمارس (نفوذًا)|Large retailers wield considerable power.
strive|strove|striven|يجتهد|The team strove to remain impartial.
relinquish|relinquished|relinquished|يتخلّى عن|The founder relinquished control.
elicit|elicited|elicited|يستخرج ردًّا|Open questions elicit richer answers.
withstand|withstood|withstood|يصمد أمام|The argument withstood rigorous testing.
mislead|misled|misled|يُضلّل|Readers were misled by the headline.
corroborate|corroborated|corroborated|يؤكّد بالأدلة|A second witness corroborated the account.
postulate|postulated|postulated|يفترض|The authors postulate a causal link.
alleviate|alleviated|alleviated|يخفّف|The grant alleviated some of the pressure.`,
    [
      g("Inversion after negative adverbials", "تقديم الظرف المنفي يقلب ترتيب الفاعل والمساعد للتوكيد.", "Rarely have I seen such a thorough analysis.", "Not only did sales fall, but margins also narrowed."),
      g("Cleft sentences", "It is … that أو What … is لإبراز معلومة.", "It was the timing that caused the problem.", "What we need is a clearer brief."),
      g("Participle clauses", "تختصر جملتين فاعلهما واحد.", "Having reviewed the data, the panel revised its advice.", "Written in haste, the memo contained several errors."),
      g("Subjunctive", "بعد recommend / insist / essential that يأتي الفعل مجردًا.", "The board recommended that he resign.", "It is essential that every entry be checked."),
      g("Nominalisation", "تحويل الأفعال إلى أسماء لأسلوب أكاديمي مكثّف.", "The rapid expansion of the city placed pressure on services."),
      g("Advanced hedging", "there is reason to suppose / arguably / to some extent لتقييد الادعاء.", "Arguably, the policy addressed symptoms rather than causes.", "There is some reason to suppose the effect is temporary."),
      g("Inverted conditionals", "Had / Were / Should في أول الجملة بدل if.", "Had we known, we would have acted sooner.", "Should you require assistance, please contact reception."),
      g("Ellipsis and substitution", "حذف المكرر أو استبداله بـ so / do so / one.", "Some members voted in favour; others did not.", "If you wish to appeal, you must do so within a week."),
    ],
  ),
  C2: level(
    `perfunctory|روتيني بلا اهتمام|He gave the report a perfunctory glance.
obfuscate|يُعمّي المعنى|Jargon can obfuscate a simple idea.
equanimity|رباطة جأش|She accepted the criticism with equanimity.
spurious|زائف|The chart implies a spurious correlation.
intransigent|متصلّب|Both sides remained intransigent.
quintessential|المثال الأمثل|It is the quintessential market town.
ephemeral|سريع الزوال|Online fame is often ephemeral.
sanguine|متفائل|Economists are less sanguine about next year.
parsimonious|مقتصد (في التفسير)|A parsimonious model uses few assumptions.
egregious|فادح|The omission was an egregious error.
insidious|مُضرّ خفية|Misinformation has an insidious effect.
magnanimous|كريم النفس|The winner was magnanimous towards her rival.
specious|برّاق لكنه خاطئ|The argument is specious on closer inspection.
incontrovertible|لا يقبل الجدل|The footage provided incontrovertible proof.
vicissitudes|تقلّبات|The firm survived the vicissitudes of the market.
perspicacious|ثاقب النظر|A perspicacious reader will notice the irony.
recalcitrant|عنيد متمرّد|The software struggled with recalcitrant data.
laconic|موجز جدًا|His laconic reply ended the discussion.
apposite|في محلّه|She closed with an apposite quotation.
desultory|متقطّع بلا هدف|They had a desultory conversation.
propensity|نزعة|Investors show a propensity to follow the crowd.
exculpate|يبرّئ|The new document exculpates the clerk.
inimical|معادٍ / ضارّ|Secrecy is inimical to good governance.
verisimilitude|مشاكلة الواقع|Local dialect lends the novel verisimilitude.`,
    `abide|abode|abode|يمكث / يلتزم|The memory of that evening abode with him.
bestride|bestrode|bestridden|يهيمن على|For a decade the company bestrode the market.
forswear|forswore|forsworn|يقسم على تركه|The candidate forswore personal attacks.
inveigh|inveighed|inveighed|يندّد بشدة|Critics inveighed against the new levy.
slay|slew|slain|يقتل / يدحض|The study slew a long-standing myth.
smite|smote|smitten|يضرب / يأسر|He was smitten by the simplicity of the proof.
tread|trod|trodden|يسير بحذر|The minister trod carefully around the question.
beget|begot|begotten|يولّد|Suspicion often begets further suspicion.
cleave|clove|cloven|يشقّ|The ship clove through the heavy swell.
gainsay|gainsaid|gainsaid|ينكر|Few would gainsay her expertise.
obviate|obviated|obviated|يُغني عن|Early testing obviated the need for a recall.
vitiate|vitiated|vitiated|يُفسد الصلاحية|A biased sample vitiates the conclusion.
extemporise|extemporised|extemporised|يرتجل|When the slides failed, he extemporised.
adumbrate|adumbrated|adumbrated|يرسم ملامح|The preface adumbrates the later argument.
impugn|impugned|impugned|يطعن في|No one impugned his motives.`,
    [
      g("Fronting for emphasis", "تقديم عنصر إلى أول الجملة لأغراض بلاغية.", "Such was the scale of the response that the site crashed.", "Gone are the days of unlimited budgets."),
      g("Concessive structures", "Much as / Try as … might / Be that as it may للتسليم ثم الاستدراك.", "Much as I admire the aim, I doubt the method.", "Try as she might, she could not reconcile the figures."),
      g("Formulaic subjunctive", "تعابير ثابتة رسمية.", "Be that as it may, the deadline stands.", "Far be it from me to question the committee."),
      g("Negative inversion with idioms", "Under no circumstances / Little / On no account.", "Little did they suspect what the archive contained.", "Under no circumstances should the seal be broken."),
      g("Register shifting", "اختيار المفردة حسب المقام: غير رسمي مقابل رسمي.", "We need to look into the complaint.", "The complaint warrants further investigation."),
      g("Stance adverbials", "تكشف موقف الكاتب من المعلومة.", "Tellingly, the summary omits the losses.", "Admittedly, the sample is small; nonetheless, the pattern is striking."),
      g("Complex noun phrases", "تكديس المعلومات قبل الاسم وبعده بدقة.", "A hastily drafted, widely criticised amendment to the housing bill was withdrawn."),
      g("Litotes and understatement", "نفي الضد للتعبير المتحفّظ.", "The results are not without interest.", "It was no small achievement."),
    ],
  ),
};
