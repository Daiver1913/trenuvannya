/* ---------- exercises ---------- */
const VID={decline_pushup:'/_blob/582bcfd65f697a0296f63632cd64d18c'};
// картинки «початок / кінець» (п.44, Gemini) — лише в збірці з GitHub; шляхи підставляє tools/build.py, у збірці для Google Play файлів немає
const IMG={};
const IMG_F={};   // п.93: жіночі картинки (kartynky/f/), заповнює tools/build.py
const VID_F={};   // п.93: жіночі відео — поки немає
// ua:1 — вправа на одну руку (пункт 63; ua:'n' — на одну ногу, п.77): повтори й вага — на кожну руку, у підході дві галочки (ліва / права);
// піднята вага, час роботи й калорії рахуються за обидві руки (× 2)
const EX={
decline_pushup:{v:'f',n:'Віджимання з ногами на лавці',eq:'bw',pr:['chest','shoulders'],se:['triceps','abs'],h:['Упор лежачи, ноги на лавці 30–40 см, груди внизу','Руки випрямлені, тіло — пряма лінія']},
pushup:{v:'f',n:'Віджимання від підлоги',eq:'bw',pr:['chest'],se:['triceps','shoulders'],h:['Упор лежачи, тіло — пряма лінія','Груди майже біля підлоги, лікті ≈45°']},
squat:{v:'f',n:'Присідання',eq:'bw',pr:['quads','glutes'],se:['hamstrings'],h:['Стопи на ширині плечей, руки перед собою','Таз назад і вниз, стегна ≈ паралельно підлозі']},
lunge:{v:'f',n:'Випади назад',eq:'bw',pr:['quads','glutes'],se:['hamstrings','calves'],h:['Стоячи рівно, стопи на ширині таза','Крок назад, обидва коліна ≈90°']},
glute_bridge:{v:'b',n:'Сідничний міст',eq:'bw',pr:['glutes'],se:['hamstrings'],h:['Лежачи на спині, ноги зігнуті','Таз угору — пряма лінія від колін до плечей']},
superman:{v:'b',n:'«Супермен» лежачи на животі',eq:'bw',pr:['lowerback'],se:['glutes'],h:['Лежачи на животі, руки вперед','Руки, груди й ноги трохи над підлогою']},
crunch:{v:'f',n:'Скручування лежачи',eq:'bw',pr:['abs'],se:[],h:['Лежачи на спині, ноги зігнуті','Голова й плечі вгору, поперек на підлозі']},
jump_squat:{v:'f',n:'Присідання з вистрибуванням',eq:'bw',ty:'m',pr:['quads','glutes'],se:['calves','hamstrings'],h:['Присід, таз назад','Вибуховий стрибок угору, м’яке приземлення']},
pike_pushup:{v:'f',n:'Віджимання «гірка» на плечі',eq:'bw',pr:['shoulders'],se:['triceps'],h:['Таз угору — тіло як перевернута «V»','Маківка до підлоги між долонями']},
burpee:{v:'f',n:'Берпі',eq:'bw',ty:'m',pr:['quads','glutes','chest'],se:['shoulders','triceps'],h:['Присід, долоні на підлогу','Упор лежачи → назад → стрибок угору']},
floor_press:{v:'f',n:'Жим гирі однією рукою лежачи',eq:'kb',ua:1,pr:['chest'],se:['triceps','shoulders'],h:['Лежачи на спині, лікоть на підлозі, гиря біля грудей','Рука з гирею вертикально вгору']},
oh_ext:{v:'b',n:'Розгинання з-за голови однією рукою сидячи',eq:'db',ua:1,pr:['triceps'],se:[],h:['Сидячи на лавці, спина пряма, лікоть угору, вага за головою','Рука пряма над головою']},
calf_shrug:{v:'b',n:'Підйом навшпиньки + підйом плечей',eq:'kb2',pr:['calves','traps'],se:['forearms'],h:['Стоячи, гирі в опущених руках, плечі опущені','Навшпиньки, плечі підняті до вух']},
deadlift:{v:'b',n:'Станова тяга з гирями',eq:'kb2',pr:['glutes','hamstrings'],se:['quads','lowerback','forearms'],h:['Гирі між стопами, таз назад, спина рівна','Стоячи прямо, гирі в опущених руках']},
row:{v:'b',n:'Тяга гирі однією рукою в нахилі',eq:'kb',ua:1,pr:['lats'],se:['traps','shoulders','biceps'],h:['Нахил, вільна рука на коліні, гиря внизу','Гиря біля пояса, лікоть угору й назад']},
halo:{v:'b',n:'Обертання гирі навколо голови',eq:'kb',pr:['shoulders'],se:['traps','triceps','abs'],h:['Гиря дном догори перед грудьми','Гиря за головою, коло навколо голови']},
side_press:{v:'f',n:'Жим гирі однією рукою вгору',eq:'kb',ua:1,pr:['shoulders'],se:['triceps','abs'],h:['Гиря на плечі, лікоть унизу','Рука пряма вгору, біля вуха']},
gorilla:{v:'b',n:'Тяга «горила»',eq:'kb2',pr:['lats'],se:['traps','biceps','shoulders','abs'],h:['Глибокий нахил, обидві гирі на підлозі','Одна гиря біля пояса, друга на підлозі']},
goblet:{v:'f',n:'Гоблет-присідання',eq:'kb',pr:['quads','glutes'],se:['abs'],h:['Стоячи, гиря біля грудей','Глибокий присід, лікті розводять коліна']},
windmill:{v:'f',n:'Низький млин з гирею',eq:'kb',ua:1,pr:['abs'],se:['hamstrings','glutes','shoulders'],h:['Гиря в опущеній руці, друга рука вгорі','Нахил у бік, гиря біля стопи']},
wrist:{v:'f',n:'Згинання зап’ястя',eq:'db',ua:1,pr:['forearms'],se:[],h:['Сидячи, передпліччя на стегнах, кисті опущені','Кисті зігнуті вгору']},
twist:{v:'f',n:'Скручування з поворотами з гирею',eq:'kb',pr:['abs'],se:[],h:['Лежачи на спині, ноги підняті, гиря на грудях','Тулуб піднятий, поворот вправо й уліво']},
snatch:{v:'b',n:'Ривок гирі однією рукою',eq:'kb',ty:'m',ua:1,pr:['glutes','hamstrings','shoulders'],se:['traps','quads','abs','forearms'],h:['Гиря між ногами в замаху, таз назад','Гиря над головою на прямій руці']},
suitcase:{v:'b',n:'Станова тяга «валіза»',eq:'kb',ua:1,pr:['glutes','hamstrings','abs'],se:['quads','forearms','traps'],h:['Гиря збоку від стопи, присід','Стоячи прямо, гиря збоку в опущеній руці']},
run:{v:'f',n:'Біг',eq:'run',ty:'c',pr:['quads','calves'],se:['hamstrings','glutes']},
conc_curl:{v:'f',n:'Концентроване згинання на біцепс',eq:'kb',ua:1,pr:['biceps'],se:['forearms'],old:1},
swing:{v:'b',n:'Махи гирею',eq:'kb',ty:'m',pr:['glutes','hamstrings'],se:['lowerback','shoulders'],old:1},
upright_row:{v:'f',n:'Тяга гирі до підборіддя',eq:'kb',pr:['shoulders','traps'],se:['biceps'],old:1},
low_fly:{v:'f',n:'Розведення гир лежачи на лавці',eq:'kb2',pr:['chest'],se:['shoulders'],old:1},
alt_curl:{v:'f',n:'Почергове згинання на біцепс',eq:'kb2',pr:['biceps'],se:['forearms'],old:1},
arnold:{v:'f',n:'Жим Арнольда',eq:'kb',ua:1,pr:['shoulders'],se:['triceps'],old:1},
bottoms_up:{v:'f',n:'Взяття гирі дном догори з вису',eq:'kb',ua:1,pr:['shoulders','forearms'],se:['biceps','abs'],old:1},
figure8:{v:'f',n:'«Вісімка» з гирею',eq:'kb',pr:['abs'],se:['glutes','hamstrings','lowerback','forearms'],old:1},
dbl_clean:{v:'b',n:'Почергове взяття двох гир з вису',eq:'kb2',ty:'m',pr:['glutes','hamstrings'],se:['shoulders','traps','forearms'],old:1},
two_arm_row:{v:'b',n:'Тяга двох гир у нахилі',eq:'kb2',pr:['lats'],se:['traps','biceps'],old:1},
hammer:{v:'f',n:'Молоткові згинання',eq:'db',pr:['biceps','forearms'],se:[],old:1},
curl:{v:'f',n:'Згинання на біцепс з гирею',eq:'kb',pr:['biceps'],se:['forearms'],old:1},
deep_pushup:{v:'f',n:'Глибокі віджимання на гирях',eq:'bw',pr:['chest'],se:['triceps','shoulders'],old:1},
oh_ext2:{v:'b',n:'Розгинання з-за голови двома руками',eq:'kb',pr:['triceps'],se:[],old:1},
renegade:{v:'b',n:'Тяга «ренегат» у планці',eq:'kb2',pr:['lats'],se:['abs','triceps'],old:1},
seated_press:{v:'f',n:'Жим двох гир сидячи',eq:'kb2',pr:['shoulders'],se:['triceps'],old:1},
// п.77 (16.12.2026, Daiver: «по 50 основних вправ на гирю…»): нові гирьові вправи; ua:'n' — на кожну ногу
tgu:{v:'f',n:'Турецький підйом з гирею',eq:'kb',ua:1,pr:['shoulders','abs','glutes'],se:['triceps','quads','traps'],h:['Лежачи на спині, гиря на прямій руці над плечем','Стоячи прямо, гиря на прямій руці над головою']},
clean:{v:'b',n:'Взяття гирі на груди однією рукою',eq:'kb',ty:'m',ua:1,pr:['glutes','hamstrings'],se:['quads','lowerback','traps','forearms','abs'],h:['Гиря між ногами в замаху, таз назад','Стоячи прямо, гиря на грудях біля плеча']},
clean_press:{v:'b',n:'Взяття на груди й жим гирі однією рукою',eq:'kb',ua:1,pr:['shoulders','glutes','hamstrings'],se:['triceps','quads','traps','abs','forearms'],h:['Гиря між ногами в замаху, таз назад','Стоячи прямо, гиря на прямій руці над головою']},
push_press:{v:'f',n:'Швунг жимовий гирі однією рукою',eq:'kb',ua:1,pr:['shoulders','triceps'],se:['quads','glutes','calves','abs'],h:['Гиря на грудях біля плеча, коліна трохи зігнуті','Ноги прямі, гиря на прямій руці над головою']},
jerk:{v:'f',n:'Поштовх гирі однією рукою',eq:'kb',ty:'m',ua:1,pr:['shoulders','quads','triceps'],se:['glutes','calves','abs','traps'],h:['Гиря на грудях, лікоть спирається на корпус','Ноги прямі, гиря на прямій руці над головою']},
long_cycle:{v:'b',n:'Довгий цикл однією рукою',eq:'kb',ty:'m',ua:1,pr:['glutes','quads','shoulders'],se:['hamstrings','triceps','calves','traps','abs','forearms'],h:['Гиря між ногами в замаху, таз назад','Стоячи прямо, гиря на прямій руці над головою']},
thruster:{v:'f',n:'Трастер з двома гирями',eq:'kb2',pr:['quads','glutes','shoulders'],se:['triceps','abs','hamstrings'],h:['Глибокий присід, дві гирі на грудях','Стоячи прямо, гирі на прямих руках над головою']},
front_squat:{v:'f',n:'Присідання з двома гирями на грудях',eq:'kb2',pr:['quads','glutes'],se:['abs','lowerback','hamstrings'],h:['Стоячи, дві гирі на грудях біля плечей','Присід, стегна ≈ паралельно підлозі']},
sl_rdl:{v:'b',n:'Румунська тяга гирі на одній нозі',eq:'kb',ua:'n',pr:['hamstrings','glutes'],se:['lowerback','abs'],h:['Стоячи на одній нозі, гиря в протилежній руці','Нахил уперед, вільна нога назад — корпус і нога в одну лінію']},
lunge_kb2:{v:'f',n:'Випади назад з двома гирями',eq:'kb2',pr:['quads','glutes'],se:['hamstrings','calves','forearms'],h:['Стоячи рівно, гирі в опущених руках','Крок назад, обидва коліна ≈90°']},
oh_lunge:{v:'f',n:'Випади назад з гирею над головою',eq:'kb',ua:1,pr:['quads','glutes'],se:['shoulders','triceps','abs','hamstrings'],h:['Стоячи, гиря на прямій руці над головою','Крок назад, обидва коліна ≈90°, гиря вгорі']},
bulgarian_kb:{v:'f',n:'Болгарські випади з гирею',eq:'kb',ua:'n',pr:['quads','glutes'],se:['hamstrings','abs'],h:['Задня нога на лавці, гиря біля грудей','Присід на передній нозі, заднє коліно внизу']},
cossack:{v:'f',n:'Козацьке присідання з гирею',eq:'kb',pr:['quads','glutes'],se:['hamstrings','abs'],h:['Дуже широка стійка, гиря біля грудей','Присід на одну ногу, друга пряма вбік, носок угору']},
swing1:{v:'b',n:'Махи гирею однією рукою',eq:'kb',ty:'m',ua:1,pr:['glutes','hamstrings'],se:['lowerback','abs','shoulders','forearms'],h:['Гиря між ногами в замаху, таз назад','Стоячи прямо, гиря на прямій руці на рівні грудей']},
high_pull:{v:'b',n:'Висока тяга гирі однією рукою з маху',eq:'kb',ty:'m',ua:1,pr:['glutes','hamstrings','traps'],se:['shoulders','biceps','lowerback','forearms'],h:['Гиря між ногами в замаху, таз назад','Гиря на рівні грудей, лікоть високо й назад']},
sdhp:{v:'b',n:'Тяга сумо до підборіддя з гирею',eq:'kb',ty:'m',pr:['glutes','traps','shoulders'],se:['quads','hamstrings','lowerback','biceps'],h:['Широка стійка, гиря на підлозі між стопами, таз назад','Стоячи прямо, гиря біля підборіддя, лікті вгорі']},
around_world:{v:'f',n:'Передача гирі навколо тулуба',eq:'kb',pr:['abs'],se:['shoulders','forearms','lowerback'],h:['Стоячи, гиря в одній руці перед стегнами','Гиря за спиною, передача з руки в руку']},
pullover:{v:'f',n:'Пуловер з гирею лежачи',eq:'kb',pr:['chest','lats'],se:['triceps','shoulders','abs'],h:['Лежачи на спині, гиря на прямих руках над грудьми','Руки за головою, гиря майже біля підлоги']},
situp_press:{v:'f',n:'Підйом тулуба з жимом гирі',eq:'kb',pr:['abs'],se:['shoulders','triceps','quads'],h:['Лежачи на спині, гиря на грудях','Сидячи, гиря на прямих руках над головою']},
bent_press:{v:'f',n:'Жим гирі з нахилом убік',eq:'kb',ua:1,pr:['shoulders','abs'],se:['lats','triceps','glutes','hamstrings'],h:['Стоячи, гиря на грудях біля плеча','Корпус нахилений убік, рука з гирею пряма й вертикальна']},
seesaw:{v:'f',n:'Жим двох гир «гойдалка»',eq:'kb2',pr:['shoulders'],se:['triceps','abs','traps'],h:['Одна гиря вгорі на прямій руці, друга на плечі','Руки помінялися: друга гиря вгорі, перша на плечі']},
hip_thrust:{v:'b',n:'Підйом таза з гирею, спина на лавці',eq:'kb',pr:['glutes'],se:['hamstrings','quads'],h:['Лопатки на лавці, таз унизу, гиря на тазі','Таз угору — корпус і стегна в одну лінію']},
side_bend:{n:'Нахили в бік з гирею',eq:'kb',pr:['abs'],se:[],old:1},
sumo:{n:'Сумо-присідання з гирею',eq:'kb',pr:['quads','glutes'],se:['hamstrings'],old:1}};
// пункт 66: тип вправи — силова (за замовчуванням), кардіо (біг) чи силово-кардіо: махи, ривки, взяття, берпі, присідання з
// вистрибуванням — пульс у дослідженнях 87–97 % від максимуму (довідник фізичних навантажень: 11 MET, як HIIT)
const TYN={s:'силова',c:'кардіо',m:'силово-кардіо'},exTy=e=>(EX[e]&&EX[e].ty)||'s';
const tyTag=e=>{const t=exTy(e);return`<span class="tyt ty-${t}">${TYN[t]}</span>`};
const UA=e=>EX[e]&&EX[e].ua?2:1;
// об'єднані вправи (15.12.2026, Daiver — варіант В): старий id у збереженій історії, копії, сесії й цілях → новий
const EXA={goblet_mob:'goblet'},exA=id=>typeof id==='string'&&Object.hasOwn(EXA,id)?EXA[id]:id;
const exAW=w=>{if(w&&typeof w==='object'&&Array.isArray(w.ex))for(const z of w.ex)if(z&&typeof z==='object')z.id=exA(z.id);return w};
const DAYS={A:{n:'Груди, руки',x:{decline_pushup:4,floor_press:6,oh_ext:6,calf_shrug:4,deadlift:4}},
B:{n:'Спина, плечі, ноги',x:{row:6,halo:4,side_press:6,gorilla:4,goblet:4}},
C:{n:'Прес, передпліччя, ноги',x:{windmill:6,wrist:6,twist:4,snatch:6,suitcase:6}},
R:{n:'Біг',x:{}}};
