/* Crew abilities guide attention only. They never multiply XP, gold, food or hull. */
const CREW = [
  {id:'legacy',name:'אונקל ליאו',role:'הדוד הוותיק',category:'all',target:0,requirement:'איתך מתחילת המסע',ability:'תדריך מאוזן',route:'tasks',line:'צעד קטן, יום אחרי יום. אני כאן ליד ההגה.'},
  {id:'luffy',name:'ג׳רי',role:'רוח ההרפתקה',category:'closed',target:1,requirement:'לסגור יומן של יום אחד',ability:'בחירת המשימה הבאה',route:'tasks',line:'יוצאים להרפתקה! בוחרים משימה אחת שאפשר לעשות עכשיו.'},
  {id:'zoro',name:'אלייך',role:'אימונים והתמדה',category:'workout',target:3,requirement:'להשלים 3 אימונים',ability:'גישה לתוכנית האימון',route:'tasks',line:'מתמקדים בצעד אחד. אימון מתאים ליכולת שלך הוא התקדמות.'},
  {id:'nami',name:'ג׳ורג׳',role:'ניווט ותכנון',category:'goal',target:3,requirement:'להשלים 3 צעדים במסעות',ability:'מפת ההתקדמות',route:'voyages',line:'נבדוק את המפה ונבחר את הצעד הבא לפני שמפליגים.'},
  {id:'sanji',name:'מוכר המרק',role:'יומן המטבח',category:'protein',target:3,requirement:'לתעד 3 ימים ביעד החלבון',ability:'גישה מהירה ליומן המזון',route:'kitchen',line:'המטבח פתוח. נרשום מה אכלת ונבחן את היום בלי שיפוט.'},
  {id:'chopper',name:'קריימר',role:'מים והתאוששות',category:'water',target:3,requirement:'לתעד 3 ימים ביעד המים',ability:'מעקב שתייה ומנוחה',route:'kitchen',line:'גם מנוחה היא חלק מהדרך. נבדוק איך ההרגשה ואת יומן השתייה.'},
  {id:'usopp',name:'ניומן',role:'אומץ ליצור',category:'studio',target:3,requirement:'להשלים 3 בלוקים בסטודיו',ability:'צעד יצירתי קטן',route:'voyages',line:'גם רעיון גדול מתחיל בניסיון קטן. מה אפשר ליצור בבלוק הקרוב?'},
  {id:'robin',name:'מר פיטרמן',role:'למידה וסקרנות',category:'arabic',target:5,requirement:'להשלים 5 ימי למידה',ability:'כרטיס למידה שבועי',route:'deck',line:'כל רעיון חדש פותח דלת. נחזור לכרטיס של השבוע ונבחר צעד אחד ליישום.'},
  {id:'vivi',name:'פרנק',role:'משפחה וקשר',category:'familyKids',target:3,requirement:'להשלים 3 זמני משפחה או פעילויות ילדים',ability:'תכנון זמן משותף',route:'voyages',line:'נפנה מקום לאנשים שלנו. איזו פעילות פשוטה תתאים לכולם?'}
];
