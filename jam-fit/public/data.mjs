const n=(en,ar)=>({en,ar});
export const SOURCE='https://altayebaat.com/allowed';
export const CHECKED='2026-12-16';
export const foods=[
 ['rice','White rice','أرز أبيض','carbs','staple'],['potato','Potatoes','بطاطس','carbs','staple'],
 ['sardines','Fresh sardines','سردين طازج','protein','weekly'],['beef','Beef / veal','لحم بقري / بتلو','protein','weekly'],
 ['rabbit','Rabbit','لحم أرنب','protein','weekly'],['banana','Banana','موز','fruit','weekly'],
 ['apple','Peeled apple','تفاح مقشّر','fruit','weekly'],['grapes','Grapes','عنب','fruit','weekly'],
 ['walnuts','Walnuts','عين الجمل','fats','weekly'],['oliveoil','Olive oil','زيت زيتون','fats','staple'],
 ['tahini','Sesame tahini','طحينة سمسم','fats','weekly'],['pumpkin','Pumpkin','قرع','carbs','weekly']
].map(([id,en,ar,category,frequency])=>({id,name:n(en,ar),category,frequency,source:SOURCE}));
export const exercises=[
 {id:'squat',name:n('Chair squat','سكوات بالكرسي'),tag:n('LEGS + CONTROL','الساقان + التحكم'),reps:n('8–12 reps','8–12 تكراراً'),sets:2,
 cues:n(['Use a stable, non-slip chair. Feet hip-width apart.','Sit back slowly, touch the chair, then stand.','Keep knees in line with toes. Use a smaller range if needed.'],['استخدم كرسياً ثابتاً لا ينزلق. باعد القدمين بعرض الوركين.','انزل ببطء حتى تلمس المقعد ثم قف.','اجعل الركبتين باتجاه أصابع القدم. قلّل مدى الحركة عند الحاجة.'])},
 {id:'pushup',name:n('Wall push-up','ضغط على الحائط'),tag:n('CHEST + ARMS','الصدر + الذراعان'),reps:n('6–12 reps','6–12 تكراراً'),sets:2,
 cues:n(['Place palms on a solid wall at shoulder height.','Keep a straight line from head to heels.','Bend elbows gently, then push away. Step closer to make it easier.'],['ضع راحتيك على حائط ثابت بارتفاع الكتفين.','حافظ على استقامة الجسم من الرأس إلى الكعبين.','اثن المرفقين ثم ادفع ببطء. اقترب من الحائط لتسهيل التمرين.'])},
 {id:'row',name:n('Backpack row','سحب حقيبة الظهر'),tag:n('BACK + GRIP','الظهر + القبضة'),reps:n('8–12 reps','8–12 تكراراً'),sets:2,
 cues:n(['Use a securely closed, lightly loaded backpack.','Hinge at the hips, soften knees and keep your back neutral.','Pull the bag toward your waist, then lower slowly. Do not swing.'],['استخدم حقيبة محكمة الإغلاق وبحمل خفيف.','انحن من الوركين مع ثني بسيط للركبتين واستقامة الظهر.','اسحب الحقيبة نحو الخصر ثم أنزلها ببطء دون تأرجح.'])},
 {id:'bridge',name:n('Glute bridge','جسر الورك'),tag:n('HIPS + GLUTES','الوركان + عضلات المؤخرة'),reps:n('10–15 reps','10–15 تكراراً'),sets:2,
 cues:n(['Lie on a mat, knees bent and feet flat.','Press through your feet and lift your hips gently.','Stop before your lower back arches. Lower with control.'],['استلق على بساط مع ثني الركبتين وثبات القدمين.','اضغط بالقدمين وارفع الوركين برفق.','توقف قبل تقوس أسفل الظهر ثم انزل بتحكم.'])},
 {id:'plank',name:n('Knee plank','بلانك على الركبتين'),tag:n('CORE + STABILITY','الجذع + الثبات'),reps:n('15–30 sec','15–30 ثانية'),sets:2,
 cues:n(['Place elbows under shoulders and knees on a mat.','Keep a straight line from shoulders to knees.','Breathe normally. Stop the hold before your hips sag.'],['ضع المرفقين أسفل الكتفين والركبتين على البساط.','حافظ على خط مستقيم من الكتفين إلى الركبتين.','تنفّس طبيعياً وتوقف قبل هبوط الوركين.'])},
 {id:'boxing',name:n('Easy shadowboxing','ملاكمة خفيفة في الهواء'),tag:n('COORDINATION','التناسق الحركي'),reps:n('4 × 1 min','4 × دقيقة'),sets:4,
 cues:n(['Stand comfortably with soft knees and hands up.','Punch slowly into open space; do not lock your elbows.','No weights and no contact. March easily for 1 minute between rounds.'],['قف بثبات مع مرونة الركبتين وارفع اليدين.','وجّه لكمات بطيئة في الهواء دون قفل المرفقين.','لا تحمل أوزاناً ولا تضرب شيئاً. امشِ دقيقة بين الجولات.'])},
 {id:'march',name:n('March in place','المشي في المكان'),tag:n('WARM-UP + RECOVERY','الإحماء + التعافي'),reps:n('5–20 min','5–20 دقيقة'),sets:1,
 cues:n(['Stand tall and gently lift one foot, then the other.','Swing your arms naturally. Keep your steps comfortable.','Start easy; use a pace where you can still talk.'],['قف باستقامة وارفع القدمين بالتبادل برفق.','حرّك الذراعين طبيعياً وحافظ على خطوات مريحة.','ابدأ بهدوء واختر سرعة تستطيع التحدث معها.'])}
];
export const badges=[
 ['first','First step','الخطوة الأولى','Finish one strength workout.','أكمل أول تمرين قوة.',s=>s.workouts.length>=1],
 ['three','Finding rhythm','بداية الانتظام','Finish three strength workouts.','أكمل 3 تمارين قوة.',s=>s.workouts.length>=3],
 ['ten','Built by you','بمجهودك','Finish ten strength workouts.','أكمل 10 تمارين قوة.',s=>s.workouts.length>=10],
 ['food','Mindful plate','طبق بوعي','Log your first meal.','سجّل أول وجبة.',s=>s.meals.length>=1],
 ['recovery','Recovery counts','التعافي مهم','Log a recovery session.','سجّل جلسة تعافٍ.',s=>s.activity.length>=1],
 ['balance','Your routine','روتينك','Log training, food and recovery.','سجّل القوة والغذاء والتعافي.',s=>s.workouts.length>0&&s.meals.length>0&&s.activity.length>0]
];
