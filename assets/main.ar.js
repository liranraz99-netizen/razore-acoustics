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
      data._subject='عميل محتمل جديد: אקוסטיקה.ישראל';data._template='table';data._captcha='false';data['صفحة']=location.href;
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
      d.innerHTML='<div><label for="'+id+'">المصدر '+i+' (dB)</label><input id="'+id+'" type="number" step="0.1" inputmode="decimal" value="'+(val||'')+'"></div>';
      list.appendChild(d);
    }
    function calc(){
      var s=0,c=0,max=-1e9;list.querySelectorAll('input').forEach(function(el){var v=num(el);if(v!==null){s+=Math.pow(10,v/10);c++;if(v>max)max=v;}});
      if(!c){out.innerHTML='أدخل مستوى واحدًا على الأقل.';return;}
      var L=10*Math.log10(s);
      out.innerHTML='المستوى الكلي: <b dir="ltr">'+fmt(L)+' dB</b><small>'+c+' مصادر. الزيادة فوق المصدر الأقوى: '+fmt(L-max)+' dB. يفترض الحساب مصادر مستقلة (جمع طاقي).</small>';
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
    if(tot===null||b===null){o.innerHTML='أدخلوا المستويين.';return;}
    var d=tot-b;
    if(d<=0){o.innerHTML='يجب أن يكون المستوى الكلي أعلى من مستوى الخلفية.';return;}
    var L=10*Math.log10(Math.pow(10,tot/10)-Math.pow(10,b/10));
    var msg=d<3?'الفرق أقل من 3 dB. مع فرق كهذا لا يمكن عزل المصدر بموثوقية، ويلزم إجراء قياس في ظروف أخرى.':(d>=10?'الفرق 10 dB أو أكثر: تأثير الضجيج الخلفي ضئيل.':'الفرق بين 3 و10 dB: يلزم تصحيح الضجيج الخلفي.');
    o.innerHTML='مستوى المصدر وحده: <b dir="ltr">'+fmt(L)+' dB</b><small>'+msg+'</small>';
  });}
  // מחשבון ירידת רעש עם מרחק
  var dist=document.getElementById('dist');
  if(dist){dist.querySelector('.go').addEventListener('click',function(){
    var L1=num(dist.querySelector('#l1')),r1=num(dist.querySelector('#r1')),r2=num(dist.querySelector('#r2')),ty=dist.querySelector('#stype').value,o=dist.querySelector('.result');
    if(L1===null||!r1||!r2||r1<=0||r2<=0){o.innerHTML='أدخل مستوى ومسافتين موجبتين.';return;}
    var k=ty==='line'?10:20,L2=L1-k*Math.log10(r2/r1);
    o.innerHTML='المستوى التقديري على مسافة '+r2+' م: <b dir="ltr">'+fmt(L2)+' dB</b><small>'+(ty==='line'?'مصدر خطي (طريق مزدحم أو سكة حديدية): نحو 3 dB لكل مضاعفة للمسافة.':'مصدر نقطي (مكيّف، مضخة، مولّد): نحو 6 dB لكل مضاعفة للمسافة.')+' الحساب هندسي فقط، من دون امتصاص الهواء والأرض والحواجز والانعكاسات.</small>';
  });}
  // שאלון: איזה דוח אקוסטי אני צריך
  var q=document.getElementById('quiz');
  if(q){q.addEventListener('submit',function(e){
    e.preventDefault();
    var who=(q.querySelector('input[name="who"]:checked')||{}).value,st=(q.querySelector('input[name="stage"]:checked')||{}).value,src=(q.querySelector('input[name="src"]:checked')||{}).value;
    var o=document.getElementById('quiz-out');
    if(!who||!st||!src){o.hidden=false;o.innerHTML='<p>يُرجى الإجابة عن الأسئلة الثلاثة.</p>';o.focus();return;}
    var R={
      plan:['ملحق (נספח) صوتي لمخطط هيكلي (תב״ע)','/services/taba-acoustic-appendix/','توقّع الضجيج الصادر عن الطرق والسكك الحديدية والاستخدامات المجاورة، وتحديد إرشادات الحماية منذ مرحلة المخطط.'],
      permit:['تقرير صوتي لرخصة البناء (היתר בנייה)','/services/permit-acoustic-report/','رأي خبير لمراقبة التصميم وفق أنظمة التخطيط والبناء (الصوتيات) (תקנות התכנון והבנייה (אקוסטיקה))، مع تأشير الحلول على المخططات.'],
      exec:['مواصفات صوتية للتنفيذ','/services/execution-specification/','تفاصيل ومواد ونقاط رقابة للمقاول، كي ينجح القياس في النهاية.'],
      form4:['قياسات القبول لنموذج 4 (טופס 4)','/services/form-4-acceptance-tests/','قياسات ميدانية بعد التنفيذ وتقرير يُقدَّم إلى السلطة كشرط للحصول على شهادة إتمام (תעודת גמר).'],
      neighbors:['فحص الضجيج ورأي خبير (חוות דעת) لنزاع الجيران','/services/neighbor-dispute-opinion/','قياس وفق أنظمة منع المكاره (תקנות למניעת מפגעים) وتقرير يمكن تقديمه إلى السلطة أو إلى المحكمة.'],
      defects:['رأي خبير بشأن عيوب البناء الصوتية','/services/construction-defects-opinion/','قياس العزل الصوتي الهوائي وضجيج الصدم بين الشقق ومقارنته بمتطلبات المواصفة.'],
      court:['رأي خبير للمحكمة','/services/court-expert-opinion/','رأي خبير مُعدّ وفق أصول المحاكمات، مع قياسات موثّقة واستعداد للاستجواب بشأنه.'],
      mech:['فحص الضجيج الصادر عن الأنظمة الميكانيكية','/services/mechanical-noise/','قياس الضجيج الصادر عن المكيّفات والمضخات والمولّدات والمحولات، وتوصيات للتخفيض.'],
      transport:['مسح ضجيج المواصلات','/services/transport-noise/','قياس وتوقّع ضجيج الطرق والقطارات والطائرات، وتصميم الحماية.'],
      factory:['مسح الضجيج للصناعة والضجيج المهني','/services/occupational-noise/','رسم خريطة الضجيج داخل المصنع وعلى حدوده مقابل الأنظمة.']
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
    o.innerHTML='<h3>التوصية الأولية: '+r[0]+'</h3><p>'+r[2]+'</p><p class="small">هذا توجيه عام فقط. المرجع هو اشتراط السلطة في ملف المعلومات أو في قرار اللجنة. يسعدنا فحص حالتكم.</p><div class="cta-row"><a class="btn btn-primary" href="'+r[1]+'">إلى صفحة الخدمة</a><a class="btn btn-ghost" href="#lead">للحصول على عرض سعر</a></div>';
    o.setAttribute('tabindex','-1');o.focus();
  });}
  // סינון טבלת ערכים
  var flt=document.getElementById('req-filter');
  if(flt){flt.addEventListener('input',function(){var v=flt.value.trim();document.querySelectorAll('[data-filter] tbody tr').forEach(function(tr){tr.hidden=v&&tr.textContent.indexOf(v)===-1;});});}
})();
