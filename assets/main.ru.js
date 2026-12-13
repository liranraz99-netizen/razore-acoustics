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
      data._subject='Новый лид: אקוסטיקה.ישראל';data._template='table';data._captcha='false';data['Страница']=location.href;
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
      d.innerHTML='<div><label for="'+id+'">Источник '+i+' (dB)</label><input id="'+id+'" type="number" step="0.1" inputmode="decimal" value="'+(val||'')+'"></div>';
      list.appendChild(d);
    }
    function calc(){
      var s=0,c=0,max=-1e9;list.querySelectorAll('input').forEach(function(el){var v=num(el);if(v!==null){s+=Math.pow(10,v/10);c++;if(v>max)max=v;}});
      if(!c){out.innerHTML='Введите хотя бы один уровень.';return;}
      var L=10*Math.log10(s);
      out.innerHTML='Суммарный уровень: <b dir="ltr">'+fmt(L)+' dB</b><small>'+c+' источников. Добавка к самому сильному источнику: '+fmt(L-max)+' dB. Расчёт предполагает независимые источники (энергетическое суммирование).</small>';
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
    if(tot===null||b===null){o.innerHTML='Введите оба уровня.';return;}
    var d=tot-b;
    if(d<=0){o.innerHTML='Суммарный уровень должен быть выше уровня фонового шума.';return;}
    var L=10*Math.log10(Math.pow(10,tot/10)-Math.pow(10,b/10));
    var msg=d<3?'Разница менее 3 dB. При такой разнице невозможно надёжно выделить источник, и требуется измерение в других условиях.':(d>=10?'Разница 10 dB или более: влиянием фона можно пренебречь.':'Разница от 3 до 10 dB: требуется поправка на фон.');
    o.innerHTML='Уровень только источника: <b dir="ltr">'+fmt(L)+' dB</b><small>'+msg+'</small>';
  });}
  // מחשבון ירידת רעש עם מרחק
  var dist=document.getElementById('dist');
  if(dist){dist.querySelector('.go').addEventListener('click',function(){
    var L1=num(dist.querySelector('#l1')),r1=num(dist.querySelector('#r1')),r2=num(dist.querySelector('#r2')),ty=dist.querySelector('#stype').value,o=dist.querySelector('.result');
    if(L1===null||!r1||!r2||r1<=0||r2<=0){o.innerHTML='Введите уровень и два положительных расстояния.';return;}
    var k=ty==='line'?10:20,L2=L1-k*Math.log10(r2/r1);
    o.innerHTML='Расчётный уровень на расстоянии '+r2+' м: <b dir="ltr">'+fmt(L2)+' dB</b><small>'+(ty==='line'?'Линейный источник (загруженная дорога или железнодорожный путь): около 3 dB при каждом удвоении расстояния.':'Точечный источник (кондиционер, насос, генератор): около 6 dB при каждом удвоении расстояния.')+' Расчёт только геометрический, без учёта поглощения воздухом, землёй, преград и отражений.</small>';
  });}
  // שאלון: איזה דוח אקוסטי אני צריך
  var q=document.getElementById('quiz');
  if(q){q.addEventListener('submit',function(e){
    e.preventDefault();
    var who=(q.querySelector('input[name="who"]:checked')||{}).value,st=(q.querySelector('input[name="stage"]:checked')||{}).value,src=(q.querySelector('input[name="src"]:checked')||{}).value;
    var o=document.getElementById('quiz-out');
    if(!who||!st||!src){o.hidden=false;o.innerHTML='<p>Пожалуйста, ответьте на три вопроса.</p>';o.focus();return;}
    var R={
      plan:['Акустическое приложение (נספח) к градостроительному плану (תב״ע)','/services/taba-acoustic-appendix/','Прогноз шума от дорог, железных дорог и соседних объектов и определение требований к защите уже на этапе плана.'],
      permit:['Акустический отчёт для разрешения на строительство (היתר בנייה)','/services/permit-acoustic-report/','Экспертное заключение для контроля проектирования согласно Правилам планирования и строительства (акустика) (תקנות התכנון והבנייה (אקוסטיקה)), с обозначением решений на чертежах.'],
      exec:['Акустическая спецификация для выполнения работ','/services/execution-specification/','Детали, материалы и контрольные точки для подрядчика, чтобы итоговый замер был пройден.'],
      form4:['Приёмочные замеры для «формы 4» (טופס 4)','/services/form-4-acceptance-tests/','Полевые замеры после выполнения работ и отчёт, который подаётся в орган власти как условие получения свидетельства о завершении (תעודת גמר).'],
      neighbors:['Проверка шума и экспертное заключение (חוות דעת) для спора соседей','/services/neighbor-dispute-opinion/','Замер в соответствии с Правилами о предотвращении неудобств (תקנות למניעת מפגעים) и отчёт, который можно представить органу власти или суду.'],
      defects:['Экспертное заключение по акустическим дефектам строительства','/services/construction-defects-opinion/','Замер воздушной звукоизоляции и ударного шума между квартирами и сравнение с требованием стандарта.'],
      court:['Экспертное заключение для суда','/services/court-expert-opinion/','Экспертное заключение, составленное в соответствии с процессуальными правилами, с документированными замерами и готовностью к допросу по нему.'],
      mech:['Проверка шума от механических систем','/services/mechanical-noise/','Замер шума от кондиционеров, насосов, генераторов и трансформаторов и рекомендации по снижению.'],
      transport:['Обследование транспортного шума','/services/transport-noise/','Замер и прогноз шума от дорог, поездов и самолётов, проектирование защиты.'],
      factory:['Шумовое обследование для промышленности и производственный шум','/services/occupational-noise/','Картирование шума внутри предприятия и на его границах в соответствии с правилами.']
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
    o.innerHTML='<h3>Предварительная рекомендация: '+r[0]+'</h3><p>'+r[2]+'</p><p class="small">Это лишь общая ориентировка. Решающим является требование органа власти в информационном деле или в решении комиссии. Будем рады изучить ваш случай.</p><div class="cta-row"><a class="btn btn-primary" href="'+r[1]+'">На страницу услуги</a><a class="btn btn-ghost" href="#lead">Получить коммерческое предложение</a></div>';
    o.setAttribute('tabindex','-1');o.focus();
  });}
  // סינון טבלת ערכים
  var flt=document.getElementById('req-filter');
  if(flt){flt.addEventListener('input',function(){var v=flt.value.trim();document.querySelectorAll('[data-filter] tbody tr').forEach(function(tr){tr.hidden=v&&tr.textContent.indexOf(v)===-1;});});}
})();
