(function(){
  'use strict';
  // תפריט נייד
  var t=document.querySelector('.navtoggle'),n=document.getElementById('mainnav');
  if(t&&n){
    t.addEventListener('click',function(){var o=n.classList.toggle('open');t.setAttribute('aria-expanded',o?'true':'false');});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&n.classList.contains('open')){n.classList.remove('open');t.setAttribute('aria-expanded','false');t.focus();}});
  }
  // טופס פנייה: שליחה דרך FormSubmit. הודעת הצלחה רק אחרי אישור מהשרת.
  var FS='https://formsubmit.co/ajax/475b3f586f0f0b23b7e3ad938a823eb4';
  document.querySelectorAll('form.form').forEach(function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var err=f.querySelector('.form-err');
      if(!f.checkValidity()){f.reportValidity();return;}
      var hp=f.querySelector('[name="_honey"]');if(hp&&hp.value){return;}
      var data={};new FormData(f).forEach(function(v,k){if(k!=='_honey'&&k!=='_next'&&typeof v==='string'&&v!==''){data[k]=v;}});
      data._subject='ליד חדש: אקוסטיקה.ישראל';data._template='table';data._captcha='false';data['עמוד']=location.href;
      var b=f.querySelector('button[type="submit"]');if(b){b.disabled=true;b.setAttribute('aria-busy','true');}
      if(err){err.hidden=true;}
      fetch(FS,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)})
        .then(function(r){if(!r.ok){throw new Error('HTTP '+r.status);}return r.json().catch(function(){return {};});})
        .then(function(j){if(j&&(j.success===false||j.success==='false')){throw new Error('rejected');}
          var ok=f.parentNode.querySelector('.form-ok');f.hidden=true;
          if(ok){ok.classList.add('show');ok.setAttribute('tabindex','-1');ok.focus();}})
        .catch(function(){if(b){b.disabled=false;b.removeAttribute('aria-busy');}if(err){err.hidden=false;err.focus();}});
    });
  });
  function num(el){var v=parseFloat(String(el.value).replace(',','.'));return isFinite(v)?v:null;}
  function fmt(x){return (Math.round(x*10)/10).toFixed(1);}
  // מחשבון חיבור דציבלים
  var sumBox=document.getElementById('dbsum');
  if(sumBox){
    var list=sumBox.querySelector('.levels'),out=sumBox.querySelector('.result');
    function addRow(val){
      var i=list.children.length+1,id='lv'+Date.now()+i;
      var d=document.createElement('div');d.className='row';
      d.innerHTML='<div><label for="'+id+'">מקור '+i+' (dB)</label><input id="'+id+'" type="number" step="0.1" inputmode="decimal" value="'+(val||'')+'"></div>';
      list.appendChild(d);
    }
    function calc(){
      var s=0,c=0,max=-1e9;list.querySelectorAll('input').forEach(function(el){var v=num(el);if(v!==null){s+=Math.pow(10,v/10);c++;if(v>max)max=v;}});
      if(!c){out.innerHTML='הזינו לפחות מפלס אחד.';return;}
      var L=10*Math.log10(s);
      out.innerHTML='מפלס כולל: <b dir="ltr">'+fmt(L)+' dB</b><small>'+c+' מקורות. התוספת מעל המקור החזק ביותר: '+fmt(L-max)+' dB. החישוב מניח מקורות בלתי תלויים (חיבור אנרגטי).</small>';
    }
    addRow('55');addRow('55');
    sumBox.querySelector('.add').addEventListener('click',function(){addRow('');list.lastChild.querySelector('input').focus();});
    sumBox.querySelector('.go').addEventListener('click',calc);
    sumBox.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();calc();}});
  }
  // מחשבון חיסור רעש רקע
  var bg=document.getElementById('dbsub');
  if(bg){bg.querySelector('.go').addEventListener('click',function(){
    var tot=num(bg.querySelector('#tot')),b=num(bg.querySelector('#bgl')),o=bg.querySelector('.result');
    if(tot===null||b===null){o.innerHTML='הזינו את שני המפלסים.';return;}
    var d=tot-b;
    if(d<=0){o.innerHTML='המפלס הכולל חייב להיות גבוה ממפלס הרקע.';return;}
    var L=10*Math.log10(Math.pow(10,tot/10)-Math.pow(10,b/10));
    var msg=d<3?'ההפרש קטן מ־3 dB. בהפרש כזה אי אפשר לבודד את המקור באמינות, ונדרשת מדידה בתנאים אחרים.':(d>=10?'ההפרש 10 dB או יותר: השפעת הרקע זניחה.':'ההפרש בין 3 ל־10 dB: נדרש תיקון רקע.');
    o.innerHTML='מפלס המקור לבדו: <b dir="ltr">'+fmt(L)+' dB</b><small>'+msg+'</small>';
  });}
  // מחשבון ירידת רעש עם מרחק
  var dist=document.getElementById('dist');
  if(dist){dist.querySelector('.go').addEventListener('click',function(){
    var L1=num(dist.querySelector('#l1')),r1=num(dist.querySelector('#r1')),r2=num(dist.querySelector('#r2')),ty=dist.querySelector('#stype').value,o=dist.querySelector('.result');
    if(L1===null||!r1||!r2||r1<=0||r2<=0){o.innerHTML='הזינו מפלס ושני מרחקים חיוביים.';return;}
    var k=ty==='line'?10:20,L2=L1-k*Math.log10(r2/r1);
    o.innerHTML='מפלס משוער במרחק '+r2+' מ׳: <b dir="ltr">'+fmt(L2)+' dB</b><small>'+(ty==='line'?'מקור קווי (כביש עמוס או מסילה): כ־3 dB לכל הכפלת מרחק.':'מקור נקודתי (מזגן, משאבה, גנרטור): כ־6 dB לכל הכפלת מרחק.')+' החישוב גאומטרי בלבד, בלי בליעת אוויר, קרקע, מחסומים והחזרות.</small>';
  });}
  // שאלון: איזה דוח אקוסטי אני צריך
  var q=document.getElementById('quiz');
  if(q){q.addEventListener('submit',function(e){
    e.preventDefault();
    var who=(q.querySelector('input[name="who"]:checked')||{}).value,st=(q.querySelector('input[name="stage"]:checked')||{}).value,src=(q.querySelector('input[name="src"]:checked')||{}).value;
    var o=document.getElementById('quiz-out');
    if(!who||!st||!src){o.hidden=false;o.innerHTML='<p>אנא ענו על שלוש השאלות.</p>';o.focus();return;}
    var R={
      plan:['נספח אקוסטי לתב״ע','/services/taba-acoustic-appendix/','חיזוי רעש מכבישים, מסילות ושימושים סמוכים, וקביעת הנחיות מיגון כבר בשלב התכנית.'],
      permit:['דוח אקוסטי להיתר בנייה','/services/permit-acoustic-report/','חוות דעת לבקרת התכן לפי תקנות התכנון והבנייה (אקוסטיקה), עם סימון הפתרונות בתוכניות.'],
      exec:['מפרט אקוסטי לביצוע','/services/execution-specification/','פרטים, חומרים ונקודות בקרה לקבלן, כדי שהמדידה בסוף תעבור.'],
      form4:['מדידות קבלה לטופס 4','/services/form-4-acceptance-tests/','מדידות שטח אחרי הביצוע ודוח שמוגש לרשות כתנאי לתעודת גמר.'],
      neighbors:['בדיקת רעש וחוות דעת לסכסוך שכנים','/services/neighbor-dispute-opinion/','מדידה לפי התקנות למניעת מפגעים ודוח שאפשר להציג לרשות או לבית משפט.'],
      defects:['חוות דעת לליקויי בנייה אקוסטיים','/services/construction-defects-opinion/','מדידת בידוד אוויר ורעש הלימה בין דירות והשוואה לדרישת התקן.'],
      court:['חוות דעת מומחה לבית משפט','/services/court-expert-opinion/','חוות דעת ערוכה לפי סדרי הדין, עם מדידות מתועדות ונכונות להיחקר עליה.'],
      mech:['בדיקת רעש ממערכות מכניות','/services/mechanical-noise/','מדידת רעש ממזגנים, משאבות, גנרטורים ושנאים והמלצות להפחתה.'],
      transport:['סקר רעש תחבורה','/services/transport-noise/','מדידה וחיזוי של רעש כבישים, רכבות ומטוסים, ותכנון מיגון.'],
      factory:['סקר רעש לתעשייה ורעש תעסוקתי','/services/occupational-noise/','מיפוי רעש בתוך המפעל ובגבולותיו מול התקנות.']
    };
    var key='permit';
    if(src==='neighbor')key=(who==='lawyer'?'court':'neighbors');
    else if(src==='floor')key=(who==='lawyer'?'court':'defects');
    else if(src==='mech')key=(st==='built'?'mech':'permit');
    else if(src==='road')key=(st==='plan'?'plan':(st==='built'?'transport':'permit'));
    else if(src==='factory')key='factory';
    else{ key={plan:'plan',permit:'permit',exec:'exec',built:'form4'}[st]||'permit'; }
    if(who==='lawyer'&&key!=='court'&&st==='built')key='court';
    var r=R[key];
    o.hidden=false;
    o.innerHTML='<h3>ההמלצה הראשונית: '+r[0]+'</h3><p>'+r[2]+'</p><p class="small">זו הכוונה כללית בלבד. דרישת הרשות בתיק המידע או בהחלטת הוועדה קובעת. נשמח לבדוק את המקרה שלכם.</p><div class="cta-row"><a class="btn btn-primary" href="'+r[1]+'">לעמוד השירות</a><a class="btn btn-ghost" href="#lead">לקבלת הצעת מחיר</a></div>';
    o.setAttribute('tabindex','-1');o.focus();
  });}
  // סינון טבלת ערכים
  var flt=document.getElementById('req-filter');
  if(flt){flt.addEventListener('input',function(){var v=flt.value.trim();document.querySelectorAll('[data-filter] tbody tr').forEach(function(tr){tr.hidden=v&&tr.textContent.indexOf(v)===-1;});});}
})();
