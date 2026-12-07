const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const keyOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(d,n)=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()+n);return x};
const weekStart=d=>addDays(d,-d.getDay());
const hm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const minsNow=()=>{const n=new Date();return n.getHours()*60+n.getMinutes()};
const fmt=n=>Math.round(n).toLocaleString('he-IL');
const DN=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
const DS=['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'];
const MN=['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
const fmtDay=d=>`יום ${DN[d.getDay()]}, ${d.getDate()} ב${MN[d.getMonth()]}`;
const dm=d=>`${d.getDate()}.${d.getMonth()+1}`;
const ic=(n,cls)=>`<svg class="i${cls?' '+cls:''}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const LS='voyage-log-v1';
const T={kMin:1500,kMax:1600,pMin:110,pMax:120,w:2500};

const ITEMS=[
{id:'anchor',slot:'supply',name:'עוגן',cost:60,desc:'שומר על הרצף ביום שהיומן לא נסגר בו, ומגן על הספינה מנזק הסערה של אותו יום. עד 2 במלאי.'},
{id:'tricorn',slot:'hat',name:'כובע שלוש פינות',cost:0,desc:'ציוד בסיסי לכל מלח חדש.'},
{id:'bandana',slot:'hat',name:'בנדנה אדומה',cost:80,desc:'קשורה חזק לבקרים של חדר כושר.'},
{id:'bicorne',slot:'hat',name:'כובע קפטן דו־קרני',cost:220,desc:'לבד שחור עם שוליים מוזהבים.'},
{id:'kelp',slot:'hat',name:'כתר אצות',cost:420,desc:'למי שמושל בגאות ובשפל של ההרגלים.'},
{id:'plain',slot:'flag',name:'דגלון אדום',cost:0,desc:'מפרש פשוט ודגלון בולט.'},
{id:'spoons',slot:'flag',name:'כפות מוצלבות',cost:100,desc:'הדגל של צוות שאוכל טוב.'},
{id:'compass',slot:'flag',name:'מצפן זהב',cost:260,desc:'תמיד מצביע על המשימה הבאה.'},
{id:'drift',slot:'hull',name:'גוף מעץ סחף',cost:0,desc:'קרשים ישרים, מזופתים מחדש.'},
{id:'coralhull',slot:'hull',name:'גוף אלמוג',cost:120,desc:'נראה משלושה איים משם.'},
{id:'midnight',slot:'hull',name:'גוף חצות',cost:240,desc:'לסשנים מאוחרים של הסטודיו.'},
{id:'none',slot:'pet',name:'בלי חיית מחמד',cost:0,desc:'רק הקפטן והרוח.'},
{id:'crab',slot:'pet',name:'סרטן סיפון',cost:120,desc:'שומר על החטיפים. בדרך כלל.'},
{id:'parrot',slot:'pet',name:'ברווז עם משקפי מגן',cost:180,desc:'מצטרף ללמידה היומית.'},
{id:'second-wind',slot:'ability',name:'נשימה שנייה',cost:250,desc:'אימון גיבוי בבית מקבל XP מלא: 40 במקום 30.'},
{id:'iron-belly',slot:'ability',name:'בטן ברזל',cost:200,desc:'15 XP נוספים בכל יום שמגיעים בו ל־110 גרם חלבון.'},
{id:'tailwind',slot:'ability',name:'רוח גבית',cost:300,desc:'15 XP נוספים על כל בלוק סטודיו שמושלם.'}];
const TABS=[['supply','אספקה'],['hat','כובעים'],['flag','דגלים'],['hull','גוף הספינה'],['pet','חיות מחמד'],['ability','יכולות']];
const item=id=>ITEMS.find(i=>i.id===id);

const RANKS=['מתחיל במונקס','תצפיתן','נווט','אפסנאי','קצין ראשון','קפטן','קומודור','אדמירל','אגדת הימים'];
const BOSSES=[
{id:'snooze',name:'הדחיינות של ג׳ורג׳',line:'גר בכפתור הנודניק. חלש מול שעון מעורר של 7:00.',col:'#8a68c4'},
{id:'kraken',name:'עוגיית שחור־לבן',line:'שמונה זרועות, וכולן מושטות לחטיפים.',col:'#e0457b'},
{id:'doomscroll',name:'הטלוויזיה של קריימר',line:'גונב ערבים, החלקה אחרי החלקה.',col:'#3d6fd1'},
{id:'later',name:'קפה במונקס בלי שעון',line:'חותכים "אחר כך" אחד, ושניים צומחים במקומו.',col:'#2f9e6b'}];
const MS=[
{id:'workout',label:'אימונים, בחדר כושר או בבית',t:3},
{id:'protein',label:'ימים עם 110 גרם חלבון ומעלה',t:5},
{id:'water',label:'ימים עם 2.5 ליטר מים',t:5},
{id:'arabic',label:'ימי למידה',t:5},
{id:'studio',label:'בלוקים של הסטודיו',t:3},
{id:'family',label:'זמן משפחה שנשמר',t:2},
{id:'kids',label:'פעילויות סוף שבוע שבוצעו',t:1},
{id:'goal',label:'צעדים במסעות ארוכים',t:3}];
const KEYLS='voyage-gemini-key';
const DEFEAT_VIDS=['kraken'];
const DEF_CFG={aiConsent:false,deckAutoplay:true,model:'gemini-3.5-flash-lite',partner:'',mate:'אונקל ליאו',kids:'ילדים בגילאים שונים',place:'',goal:'ירידה בשומן תוך שמירה ובנייה של שריר, כושר כללי',equip:'חדר כושר מאובזר; בבית: משקל גוף וזוג משקולות יד'};
/* built-in workouts: used when no Gemini plan is saved for the day */
const WORKOUTS={
gymA:{title:'גוף מלא A',focus:'סקוואט, דחיקה, משיכה',warmup:['5 דק׳ אופניים או חתירה בקצב קל','הנפות רגליים וסיבובי ידיים, 10 מכל אחד','2 סטים קלים של התרגיל הראשון'],
 main:[{name:'סקוואט גובלט',sets:3,reps:'10',rest:'90 שנ׳'},{name:'לחיצת חזה במשקולות יד',sets:3,reps:'10',rest:'90 שנ׳'},{name:'פולי עליון',sets:3,reps:'12',rest:'75 שנ׳'},{name:'דדליפט רומני במשקולות יד',sets:3,reps:'10',rest:'90 שנ׳'},{name:'חתירה בכבל בישיבה',sets:3,reps:'12',rest:'75 שנ׳'},{name:'פלאנק',sets:3,reps:'40 שנ׳',rest:'45 שנ׳'}],
 finisher:'8 דק׳ הליכה בשיפוע על הליכון, בקצב מהיר',cooldown:'5 דק׳ מתיחות: אגן, חזה, ירך אחורית'},
gymB:{title:'גוף מלא B',focus:'ציר ירך, דחיקה, נשיאה',warmup:['5 דק׳ אופניים או חתירה בקצב קל','פתיחות אגן ומשיכות גומייה, 10 מכל אחד','2 סטים קלים של התרגיל הראשון'],
 main:[{name:'לחיצת רגליים',sets:3,reps:'12',rest:'90 שנ׳'},{name:'לחיצת חזה בשיפוע חיובי במשקולות',sets:3,reps:'10',rest:'90 שנ׳'},{name:'חתירה ביד אחת במשקולת',sets:3,reps:'10 לכל צד',rest:'60 שנ׳'},{name:'היפ ת׳ראסט',sets:3,reps:'12',rest:'75 שנ׳'},{name:'לחיצת כתפיים בישיבה במשקולות',sets:3,reps:'10',rest:'75 שנ׳'},{name:'הליכת חקלאי',sets:3,reps:'40 מ׳',rest:'60 שנ׳'}],
 finisher:'מכונת חתירה: 6 סבבים של 30 שנ׳ חזק ו־30 שנ׳ קל',cooldown:'5 דק׳ מתיחות: ארבע־ראשי, גב, כתפיים'},
friday:{title:'אימון שישי פשוט',focus:'גוף מלא בעצימות מתונה',solo:true,
 warmup:['5 דק׳ הליכה מהירה','סיבובי כתפיים ו־10 סקוואטים במשקל גוף'],
 main:[{name:'סקוואט',sets:3,reps:'10',rest:'60 שנ׳'},{name:'שכיבות סמיכה',sets:3,reps:'8–10',rest:'60 שנ׳'},{name:'חתירה ביד אחת במשקולת או בתיק',sets:3,reps:'10 לכל צד',rest:'60 שנ׳'},{name:'פלאנק',sets:3,reps:'25 שנ׳',rest:'45 שנ׳'}],
 finisher:'5 דק׳ הליכה קלה',cooldown:'3 דק׳ מתיחות קלות'},
home:{title:'גיבוי ביתי, 30 דק׳',focus:'מעגל במשקל גוף ובמשקולות',warmup:['3 דק׳ הליכה במקום וסיבובי ידיים'],
 main:[{name:'סקוואט (עם משקולות אם יש)',sets:3,reps:'12',rest:'בלי'},{name:'שכיבות סמיכה (אפשר על הברכיים)',sets:3,reps:'10',rest:'בלי'},{name:'גשר עכוז',sets:3,reps:'15',rest:'בלי'},{name:'מכרע אחורי',sets:3,reps:'10 לכל רגל',rest:'בלי'},{name:'חתירה במשקולת או בתיק גב',sets:3,reps:'12',rest:'בלי'},{name:'פלאנק',sets:3,reps:'30 שנ׳',rest:'60 שנ׳ אחרי כל סבב'}],
 finisher:'2 דק׳ קפיצות פיסוק או צעדים מהירים',cooldown:'3 דק׳ מתיחות'}};
/* short no-equipment workouts (10-15 minutes) */
const QUICK_WORKOUTS=[
{title:'אימון קצר A, 12 דק׳',focus:'גוף מלא בלי ציוד',warmup:['הליכה במקום וסיבובי ידיים, דקה','10 סקוואטים איטיים'],
 main:[{name:'סקוואט',sets:3,reps:'15',rest:'30 שנ׳'},{name:'שכיבות סמיכה (אפשר על הברכיים)',sets:3,reps:'8–12',rest:'30 שנ׳'},{name:'מכרע אחורי',sets:2,reps:'10 לכל רגל',rest:'30 שנ׳'},{name:'פלאנק',sets:3,reps:'30 שנ׳',rest:'30 שנ׳'}],
 finisher:'דקה של קפיצות פיסוק או צעדים מהירים במקום',cooldown:'2 דק׳ מתיחות: ירך, חזה, כתפיים'},
{title:'אימון קצר B, 10 דק׳',focus:'מעגל מהיר, גב ובטן',warmup:['דקה הליכה במקום','סיבובי אגן וכתפיים'],
 main:[{name:'גשר עכוז',sets:3,reps:'15',rest:'20 שנ׳'},{name:'שכיבות סמיכה בשיפוע (ידיים על ספה או שולחן)',sets:3,reps:'12',rest:'20 שנ׳'},{name:'סופרמן על הרצפה',sets:3,reps:'12',rest:'20 שנ׳'},{name:'הרמת ברכיים לבטן בשכיבה',sets:3,reps:'12',rest:'20 שנ׳'}],
 finisher:'סבב אחד של 40 שנ׳ ריצה קלה במקום',cooldown:'2 דק׳ מתיחות עדינות'},
{title:'אימון קצר C, 15 דק׳',focus:'רגליים וליבה, בקצב מתון',warmup:['2 דק׳ הליכה מהירה','10 סקוואטים וסיבובי ידיים'],
 main:[{name:'סקוואט קפיצי או סקוואט רגיל',sets:3,reps:'12',rest:'30 שנ׳'},{name:'מכרע צידי',sets:3,reps:'8 לכל צד',rest:'30 שנ׳'},{name:'שכיבות סמיכה',sets:3,reps:'לפי היכולת',rest:'30 שנ׳'},{name:'פלאנק צידי',sets:2,reps:'25 שנ׳ לכל צד',rest:'30 שנ׳'},{name:'הרמת עקבים בעמידה',sets:3,reps:'20',rest:'20 שנ׳'}],
 finisher:'2 דק׳ הליכה מהירה במקום',cooldown:'3 דק׳ מתיחות'}];
/* built-in weekend ideas for mixed ages */
const KID_IDEAS=[
{title:'פיקניק בפארק עם חיפוש אוצרות',where:'הפארק הגדול הקרוב',duration:'2–3 שעות',cost:'חינם',why:'הקטנים מחפשים צבעים וצורות, הגדולים פותרים חידות.',prep:['שמיכת פיקניק ואוכל','רשימה מודפסת של 10 דברים למצוא']},
{title:'ערב פיצה בהרכבה עצמית',where:'בבית',duration:'שעה וחצי',cost:'נמוך',why:'כל ילד מעצב פיצה משלו, וכולם אוכלים ביחד.',prep:['בצק או פיתות','רוטב, גבינה ו־5 תוספות']},
{title:'רכיבה משפחתית באופניים או בקורקינטים',where:'טיילת או שביל בפארק',duration:'1.5–2 שעות',cost:'חינם',why:'אוויר צח; הגדולים רוכבים קדימה והקטנים על קורקינטים.',prep:['קסדות','מים וחטיף']},
{title:'טורניר משחקי קופסה',where:'בבית',duration:'שעתיים',cost:'חינם',why:'משחקים קלים לקטנים ומשחקי אסטרטגיה לגדולים, ופרס קטן למנצח.',prep:['3 משחקים ברמות שונות','גביע מצחיק']},
{title:'בוקר בים עם תחרות ארמונות חול',where:'החוף הקרוב',duration:'3 שעות',cost:'חינם',why:'קבוצות של גדולים וקטנים ביחד, והשופטים בוחרים את הארמון הכי מצחיק.',prep:['דליים ואתים','קרם הגנה, כובעים, מים']},
{title:'טיול טבע וקולאז׳ עלים',where:'שביל או שטח ירוק קרוב',duration:'שעתיים',cost:'חינם',why:'אוספים בדרך ויוצרים בבית; מתאים לכל גיל.',prep:['שקית לאיסוף','דבק ונייר בבית']},
{title:'קמפינג בסלון',where:'בבית',duration:'ערב',cost:'חינם',why:'אוהל משמיכות, פנסים וסיפורים. מושלם לליל שישי.',prep:['שמיכות וכריות','פנסים וסיפור לספר']},
{title:'אפייה משותפת',where:'בבית',duration:'שעה וחצי',cost:'נמוך',why:'הגדולים מודדים, הקטנים מערבבים ומקשטים.',prep:['מתכון פשוט לעוגיות או עוגה','מצרכים שנקנו מראש']},
{title:'הפרחת עפיפונים',where:'שדה פתוח או החוף',duration:'שעתיים',cost:'נמוך',why:'בונים או קונים עפיפונים פשוטים, וכל אחד מקבל תור.',prep:['1–2 עפיפונים','חטיפים ומים']},
{title:'ביקור בספרייה או במוזיאון',where:'הספרייה המקומית או מוזיאון ילדים',duration:'2–3 שעות',cost:'חינם עד בינוני',why:'כל ילד בוחר דבר אחד להראות לאחרים אחר כך.',prep:['לבדוק שעות פתיחה','כרטיס ספרייה או כרטיסים']},
{title:'יום של מעשה טוב',where:'השכונה',duration:'שעה וחצי',cost:'חינם',why:'אוספים זבל בפארק או אופים לשכנים; הילדים בוחרים את המעשה.',prep:['כפפות ושקיות','תוכנית שסוכמה עם הילדים']},
{title:'מופע כישרונות משפחתי',where:'בבית',duration:'שעה וחצי',cost:'חינם',why:'שירים, בדיחות וקסמים, וגם ההורים מופיעים.',prep:['פינה שתהיה "במה"','טלפון לצילום']}];
const STORIES=[
'הפלגתי בלילה לאי הערפל ומצאתי בקבוק עם מפה ישנה. בפנים היו {g} מטבעות זהב, והבאתי אותם לקופה.',
'דייג זקן לימד אותי קשר ימי חדש. הוא אמר שגם הרגלים טובים נקשרים ככה: לולאה אחרי לולאה. {g} זהב בכיס.',
'ראיתי להקת דולפינים שקופצת כל בוקר באותה שעה בדיוק. נזכרתי בשגרה שלנו. על החוף חיכו {g} מטבעות.',
'פגשתי צב ים בן מאה. הוא אמר שהסוד הוא לא מהירות, אלא לא להפסיק לשחות. הוא נתן לי {g} זהב לדרך.',
'עגנתי ליד מגדלור שהשומר שלו מדליק אותו כל ערב כבר שלושים שנה. ככה בונים רצף. הבאתי {g} זהב.',
'הרוח סובבה אותי שלוש פעמים, אבל המצפן החזיר אותי הביתה. בתיבה צפה מצאתי {g} מטבעות.',
'בשוק של הנמל החלפתי תבלינים ב־{g} מטבעות זהב. היומן של אתמול נתן לי השראה למיקוח.',
'בלילה ספרתי כוכבים על הסיפון והגעתי למספר הימים של המסע שלנו. בבוקר מצאתי {g} מטבעות על החבלים.',
'ילדים על החוף בנו ארמון חול ענק ושאלו אם הקפטן יבוא בשבת. אמרתי שכן. הם הפקידו אצלי {g} זהב.',
'צללתי עד שונית האלמוגים. אלמוג גדל מילימטר בשנה, ובכל זאת בונה איים שלמים. {g} זהב בשקית.',
'פגשתי את האנשים של הטלוויזיה של קריימר. הם נראו עייפים. סיפרתי להם שאצלנו הולכים לישון בזמן. {g} זהב בכיס.',
'מצאתי דף מיומן של קפטן אחר: "היום עשיתי מה שאמרתי שאעשה." תליתי אותו ליד ההגה, ועוד {g} זהב.'];
/* built-in estimator: [pattern, name, kcal/100g, protein/100g, grams in one unit, unit name]. Approximate values for common Israeli foods. */
const FOODS=[
[/חמאת בוטנים/,'חמאת בוטנים',590,25,16,'כף'],[/שייק חלבון|אבקת חלבון|סקופ/,'שייק חלבון',400,80,30,'סקופ'],[/מעדן חלבון|\bפרו\b|\bgo\b/i,'מעדן חלבון',75,10,200,'גביע'],
[/יוגורט יווני/,'יוגורט יווני',60,10,200,'גביע'],[/יוגורט/,'יוגורט',65,4,200,'גביע'],[/קוטג/,'קוטג׳ 5%',95,11,250,'גביע'],
[/גבינה צהובה/,'גבינה צהובה',330,26,20,'פרוסה'],[/גבינה/,'גבינה לבנה',95,9,30,'כף'],[/חביתה/,'חביתה',190,13,110,'חביתה'],[/ביצ/,'ביצה',143,12.6,50,'ביצה'],
[/חזה עוף/,'חזה עוף',165,31,150,'מנה'],[/שניצל/,'שניצל',260,18,150,'שניצל'],[/שווארמה/,'שווארמה',250,18,250,'מנה'],[/פרגית|ירכ|עוף/,'עוף',210,26,150,'מנה'],
[/טונה/,'טונה במים',116,26,110,'קופסה'],[/סלמון/,'סלמון',208,22,150,'מנה'],[/(^|\s)דג/,'דג',120,22,150,'מנה'],[/המבורגר|קציצ/,'קציצת בשר',250,20,120,'קציצה'],
[/סטייק|אנטריקוט|בשר/,'בשר בקר',250,26,200,'מנה'],[/טופו/,'טופו',145,15,100,'מנה'],[/(קפה|הפוך|קפוצ'ינו|נס)(\s*ב?חלב)?/,'קפה עם חלב',40,2,100,'כוס'],[/חלב(?!ון)/,'חלב 3%',60,3.3,240,'כוס'],
[/לחמני/,'לחמניה',270,9,70,'לחמניה'],[/פית/,'פיתה',260,9,80,'פיתה'],[/לחם|פרוס/,'לחם',250,9,30,'פרוסה'],
[/אורז/,'אורז מבושל',130,2.7,160,'כוס'],[/פסטה|ספגטי|מקרוני/,'פסטה מבושלת',157,5.8,140,'כוס'],[/פתיתים/,'פתיתים',150,5,140,'כוס'],[/קינואה/,'קינואה',120,4.4,150,'כוס'],
[/צ'יפס|ציפס|צ׳יפס/,'צ׳יפס',312,3.4,150,'מנה'],[/תפוח אדמה|תפוחי אדמה|תפו"א/,'תפוח אדמה',77,2,150,'יחידה'],[/בטט/,'בטטה',86,1.6,200,'יחידה'],
[/עדשים/,'עדשים',116,9,200,'כוס'],[/שעועית|חומוס גרגירים/,'קטניות מבושלות',120,8,150,'כוס'],[/מרק/,'מרק',50,3,300,'קערה'],
[/חומוס/,'חומוס',250,8,30,'כף'],[/טחינה/,'טחינה מוכנה',290,8,20,'כף'],[/פלאפל/,'פלאפל',330,13,17,'כדור'],
[/סלט|ירקות/,'סלט ירקות',30,1,250,'צלחת'],[/מלפפון/,'מלפפון',15,.7,100,'יחידה'],[/עגבני/,'עגבנייה',18,.9,120,'יחידה'],
[/תפוח(?!\s*אדמה)|תפוחים/,'תפוח',52,.3,180,'יחידה'],[/בננ/,'בננה',89,1.1,120,'יחידה'],[/תמר/,'תמר',277,1.8,24,'יחידה'],[/תפוז/,'תפוז',47,.9,150,'יחידה'],[/ענבים/,'ענבים',69,.7,150,'כוס'],[/אבוקדו/,'אבוקדו',160,2,150,'יחידה'],
[/שקדים|אגוז|קשיו|בוטנים|פיסטוק/,'אגוזים',600,20,30,'חופן'],[/שמן/,'שמן',884,0,14,'כף'],[/שיבולת שועל|קוואקר|דייס/,'שיבולת שועל',380,13,40,'מנה'],[/גרנולה/,'גרנולה',470,10,50,'מנה'],
[/עוגיי|עוגיות/,'עוגייה',480,6,15,'עוגייה'],[/עוג/,'עוגה',380,5,80,'פרוסה'],[/שוקולד/,'שוקולד',540,7,20,'קוביות'],
[/במבה/,'במבה',540,15,25,'שקית'],[/ביסלי/,'ביסלי',480,9,35,'שקית'],[/פיצה/,'פיצה',266,11,110,'משולש'],[/סושי/,'סושי',150,5,30,'יחידה'],
[/בירה/,'בירה',43,.5,330,'בקבוק'],[/יין/,'יין',83,0,150,'כוס'],[/דבש/,'דבש',304,0,21,'כף'],[/סוכר/,'סוכר',400,0,4,'כפית']];
const NUMW={'חצי':.5,'רבע':.25,'אחד':1,'אחת':1,'שתי':2,'שתיים':2,'שני':2,'שניים':2,'זוג':2,'שלוש':3,'שלושה':3,'ארבע':4,'ארבעה':4,'חמש':5,'חמישה':5,'שש':6,'שישה':6};
function localFood(text){const out=[];text=text.replace(/(\d),(?=\d)/g,'$1.').replace(/(קפה|הפוך|קפוצ'ינו|נס|תה)\s+עם\s+(קצת\s+)?חלב/g,'$1 בחלב');
  for(let seg of text.split(/\n|,|،|;|\+| עם | ועוד |\sו(?=\d|חצי|כוס|כף|כפית|פרוס|קערה|צלחת|פית|ביצ)/)){seg=seg.trim();if(!seg)continue;
    let num=null;const m=seg.match(/(\d+(?:[.,]\d+)?)/);if(m)num=parseFloat(m[1].replace(',','.'));else{for(const w in NUMW)if(new RegExp('(^|\\s)'+w+'(\\s|$)').test(seg)){num=NUMW[w];break}}
    if(/וחצי/.test(seg))num=(num||1)+.5;
    let rest=seg,first=true,hit=false;
    for(const [re,name,k100,p100,ug,un] of FOODS){if(!re.test(rest))continue;hit=true;rest=rest.replace(re,' ');
      const n=first?(num??1):1;let g;
      if(first&&/ק"ג|ק״ג|קילו/.test(seg))g=n*1000;
      else if(first&&num!=null&&/גרם|גר'|גר׳|\dג(\s|$)|מ"ל|מ״ל|(^|\s)מל(\s|$)/.test(seg))g=num;
      else if(first&&/כפית|כפיות/.test(seg))g=n*(un==='כפית'?ug:5);
      else if(first&&/כף|כפות/.test(seg))g=n*(un==='כף'?ug:15);
      else if(first&&/כוס|כוסות/.test(seg))g=n*(un==='כוס'?ug:200);
      else if(first&&/חופן/.test(seg))g=n*30;
      else if(first&&/קערה/.test(seg))g=n*300;
      else if(first&&/צלחת/.test(seg))g=n*250;
      else g=n*ug;
      out.push({n:first?seg.slice(0,80):name,q:`${Math.round(g)} גרם בערך`,k:Math.round(g*k100/100),p:Math.round(g*p100/100),src:'local'});first=false}
    if(!hit)out.push({n:seg.slice(0,80),q:'',k:0,p:0,src:'unknown'})}
  return out}
async function estimateFood(text){
  const prompt=`Estimate calories and protein for this food log, written in Hebrew free text by an Israeli adult. It may describe one meal or several.
Food log: <<<${text}>>>
Split it into separate items. Use typical Israeli products and portion sizes. If an amount is missing, assume a typical portion and state the assumed amount. Count cooking oil or sauces only if mentioned or clearly implied (e.g. fried schnitzel). Be realistic, not optimistic.
Return JSON only: {"items":[{"name":"short Hebrew name","amount":"Hebrew amount, e.g. 2 יחידות / 150 גרם","kcal":0,"protein":0}]}`;
  const r=await gemini(prompt,.2),items=(Array.isArray(r?.items)?r.items:Array.isArray(r)?r:[]).map(i=>({n:str(i?.name,80),q:str(i?.amount,40),k:Math.max(0,Math.round(+i?.kcal||0)),p:Math.max(0,Math.round(+i?.protein||0)),src:'gemini'})).filter(i=>i.n);
  if(!items.length)throw new Error('empty');return items}
let editFood=null;

let S=fresh(), DD={}, viewDate=new Date(), mode=minsNow()>=17*60?'debrief':'brief', tab='supply', pendingBuy=null, pendingReset=false;
let busy={}, msgs={}, importData=null, shuffleN=0;
let anchors=[], routeEl=null, wakeEl=null, shipEl=null, routeLen=0, shipSc=.5, shipFrac=0, tween=null;

function fresh(){return{v:3,crew:newCrew(),voyage:normVoyage(),owned:{},eq:{hat:'tricorn',flag:'plain',hull:'drift',pet:'none'},set:{conflict:'asis'},cfg:{...DEF_CFG},sugg:{},learn:{},seen:{},anchorsBought:0,anchorUsed:{},read:{},goals:[]}}
const str=(x,n)=>String(x??'').slice(0,n);
const arr=(x,n,m)=>Array.isArray(x)?x.slice(0,n).map(s=>str(s,m)).filter(Boolean):[];
function normPlan(p){if(!p||typeof p!=='object')return null;
  const main=Array.isArray(p.main)?p.main.slice(0,9).map(e=>({name:str(e?.name,80),sets:str(e?.sets,12),reps:str(e?.reps,80),rest:str(e?.rest,30),note:str(e?.note,140)})).filter(e=>e.name):[];
  if(!main.length)return null;
  return{title:str(p.title,60)||'Workout',focus:str(p.focus,80),warmup:arr(p.warmup,6,140),main,finisher:str(p.finisher,160),cooldown:str(p.cooldown,160),src:p.src==='gemini'?'gemini':'library',...(p.solo===true?{solo:true}:{})}}
function normIdea(i){if(!i||typeof i!=='object'||!i.title)return null;return{title:str(i.title,80),where:str(i.where,80),duration:str(i.duration,40),cost:str(i.cost,30),why:str(i.why,220),prep:arr(i.prep,5,100),src:i.src==='gemini'?'gemini':'library'}}
function completedHistory(g){return g.milestones.map(m=>({...m,bonusEligible:m.bonusEligible!==false&&m.tasks.length>0&&m.tasks.every(t=>t.done),tasks:m.tasks.filter(t=>t.done)})).filter(m=>m.tasks.length)}
function normProfile(v){const f=fresh();v=v||{};const sugg={};
  for(const w in (v.sugg||{}))if(isDate(w)&&Array.isArray(v.sugg[w]))sugg[w]=v.sugg[w].map(normIdea).filter(Boolean).slice(0,6);
  const cfg={...DEF_CFG};for(const k in DEF_CFG)if(typeof v.cfg?.[k]==='string')cfg[k]=v.cfg[k].slice(0,200);
  const dates=o=>{const r={};for(const w in (o||{}))if(isDate(w))r[w]=true;return r};
  const owned={};for(const i of ITEMS)if(i.cost>0&&i.slot!=='supply'&&isDate(v.owned?.[i.id]))owned[i.id]=v.owned[i.id];
  const eq={...f.eq};for(const slot in eq){const i=item(v.eq?.[slot]);if(i&&i.slot===slot&&(i.cost===0||owned[i.id]))eq[slot]=i.id}
  cfg.aiConsent=v.cfg?.aiConsent===true;
  cfg.deckAutoplay=v.cfg?.deckAutoplay!==false;
  return{v:3,crew:normalizeCrew(v.crew),voyage:normVoyage(v.voyage),owned,eq,set:{conflict:['asis','early','late'].includes(v.set?.conflict)?v.set.conflict:'asis'},cfg,sugg,learn:normLearn(v.learn),seen:dates(v.seen),anchorsBought:Math.max(0,Math.min(999,parseInt(v.anchorsBought)||0)),anchorUsed:dates(v.anchorUsed),read:dates(v.read),goals:Array.isArray(v.goals)?v.goals.map(normGoal).filter(Boolean):[]}}
function normDay(v){v=v||{};const acts=Array.isArray(v.acts)?v.acts.map(a=>{const i=normIdea(a);return i&&{...i,status:['planned','done','skipped'].includes(a.status)?a.status:'planned'}}).filter(Boolean):[];
  const done={};for(const id of ['arabic','quote','workout','work','studio','family'])if(v.done?.[id])done[id]=id==='workout'&&v.done[id]==='home'?'home':true;
  const refl={};for(const k of ['win','lesson','next'])refl[k]=str(v.refl?.[k],140);
  const goldMissions=Array.isArray(v.goldMissions)?GOLD_MISSIONS.filter(id=>v.goldMissions.includes(id)):[];
  const entry={done,goldMissions,teamStrikes:bounded(v.teamStrikes,2),food:Array.isArray(v.food)?v.food.filter(f=>f&&typeof f==='object').map(f=>({n:str(f.n,80)||'מזון',q:str(f.q,40),k:bounded(f.k,5000),p:bounded(f.p,400),src:['gemini','local','unknown','manual'].includes(f.src)?f.src:'manual'})):[],water:bounded(v.water,20000),refl,closed:!!v.closed,rest:v.rest===true,plan:normPlan(v.plan),acts,study:normStudy(v.study),steps:bounded(v.steps,100000),walks:normWalks(v.walks)};
  const reached=nutritionRanges(entry);
  entry.nutritionCelebrated=Object.fromEntries(Object.keys(reached).map(key=>
    [key,reached[key]||v.nutritionCelebrated?.[key]===true]));
  return entry;
}

const day=k=>DD[k]||(DD[k]=normDay());
const has=(id,k)=>!!S.owned[id]&&S.owned[id]<=k;
const owns=id=>(item(id)?.cost===0)||!!S.owned[id];

function blocksFor(d){
  const w=d.getDay(),mode=S.set.conflict,train=w===0||w===2,early=train&&mode==='early',wknd=w>=5,B=[];
  const m0=early?390:wknd?480:420;
  B.push({id:'arabic',t0:m0,t1:m0+20,title:'למידה שבועית',sub:'10–15 דקות: קוראים את כרטיס השבוע ומיישמים צעד אחד',kind:'mind',xp:20});
  B.push({id:'quote',t0:m0+20,t1:m0+30,title:'ציטוט הבוקר',sub:'לקרוא ולכתוב שורה אחת: איך זה רלוונטי להיום',kind:'mind',xp:10});
  if(train)B.push({id:'workout',t0:early?420:480,t1:early?480:540,title:'אימון בחדר כושר',sub:'גיבוי: 30 דקות בבית',kind:'body',xp:40,alt:['חדר כושר','בבית']});
  if(w===5)B.push({id:'workout',t0:600,t1:660,title:'אימון שישי',sub:'אימון גוף מלא פשוט או גיבוי של 30 דקות בבית',kind:'body',xp:40,alt:['אימון רגיל','בבית']});
  if(w<=4)B.push({id:'work',t0:train&&mode==='late'?540:480,t1:1080,title:'שעות עבודה',sub:'פוקוס: בלי משימות סטודיו בשעות האלה',kind:'work',xp:30,unlock:1020,protect:true});
  if(w===1||w===3||w===4)B.push({id:'studio',t0:1140,t1:1230,title:'פיתוח עסקי לסטודיו',sub:'תוצאה מוחשית אחת: ליד, הצעה או פוסט',kind:'studio',xp:50});
  if(w===5)B.push({id:'family',t0:960,t1:1260,title:'זמן משפחה',sub:'בלוק בעדיפות, הטלפון בצד',kind:'family',xp:50,unlock:960,protect:true});
  if(w===6)B.push({id:'family',t0:600,t1:1200,title:'יום משפחה',sub:'עדיפות: בלי עבודה ובלי סטודיו',kind:'family',xp:50,unlock:600,protect:true});
  return B.sort((a,b)=>a.t0-b.t0);
}
function conflicts(B){const c=[];for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];if(a.t0<b.t1&&b.t0<a.t1)c.push([a,b])}return c}
function nut(d){return{k:d.food.reduce((a,f)=>a+f.k,0),p:d.food.reduce((a,f)=>a+f.p,0),w:d.water}}
function goals(d){const n=nut(d);return{n,k:n.k>=T.kMin&&n.k<=T.kMax,p:n.p>=T.pMin,w:n.w>=T.w}}
function nutritionRanges(entry){
  const {n,k,p,w}=goals(entry);
  return {calories:k,protein:p&&n.p<=T.pMax,water:w};
}
function recordNutritionMilestones(entry){
  const ranges=nutritionRanges(entry);
  const first=Object.keys(ranges).filter(key=>ranges[key]&&!entry.nutritionCelebrated[key]);
  for(const key of first)entry.nutritionCelebrated[key]=true;
  return first;
}
function blockXP(b,v,k){if(b.id==='workout')return v==='home'&&!has('second-wind',k)?30:40;if(b.id==='studio')return 50+(has('tailwind',k)?15:0);return b.xp}
function dayXP(k){const d=DD[k];if(!d||k>keyOf(new Date()))return 0;let x=0;for(const b of blocksFor(parse(k))){const v=d.done[b.id];if(v)x+=blockXP(b,v,k)}
  const g=goals(d);if(d.food.some(f=>f.src!=='unknown'&&(f.k>0||f.p>0)))x+=10;if(g.k)x+=40;if(g.p)x+=40+(has('iron-belly',k)?15:0);if(g.w)x+=30;if(g.k&&g.p&&g.w)x+=30;if(d.closed)x+=20;x+=studyXP(d.study);x+=40*d.acts.filter(a=>a.status==='done').length;x+=ledger().xp[k]||0;return x}
const GOLD_MISSIONS=['workout','studio','family'];
const TEAM_DAMAGE=8, TEAM_COST=2;
function teamChargeCount(date){
  const entry=DD[keyOf(date)];
  return entry?Math.floor(blocksFor(date).filter(block=>entry.done[block.id]).length/TEAM_COST):0;
}
function battlePhaseFor(hp){return hp<=33?2:hp<=66?1:0}
function weekStats(ws){const c={workout:0,protein:0,water:0,arabic:0,studio:0,family:0,kids:0,goal:0};let done=0,total=0,strikes=0;const per=[],today=keyOf(new Date());
  for(let i=0;i<7;i++){const dt=addDays(ws,i),k=keyOf(dt),d=DD[k],B=blocksFor(dt);let dn=0;
    if(d&&k<=today){const g=goals(d);for(const b of B)if(d.done[b.id]){dn++;if(c[b.id]!=null)c[b.id]++}
      strikes+=Math.min(d.teamStrikes||0,Math.floor(dn/TEAM_COST));
      dn+=(g.k?1:0)+(g.p?1:0)+(g.w?1:0);if(g.p)c.protein++;if(g.w)c.water++;c.kids+=d.acts.filter(a=>a.status==='done').length;c.goal+=ledger().cnt[k]||0}
    per.push({k,dt,dn,tot:B.length+3});done+=dn;total+=B.length+3}
  const frac=MS.reduce((a,m)=>a+Math.min(1,c[m.id]/m.t),0)/MS.length;
  const hp=frac>=.999?0:Math.max(0,Math.round((100-frac*100-strikes*TEAM_DAMAGE)*10)/10);
  return{c,frac,hp,beaten:hp===0,per,done,total}}
function totals(){let xp=0,bossGold=0,adv=0;const weeks=new Set(),today=keyOf(new Date());for(const k in DD){const d=DD[k];xp+=dayXP(k);if(k<=today){if(d.closed)adv+=advGold(k);adv+=5*(d.goldMissions||[]).filter(id=>d.done[id]).length}weeks.add(keyOf(weekStart(parse(k))))}
  for(const w of weeks){const ws=parse(w);if(weekStats(ws).beaten){const [points,gold]=bossReward(weekHull(ws));xp+=points;bossGold+=gold}}
  const spent=Object.keys(S.owned).reduce((a,id)=>a+(item(id)?.cost||0),0)+S.anchorsBought*60;xp+=treasureXP(today);const balance=Math.floor(xp/2)+bossGold+adv-spent;return{xp,gold:Math.max(0,balance),debt:Math.max(0,-balance)}}
/* ---------- long voyages: strategic goals -> milestones -> steps ---------- */
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const isDate=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&keyOf(parse(x))===x;
const safeId=x=>/^[a-zA-Z0-9_-]{1,64}$/.test(String(x||''))?String(x):uid();
const bounded=(x,max)=>Number.isFinite(+x)?Math.max(0,Math.min(max,Math.round(+x))):0;
function normGoal(g){if(!g||typeof g!=='object'||!g.title)return null;
  const ms=(Array.isArray(g.milestones)?g.milestones:[]).map(m=>({id:safeId(m?.id),bonusEligible:m?.bonusEligible!==false,title:str(m?.title,100)||'אבן דרך',tasks:(Array.isArray(m?.tasks)?m.tasks:[]).map(t=>({id:safeId(t?.id),title:str(typeof t==='string'?t:t?.title,140),done:isDate(t?.done)?t.done:null,day:isDate(t?.day)?t.day:null})).filter(t=>t.title)}));
  return{id:safeId(g.id),title:str(g.title,100),why:str(g.why,200),due:isDate(g.due)?g.due:null,created:isDate(g.created)?g.created:keyOf(new Date()),src:g.src==='gemini'?'gemini':'template',milestones:ms}}
/* XP ledger: step +25 on the day it is done, milestone +75 and voyage +300 on the day the last step closes */
let LEDGER=null;
function ledger(){if(LEDGER)return LEDGER;const xp={},cnt={},add=(k,n)=>{if(k)xp[k]=(xp[k]||0)+n};
  for(const g of S.goals){let gEnd='',gAll=true,gAny=false;
    for(const m of g.milestones){let mEnd='',mAll=m.tasks.length>0;if(!m.tasks.length)gAll=false;
      for(const t of m.tasks){gAny=true;if(t.done&&t.done<=keyOf(new Date())){add(t.done,25);cnt[t.done]=(cnt[t.done]||0)+1;if(t.done>mEnd)mEnd=t.done}else{mAll=false;gAll=false}}
      if(mAll&&m.bonusEligible!==false)add(mEnd,75);if(mEnd>gEnd)gEnd=mEnd}
    if(gAny&&gAll)add(gEnd,300)}
  return LEDGER={xp,cnt}}
const allTasks=g=>g.milestones.flatMap(m=>m.tasks.map(t=>({g,m,t})));
const nextTask=g=>allTasks(g).find(x=>!x.t.done)||null;
function findTask(gid,tid){const g=S.goals.find(x=>x.id===gid);if(!g)return null;for(const m of g.milestones){const t=m.tasks.find(x=>x.id===tid);if(t)return{g,m,t}}return null}
const TPL_BUSINESS=[
 ['בחירת כיוון',['לרשום 10 רעיונות שמבוססים על כישורים וידע שכבר יש לך','לדרג את הרעיונות לפי ביקוש, השקעה נדרשת וזמן עד הכנסה ראשונה','לבדוק 3 מתחרים לכל אחד משלושת הרעיונות המובילים','לנסח הצעת ערך במשפט אחד לרעיון שנבחר']],
 ['אימות לפני בנייה',['לשוחח עם 5 לקוחות פוטנציאליים על הבעיה שהרעיון פותר','להעלות דף נחיתה פשוט עם הרשמה או הזמנה מראש','לקבוע קריטריון הצלחה: למשל 20 נרשמים או 3 הזמנות מראש','להחליט: ממשיכים, משנים כיוון או עוצרים']],
 ['גרסה ראשונה',['להגדיר את המוצר המינימלי שאפשר למכור','לבנות את הגרסה הראשונה','לקבוע מחיר ולחבר אמצעי תשלום','לבדוק מול רו״ח: עוסק פטור או עוסק מורשה, ודיווח למס הכנסה']],
 ['השקה ולקוחות ראשונים',['להשיק לרשת הקרובה ולמי שנרשם בדף הנחיתה','להשיג 10 לקוחות ראשונים','לאסוף משוב מכל לקוח ולתקן את 3 הדברים הבולטים']],
 ['אוטומציה: מה שהופך את זה לפסיבי',['לתעד כל תהליך שחוזר על עצמו','להפוך את המכירה והמסירה לאוטומטיות','לבנות ערוץ שיווק אחד שעובד בלי מעורבות יומית','למדוד כל חודש: הכנסה מול שעות עבודה']]];
const TPL_GENERIC=[
 ['הגדרת הצלחה',['לכתוב איך נראית הצלחה, במספרים','לקבוע תאריך יעד ריאלי','לזהות את המכשול הגדול ביותר']],
 ['מחקר ותכנון',['ללמוד מ־3 אנשים או מקורות שכבר עשו את זה','לפרק את הדרך ל־3–5 שלבים']],
 ['צעד ראשון קטן',['לבצע צעד אחד של פחות משעה','לסכם מה למדת מהצעד הראשון']],
 ['ביצוע',['לקבוע בלוק שבועי קבוע למטרה','להשלים את השלב הראשון בתוכנית']],
 ['מדידה ושיפור',['לבדוק התקדמות מול היעד','להחליט מה משנים בשבועיים הקרובים']]];
function tplFor(title){return /עסק|הכנס|מכיר|לקוח|מוצר|business|income/i.test(title)?TPL_BUSINESS:TPL_GENERIC}
const fromTpl=t=>t.map(([title,tasks])=>({id:uid(),title,tasks:tasks.map(x=>({id:uid(),title:x,done:null,day:null}))}));
async function askGoal(gid){if(busy['g'+gid])return;const epoch=aiEpoch;const g=S.goals.find(x=>x.id===gid);if(!g)return;
  const prompt=`You are a pragmatic strategy coach. Break this personal goal into a concrete plan.
Goal: ${g.title}
Why it matters: ${g.why||'not given'}
Target date: ${g.due||'not set'}
Constraints: the person works Sun-Thu 08:00-18:00, has dedicated "Studio" business blocks Mon/Wed/Thu 19:00-20:30, and keeps Friday afternoon and Saturday for family. Each step must fit one 90-minute block or less and start with a verb.
If the goal is a business or income goal, put customer validation before building, and end with automation.
Write every text value in natural Israeli Hebrew, gender-neutral (use infinitives, e.g. "לבדוק", "לכתוב").
Return JSON only: {"milestones":[{"title":"","tasks":["step","step"]}]} with 4 to 6 milestones and 3 to 5 steps each.`;
  busy['g'+gid]=true;msgs['g'+gid]=null;renderGoals();
  try{const r=await gemini(prompt),ms=(Array.isArray(r?.milestones)?r.milestones.slice(0,6):[]).map(m=>({title:m?.title,tasks:(Array.isArray(m?.tasks)?m.tasks.slice(0,5):[]).map(t=>({title:typeof t==='string'?t:t?.title}))}));
    const ng=normGoal({...g,milestones:ms});if(!ng||!ng.milestones.some(m=>m.tasks.length))throw new Error('הפירוק מ־Gemini הגיע ריק. כדאי לנסות שוב.');
    const kept=completedHistory(g);
    g.milestones=[...kept,...ng.milestones];g.src='gemini';save();msgs['g'+gid]={t:'הפירוק החדש נשמר. צעדים שכבר בוצעו נשארו במקומם.'}}
  catch(e){if(e.name!=='AbortError')msgs['g'+gid]={t:e.message,err:1}}finally{if(epoch===aiEpoch){busy['g'+gid]=false;render()}}}
function goalRows(k){const tk=keyOf(new Date());let h='';
  for(const g of S.goals)for(const m of g.milestones)for(const t of m.tasks){if(t.day!==k&&t.done!==k)continue;if(t.day!==k&&!t.day)continue;
    const fut=k>tk,act=t.done?`<span class="got">${ic('check')}בוצע <span class="num">+25</span></span><button class="mini ghost" data-act="gtask" data-g="${g.id}" data-t="${t.id}" data-k="${k}">ביטול</button>`:fut?`<span class="lock">${ic('lock')}נפתח ביום עצמו</span>`:`<button class="mini" data-act="gtask" data-g="${g.id}" data-t="${t.id}" data-k="${k}">סימון כבוצע <span class="xp">+25</span></button>`;
    h+=`<li class="q k-goal${t.done?' is-done':''}"><div class="qt"><span>צעד</span><small>במסע</small></div><div class="qh"><img class="qi" src="assets/img/icon-studio.webp" alt=""><div><div class="qn">${esc(t.title)}</div><div class="qs">${esc(g.title)}: ${esc(m.title)}</div></div></div><div class="qa">${act}</div></li>`}
  return h}
function renderGoals(){const tk=keyOf(new Date()),el=$('#goals');
  const head=`<div class="hd"><div><h2>מסעות ארוכים</h2><div class="sub">מטרות אסטרטגיות שמתפרקות לאבני דרך ולצעדים. צעד שווה <bdi>25 XP</bdi>, אבן דרך <bdi>75 XP</bdi>, ומסע שלם <bdi>300 XP</bdi>.</div></div></div>`;
  const form=`${S.goals.length?'<h3 class="wk-h">מסע חדש</h3>':''}<form class="gform" id="goalForm"><label for="g-title">מטרה<input id="g-title" required maxlength="100" placeholder="למשל לפתוח עסק קטן להכנסה פסיבית"></label><label for="g-why">למה זה חשוב<input id="g-why" maxlength="200" placeholder="מה ישתנה כשזה יקרה"></label><label for="g-due">תאריך יעד<input id="g-due" type="date"></label>
<div class="row-btns"><button class="btn" type="submit" data-v="ai">יצירה ופירוק עם Gemini</button><button class="btn soft" type="submit" data-v="tpl">יצירה עם תבנית מובנית</button></div></form>
${S.goals.length?'':`<div class="qchips"><button data-act="gex">לפתוח עסק קטן להכנסה פסיבית</button></div>`}`;
  const goalHTML=g=>{const all=allTasks(g),done=all.filter(x=>x.t.done).length,pct=all.length?Math.round(done/all.length*100):0,nx=nextTask(g),complete=all.length&&!nx;
    const msHTML=g.milestones.map((m,mi)=>{const md=m.tasks.filter(t=>t.done).length,mdone=m.tasks.length&&md===m.tasks.length,cur=nx&&nx.m.id===m.id;
      return `<details class="mile${mdone?' done':''}"${cur?' open':''}><summary><span>${esc(m.title)}</span><span>${md}/${m.tasks.length}</span></summary><ul class="gtasks">${m.tasks.map(t=>`<li class="${t.done?'done':''}"><button class="chk" aria-pressed="${!!t.done}" aria-label="${t.done?'ביטול סימון':'סימון כבוצע'}: ${esc(t.title)}" data-act="gtask" data-g="${g.id}" data-t="${t.id}">${t.done?ic('check'):''}</button><span class="tt">${esc(t.title)}</span>${t.day&&!t.done?`<span class="dchip">${t.day===tk?'משובץ להיום':'משובץ ל־'+dm(parse(t.day))}</span>`:''}</li>`).join('')}</ul>
<form class="gadd" data-g="${g.id}" data-m="${m.id}"><input maxlength="140" placeholder="להוסיף צעד לאבן הדרך הזו" aria-label="צעד חדש ב${esc(m.title)}"><button class="btn soft small" type="submit">${ic('plus')}הוספה</button></form></details>`}).join('');
    return `<article class="goal${complete?' complete':''}"><div class="ghead"><div><h3>${esc(g.title)}</h3>${g.why?`<div class="gwhy">${esc(g.why)}</div>`:''}<div class="gmeta">${g.due?`<span>יעד: ${dm(parse(g.due))}.${parse(g.due).getFullYear()}</span>`:''}<span>${g.milestones.length} אבני דרך</span><span>${g.src==='gemini'?'פירוק של Gemini':'תבנית מובנית'}</span></div></div>
<div class="row-btns" style="margin-top:0"><button class="btn sea small" data-act="gai" data-g="${g.id}" ${busy['g'+g.id]?'disabled':''}>${busy['g'+g.id]?'שואל את Gemini…':'פירוק מחדש עם Gemini'}</button><button class="btn soft small" data-act="gdel" data-g="${g.id}">${pendingGoalDel===g.id?'לחיצה נוספת תמחק':'מחיקה'}</button></div></div>
<div class="gprog"><div class="track"><i style="width:${pct}%"></i></div><span class="num">${done} מתוך ${all.length} צעדים</span></div>
${msgs['g'+g.id]?`<div class="msg${msgs['g'+g.id].err?' err':''}">${esc(msgs['g'+g.id].t)}</div>`:''}
${complete?`<div class="next"><b>המסע הושלם. <bdi>+300 XP</bdi></b></div>`:nx?`<div class="next"><div><span class="lbl">הצעד הבא</span><b>${esc(nx.t.title)}</b></div><div class="qa">${nx.t.day===tk?'<span class="dchip">משובץ להיום</span>':`<button class="mini alt" data-act="gsched" data-g="${g.id}" data-t="${nx.t.id}">שיבוץ להיום</button>`}<button class="mini" data-act="gtask" data-g="${g.id}" data-t="${nx.t.id}">סימון כבוצע <span class="xp">+25</span></button></div></div>`:''}
${msHTML}</article>`};
  el.innerHTML=head+S.goals.map(goalHTML).join('')+form;
}
let pendingGoalDel=null;
const advGold=k=>Math.max(3,Math.min(15,Math.floor(dayXP(k)/20)));
const anchorInv=()=>Math.max(0,S.anchorsBought-Object.keys(S.anchorUsed).length);
function firstDay(){let f=null;for(const k in DD)if(!f||k<f)f=k;return f}
/* storm damage: every scheduled quest missed on a past day costs 6 hull, every closed log repairs 10; anchored days are spared */
function weekHull(ws){const tk=keyOf(new Date()),f=firstDay();if(!f)return 100;let missed=0,closed=0;
  for(let i=0;i<7;i++){const dt=addDays(ws,i),k=keyOf(dt);if(k>=tk||k<f||S.anchorUsed[k]||DD[k]?.rest)continue;const d=DD[k];
    missed+=blocksFor(dt).filter(b=>!d?.done[b.id]).length;if(d?.closed)closed++}
  return Math.max(0,Math.min(100,100-6*missed+10*closed))}
/* anchors are dropped automatically on unclosed past days that follow the last closed day */
function applyAnchors(){const tk=keyOf(new Date());let d=addDays(new Date(),-1),last=null;
  for(let i=0;i<90;i++){const k=keyOf(d);if(DD[k]?.closed){last=d;break}d=addDays(d,-1)}
  if(!last)return;let changed=false;
  for(let x=addDays(last,1);keyOf(x)<tk;x=addDays(x,1)){const k=keyOf(x);if(DD[k]?.closed||DD[k]?.rest||S.anchorUsed[k])continue;if(anchorInv()>0){S.anchorUsed[k]=true;changed=true}else break}
  if(changed)save()}
const need=n=>75*n*(n-1);
function levelOf(xp){let n=1;while(xp>=need(n+1))n++;return n}
function streak(){let n=0,d=new Date();if(!DD[keyOf(d)]?.closed)d=addDays(d,-1);for(let i=0;i<3650;i++){const k=keyOf(d);if(DD[k]?.closed)n++;else if(!S.anchorUsed[k]&&!DD[k]?.rest)break;d=addDays(d,-1)}return n}
const bossReward=hull=>hull===0?[150,50]:[300,100];
function bossFor(ws){return BOSSES[((Math.round(ws.getTime()/6048e5)%4)+4)%4]}
function lockAt(b,k){const t=keyOf(new Date());if(k>t)return 'future';if(k<t)return null;const u=b.unlock??(b.t0-30);return minsNow()<u?u:null}

/* ---------- drawing ---------- */
function hatSVG(h){
  if(h==='bandana')return '<path d="M-43,-34 Q-28,-56 -13,-34 Z" fill="#e23d3d"/><circle cx="-33" cy="-41" r="1.8" fill="#fff"/><circle cx="-24" cy="-44" r="1.8" fill="#fff"/><circle cx="-21" cy="-38" r="1.6" fill="#fff"/><ellipse cx="-10" cy="-35" rx="5" ry="3" fill="#c52a2a"/><ellipse cx="-8" cy="-30" rx="3" ry="5" fill="#c52a2a"/>';
  if(h==='bicorne')return '<path d="M-52,-36 Q-28,-70 -4,-36 Q-28,-44 -52,-36 Z" fill="#26201f"/><path d="M-50,-37 Q-28,-45 -6,-37" fill="none" stroke="#ffc63a" stroke-width="2.5"/><circle cx="-28" cy="-52" r="4" fill="#ef5a3c"/>';
  if(h==='kelp')return '<path d="M-43,-36 L-42,-52 L-35,-43 L-28,-58 L-21,-43 L-14,-52 L-13,-36 Z" fill="#3fae5a"/><path d="M-43,-36 L-13,-36" stroke="#2a7d3e" stroke-width="3"/><circle cx="-28" cy="-41" r="3" fill="#5fd0dc"/><circle cx="-36" cy="-40" r="2" fill="#ffc63a"/><circle cx="-20" cy="-40" r="2" fill="#ffc63a"/>';
  return '<path d="M-48,-37 Q-28,-64 -8,-37 Q-28,-45 -48,-37 Z" fill="#4a3226"/><path d="M-45,-38 Q-28,-44 -11,-38" fill="none" stroke="#ffc63a" stroke-width="2"/>';
}
function flagSVG(f){
  if(f==='spoons')return {pen:'#ffc63a',em:'<g stroke="#7d5c46" stroke-width="3" stroke-linecap="round"><path d="M12,-66 L28,-48"/><path d="M28,-66 L12,-48"/></g><circle cx="11" cy="-67" r="4" fill="#7d5c46"/><circle cx="29" cy="-67" r="4" fill="#7d5c46"/>'};
  if(f==='compass')return {pen:'#ffc63a',em:'<circle cx="20" cy="-58" r="11" fill="url(#gold)"/><path d="M20,-67 L23,-58 L20,-49 L17,-58 Z" fill="#ef5a3c"/><path d="M11,-58 L20,-55 L29,-58 L20,-61 Z" fill="#7d5c46"/>'};
  return {pen:'#ef5a3c',em:''};
}
function petSVG(p){
  if(p==='parrot')return '<g><ellipse cx="44" cy="-25" rx="11" ry="8" fill="#ffd23f"/><circle cx="41" cy="-37" r="7.5" fill="#ffd23f"/><path d="M34,-37 L27,-35 L34,-32 Z" fill="#f08a1c"/><circle cx="39" cy="-39" r="1.8" fill="#222"/><path d="M34,-41 Q41,-49 48,-41 Z" fill="#3d6fd1"/><path d="M36,-43 L46,-43" stroke="#fff" stroke-width="1.6"/><ellipse cx="47" cy="-26" rx="5" ry="3.5" fill="#f2b92a"/></g>';
  if(p==='crab')return '<g><ellipse cx="40" cy="-22" rx="11" ry="7" fill="#e24a32"/><ellipse cx="37" cy="-25" rx="4" ry="2" fill="#fff" opacity=".4"/><path d="M35,-28 L34,-34 M45,-28 L46,-34" stroke="#c03a1f" stroke-width="2"/><circle cx="34" cy="-35" r="2.2" fill="#222"/><circle cx="46" cy="-35" r="2.2" fill="#222"/><circle cx="27" cy="-27" r="4" fill="#e24a32"/><circle cx="53" cy="-27" r="4" fill="#e24a32"/></g>';
  return '';
}
const HULLIMG={drift:'ship-drift',coralhull:'ship-coral',midnight:'ship-midnight'};
function shipMapSVG(eq,hull,showCaptain=true){const I='assets/img/';
  return `<ellipse cx="0" cy="7" rx="60" ry="8" fill="#063845" opacity=".35"/>
${showCaptain?`<image href="${CAPTAIN_SPRITE}" x="6" y="-100" width="56" height="66" preserveAspectRatio="xMidYMax meet"/>`: ''}
<image href="${I}${HULLIMG[eq.hull]||'ship-drift'}.webp" x="-65" y="-131" width="130" height="143" preserveAspectRatio="xMidYMax meet"/>
${eq.pet==='crab'||eq.pet==='parrot'?`<image href="${I}pet-${eq.pet}.webp" x="-44" y="-78" width="30" height="30" preserveAspectRatio="xMidYMax meet"/>`:''}
${eq.flag==='spoons'||eq.flag==='compass'?`<image href="${I}flag-${eq.flag}.webp" x="4" y="-146" width="38" height="36" preserveAspectRatio="xMinYMid meet"/>`:''}
<g transform="translate(0,-26)">${stormSVG(hull)}</g>`}
function stormSVG(h){if(h==null||h>=50)return '';const rain=[...Array(7)].map((_,i)=>`<path d="M${-40+i*13},-112 l-5,14" stroke="#9fc3d6" stroke-width="2.5" stroke-linecap="round" opacity=".85"/>`).join('');
  return `<g><ellipse cx="-14" cy="-128" rx="30" ry="15" fill="#4f5d6e"/><ellipse cx="14" cy="-132" rx="26" ry="17" fill="#5f6d80"/><ellipse cx="-2" cy="-122" rx="38" ry="12" fill="#465364"/><path d="M6,-118 l-8,14 h8 l-6,12" stroke="#ffd34d" stroke-width="3" fill="none" stroke-linejoin="round"/>${rain}</g>${h<25?'<path d="M-30,-10 l6,8 l-4,6 M14,-12 l-5,9 l5,5" stroke="#2b1b10" stroke-width="2" fill="none" opacity=".7"/>':''}`}
function shipSVG(eq,hull){
  const fl=flagSVG(eq.flag);
  return `<ellipse cx="0" cy="16" rx="54" ry="7" fill="#0b4f5e" opacity=".35"/>
<rect x="-3" y="-96" width="7" height="86" rx="3" fill="#7a4b2a"/>
<path d="M4,-104 L32,-98 L4,-91 Z" fill="${fl.pen}"/>
<path d="M6,-88 C40,-82 48,-46 6,-30 Z" fill="#fff8ea"/><path d="M6,-88 C22,-80 26,-50 6,-30 Z" fill="#efe0c2"/>${fl.em}
<rect x="-42" y="-30" width="28" height="18" rx="8" fill="#2e5c8a"/>
<circle cx="-28" cy="-32" r="13" fill="url(#skin)"/><circle cx="-33" cy="-36" r="3" fill="#fff" opacity=".45"/>
<ellipse cx="-32" cy="-32" rx="1.8" ry="2.4" fill="#2a1a12"/><ellipse cx="-23" cy="-32" rx="1.8" ry="2.4" fill="#2a1a12"/>
<circle cx="-36" cy="-27" r="2.5" fill="#f08a7a" opacity=".6"/><circle cx="-19" cy="-27" r="2.5" fill="#f08a7a" opacity=".6"/>
<path d="M-31,-26 Q-27.5,-22 -24,-26" stroke="#2a1a12" stroke-width="1.8" fill="none" stroke-linecap="round"/>
${hatSVG(eq.hat)}
<path d="M-58,-16 L56,-16 Q52,10 32,15 L-36,15 Q-54,9 -58,-16 Z" fill="url(#hull-${eq.hull})"/>
<rect x="-60" y="-20" width="118" height="8" rx="4" fill="#000" opacity=".22"/><rect x="-60" y="-21" width="118" height="5" rx="2.5" fill="#fff" opacity=".18"/>
<circle cx="-22" cy="-1" r="4.5" fill="#ffe9b0" stroke="#000" stroke-opacity=".25" stroke-width="2"/><circle cx="-2" cy="-1" r="4.5" fill="#ffe9b0" stroke="#000" stroke-opacity=".25" stroke-width="2"/><circle cx="18" cy="-1" r="4.5" fill="#ffe9b0" stroke="#000" stroke-opacity=".25" stroke-width="2"/>
<path d="M-48,8 Q-6,12 38,8" stroke="#fff" stroke-opacity=".28" stroke-width="3" fill="none" stroke-linecap="round"/>
${petSVG(eq.pet)}${stormSVG(hull)}`;
}
function monsterSVG(col,beaten){
  return `<svg viewBox="0 0 120 100" width="100%" aria-hidden="true"><ellipse cx="60" cy="92" rx="46" ry="7" fill="#000" opacity=".15"/>
<path d="M18,88 Q4,70 16,58" stroke="${col}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M102,88 Q116,70 104,58" stroke="${col}" stroke-width="9" fill="none" stroke-linecap="round"/>
<path d="M22,90 Q20,30 60,22 Q100,30 98,90 Z" fill="${col}"/><ellipse cx="44" cy="38" rx="12" ry="7" fill="#fff" opacity=".3"/>
${beaten?'<path d="M38,50 l10,10 m0,-10 l-10,10 M72,50 l10,10 m0,-10 l-10,10" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M46,76 Q60,70 74,76" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>'
:'<circle cx="45" cy="56" r="9" fill="#fff"/><circle cx="75" cy="56" r="9" fill="#fff"/><circle cx="47" cy="58" r="4.5" fill="#222"/><circle cx="73" cy="58" r="4.5" fill="#222"/><path d="M44,74 Q60,84 76,74 Z" fill="#3a1020"/><path d="M50,75 l3,5 l3,-5 M64,75 l3,5 l3,-5" fill="#fff"/>'}</svg>`;
}
function island(x,y,r,i){
  const tx=x+r*.25,ty=y-r*.15;
  return `<g filter="url(#clay)"><ellipse cx="${x}" cy="${y+r*.42}" rx="${r*1.3}" ry="${r*.48}" fill="#0b5f70" opacity=".4"/>
<ellipse cx="${x}" cy="${y+r*.18}" rx="${r*1.18}" ry="${r*.62}" fill="url(#sand)"/>
<ellipse cx="${x-r*.1}" cy="${y}" rx="${r*.78}" ry="${r*.42}" fill="url(#grass)"/>
<ellipse cx="${x-r*.42}" cy="${y-r*.16}" rx="${r*.22}" ry="${r*.08}" fill="#fff" opacity=".4"/>
<path d="M${tx},${ty} Q${tx+r*.05},${ty-r*.6} ${tx+r*.3},${ty-r*1.05}" stroke="#8a5a35" stroke-width="${r*.16}" fill="none" stroke-linecap="round"/>
${[-40,20,80,150].map((a,j)=>`<ellipse cx="${tx+r*.3}" cy="${ty-r*1.05}" rx="${r*.42}" ry="${r*.13}" fill="${j%2?'#3a9446':'#5cc05a'}" transform="rotate(${a+i*9} ${tx+r*.3} ${ty-r*1.05}) translate(${r*.3} 0)"/>`).join('')}</g>`;
}
function drawMap(){if(!$('#mapfig').getBoundingClientRect().width)return;
  const fig=$('#mapfig'),svg=$('#map'),W=fig.clientWidth,H=fig.clientHeight;if(!W||!H)return;
  const ws=weekStart(viewDate),st=weekStats(ws),boss=bossFor(ws),tk=keyOf(new Date()),n=9;
  const mx=Math.max(34,W*.055),r=Math.max(13,Math.min(30,W/30));
  const P=[...Array(n)].map((_,i)=>[+(W-mx-i*(W-2*mx)/(n-1)).toFixed(1),+(H*(.54+.15*Math.sin(i*1.35+.4))).toFixed(1)]);
  const head=`M${P[0]}`,segs=[];
  for(let i=0;i<n-1;i++){const p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||p2;
    segs.push(` C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)},${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)},${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2}`)}
  const dPath=head+segs.join(''),narrow=W<560;
  let s=`<defs><linearGradient id="seaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sea-top)"/><stop offset="1" style="stop-color:var(--sea-bot)"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="#0b4f5e" opacity=".12"/>
<path d="${dPath}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-dasharray="1 10" stroke-linecap="round"/>
<path id="wake" d="${dPath}" fill="none" stroke="#fff4c9" stroke-width="5" stroke-linecap="round" opacity=".9"/>
<path id="meas" d="" fill="none" stroke="none"/>`;
  const [hx,hy]=P[0],IMG='assets/img/',IDN=['sun','mon','tue','wed','thu','fri','sat'],sz=r*3.1;
  s+=`<image href="${IMG}harbor.webp" x="${hx-r*.5}" y="${hy-r*1.2}" width="${r*2.4}" height="${r*2.4}" preserveAspectRatio="xMidYMid meet"/>`;
  st.per.forEach((p,i)=>{const[x,y]=P[i+1];
    if(p.k===tk)s+=`<ellipse cx="${x}" cy="${y+r*.55}" rx="${r*1.75}" ry="${r*.75}" fill="none" stroke="#ef5a3c" stroke-width="3" stroke-dasharray="7 6"/>`;
    s+=`<image href="${IMG}island-${IDN[i]}.webp" x="${x-sz/2}" y="${y-sz*.62}" width="${sz}" height="${sz}" preserveAspectRatio="xMidYMax meet"/>`;
    if(p.dn>=p.tot)s+=`<path d="M${x+r*1.2},${y+r*.3} v${-r*1.2}" stroke="#5a3a22" stroke-width="2.5"/><path d="M${x+r*1.2},${y-r*.9}l${-r*.65},${r*.22}l${r*.65},${r*.22}z" fill="#ffc63a"/>`;
    const ly=y+sz*.38+14;
    s+=`<text x="${x}" y="${ly}" text-anchor="middle" font-family="Fredoka,Rubik,sans-serif" font-weight="600" font-size="15" fill="#fff" style="paint-order:stroke;stroke:#0d5868;stroke-width:4px">${narrow?DS[i]:DN[i]+' '+p.dt.getDate()}</text>`;
    if(!narrow)s+=`<text x="${x}" y="${ly+16}" text-anchor="middle" direction="ltr" font-family="Rubik,sans-serif" font-weight="600" font-size="13" fill="#e8fbff" style="paint-order:stroke;stroke:#0d5868;stroke-width:4px">${p.dn}/${p.tot}</text>`;
  });
  const[bx,by]=P[8],bs=r*3.6;
  s+=`<image href="${IMG}boss-${boss.id}${st.beaten?'-defeated':''}.webp" x="${bx-bs/2}" y="${by-bs*.62}" width="${bs}" height="${bs}" preserveAspectRatio="xMidYMax meet"/>`;
  s+=`<text x="${bx}" y="${by+bs*.38+14}" text-anchor="middle" font-family="Fredoka,Rubik,sans-serif" font-weight="600" font-size="15" fill="#fff" style="paint-order:stroke;stroke:#0d5868;stroke-width:4px">${st.beaten?'הובס':'בוס'}</text>`;
  shipSc=Math.max(.42,Math.min(.92,W/1250));
  s+=`<g id="ship"><g class="bob">${shipMapSVG(S.eq,weekHull(ws))}</g></g>`;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=s;
  const hotspots=$('#mapDayHotspots'),focused=hotspots.contains(document.activeElement)?document.activeElement.dataset.v:'';
  const buttons=st.per.map((entry,index)=>{
    const [x,y]=P[index+1],width=Math.min(76,P[index][0]-x-2);
    return `<button type="button" data-act="mapday" data-v="${entry.k}"
      style="--day-x:${x}px;--day-y:${y}px;--day-width:${width}px"
      aria-label="${esc(DN[index])}, ${dm(entry.dt)}, ${entry.dn} מתוך ${entry.tot} משימות"${entry.k===tk?' aria-current="date"':''}></button>`;
  }).join('');
  if(hotspots.dataset.markup!==buttons){
    hotspots.innerHTML=hotspots.dataset.markup=buttons;
    if(focused)hotspots.querySelector('[data-v="'+focused+'"]')?.focus({preventScroll:true});
  }
  routeEl=svg.querySelector('#wake');wakeEl=routeEl;shipEl=svg.querySelector('#ship');
  const meas=svg.querySelector('#meas');anchors=[0];
  for(let i=1;i<n;i++){meas.setAttribute('d',head+segs.slice(0,i).join(''));anchors.push(meas.getTotalLength())}
  routeLen=anchors[n-1];
  const target=voyageFrac(st);
  svg.setAttribute('aria-label',`מפת המסע: ${Math.round(target*100)}% מהשבוע הושלמו, הבוס ${boss.name}`);
  if(tween)cancelAnimationFrame(tween),tween=null;
  placeShip(shipFrac);sailTo(target);
}
function voyageFrac(st){return st.per.reduce((a,p)=>a+p.dn/p.tot,0)/8+(st.beaten?1/8:0)}
function placeShip(f){if(!routeEl)return;f=Math.max(0,Math.min(1,f));const seg=Math.min(7,Math.floor(f*8)),loc=f*8-seg;
  const L=anchors[seg]+loc*(anchors[seg+1]-anchors[seg]),p=routeEl.getPointAtLength(L);
  shipEl.setAttribute('transform',`translate(${p.x.toFixed(1)},${(p.y-4).toFixed(1)}) scale(${shipSc},${shipSc})`);
  wakeEl.setAttribute('stroke-dasharray',`${L.toFixed(1)} ${routeLen+10}`)}
function sailTo(t){const from=shipFrac;if(RM||Math.abs(t-from)<.001){shipFrac=t;placeShip(t);return}
  const t0=performance.now(),dur=1500;const step=now=>{const u=Math.min(1,(now-t0)/dur),e=u<.5?2*u*u:1-((-2*u+2)**2)/2;shipFrac=from+(t-from)*e;placeShip(shipFrac);tween=u<1?requestAnimationFrame(step):null};tween=requestAnimationFrame(step)}

/* ---------- panels ---------- */
function renderTop(t=totals()){
  const lv=levelOf(t.xp),now=new Date();
  $('#today').textContent=fmtDay(now);
  const rank=RANKS[Math.min(RANKS.length-1,Math.floor((lv-1)/2))];$('#lv').textContent=lv;$('#rank').textContent=rank;
  if(lastLv!==null&&lv>lastLv)levelUp(lv,rank);lastLv=lv;
  const a=need(lv),b=need(lv+1);$('#xpbar').style.width=((t.xp-a)/(b-a)*100).toFixed(1)+'%';
  $('#xptxt').innerHTML=`<bdi>${fmt(t.xp)} XP</bdi>, עוד ${fmt(b-t.xp)} לרמה ${lv+1}`;
  $('#gold').textContent=fmt(t.gold)+' זהב';
  const sk=streak(),inv=anchorInv();$('#streak').textContent=(sk===1?'יום אחד ברצף':sk+' ימים ברצף')+(inv?`, ${inv===1?'עוגן אחד':inv+' עוגנים'}`:'');
  $('#m-brief').setAttribute('aria-pressed',mode==='brief');$('#m-debrief').setAttribute('aria-pressed',mode==='debrief');
  const ws=weekStart(viewDate),st=weekStats(ws),we=addDays(ws,6);
  $('#chip').innerHTML=`<b class="num">${Math.round(voyageFrac(st)*100)}%</b><span>מהמסע של <bdi dir="ltr">${dm(ws)}–${dm(we)}</bdi></span><span class="num">${st.done} מתוך ${st.total} משימות</span>`;
}
function renderQuests(){
  const k=keyOf(viewDate),d=DD[k],B=blocksFor(viewDate),tk=keyOf(new Date()),now=minsNow(),cf=conflicts(B);
  $('#dayLabel').innerHTML=`${esc(fmtDay(viewDate))}<span class="when">${k===tk?'היום':k<tk?'עבר':'בהמשך'}</span>`;
  let h=cf.length?`<div class="banner">${ic('warn')}<div>התנגשות: ${cf.map(([a,b])=>`${esc(a.title)} (${hm(a.t0)}–${hm(a.t1)}) חופף ל${esc(b.title)} (${hm(b.t0)}–${hm(b.t1)})`).join('; ')}. אפשר לבחור פתרון ב"חוקי לוח הזמנים" למטה.</div></div>`:'';
  h+='<ol class="qlist">'+B.map(b=>{
    const v=d?.done[b.id],lk=lockAt(b,k),isNow=k===tk&&now>=b.t0&&now<b.t1;let act;
    if(v)act=`<span class="got">${ic('check')}${b.alt?esc(v==='home'?b.alt[1]:b.alt[0]):'בוצע'} <span class="num">+${blockXP(b,v,k)}</span></span><button class="mini ghost" data-act="undo" data-id="${b.id}">ביטול</button>`;
    else if(lk==='future')act=`<span class="lock">${ic('lock')}נפתח ביום עצמו</span>`;
    else if(lk!=null)act=`<span class="lock">${ic('lock')}נפתח ב־${hm(lk)}</span>`;
    else if(b.alt)act=`<button class="mini" data-act="done" data-id="${b.id}" data-v="gym">${esc(b.alt[0])}</button><button class="mini alt" data-act="done" data-id="${b.id}" data-v="home">${esc(b.alt[1])}</button>`;
    else act=`<button class="mini" data-act="done" data-id="${b.id}">סימון כבוצע <span class="xp">+${b.xp}</span></button>`;
    if(k===tk&&['arabic','quote'].includes(b.id))act+=voyageJumpButton(b.id);
    return `<li data-mission="${b.id}" class="q k-${b.kind}${v?' is-done':''}${isNow?' is-now':''}"><div class="qt"><span>${hm(b.t0)}</span><small>עד ${hm(b.t1)}</small></div><div class="qh"><img class="qi" src="assets/img/icon-${b.id}.webp" alt=""><div><div class="qn">${esc(b.title)}${b.protect?'<span class="tag">מוגן</span>':''}${isNow?'<span class="tag now">עכשיו</span>':''}</div><div class="qs">${esc(b.sub)}</div></div></div><div class="qa">${act}</div>${b.id==='workout'?planHTML(k,d):''}</li>`}).join('');
  h+=goalRows(k);
  const g=d?goals(d):{n:{k:0,p:0,w:0}};
  const tasks=$('#quests');
  let nutrition='';
  [['k','קלוריות בטווח',`${fmt(g.n.k)} מתוך 1,500–1,600`,40],['p','110 גרם חלבון',`${fmt(g.n.p)} גרם נרשמו`,40],['w','2.5 ליטר מים',`${(g.n.w/1000).toFixed(2)} ליטר עד עכשיו`,30]].forEach(([id,t,sub,xp])=>{
    nutrition+=`<li class="q k-food${g[id]?' is-done':''}"><div class="qt"><span>כל היום</span><small>יומן אוכל</small></div><div class="qh"><img class="qi" src="assets/img/icon-${id==='w'?'water':'food'}.webp" alt=""><div><div class="qn">${t}</div><div class="qs">${sub}</div></div></div><div class="qa">${g[id]?`<span class="got">${ic('check')}הושג <span class="num">+${xp}</span></span>`:'<span class="lock">מתעדכן לבד</span>'}</div></li>`});
  tasks.innerHTML=h+`</ol><details id="taskNutrition"${$('#taskNutrition')?.open?' open':''}>
    <summary>יעדי תזונה ומים <span class="when">${['k','p','w'].filter(id=>g[id]).length}/3</span></summary>
    <ul class="qlist">${nutrition}</ul>
    ${k<=tk?`<button type="button" class="btn sea" data-act="water" data-v="250" aria-label="הוספת כוס מים, 250 מיליליטר">+ כוס מים</button>`:''}
    <button type="button" class="btn soft" data-act="screen" data-v="kitchen">ליומן המטבח</button>
  </details>`;
}
function renderMode(){
  const k=keyOf(viewDate),d=DD[k]||normDay(),el=$('#modecard');
  if(mode==='brief'){
    const prev=DD[keyOf(addDays(viewDate,-1))]?.refl.next;
    el.innerHTML=`<div class="scene"><img src="assets/img/scene-morning.webp" alt=""></div><div class="hd"><div><h2>תדריך בוקר</h2><div class="sub">${esc(fmtDay(viewDate))}</div></div></div>
<div class="first">${prev?'הצעד הראשון שנקבע אתמול בערב: '+esc(prev):'אתמול לא נקבע צעד ראשון. כדאי לבחור משימה אחת מהרשימה ולהתחיל בה.'}</div>`;
    return;
  }
  const B=blocksFor(viewDate),miss=B.filter(b=>!d.done[b.id]),g=goals(d),x=dayXP(k);
  const sum=[[g.k,`${fmt(g.n.k)} קלוריות ${g.k?'בטווח':g.n.k>T.kMax?`(${fmt(g.n.k-T.kMax)} מעל)`:`(חסרות ${fmt(T.kMin-g.n.k)})`}`],[g.p,`${fmt(g.n.p)} גרם חלבון ${g.p?'':`(חסרים ${fmt(T.pMin-g.n.p)})`}`],[g.w,`${(g.n.w/1000).toFixed(2)} ליטר מים ${g.w?'':`(חסרים ${((T.w-g.n.w)/1000).toFixed(2)})`}`]];
  el.innerHTML=`<div class="scene"><img src="assets/img/scene-evening.webp" alt=""></div><div class="hd"><div><h2>סיכום ערב</h2><div class="sub">${esc(fmtDay(viewDate))}</div></div></div>
<div class="haul"><strong dir="ltr">+${x} XP</strong><span class="sub">${B.length-miss.length} מתוך ${B.length} משימות בוצעו</span></div>
<ul class="sumrow">${sum.map(([ok,t])=>`<li class="${ok?'ok':''}">${t}</li>`).join('')}</ul>
${miss.length?`<ul class="miss">${miss.map(b=>`<li>עוד פתוח: ${esc(b.title)} (${hm(b.t0)})</li>`).join('')}</ul>`:'<p class="sub" style="margin:0 0 14px">כל המשימות של היום בוצעו.</p>'}
<div class="refl"><label for="r-win">הצלחה אחת מהיום<input id="r-win" data-refl="win" maxlength="140" value="${esc(d.refl.win)}"></label>
<label for="r-lesson">לקח אחד<input id="r-lesson" data-refl="lesson" maxlength="140" value="${esc(d.refl.lesson)}"></label>
<label for="r-next">הצעד הראשון של מחר<input id="r-next" data-refl="next" maxlength="140" value="${esc(d.refl.next)}"></label></div>
${k>keyOf(new Date())?'<p class="hint">אפשר לסגור את היומן רק ביום עצמו או אחריו.</p>':d.closed?'<button class="btn soft" data-act="close" data-v="0">היומן נסגר (+20 XP). פתיחה מחדש</button>':'<button class="btn" data-act="close" data-v="1">סגירת היומן של היום <span class="xp">+20</span></button>'}`;
}
function meter(id,label,value,val,max,lo,hi,unit,col,note,inRange){
  const pc=v=>Math.min(100,v/max*100);
  return `<div class="mt" data-meter="${id}" data-in-range="${inRange}">
    <div class="row"><span>${label}</span><span><bdi>${val}</bdi> ${unit}</span></div>
    <div class="mbar" aria-hidden="true" style="--target:${pc(lo)}%">
      <div class="z" style="width:${pc(hi)-pc(lo)}%"></div>
      <div class="f" style="--fill:${pc(value)/100};background:${col}"></div>
    </div><div class="meter-scale"><span>0</span><span class="meter-target" style="--target:${pc(lo)}%">${id==='water'?'יעד <bdi dir="ltr">2.50</bdi> ליטר':'<bdi dir="ltr">'+fmt(lo)+'–'+fmt(hi)+'</bdi>'}</span></div>
    <div class="note">${note}</div></div>`;
}
function renderFood(){
  const k=keyOf(viewDate),d=DD[k]||normDay(),g=goals(d),fut=k>keyOf(new Date());
  const kn=g.k?'בטווח: <bdi dir="ltr">+40 XP</bdi>':g.n.k>T.kMax?`${fmt(g.n.k-T.kMax)} קלוריות מעל הטווח`:`עוד ${fmt(T.kMin-g.n.k)} קלוריות עד הטווח`;
  const pn=g.p?(g.n.p>T.pMax?'היעד הושג, מעל התקרה של 120 גרם':'היעד הושג: <bdi dir="ltr">+40 XP</bdi>'):`עוד ${fmt(T.pMin-g.n.p)} גרם`;
  const wn=g.w?'היעד הושג: <bdi dir="ltr">+30 XP</bdi>':`עוד ${((T.w-g.n.w)/1000).toFixed(2)} ליטר`;
  $('#food').innerHTML=`<div class="hd"><div><h2>יומן המטבח</h2><div class="sub">${esc(fmtDay(viewDate))}. שלושת היעדים יחד מוסיפים בונוס של 30 XP.</div></div></div>
<div class="meters">${meter('calories','קלוריות',g.n.k,fmt(g.n.k),2000,T.kMin,T.kMax,'','linear-gradient(180deg,#ff9b7d,#e4553a)',kn,g.k)}
${meter('protein','חלבון',g.n.p,fmt(g.n.p),150,T.pMin,T.pMax,'גרם','linear-gradient(180deg,#c3a2f0,#7b5ea7)',pn,g.p&&g.n.p<=T.pMax)}
${meter('water','מים',g.n.w,(g.n.w/1000).toFixed(2),3000,T.w,3000,'ליטר','linear-gradient(180deg,#7fe3ee,#1b93a8)',wn,g.w)}</div>
${fut?'':`<div class="water"><button class="btn sea" data-act="water" data-v="250">${ic('plus')}250 מ״ל</button><button class="btn sea" data-act="water" data-v="500">${ic('plus')}500 מ״ל</button><button class="btn soft" data-act="water" data-v="-250">${ic('minus')}250 מ״ל</button></div>`}
<p class="nutrition-feedback" role="status"></p>
${fut?'':`<form class="ftext" id="foodForm"><label for="f-text">מה אכלת, ובערך כמה<textarea id="f-text" rows="2" maxlength="600" placeholder="למשל: 2 ביצים, פרוסת לחם עם כף טחינה, סלט ירקות וכוס קפה עם חלב"></textarea></label>
<div class="row-btns" style="margin-top:0"><button class="btn" type="submit" ${busy.food?'disabled':''}>${busy.food?'מחשב…':'חישוב והוספה'}</button><span class="hint">${getKey()?'Gemini מעריך קלוריות וחלבון. כל מספר אפשר לתקן אחרי ההוספה.':'בלי מפתח Gemini, ההערכה לפי טבלה מובנית של מאכלים נפוצים. עם מפתח היא מדויקת יותר.'}</span></div>
${msgs.food?`<div class="msg${msgs.food.err?' err':''}">${esc(msgs.food.t)}</div>`:''}</form>`}
${d.food.length?`<ul class="foods">${d.food.map((f,i)=>editFood===i?`<li class="editing"><b>${esc(f.n)}</b><label>קלוריות<input id="ef-k" type="number" min="0" max="5000" inputmode="numeric" value="${f.k}"></label><label>חלבון<input id="ef-p" type="number" min="0" max="400" inputmode="numeric" value="${f.p}"></label><button class="mini" data-act="savefood" data-v="${i}">שמירה</button></li>`
  :`<li class="${f.src==='unknown'?'unknown':''}"><div><b>${esc(f.n)}</b>${f.q||f.src==='unknown'?`<small>${f.src==='unknown'?'לא זוהה. אפשר לתקן ידנית':esc(f.q)}</small>`:''}</div><span>${fmt(f.k)} קל׳</span><span>${fmt(f.p)} גר׳ חלבון</span><span class="fbtns"><button class="x" data-act="editfood" data-v="${i}" aria-label="תיקון ${esc(f.n)}">${ic('edit')}</button><button class="x" data-act="delfood" data-v="${i}" aria-label="הסרת ${esc(f.n)}">${ic('x')}</button></span></li>`).join('')}</ul>`:`<p class="empty">${fut?'היום הזה עוד לא הגיע.':'עוד לא נרשם כלום. הרישום הראשון שווה 10 XP.'}</p>`}`;
}
function updateFoodProgress(key,mutate){
  const entry=day(key),today=key===keyOf(new Date());
  const before=today?totals().xp:0,checkpoint=today?voyageCheckpoint():null;
  mutate(entry);
  const first=recordNutritionMilestones(entry);
  touch();render();
  if(!today)return;
  showNutritionMilestones(first);
  if(first.includes('protein'))reactVoyage('protein',null,null,Math.max(0,totals().xp-before),checkpoint,null,0,renderedImpact?.damage||0);
}
function renderBoss(){
  const ws=weekStart(viewDate),st=weekStats(ws),b=bossFor(ws),hp=st.hp,vid=!st.beaten;
  if(!$('#bossFig'))$('#bosscard').innerHTML='<div class="boss"><div id="bossFig"></div><div id="bossTop"></div></div><ul class="ms" id="bossMs"></ul><div id="bossWin"></div>';
  const wk=keyOf(ws),hull=weekHull(ws),[points,gold]=bossReward(hull),dv=st.beaten&&DEFEAT_VIDS.includes(b.id)&&!S.seen[wk]&&!RM;
  const f=$('#bossFig'),fk=b.id+wk+(vid?':v':dv?':dv':':d');
  if(f.dataset.k!==fk){f.dataset.k=fk;f.innerHTML=dv?`<div class="bossvid"><video muted playsinline preload="none" aria-hidden="true"><source src="assets/boss-${b.id}-defeat.mp4" type="video/mp4"><source src="assets/boss-${b.id}-defeat.webm" type="video/webm"></video></div>`:vid?`<div class="bossvid"><video poster="assets/boss-${b.id}-poster.jpg" muted loop playsinline preload="none" aria-hidden="true"><source src="assets/boss-${b.id}.mp4" type="video/mp4"><source src="assets/boss-${b.id}.webm" type="video/webm"></video></div>`
    :`<div class="bossvid"><img src="assets/img/boss-${b.id}-defeated.webp" alt=""></div>`;
    const v=f.querySelector('video');if(v&&!RM&&!v.closest('[hidden]')){v.muted=true;v.play().catch(()=>{})}
    if(dv)v.addEventListener('ended',()=>{S.seen[wk]=true;save()},{once:true})}
  $('#bossTop').innerHTML=`<h2>${esc(b.name)}</h2><p>${esc(b.line)}</p>
${battleHealth(hp,wk)}<div class="hpline">${st.beaten?`<span>הובס: +${points} XP ו־${gold} זהב</span>`:`<span>הבוס של השבוע. ניצחון שווה ${points} XP ו־${gold} זהב</span>`}<b dir="ltr">${hp}/100 HP</b></div><div class="hull">${hullHTML(hull,st.beaten)}</div>`;
  $('#bossWin').innerHTML=st.beaten?`<div class="victory captain-victory"><img src="${captainStill('victory')}" alt="הקפטן לאחר הניצחון על הבוס"></div>`:'';
  $('#bossMs').innerHTML=MS.map(m=>{const c=Math.min(st.c[m.id],m.t);return `<li><span>${m.label}</span><div class="track"><i style="width:${c/m.t*100}%"></i></div><b>${st.c[m.id]}/${m.t}</b></li>`}).join('');
}
function hullHTML(h,beaten){return `<div class="hpline"><span>גוף הספינה${h<50?': בסערה':''}</span><b>${h}/100</b></div><div class="track hullbar${h<50?' low':''}"><i style="width:${h}%"></i></div>${h===0?`<div class="hint" style="color:var(--warn)">הספינה ספגה נזק כבד. ${beaten?'פרס הבוס השבוע ירד לחצי.':'אם הבוס יובס השבוע, הפרס יהיה חצי.'} סגירת היומן בערב מתקנת 10.</div>`:''}`}
const SHOP_ART={
  'second-wind':'ability-second-wind',anchor:'ability-iron-belly',tailwind:'ability-tailwind',
  tricorn:'captain-tricorn',bandana:'captain-bandana',bicorne:'captain-bicorne',kelp:'captain-kelp',
  crab:'pet-crab',parrot:'pet-parrot',spoons:'flag-spoons',compass:'flag-compass',
  drift:'ship-drift',coralhull:'ship-coral',midnight:'ship-midnight',plain:'ship-drift',none:'ship-drift'
};
let shopPreview='';
function renderShopPreview(){
  const preview=item(shopPreview);
  const equipment=preview?{...S.eq,[preview.slot]:preview.id}:S.eq;
  const equipped=Object.values(S.eq).filter(id=>id!=='none').map(id=>esc(item(id).name)).join(' · ');
  $('#shopShowcase').innerHTML=`<div class="shop-stage" aria-hidden="true">
    <img src="assets/img/${SHOP_ART[equipment.hat]}.webp" alt="">
    <svg viewBox="-70 -155 140 170" aria-hidden="true">${shipMapSVG(equipment,null,false)}</svg>
  </div>
  <div class="shop-stage-caption">
    <div role="status"><strong>${preview?'תצוגה מקדימה':'הציוד שלך'}</strong>
      ${preview?`<span id="shopPreviewName">${esc(preview.name)}</span>`:
        `<span role="group" aria-label="ציוד בשימוש">${equipped}</span>`}</div>
    ${preview?'<button type="button" class="btn soft" data-act="cancelpreview" aria-describedby="shopPreviewName">חזרה לציוד שלי</button>':''}
  </div>`;
  for(const button of $('#items').querySelectorAll('[data-act=shoppreview]')){
    button.setAttribute('aria-pressed',String(button.dataset.v===shopPreview));
  }
}
function renderShop(balance=totals()){
  const gold=balance.gold;
  $('#tabs').innerHTML=TABS.map(([id,label])=>`<button class="btn small" aria-pressed="${tab===id}" data-act="tab" data-v="${id}">${label}</button>`).join('');
  $('#items').innerHTML=(balance.debt?'<p class="gold-debt">הציוד נשאר שלך. '+balance.debt+' מטבעות מההתקדמות הבאה יכסו תגמולים שבוטלו.</p>':'')+
    ITEMS.filter(entry=>entry.slot===tab).map(entry=>{
      const {id,slot,name,desc,cost}=entry;
      const equipment=Object.hasOwn(S.eq,slot),owned=owns(id),stock=slot==='supply'?anchorInv():null;
      const gap=Math.max(0,cost-gold);
      const button=stock>=2?
        `<button class="btn soft" data-act="shoplocked" data-v="${id}">המלאי מלא</button>`:
        slot==='ability'&&owned?'<span class="shop-equipped">יכולת פעילה</span>':
        equipment&&S.eq[slot]===id?'<span class="shop-equipped">בשימוש</span>':
        equipment&&owned?`<button class="btn sea" data-act="equip" data-v="${id}">שימוש</button>`:
        gap?`<button class="btn soft" data-act="shoplocked" data-v="${id}">חסרים ${fmt(gap)} זהב</button>`:
        `<button class="btn ${pendingBuy===id?'':'sea'}" data-act="buy" data-v="${id}">${pendingBuy===id?'אישור קנייה: ':'קנייה ב־'}${fmt(cost)} זהב</button>`;
      const art=SHOP_ART[id]?`<img loading="lazy" src="assets/img/${SHOP_ART[id]}.webp" alt="">`:abilityIcon(id);
      const picture=equipment?`<button type="button" class="pv shop-item-preview" data-act="shoppreview" data-v="${id}" aria-pressed="${shopPreview===id}" aria-label="תצוגה מקדימה של ${esc(name)}">${art}<span>מדידה</span></button>`:`<div class="pv">${art}</div>`;
      return `<article class="item">${picture}<h3>${esc(name)}</h3><p>${esc(desc)}</p>
        ${stock!==null?`<div class="stock">במלאי: ${stock} מתוך 2</div>`:''}
        <div class="shop-price">מחיר: <bdi>${fmt(cost)}</bdi> זהב</div>${button}
        <div class="shop-locked-note" role="status"></div></article>`;
    }).join('');
  renderShopPreview();
}
function buyShopItem(id){
  const entry=item(id);
  if(!entry)return;
  const supply=entry.slot==='supply';
  if((supply?anchorInv()>=2:owns(id))||totals().gold<entry.cost){
    pendingBuy=null;renderShop();return;
  }
  if(pendingBuy!==id){
    pendingBuy=id;renderShop();
    $('#items [data-act=buy][data-v="'+id+'"]')?.focus({preventScroll:true});
    return;
  }
  const equipped=S.eq[entry.slot];
  if(supply)S.anchorsBought++;
  else{
    S.owned[id]=keyOf(new Date());
    if(equipped!==undefined)S.eq[entry.slot]=id;
  }
  if(!save()){
    if(supply)S.anchorsBought--;
    else{
      delete S.owned[id];
      if(equipped!==undefined)S.eq[entry.slot]=equipped;
    }
    return;
  }
  pendingBuy=null;shopPreview='';
  render();
  playGameSound('purchase');
  reactVoyage('equipment',null,supply?'עוגן חדש במחסן.':`${entry.name} נוסף לציוד שלך.`);
  $('#items [data-act=shoppreview][data-v="'+id+'"]')?.focus({preventScroll:true});
}
function abilityIcon(id){
  const sym=id==='second-wind'?'<path d="M-30,-8 q20,-14 40,0 t40,0" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-30,10 q20,-14 40,0" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/>'
   :id==='iron-belly'?'<rect x="-26" y="-10" width="52" height="16" rx="8" fill="#fff"/><circle cx="-28" cy="-12" r="10" fill="#fff"/><circle cx="-28" cy="8" r="10" fill="#fff"/><circle cx="28" cy="-12" r="10" fill="#fff"/><circle cx="28" cy="8" r="10" fill="#fff"/>'
   :'<path d="M-20,22 L-20,-26 L24,-2 Z" fill="#fff"/><path d="M-34,26 L34,26" stroke="#fff" stroke-width="6" stroke-linecap="round"/>';
  const col=id==='second-wind'?'#1fa3b6':id==='iron-belly'?'#7b5ea7':'#ef8a1c';
  return `<svg viewBox="-75 -60 150 120" aria-hidden="true"><circle cx="0" cy="4" r="46" fill="#000" opacity=".15"/><circle cx="0" cy="0" r="46" fill="${col}"/><ellipse cx="-16" cy="-24" rx="14" ry="7" fill="#fff" opacity=".35"/>${sym}</svg>`;
}
/* ---------- recommendations ---------- */
function libPlan(dt){const w=dt.getDay();if(w===5)return{...WORKOUTS.friday,src:'library'};
  const odd=Math.round(weekStart(dt).getTime()/6048e5)%2;return{...(((w===0)!==!!odd)?WORKOUTS.gymA:WORKOUTS.gymB),src:'library'}}
function planFor(k){
  const date=parse(k),plan=DD[k]?.plan;
  // Preserve historical plans. Older Friday plans for dates still ahead were authored for two people.
  if(date.getDay()===5&&k>=keyOf(new Date())&&!plan?.solo)return libPlan(date);
  return plan||libPlan(date);
}
function exTable(p){return `<div class="scroll"><table class="ex"><thead><tr><th>תרגיל</th><th>סטים × חזרות</th><th>מנוחה</th></tr></thead><tbody>${p.main.map(e=>`<tr><td><b>${esc(e.name)}</b>${e.note?`<span class="nt">${esc(e.note)}</span>`:''}</td><td class="n">${esc(e.sets)} × ${esc(e.reps)}</td><td class="n">${esc(e.rest)}</td></tr>`).join('')}</tbody></table></div>`}
function planBody(p){return `${p.focus?`<div class="sub">${esc(p.focus)}</div>`:''}${p.warmup.length?`<h4>חימום</h4><ul>${p.warmup.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`:''}<h4>עיקר האימון</h4>${exTable(p)}${p.finisher?`<h4>סיום</h4><div>${esc(p.finisher)}</div>`:''}${p.cooldown?`<h4>שחרור</h4><div>${esc(p.cooldown)}</div>`:''}`}
function planHTML(k,d){const p=planFor(k),fut=k>keyOf(new Date());
  return `<details class="plan"${d?.done?.workout?'':' open'}><summary>תוכנית האימון: ${esc(p.title)}<span class="src">${p.src==='gemini'?'Gemini':'מובנית'}</span></summary><p class="hint">מתאימים את המשקלים לרמה שלך ועוצרים אם משהו כואב.</p>${planBody(p)}
<div class="row-btns"><button class="btn sea small" data-act="aiplan" ${busy.plan?'disabled':''}>${busy.plan?'שואל את Gemini…':'תוכנית חדשה מ־Gemini'}</button>${p.src==='gemini'?'<button class="btn soft small" data-act="libplan">חזרה לתוכנית המובנית</button>':''}</div>
${msgs.plan?`<div class="msg${msgs.plan.err?' err':''}">${esc(msgs.plan.t)}</div>`:''}
<div class="row-btns"><button class="btn soft small" data-act="quickplan">אימון קצר בלי ציוד (10–15 דק׳)</button></div>
<details style="margin-top:10px"><summary>גרסת הגיבוי הביתית (30 דק׳)</summary>${planBody({...WORKOUTS.home,src:'library'})}</details>${fut?'<div class="hint" style="margin-top:6px">אפשר להכין את התוכנית מראש; המשימה עצמה נפתחת ביום שלה.</div>':''}</details>`}
function weekendKeys(ws){return[keyOf(addDays(ws,5)),keyOf(addDays(ws,6))]}
const activityTitle=title=>title.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('he');
function plannedActivityTitles(week){
  return new Set(weekendKeys(week).flatMap(key=>(DD[key]?.acts||[]).map(activity=>activityTitle(activity.title))));
}
function planWeekendActivity(week,date,idea){
  if(!idea||!weekendKeys(week).includes(date)||plannedActivityTitles(week).has(activityTitle(idea.title)))return false;
  day(date).acts.push({...idea,status:'planned'});
  return true;
}
function libIdeas(ws){const used=new Set();for(const k in DD)for(const a of DD[k].acts)used.add(a.title);
  const pool=KID_IDEAS.filter(i=>!used.has(i.title)),src=pool.length>=3?pool:KID_IDEAS;
  const offset=wrapIndex(Math.round(ws.getTime()/6048e5)*5+shuffleN,src.length);
  return Array.from({length:3},(_,i)=>({...src[(offset+i)%src.length],src:'library'}))}
function renderWeekend(){
  const ws=weekStart(viewDate),wk=keyOf(ws),[fk,sk]=weekendKeys(ws),tk=keyOf(new Date());
  const ideas=S.sugg[wk]||libIdeas(ws),planned=plannedActivityTitles(ws);
  const meta=i=>`<div class="meta">${[i.where,i.duration,i.cost].filter(Boolean).map(x=>`<span>${esc(x)}</span>`).join('')}</div>`;
  const actHTML=(k,a,i)=>{const can=k<=tk;let ctl;
    if(a.status==='done')ctl=`<span class="got">${ic('check')}עשינו את זה <span class="num">+40</span></span><button class="mini ghost" data-act="actset" data-k="${k}" data-i="${i}" data-v="planned">ביטול</button>`;
    else if(a.status==='skipped')ctl=`<span class="lock">לא יצא לפועל</span><button class="mini ghost" data-act="actset" data-k="${k}" data-i="${i}" data-v="planned">ביטול</button>`;
    else ctl=can?`<button class="mini" data-act="actset" data-k="${k}" data-i="${i}" data-v="done">${ic('check')}עשינו את זה</button><button class="mini alt" data-act="actset" data-k="${k}" data-i="${i}" data-v="skipped">לא יצא לפועל</button>`:`<span class="lock">${ic('lock')}מתוכנן. מסמנים ביום עצמו</span>`;
    ctl+=`<button class="mini ghost" data-act="actdel" data-k="${k}" data-i="${i}">הסרה</button>`;
    return `<li class="act ${a.status}"><h3>${esc(a.title)}</h3>${meta(a)}${a.prep.length?`<p>להביא: ${a.prep.map(esc).join(', ')}</p>`:''}<div class="qa">${ctl}</div></li>`};
  const dayH=(k,label)=>{const acts=DD[k]?.acts||[];const dt=parse(k);return `<h3 class="wk-h">${label}, ${dt.getDate()} ב${MN[dt.getMonth()]}</h3>${acts.length?`<ol class="acts">${acts.map((a,i)=>actHTML(k,a,i)).join('')}</ol>`:'<div class="hint">עוד לא תוכנן כלום. אפשר לבחור רעיון מהרשימה למטה.</div>'}`};
  let done=0,skipped=0;const m=viewDate.getMonth(),y=viewDate.getFullYear();
  for(const k in DD){const d=parse(k);if(d.getMonth()===m&&d.getFullYear()===y)for(const a of DD[k].acts){if(a.status==='done')done++;if(a.status==='skipped')skipped++}}
  $('#weekend').innerHTML=`<div class="hd"><div><h2>סוף שבוע עם הילדים</h2><div class="sub">בוחרים רעיון, ואחר כך מסמנים אם הוא קרה</div></div></div>
${dayH(fk,'שישי')}${dayH(sk,'שבת')}
<h3 class="wk-h">רעיונות לסוף השבוע הזה<span class="src">${ideas[0]?.src==='gemini'?'Gemini':'מובנים'}</span></h3>
<div class="ideas">${ideas.map((i,n)=>`<div class="act"><h3>${esc(i.title)}</h3>${meta(i)}${i.why?`<p class="why">${esc(i.why)}</p>`:''}
<div class="qa">${planned.has(activityTitle(i.title))?`<span class="got">${ic('check')}מתוכנן</span>`:`<button class="mini" data-act="accept" data-i="${n}" data-k="${fk}">לשישי</button><button class="mini alt" data-act="accept" data-i="${n}" data-k="${sk}">לשבת</button>`}</div></div>`).join('')}</div>
<div class="row-btns"><button class="btn sea small" data-act="aiideas" ${busy.ideas?'disabled':''}>${busy.ideas?'שואל את Gemini…':'רעיונות חדשים מ־Gemini'}</button><button class="btn soft small" data-act="shuffle">רעיונות מובנים אחרים</button></div>
${msgs.ideas?`<div class="msg${msgs.ideas.err?' err':''}">${esc(msgs.ideas.t)}</div>`:''}
<div class="tally"><span>ב${MN[m]}: ${done} בוצעו</span><span>${skipped} לא יצאו לפועל</span></div>`;
}
function getKey(){try{return localStorage.getItem(KEYLS)||''}catch(e){return ''}}
let aiEpoch=0;const aiControllers=new Set();
function cancelAI(){aiEpoch++;for(const c of aiControllers)c.abort();aiControllers.clear();busy={}}
const GEM_MODELS=['gemini-3.5-flash-lite','gemini-3.8-flash','gemini-3.1-flash-lite'];
const APP_VER='v48';
function gemErrText(status,body){
  const m=String(body&&body.error&&body.error.message||'');
  return gemErrText0(status,body,m)+' ['+APP_VER+(m?'; '+status+': '+m.slice(0,160):'')+']';
}
function gemErrText0(status,body,m){
  if(status===400&&/api key|API_KEY/i.test(m))return 'מפתח Gemini לא תקין. בדוק אותו בהגדרות.';
  if(status===401||status===403)return 'מפתח Gemini נדחה או שאין לו הרשאה ('+status+'). צור מפתח חדש ב־Google AI Studio והדבק בהגדרות.';
  if(status===404)return 'המודל לא נמצא ('+status+'). נסה שוב, האפליקציה תחליף מודל.';
  if(status===429)return 'חרגת ממכסת Gemini ('+status+'). נסה שוב עוד קצת או בדוק מכסה ב־Google AI Studio.';
  if(status>=500)return 'שרת Gemini עמוס כרגע ('+status+'). נסה שוב בעוד רגע.';
  return 'Gemini החזיר שגיאה ('+status+')'+(m?': '+m.slice(0,160):'')+'.';
}
async function geminiFetch(key,signal,payload){
  const pref=(S.cfg.model||'').trim();
  const list=[...(pref&&pref!=='gemini-2.5-flash'?[pref]:[]),...GEM_MODELS].filter((x,i,arr)=>arr.indexOf(x)===i);
  let last=null;
  for(const model of list){
    let r;
    try{r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent',{method:'POST',signal,headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify(payload)})}
    catch(e){if(e.name==='AbortError')throw e;throw new Error('אין חיבור ל־Gemini. בדוק אינטרנט ונסה שוב.')}
    if(r.ok)return r;
    let body=null;try{body=await r.json()}catch(e){}
    last=gemErrText(r.status,body);
    if(r.status===404||(r.status===400&&/model/i.test(String(body&&body.error&&body.error.message||''))&&!/api key/i.test(String(body&&body.error&&body.error.message||''))))continue;
    break;
  }
  throw new Error(last);
}
async function gemini(prompt,temp=.9,{systemInstruction,text=false}={}){
  const key=getKey();if(!key||!S.cfg.aiConsent)throw new Error('כדי להשתמש ב־Gemini יש להוסיף מפתח ולאשר שיתוף בהגדרות.');
  const epoch=aiEpoch,controller=new AbortController();aiControllers.add(controller);
  const timeout=setTimeout(()=>controller.abort(),20000);
  try{
    const r=await geminiFetch(key,controller.signal,{contents:[{role:'user',parts:[{text:prompt}]}],...(systemInstruction?{systemInstruction:{parts:[{text:systemInstruction}]}}:{}),generationConfig:{responseMimeType:text?'text/plain':'application/json'}});
    const j=await r.json();if(epoch!==aiEpoch)throw new DOMException('Stale request','AbortError');
    const txt=(j.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('').replace(/^\s*```(json)?|```\s*$/g,'').trim();
    return text?txt:JSON.parse(txt);
  }catch(e){if(epoch!==aiEpoch)throw new DOMException('Stale request','AbortError');if(e.name==='AbortError')throw new Error('הבקשה ארכה יותר מדי. אפשר לנסות שוב.');throw e}
  finally{clearTimeout(timeout);aiControllers.delete(controller)}
}

async function askPlan(){
  if(busy.plan)return;const epoch=aiEpoch;
  const k=keyOf(viewDate),w=viewDate.getDay(),kind=w===5?'simple solo full-body workout using basic equipment':'60-minute gym workout';
  const recent=Object.keys(DD).filter(x=>x<k&&DD[x].plan).sort().slice(-4).map(x=>DD[x].plan.title+' ('+DD[x].plan.focus+')').join('; ')||'none';
  const prompt=`You are an experienced strength coach. Write one ${kind} for ${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][w]}.
Goal: ${S.cfg.goal}. Equipment: ${S.cfg.equip}.
Context: the person eats about 1500-1600 kcal and 110-120 g protein a day, so favour strength work with moderate volume. Trains Sun and Tue in the gym, and does a simple solo workout on Friday.
Recent workouts, do not repeat the same focus: ${recent}.
Write every text value in natural Israeli Hebrew, using the gym terms Israelis actually use (e.g. סקוואט, דדליפט, פולי עליון). Use Hebrew units like "60 שנ׳".
Return JSON only, in this shape:
{"title":"short name","focus":"one line","warmup":["..."],"main":[{"name":"exercise","sets":"3","reps":"10","rest":"60 שנ׳","note":"optional short cue"}],"finisher":"one line","cooldown":"one line"}
Use ${w===5?'4 simple exercises that can all be done alone':'5 to 7 main exercises'}.`;
  busy.plan=true;msgs.plan=null;renderQuests();
  try{const p=normPlan({...(await gemini(prompt)),src:'gemini',solo:w===5});if(!p)throw new Error('בתוכנית מ־Gemini חסרו תרגילים. כדאי לנסות שוב.');day(k).plan=p;save();msgs.plan={t:'תוכנית חדשה נשמרה ליום הזה.'}}
  catch(e){if(e.name!=='AbortError')msgs.plan={t:e.message,err:1}}finally{if(epoch===aiEpoch){busy.plan=false;renderQuests()}}
}
async function askIdeas(){
  if(busy.ideas)return;const epoch=aiEpoch;
  const ws=weekStart(viewDate),wk=keyOf(ws),past=[];for(const k in DD)for(const a of DD[k].acts)past.push(a.title+' ('+a.status+')');
  const prompt=`Suggest 3 weekend family activities for a parent and their kids in Israel.
Kids: ${S.cfg.kids}. Area: ${S.cfg.place||'Israel'}. Month: ${['January','February','March','April','May','June','July','August','September','October','November','December'][ws.getMonth()]}.
Time windows: Friday 16:00-21:00 and Saturday 10:00-20:00. Family time is the priority, phones away.
Mix: at least one at home, at least one outdoors, at least one free. Fit every age in the family. Do not invent specific businesses or opening hours; describe the kind of place.
Already done or tried (avoid repeats): ${past.slice(-12).join('; ')||'none'}.
Write every text value in natural Israeli Hebrew. For cost use one of: חינם, נמוך, בינוני.
Return JSON only: {"ideas":[{"title":"","where":"","duration":"","cost":"","why":"one sentence","prep":["item"]}]}`;
  busy.ideas=true;msgs.ideas=null;renderWeekend();
  try{const r=await gemini(prompt),ideas=(Array.isArray(r?.ideas)?r.ideas:Array.isArray(r)?r:[]).map(i=>normIdea({...i,src:'gemini'})).filter(Boolean).slice(0,4);
    if(!ideas.length)throw new Error('Gemini לא החזיר רעיונות שאפשר להשתמש בהם. כדאי לנסות שוב.');S.sugg[wk]=ideas;save();msgs.ideas={t:'רעיונות חדשים נשמרו לשבוע הזה.'}}
  catch(e){if(e.name!=='AbortError')msgs.ideas={t:e.message,err:1}}finally{if(epoch===aiEpoch){busy.ideas=false;renderWeekend()}}
}
function renderSettings(){const c=S.cfg;$('#c-deck-autoplay').checked=c.deckAutoplay;$('#c-consent').checked=!!c.aiConsent;$('#c-model').value=c.model;$('#c-mate').value=c.mate;$('#c-kids').value=c.kids;$('#c-place').value=c.place;$('#c-goal').value=c.goal;$('#c-equip').value=c.equip;
  $('#c-key').value='';$('#keyState').textContent=getKey()?'יש מפתח שמור במכשיר הזה. משאירים ריק כדי לשמור עליו.':'עוד אין מפתח שמור. מקבלים מפתח ב־aistudio.google.com.'}
let cheer=null,cheerT=null;
function say(t){cheer=t;clearTimeout(cheerT);cheerT=setTimeout(()=>{cheer=null;renderMate()},6000);renderMate(true)}
function mateLine(){
  const now=new Date(),tk=keyOf(now),k=keyOf(viewDate),mins=minsNow(),d=DD[tk],B=blocksFor(now),ws=weekStart(viewDate),st=weekStats(ws),boss=bossFor(ws);
  if(st.beaten)return `הטבענו את ${boss.name}! האוצר שלנו, קפטן.`;
  if(k!==tk)return k<tk?'מסתכלים אחורה ביומן? אפשר להשלים כאן מה שפספסנו.':'משרטטים קדימה. המשימות האלה נפתחות ביום שלהן.';
  if(d?.closed)return 'יצאתי להרפתקה הלילה. נחזור בבוקר עם סיפור ועם זהב.';
  const yk=keyOf(addDays(now,-1));if(S.anchorUsed[yk]&&mins<12*60)return `אתמול הטלנו עוגן, והרצף נשמר. ${anchorInv()?`נשארו ${anchorInv()} במלאי.`:'המלאי ריק; כדאי לקנות עוגן חדש באספקה.'}`;
  const hull=weekHull(ws);if(hull<50)return `הסערה פוגעת בספינה: ${hull}/100. כל יומן שנסגר בערב מתקן 10.`;
  const cur=B.find(b=>mins>=b.t0&&mins<b.t1&&!d?.done[b.id]&&b.id!=='work');
  if(cur&&cur.id==='studio'){const gx=S.goals.map(nextTask).find(Boolean);if(gx)return `בלוק הסטודיו התחיל. הצעד הבא במסע "${gx.g.title}": ${gx.t.title}.`}
  if(cur)return `הגיע הזמן: ${cur.title}. אני מחזיק את ההגה.`;
  if(mode==='debrief'&&!d?.closed)return 'לפני שמורידים עוגן: הצלחה אחת, לקח אחד, והצעד הראשון של מחר.';
  const g=d?goals(d):{n:{k:0,p:0,w:0}};
  if(mins>=14*60&&g.n.w<1250)return `לשתות, קפטן. נשארו עוד ${((T.w-g.n.w)/1000).toFixed(1)} ליטר מים להיום.`;
  if(mins>=15*60&&g.n.p<T.pMin)return `דיווח מהמטבח: חסרים ${fmt(T.pMin-g.n.p)} גרם חלבון. טונה או קוטג׳?`;
  const w=now.getDay();if(w>=5&&!(DD[tk]?.acts||[]).length)return 'חופשת חוף! כדאי לבחור משהו כיפי עם הילדים בתכנון של סוף השבוע.';
  const next=B.find(b=>!d?.done[b.id]&&b.t0>mins);
  if(next)return `הבא על המפה: ${next.title} ב־${hm(next.t0)}.`;
  return `ל${boss.name} נשארו ${st.hp} HP. כל משימה היא עוד פגז.`;
}
function storyFor(k){const i=Math.round(parse(k).getTime()/864e5)%STORIES.length;return STORIES[(i+STORIES.length)%STORIES.length].replace('{g}',advGold(k))}
function pendingStory(){const tk=keyOf(new Date()),yk=keyOf(addDays(new Date(),-1));return DD[yk]?.closed&&!S.read[tk]?yk:null}
function renderMate(pop){const face=document.querySelector('.mate .face img');if(face)face.src=crewImage(crewMember(S.crew.selected));const el=$('#mateSay'),nm=esc(crewName(crewMember(S.crew.selected))),yk=!cheer&&pendingStory();
  if(yk){el.innerHTML=`<b>${nm} חזר מהרפתקה:</b> ${esc(storyFor(yk))} <button class="mini" data-act="readstory">תודה, ${nm}</button>`;el.classList.toggle('cheer',!!pop);return}
  el.innerHTML=`<b>${nm}:</b> ${esc(cheer||mateLine())}`;el.classList.toggle('cheer',!!pop);if(pop){void el.offsetWidth}}
/* ---------- motion: one authored moment per action ---------- */
let lastLv=null;
function completeMission(date,mission,value,source){
  const key=keyOf(date);
  if(DD[key]?.done[mission.id]||lockAt(mission,key)!=null)return;
  const point=source.getBoundingClientRect(),before=totals().xp;
  const checkpoint=voyageCheckpoint();
  const completion=mission.id==='workout'&&value==='home'?'home':true;
  recordMission(date,mission.id,completion);
  const entry=day(key),gold=key===keyOf(new Date())&&GOLD_MISSIONS.includes(mission.id)?5:0;
  if(gold&&!entry.goldMissions.includes(mission.id))entry.goldMissions.push(mission.id);
  if(mission.id==='workout')entry.plan=planFor(key);
  touch();render();
  rewardProgress(mission.id,key,point,before,checkpoint,gold);
  springMission(mission.id);
  if(!sceneMotion.matches)navigator.vibrate?.(18);
}
function rewardProgress(kind,key,point,before,checkpoint,gold=0){
  const current=key===keyOf(new Date());
  const victoryXP=current&&renderedImpact?.won?bossReward(weekHull(weekStart(new Date())))[0]:0;
  const points=Math.max(0,totals().xp-before-victoryXP);
  if(current)reactVoyage(kind,null,null,points,checkpoint,null,gold,renderedImpact?.damage||0);
  if(points||gold)playGameSound('complete');
  if(!activeStation&&!sceneMotion.matches&&points)flyXP({getBoundingClientRect:()=>point},points);
}
function flyXP(fromEl,xp){
  if(sceneMotion.matches||!fromEl||!xp)return;
  const a=fromEl.getBoundingClientRect(),t=$('#xpbar').parentElement.getBoundingClientRect();
  const el=document.createElement('div');el.className='fly';el.setAttribute('dir','ltr');el.textContent='+'+xp+' XP';document.body.appendChild(el);
  const hp=$('#captainsDeck .deck-boss-hp')?.getBoundingClientRect();
  const x0=activeScreen==='deck'?Math.min(innerWidth-50,a.left+a.width/2):a.left+a.width/2;
  const y0=activeScreen==='deck'&&hp?.top>120?Math.min(a.top+a.height/2,hp.top-24):a.top+a.height/2;
  const x1=t.left+t.width/2,y1=t.top+t.height/2;
  el.style.left=(x0-el.offsetWidth/2)+'px';el.style.top=(y0-el.offsetHeight/2)+'px';
  const dx=x1-x0,dy=y1-y0;
  el.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${dx*.45}px,${dy*.45-60}px) scale(1.15)`,opacity:1,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(.4)`,opacity:.2}],{duration:740,easing:'cubic-bezier(.3,.1,.2,1)'}).onfinish=()=>{el.remove();const p=$('#lv').closest('.lv');p.classList.remove('pulse');void p.offsetWidth;p.classList.add('pulse')};
}
function levelUp(lv,rank){
  const o=document.createElement('div');o.className='lvup';o.setAttribute('role','alert');
  o.innerHTML=`<div class="badge"><div class="ring"><img src="${captainStill('face-joy')}" alt=""></div><h2>עלית לרמה ${lv}</h2><p>${esc(rank)}</p><img class="lvup-captain" src="${captainStill('level-up')}" alt=""></div>`;
  document.querySelector('.lvup')?.remove();document.body.appendChild(o);setTimeout(()=>o.remove(),2200);
  say(`רמה ${lv}! הצוות גאה בקפטן.`);
  if(sceneMotion.matches)return;
  playCaptainMotion('level-up',o.querySelector('.lvup-captain'));
  o.querySelector('.badge').animate([{transform:'scale(.6)',opacity:0},{transform:'scale(1.06)',opacity:1,offset:.6},{transform:'scale(1)'}],{duration:520,easing:'cubic-bezier(.16,1,.3,1)'});
  for(let i=0;i<(compactDeck.matches?8:14);i++){const b=document.createElement('img');b.className='bit';b.alt='';b.src='assets/img/'+(i%3?'icon-xp':'icon-gold')+'.webp';o.appendChild(b);
    const ang=Math.PI*2*i/(compactDeck.matches?8:14)+Math.random()*.3,dist=76+Math.random()*78,dx=Math.cos(ang)*dist,dy=Math.sin(ang)*dist;
    b.animate([{transform:'translate(0,0) scale(.3) rotate(0)',opacity:0},{transform:`translate(${dx*.7}px,${dy*.7}px) scale(1) rotate(${i*40}deg)`,opacity:1,offset:.35},{transform:`translate(${dx}px,${dy+120}px) scale(.8) rotate(${i*80}deg)`,opacity:0}],{duration:1600+Math.random()*500,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'})}
}
function render(impact){applyAnchors();const counts=syncCrew(),balance=totals();$('#avatarImg').dataset.hat=S.eq.hat;renderMate();renderTop(balance);renderMode();renderQuests();renderFood();renderMove();renderWeekend();renderBoss();if(activeScreen==='shipyard'){renderShop(balance);renderCrew(counts)}renderGoals();$('#conflict').value=S.set.conflict;renderDeck();renderStudy();renderVoyage();if(activeStation==='crew')renderCrewCabin();if(activeStation==='journal')renderRest();drawMap();syncBattleFeedback(impact)}

/* ---------- storage ---------- */
let loadFailed=false,storedSave=null;
function persistData(profile,days){
  try{
    if(localStorage.getItem(LS)!==storedSave){
      $('#status').textContent='היומן עודכן בחלון אחר. אפשר לייצא עותק מהחלון הזה לפני רענון.';
      return false;
    }
    const next=JSON.stringify({S:profile,DD:days});
    if(next!==storedSave)localStorage.setItem(LS,next);
    storedSave=next;
    $('#status').textContent='';
    return true;
  }catch(error){
    $('#status').textContent='הדפדפן לא מאפשר לשמור. כדאי לייצא גיבוי לפני הסגירה.';
    return false;
  }
}
function save(){LEDGER=null;return !loadFailed&&persistData(S,DD)}
const touch=()=>{LEDGER=null;creditFriendship(keyOf(viewDate));save()};
function loadLocal(){
  try{
    storedSave=localStorage.getItem(LS);
    const parsed=JSON.parse(storedSave);
    if(parsed)applyData(parsed,false);
  }catch(error){
    loadFailed=true;
    $('#status').textContent='הנתונים השמורים לא נטענו. הם נשמרו ללא שינוי; יש לייצא גיבוי לפני תיקון.';
  }
}
function prepareData(j,strict=true){
  const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
  if(!obj(j)||!obj(j.S)||!obj(j.DD)||(j.app&&j.app!=='voyage-log')||(j.v&&![1,2,3].includes(j.v)))throw Error('Invalid backup');
  if(Object.keys(j.DD).length>15000)throw Error('Too many days');
  for(const [k,v] of Object.entries(j.DD)){
    if(!isDate(k)||!obj(v))throw Error('Invalid day');
    if(strict){
      if(v.water!=null&&(!Number.isFinite(v.water)||v.water<0||v.water>20000))throw Error('Invalid water');
      if(v.food!=null&&(!Array.isArray(v.food)||v.food.some(f=>!obj(f)||['k','p'].some(n=>f[n]!=null&&(!Number.isFinite(f[n])||f[n]<0||f[n]>(n==='k'?5000:400))))))throw Error('Invalid food');
      if(k>keyOf(new Date())&&(v.rest||v.closed||Object.values(v.done||{}).some(Boolean)||v.acts?.some(a=>a?.status==='done')))throw Error('Future completion');
    }
  }
  if(strict){
    const checkDate=v=>{if(v!=null&&v!==''&&!isDate(v))throw Error('Invalid date')};
    for(const v of Object.values(j.S.owned||{}))checkDate(v);
    for(const k of ['seen','anchorUsed','read'])for(const d of Object.keys(j.S[k]||{}))checkDate(d);
    for(const g of j.S.goals||[]){checkDate(g?.due);checkDate(g?.created);for(const m of g?.milestones||[])for(const t of m?.tasks||[]){checkDate(t?.done);checkDate(t?.day);if(t?.done>keyOf(new Date()))throw Error('Future step')}}
  }
  const profile=normProfile(j.S),days={};for(const [k,v] of Object.entries(j.DD))days[k]=normDay(v);
  for(const g of profile.goals)for(const m of g.milestones)for(const t of m.tasks)if(t.done&&!days[t.done])days[t.done]=normDay();
  return {S:profile,DD:days};
}
function applyPrepared(prepared){
  cancelAI();S=prepared.S;DD=prepared.DD;shopPreview='';resetBattleFeedback();clearVoyageTransient();LEDGER=null;loadFailed=false;
}
function applyData(j,strict=true){applyPrepared(prepareData(j,strict))}

function exportData(){const blob=new Blob([loadFailed?(localStorage.getItem(LS)||'{}'):JSON.stringify({app:'voyage-log',v:3,exported:new Date().toISOString(),S,DD},null,1)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='voyage-log-backup-'+keyOf(new Date())+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-act]');if(!t)return;const a=t.dataset.act,v=t.dataset.v,k=keyOf(viewDate);
  if(a==='gameaudio'){toggleGameSound(t);return}
  if(a==='mapday'){showMapDay(v,t);return}
  if(a==='screen'){screenRoute(v,true,t.dataset.panel);return}
  if(a==='screenpanel'){selectScreenPanel(t);syncScreenVideo();return}
  if(a==='decktap'){
    playDeckTap(t);
    if(v==='boss')openStation('battle');
    if(v==='captain')openStation('journal');
    if(v==='mate')openCrewSpecialty(crewMember(S.crew.selected));
    return;
  }
  if(a==='station'){openStation(v);return}
  if(a==='stationclose'){closeStation();return}
  if(a==='crewdetails'){openCrewDetails(v,t);return}
  if(a.startsWith('adventure')){adventureAction(a,t);return}
  if(a.startsWith('v3')){voyageAction(a,t);return}
  if(a.startsWith('study')){studyAction(a,t);return}
  if(a==='importpick'){$('#importFile').click();return}
  if(a==='guide'){openCrewSpecialty(crewMember(S.crew.selected));return}
  if(a==='crewAI'){askCrew();return}
  if(a==='selectmate'){cancelAI();msgs.crew=null;if(switchMate(v))render();return}
  if(a==='recruit'){cancelAI();msgs.crew=null;if(recruit(v)){render();showRecruitment(v)}return}
  if(a==='closerecruit'){$('#recruitEvent').close();return}
  if(a==='deckdone'){
    const next=nextAvailableQuest();if(!next||next.id!==t.dataset.id)return;
    cancelAI();viewDate=new Date();
    if(next.alt){screenRoute('tasks');render();return}
    completeMission(viewDate,next,true,t);
    return;
  }

  if(!['buy','shoppreview','cancelpreview','shoplocked'].includes(a))pendingBuy=null;if(a!=='reset'&&pendingReset){pendingReset=false;$('#resetBtn').textContent='איפוס כל ההתקדמות'}
  if(a==='mode'){mode=v;renderTop();renderMode();renderMate();return}
  if(a==='nav'){cancelAI();editFood=null;viewDate=v==='0'?new Date():addDays(viewDate,+v);msgs={};render();return}
  if(a==='done'){
    const mission=blocksFor(viewDate).find(block=>block.id===t.dataset.id);
    if(mission)completeMission(viewDate,mission,v||true,t);
    return;
  }
  if(a==='undo'){delete day(k).done[t.dataset.id];touch();render();return}
  if(a==='water'){
    if(k>keyOf(new Date())||!['250','500','-250'].includes(v))return;
    const d=day(k),previous=d.water,task=t.closest('#taskNutrition');
    const next=bounded(previous+Number(v),20000);
    if(next===previous)return;
    const firstWater=previous<T.w&&!d.nutritionCelebrated.water&&next>=T.w;
    const before=firstWater?totals().xp:0,checkpoint=firstWater?voyageCheckpoint():null;
    const point=t.getBoundingClientRect();
    d.water=next;
    recordNutritionMilestones(d);
    touch();
    if((previous>=T.w)!==(next>=T.w)||!previous||!next){
      render();
    }else{
      renderFood();renderQuests();renderMate();
    }
    const button=$(task?'#taskNutrition [data-act=water]':'#food [data-act=water][data-v="'+v+'"]');
    button?.focus({preventScroll:true});
    if(next>previous)waterFeedback(button,previous,next);
    if(next<T.w&&$('#deckVoyageReaction').dataset.rewardKind==='water')clearVoyageReaction();
    if(firstWater)rewardProgress('water',k,point,before,checkpoint);
    return;
  }
  if(a==='delfood'){editFood=null;updateFoodProgress(k,entry=>entry.food.splice(+v,1));return}
  if(a==='editfood'){editFood=+v;renderFood();$('#ef-k')?.focus();return}
  if(a==='savefood'){
    const food=day(k).food[+v];
    if(!food)return;
    const calories=bounded($('#ef-k').value,5000),protein=bounded($('#ef-p').value,400);
    editFood=null;
    updateFoodProgress(k,()=>Object.assign(food,{k:calories,p:protein,src:'manual'}));
    return;
  }
  if(a==='close'){
    if(k>keyOf(new Date())||!['0','1'].includes(v))return;
    const d=day(k),closed=v==='1';if(d.closed===closed)return;
    const before=totals().xp,point=t.getBoundingClientRect(),checkpoint=voyageCheckpoint();
    d.closed=closed;touch();render();
    if(closed)rewardProgress('closed',k,point,before,checkpoint);
    return;
  }
  if(a==='readstory'){S.read[keyOf(new Date())]=true;touch();say('הזהב כבר בקופה. מפליגים הלאה!');renderTop();return}
  if(a==='aiplan'){askPlan();return}
  if(a==='quickplan'){cancelAI();const n=((day(k).quick||0)+1)%QUICK_WORKOUTS.length;day(k).quick=n;day(k).plan={...QUICK_WORKOUTS[n],src:'library'};msgs.plan={t:'נטען אימון קצר בלי ציוד. לחיצה נוספת מחליפה לאימון קצר אחר.'};touch();renderQuests();return}
  if(a==='libplan'){cancelAI();day(k).plan=libPlan(viewDate);msgs.plan={t:'חזרנו לתוכנית המובנית.'};touch();renderQuests();return}
  if(a==='aiideas'){askIdeas();return}
  if(a==='shuffle'){cancelAI();shuffleN++;delete S.sugg[keyOf(weekStart(viewDate))];msgs.ideas=null;touch();renderWeekend();return}
  if(a==='accept'){const ws=weekStart(viewDate),ideas=S.sugg[keyOf(ws)]||libIdeas(ws),i=ideas[+t.dataset.i],dk=t.dataset.k;
    if(planWeekendActivity(ws,dk,i)){if(!S.sugg[keyOf(ws)])S.sugg[keyOf(ws)]=ideas;touch();render()}return}
  if(a==='actset'||a==='actdel'){
    const date=t.dataset.k,activities=DD[date]?.acts,i=Number(t.dataset.i);
    if(!activities?.[i])return;
    const before=totals().xp,point=t.getBoundingClientRect(),checkpoint=voyageCheckpoint();
    if(a==='actdel')activities.splice(i,1);
    else{
      if(!['planned','done','skipped'].includes(v)||activities[i].status===v||v!=='planned'&&date>keyOf(new Date()))return;
      activities[i].status=v;
    }
    touch();render();
    if(v==='done')rewardProgress('family',date,point,before,checkpoint);
    return;
  }
  if(a!=='gdel')pendingGoalDel=null;
  if(a==='gex'){$('#g-title').value='לפתוח עסק קטן להכנסה פסיבית';$('#g-why').focus();return}
  if(a==='gtask'){
    const f=findTask(t.dataset.g,t.dataset.t);if(!f)return;
    const when=t.dataset.k||keyOf(new Date()),was=!!f.t.done;
    if(!was&&(!isDate(when)||when>keyOf(new Date())))return;
    const before=totals().xp,point=t.getBoundingClientRect(),checkpoint=voyageCheckpoint();
    f.t.done=was?null:when;if(!was)day(when);
    touch();render();
    if(!was)rewardProgress('goal',when,point,before,checkpoint);
    return;
  }
  if(a==='gsched'){const f=findTask(t.dataset.g,t.dataset.t);if(!f)return;f.t.day=keyOf(new Date());touch();render();say('שיבצתי את הצעד לרשימת המשימות של היום.');return}
  if(a==='gai'){askGoal(t.dataset.g);return}
  if(a==='gdel'){cancelAI();const id=t.dataset.g;if(pendingGoalDel!==id){pendingGoalDel=id;renderGoals();return}pendingGoalDel=null;S.goals=S.goals.filter(g=>g.id!==id);touch();render();return}
  if(a==='tab'){tab=v;shopPreview='';renderShop();$('#tabs [aria-pressed=true]')?.focus({preventScroll:true});return}
  if(a==='shoppreview'){
    const entry=item(v);
    if(!entry||!Object.hasOwn(S.eq,entry.slot))return;
    shopPreview=v;renderShopPreview();
    $('#shopShowcase').scrollIntoView({block:'nearest',behavior:'instant'});
    $('#shopShowcase [data-act=cancelpreview]')?.focus({preventScroll:true});
    return;
  }
  if(a==='cancelpreview'){
    const selected=shopPreview;
    shopPreview='';renderShopPreview();
    $('#items [data-act=shoppreview][data-v="'+selected+'"]')?.focus();
    return;
  }
  if(a==='shoplocked'){
    const entry=item(v);
    if(!entry)return;
    const missing=Math.max(0,entry.cost-totals().gold);
    t.closest('.item').querySelector('.shop-locked-note').textContent=
      entry.slot==='supply'&&anchorInv()>=2?'יש כבר שני עוגנים במלאי.':
      missing?'חסרים עוד '+fmt(missing)+' זהב. אפשר להשלים משימות או להביס את הבוס.':'הפריט זמין לקנייה.';
    lockedFeedback(t);
    return;
  }
  if(a==='equip'){const i=item(v);if(i&&owns(v)&&S.eq[i.slot]!==v){S.eq[i.slot]=v;shopPreview='';touch();render();reactVoyage('equipment',null,`${i.name} בשימוש.`)}return}
  if(a==='buy'){buyShopItem(v);return}
  if(a==='forgetkey'){cancelAI();try{localStorage.removeItem(KEYLS)}catch(e){}renderSettings();renderVoyage();$('#cfgMsg').textContent='המפתח נמחק מהמכשיר.';return}
  if(a==='export'){exportData();return}
  if(a==='doimport'){
    if(importData&&persistData(importData.S,importData.DD)){
      applyPrepared(importData);importData=null;$('#importAsk').textContent='';shipFrac=0;
      render();renderSettings();$('#cfgMsg').textContent='הגיבוי יובא.';
    }
    return;
  }
  if(a==='reset'){if(!pendingReset){pendingReset=true;t.textContent='לחיצה נוספת תמחק את כל ההתקדמות (ההגדרות והמפתח נשארים)';return}
    pendingReset=false;cancelAI();loadFailed=false;const cfg=S.cfg;S=fresh();S.cfg=cfg;DD={};shopPreview='';resetBattleFeedback();clearVoyageTransient();shipFrac=0;touch();render();t.textContent='איפוס כל ההתקדמות'}
});
document.addEventListener('submit',e=>{
  if(e.target.id==='voyageInsightForm'){e.preventDefault();saveVoyageInsight(e.target);return}
  if(e.target.id==='goalForm'){e.preventDefault();const title=$('#g-title').value.trim();if(!title)return;const how=e.submitter?.dataset.v||'tpl';
    const g=normGoal({id:uid(),title,why:$('#g-why').value.trim(),due:$('#g-due').value||null,created:keyOf(new Date()),milestones:fromTpl(tplFor(title)),src:'template'});
    S.goals.unshift(g);touch();render();say(`מסע חדש על המפה: "${g.title}". הצעד הראשון כבר מחכה.`);if(how==='ai'&&getKey())askGoal(g.id);else if(how==='ai'){msgs['g'+g.id]={t:'אין מפתח Gemini, אז התחלנו מתבנית מובנית. אפשר להוסיף מפתח בהגדרות ולפרק מחדש.',err:1};renderGoals()}return}
  if(e.target.classList.contains('gadd')){e.preventDefault();const inp=e.target.querySelector('input'),v=inp.value.trim();if(!v)return;const g=S.goals.find(x=>x.id===e.target.dataset.g),m=g?.milestones.find(x=>x.id===e.target.dataset.m);if(!m)return;
    m.tasks.push({id:uid(),title:v.slice(0,140),done:null,day:null});touch();renderGoals();renderQuests();return}
  if(e.target.id==='cfgForm'){e.preventDefault();cancelAI();S.cfg.aiConsent=$('#c-consent').checked;const c=S.cfg,val=id=>$(id).value.trim();c.deckAutoplay=$('#c-deck-autoplay').checked;
    c.model=val('#c-model')||DEF_CFG.model;c.mate=val('#c-mate')||DEF_CFG.mate;c.kids=val('#c-kids')||DEF_CFG.kids;c.place=val('#c-place');c.goal=val('#c-goal')||DEF_CFG.goal;c.equip=val('#c-equip')||DEF_CFG.equip;
    const key=val('#c-key');let kmsg='';if(key){try{localStorage.setItem(KEYLS,key);kmsg=' המפתח נשמר במכשיר.'}catch(err){kmsg=' הדפדפן חסם את שמירת המפתח.'}}
    save();render();renderSettings();syncDeckSceneRotation();$('#cfgMsg').textContent='ההגדרות נשמרו.'+kmsg;return}
  if(e.target.id!=='foodForm')return;e.preventDefault();
  const text=$('#f-text').value.trim(),k=keyOf(viewDate);if(!text||busy.food||k>keyOf(new Date()))return;
  const add=(items,note)=>{
    const kc=items.reduce((a,i)=>a+i.k,0),pr=items.reduce((a,i)=>a+i.p,0),unk=items.filter(i=>i.src==='unknown').length;
    msgs.food={t:`נוספו ${items.length} פריטים: בערך ${fmt(kc)} קלוריות ו־${fmt(pr)} גרם חלבון.${unk?` ${unk} לא זוהו; אפשר לתקן אותם ידנית.`:''}${note||''}`,err:!!unk};
    updateFoodProgress(k,entry=>entry.food.push(...items));
    say(`רשמתי ביומן המטבח: ${fmt(kc)} קלוריות, ${fmt(pr)} גרם חלבון.`);
  };
  if(!getKey()||!S.cfg.aiConsent){add(localFood(text));return}
  const epoch=aiEpoch;busy.food=true;msgs.food=null;renderFood();
  estimateFood(text).then(items=>{if(epoch!==aiEpoch)return;busy.food=false;add(items)}).catch(e=>{if(epoch!==aiEpoch)return;busy.food=false;if(e.name==='AbortError')return;add(localFood(text),' (Gemini לא ענה, אז ההערכה לפי הטבלה המובנית.)')})});
document.addEventListener('input',e=>{
  if(e.target.id==='voyageInsight')voyageInsightDraft=e.target.value;
  const f=e.target.dataset?.refl;if(!f)return;const k=keyOf(viewDate);day(k).refl[f]=e.target.value.slice(0,140);touch()});
document.addEventListener('change',e=>{
  if(e.target.id!=='voyageMentorFocus'||!Object.hasOwn(MENTOR_FOCUS,e.target.value))return;
  S.voyage.mentorFocus=e.target.value;
  msgs.mentor=null;
  save();renderVoyage();
});
$('#conflict').addEventListener('change',e=>{S.set.conflict=e.target.value;touch();render()});
$('#importFile').addEventListener('change',async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;
  try{if(f.size>10000000)throw Error('Too large');const j=JSON.parse(await f.text());if(j?.app!=='voyage-log')throw 0;importData=prepareData(j);
    $('#importAsk').innerHTML=`<button class="btn" data-act="doimport">להחליף את הנתונים במכשיר בגיבוי (${Object.keys(j.DD).length} ימים)</button>`}
  catch(err){importData=null;$('#importAsk').textContent='הקובץ הזה הוא לא גיבוי של יומן סיינפלד.'}});
const ro=new ResizeObserver(()=>drawMap());ro.observe($('#mapfig'));
let calendarDay=keyOf(new Date());
function checkRollover(){const now=new Date(),next=keyOf(now);if(next!==calendarDay){const followed=keyOf(viewDate)===calendarDay;cancelAI();clearVoyageTransient();if(followed)viewDate=now;calendarDay=next;mode=minsNow()>=17*60?'debrief':'brief';editFood=null;LEDGER=null;studyFeed=null;studyFeedStatus='idle';render();save();if(activeStation==='news')fetchStudyFeed();return true}return false}
setInterval(()=>{if(checkRollover())return;renderQuests();renderDeck();if(!cheer)renderMate();if(mode==='brief')renderTop()},60000);
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)checkRollover();
  syncDeckSceneRotation();
});
sceneMotion.addEventListener('change',()=>{
  if(sceneMotion.matches){
    for(const portrait of document.querySelectorAll('[data-captain-motion]'))stopCaptainMotion(portrait);
  }
  showDeckScene();
  syncDeckSceneRotation();
});
window.addEventListener('focus',checkRollover);
$('#deckStation').addEventListener('cancel',event=>{event.preventDefault();closeStation()});

if(RM){const v=$('#seaVid');v.removeAttribute('autoplay');v.pause()}
loadLocal();render();renderSettings();if(storedSave===null)save();screenRoute('deck',false);
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
  window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}),{once:true});
}
