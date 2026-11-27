/* 바른컨설팅 시안 v7 — 화면 동작. 기한 계산 조문은 국가법령정보센터 원문 확인(2026-11-25). */
(function(){
  'use strict';
  var $=function(s,r){return (r||document).querySelector(s);}, $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
  var DAY=864e5, WK=['일','월','화','수','목','금','토'];
  var reduce=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  function today(){var d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate());}
  function parse(s){if(!s)return null;var p=s.split('-');var d=new Date(+p[0],+p[1]-1,+p[2]);return isNaN(d)?null:d;}
  function addDays(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);}
  function addMonths(d,n){var y=d.getFullYear(),m=d.getMonth()+n,last=new Date(y,m+1,0).getDate();return new Date(y,m,Math.min(d.getDate(),last));}
  function fmt(d){return d.getFullYear()+'. '+(d.getMonth()+1)+'. '+d.getDate()+'.';}
  function fmtS(d){return d.getFullYear()+'.'+(d.getMonth()+1)+'.'+d.getDate();}
  function diff(a,b){return Math.round((b-a)/DAY);}
  function leftText(n){return n>0?n+'일 남음':(n===0?'오늘이 마지막 날':(-n)+'일 지남');}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function scrollToEl(el,off){if(!el)return;var y=el.getBoundingClientRect().top+window.scrollY-(off||100);window.scrollTo({top:y,behavior:reduce?'auto':'smooth'});}

  /* ===== 상황 정의 ===== */
  var SIT={
    w_dismiss:{role:'w',label:'해고 통보를 받았다',date:'해고된 날',calc:['m',3],what:'노동위원회 부당해고 구제신청 마감',law:'근로기준법 제28조 제2항',note:'상시 4명 이하 사업장은 적용되는 규정이 다를 수 있습니다(제11조 제2항). 노무사가 먼저 확인합니다.'},
    w_wage:{role:'w',label:'월급이나 퇴직금을 못 받았다',date:'퇴직한 날',calc:['a',14],what:'회사가 모든 금품을 정산해야 하는 날',law:'근로기준법 제36조, 제49조',note:'이 날이 지나도 정산이 없으면 노동청 진정을 검토합니다. 임금채권은 3년간 행사하지 않으면 소멸시효가 완성됩니다(제49조).'},
    w_resign:{role:'w',label:'회사에서 권고사직을 제안받았다',date:'퇴직했거나 퇴직할 날',calc:['m',12],noShift:true,what:'구직급여를 받을 수 있는 기간이 끝나는 날',law:'고용보험법 제48조, 제58조',note:'사직서에 서명하기 전에 퇴사 사유가 어떻게 적히는지 확인하세요. 구직급여는 이 기간 안에 정해진 날수만큼만 나와서, 퇴직 뒤 실업 신고가 늦으면 받을 날수가 줄어듭니다. 퇴사 사유에 따라 수급 자격이 달라질 수 있어 노무사가 함께 봅니다.'},
    w_injury:{role:'w',label:'일하다 다쳤다',calc:null,law:'산업재해보상보험법',cls:'B',say:'진단서와 사고 경위 기록을 먼저 챙겨 두세요.',note:'산재 보험급여는 종류에 따라 청구 기한이 달라 여기서 계산하지 않고 노무사가 확인합니다.'},
    w_harass:{role:'w',label:'직장에서 괴롭힘을 겪고 있다',calc:null,law:'근로기준법 제76조의2, 제76조의3',cls:'B',say:'일시, 들은 말, 목격자를 기록해 두세요.',note:'회사에 신고하면 사용자는 지체 없이 조사해야 합니다. 신고 방법과 증거 정리는 상담에서 안내합니다.'},
    b_resign:{role:'b',label:'직원이 퇴사했다',date:'퇴직한 날',calc:['a',14],what:'임금·퇴직금 등 모든 금품 정산 마감',law:'근로기준법 제36조',note:'특별한 사정이 있으면 당사자 합의로 기일을 연장할 수 있습니다(제36조 단서).'},
    b_notice:{role:'b',label:'노동청·노동위원회에서 서류를 받았다',date:'서류에 적힌 제출·출석 날짜',calc:['g',0],what:'서류에 적힌 제출·출석 날짜',law:'근로기준법 제13조',cls:'A',note:'노동위원회나 근로감독관의 요구가 있으면 지체 없이 보고하거나 출석해야 합니다.'},
    b_dismiss:{role:'b',label:'직원을 해고해야 할 것 같다',date:'해고하려는 날',calc:['b',30],what:'해고 예고를 해야 하는 마지막 날',law:'근로기준법 제26조, 제27조',note:'30일 전에 예고하지 않으면 30일분 이상의 통상임금을 줘야 하고, 사유와 시기를 서면으로 알려야 효력이 있습니다.'},
    b_harass:{role:'b',label:'직원이 괴롭힘을 신고했다',calc:null,law:'근로기준법 제76조의3',cls:'A',due:'지체 없이',say:'신고를 받았다면 지체 없이 조사를 시작해야 합니다.',note:'조사 기간에는 피해를 주장하는 직원을 보호하는 조치도 검토해야 합니다.'},
    b_rules:{role:'b',label:'근로계약서·취업규칙을 정비하고 싶다',calc:null,law:'근로기준법 제93조',cls:'C',say:'정해진 기한은 없습니다. 법 개정이나 인원 변동이 있을 때 점검합니다.',note:'상시 10명 이상 사업장은 취업규칙을 작성해 신고하고, 바꿀 때도 신고해야 합니다.'},
    b_subsidy:{role:'b',label:'정부지원금 대상인지 알고 싶다',calc:null,law:'',cls:'C',say:'상시 근로자 수와 도입하려는 제도를 알려 주세요.',note:'지원금은 해마다 요건, 금액, 예산이 바뀌고 신청 기한이 있습니다. 그해 고용노동부 공고를 기준으로 노무사가 확인합니다.'},
    b_advice:{role:'b',label:'정기적으로 물어볼 노무사가 필요하다',calc:null,law:'',cls:'C',say:'담당 노무사를 정해 수시로 상담합니다.',note:'비용은 상시 근로자 수에 따라 정하며 상담 후 서면으로 안내합니다.'},
    b_edu:{role:'b',label:'직원 법정의무교육을 맡기고 싶다',calc:null,law:'',cls:'C',say:'법정의무교육을 노무사가 직접 강의합니다.',note:'인원과 희망 월을 알려 주시면 업종에 맞춘 교안을 준비합니다.'}
  };
  var EXTRA={f_rules:'Bilingual contracts and work rules',f_memo:'Labor law memo for HQ',f_harass:'Harassment complaint or dismissal',other:'그 밖의 질문'};
  var ORDER={b:['b_resign','b_notice','b_dismiss','b_harass','b_rules','b_subsidy','b_advice','b_edu'],w:['w_dismiss','w_resign','w_wage','w_injury','w_harass']};
  var HERO={b:['b_resign','b_notice','b_dismiss','b_harass','b_rules','b_subsidy'],w:['w_dismiss','w_resign','w_wage','w_injury','w_harass']};

  function deadline(key,dateStr){
    var s=SIT[key];if(!s||!s.calc)return null;var d=parse(dateStr);if(!d)return null;
    var t=s.calc[0],n=s.calc[1],end=t==='m'?addMonths(d,n):t==='a'?addDays(d,n):t==='b'?addDays(d,-n):d,shift=0,wk=end.getDay();
    if((t==='m'||t==='a')&&!s.noShift){if(wk===6)shift=2;else if(wk===0)shift=1;}
    var fin=shift?addDays(end,shift):end;
    return {end:end,shifted:shift?fin:null,left:diff(today(),fin)};
  }
  function classify(key,dateStr){
    if(!key)return null; if(EXTRA[key])return key==='f_harass'?'A':'C';
    var s=SIT[key]; if(s.cls)return s.cls; var dl=deadline(key,dateStr); if(!dl)return 'B'; return dl.left<=30?'A':'B';
  }
  var CLS={A:{t:'A 긴급',m:'기한이 가까운 사안입니다. 노무사가 먼저 확인하고 연락드립니다. 급하시면 바로 전화 주세요.'},
           B:{t:'B 상담 예약',m:'노무사가 내용을 읽고 상담 일정을 잡아 연락드립니다.'},
           C:{t:'C 일반 안내',m:'필요한 안내와 자료를 먼저 보내 드리고, 원하시면 상담으로 진행합니다.'}};

  /* ===== 머리·안내 단추 ===== */
  var guide=$('.guide');
  function onScroll(){if(guide)guide.classList.toggle('off',window.scrollY<700);}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  /* ===== 업무 분야 탭 ===== */
  var tabs=$$('.tab');
  function selTab(id,focus){tabs.forEach(function(t){var on=t.getAttribute('aria-controls')==='p-'+id;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;var p=document.getElementById(t.getAttribute('aria-controls'));if(p)p.hidden=!on;if(on&&focus)t.focus();});}
  tabs.forEach(function(t,i){t.addEventListener('click',function(){selTab(t.getAttribute('aria-controls').slice(2));});
    t.addEventListener('keydown',function(e){var k=e.key;if(k==='ArrowRight'||k==='ArrowLeft'){e.preventDefault();var j=(i+(k==='ArrowRight'?1:tabs.length-1))%tabs.length;selTab(tabs[j].getAttribute('aria-controls').slice(2),true);}});});
  document.addEventListener('click',function(e){var a=e.target.closest('[data-tab]');if(!a||!tabs.length)return;e.preventDefault();selTab(a.dataset.tab);
    var row=a.dataset.row?document.getElementById('row-'+a.dataset.row):null;scrollToEl(row||$('#svc'),row?140:90);
    if(row){row.style.transition='background .6s';row.style.background='#F3E7CF';setTimeout(function(){row.style.background='';},1400);}});

  /* ===== 절차 ===== */
  var PROC={
    rules:{src:'바른컨설팅 홈페이지 「규정정비 컨설팅」 원문의 4단계 (2026-11-25 확인)',steps:[
      ['현황진단','지금 쓰는 규정 일체를 검토하고 관리자를 인터뷰합니다.'],
      ['규정개정안 제시','취업규칙, 근로계약서, 노사협의회, 그 밖의 법정 구비서류 개정안을 드립니다.'],
      ['제정·개정 절차','직원설명회를 열고 의견 청취와 동의 절차를 밟습니다.'],
      ['고용노동부 신고','바뀐 취업규칙을 신고합니다.']]},
    lr:{src:'바른컨설팅 홈페이지 「노사관계 컨설팅」 원문의 5단계 (2026-11-25 확인)',steps:[
      ['환경·현황 분석','기업을 둘러싼 대내외 환경과 기업 현황을 분석합니다.'],
      ['심층 인터뷰','노사관계자를 깊이 인터뷰합니다.'],
      ['개선 사항 도출','갈등과 분쟁의 원인이 될 문제를 찾고 결과를 분석합니다.'],
      ['개선 방안 수립','제도를 정비하고 앞으로의 인사노무관리 방안을 세웁니다.'],
      ['실행과 피드백','개선안을 실행하고 결과를 다시 점검합니다.']]},
    case:{src:'바른컨설팅 홈페이지 「부당해고 징계 등」 원문의 노동위원회 심판사건 처리 순서 (2026-11-25 확인)',steps:[
      ['구제신청서 접수','사건번호가 붙고 담당 조사관이 정해집니다.'],
      ['관할 검토','어느 노동위원회가 맡을지 검토합니다.'],
      ['사건처리계획 수립','사건 접수 알림과 함께 답변서 제출 요구가 나갑니다.'],
      ['신청요건 조사','제척기간, 당사자적격 등을 조사하고 조사보고서를 씁니다.'],
      ['심문회의','당사자와 증인을 심문하고 판정회의를 엽니다.'],
      ['판정서 송달','구제명령, 기각 또는 각하 판정이 송달됩니다.']]}
  };
  var stepsEl=$('#steps'),srcEl=$('#steps-src'),ptabs=$$('.ptab');
  function showProc(k){var p=PROC[k];if(!p||!stepsEl)return;ptabs.forEach(function(b){b.setAttribute('aria-selected',b.dataset.p===k);});
    stepsEl.innerHTML=p.steps.map(function(s,i){return '<li><span class="hx" aria-hidden="true">'+(i+1)+'</span><div><h4>'+esc(s[0])+'</h4><p>'+esc(s[1])+'</p></div></li>';}).join('');
    srcEl.textContent='출처: '+p.src;}
  ptabs.forEach(function(b){b.addEventListener('click',function(){showProc(b.dataset.p);});});
  document.addEventListener('click',function(e){var a=e.target.closest('[data-ptab]');if(!a)return;e.preventDefault();showProc(a.dataset.ptab);scrollToEl($('#process'),90);});
  showProc('rules');

  /* ===== 기한 확인 ===== */
  var cRole=$('#c-role'),cSitQ=$('#c-sit-q'),cSit=$('#c-sit'),cDateQ=$('#c-date-q'),cDate=$('#c-date'),cDateLab=$('#c-date-lab'),out=$('#readout');
  var st={role:null,sit:null};
  function press(group,btn){$$('.chip',group).forEach(function(b){b.setAttribute('aria-pressed',b===btn?'true':'false');});}
  if(cRole){
    cRole.addEventListener('click',function(e){var b=e.target.closest('.chip');if(!b)return;press(cRole,b);st.role=b.dataset.role;st.sit=null;
      cSit.innerHTML=HERO[st.role].map(function(k){return '<button type="button" class="chip" data-sit="'+k+'" aria-pressed="false">'+SIT[k].label+'</button>';}).join('');
      cSitQ.classList.remove('hidden');cDateQ.classList.add('hidden');render(false);});
    cSit.addEventListener('click',function(e){var b=e.target.closest('.chip');if(!b)return;press(cSit,b);st.sit=b.dataset.sit;var s=SIT[st.sit];
      if(s.calc){cDateLab.textContent=s.date;cDateQ.classList.remove('hidden');}else cDateQ.classList.add('hidden');render(true);});
    cDate.addEventListener('input',function(){render(true);});
  }
  function render(anim){
    var s=st.sit&&SIT[st.sit],h='';
    if(!s)h='<p class="empty">구분과 상황을 고르고 날짜를 넣으면 마감일이 여기에 나옵니다.</p>';
    else if(s.calc){var dl=deadline(st.sit,cDate.value);
      if(!dl)h='<p class="empty">'+esc(s.date)+'을 넣어 주세요.</p>';
      else{var f=dl.shifted||dl.end;
        h='<p class="k">'+esc(s.what)+'</p><span class="date">'+fmt(f)+'<small>('+WK[f.getDay()]+')</small></span>'+
          '<p><span class="left'+(dl.left<=30?' urgent':'')+'">'+leftText(dl.left)+'</span></p><p class="basis">근거 '+esc(s.law)+'</p>'+
          (dl.shifted?'<p class="note">계산한 마지막 날('+fmtS(dl.end)+')이 '+(dl.end.getDay()===6?'토요일':'일요일')+'이라 다음 평일로 넘겼습니다(민법 제161조).</p>':'')+
          (dl.left<0?'<p class="note">기한이 지났을 수 있습니다. 예외가 있는지 바로 전화로 확인하세요.</p>':'<p class="note">'+esc(s.note)+'</p>')+
          '<div class="go"><a class="btn btn-gold btn-sm" href="#apply" data-pre="'+st.role+'|'+st.sit+'|'+cDate.value+'">이 내용으로 상담 신청</a></div>';}
    } else {
      h='<p class="k">'+(s.due==='지체 없이'?'기한: 지체 없이':'기한 계산 대신')+'</p><p class="say">'+esc(s.say)+'</p>'+(s.law?'<p class="basis">근거 '+esc(s.law)+'</p>':'')+
        '<p class="note">'+esc(s.note)+'</p><div class="go"><a class="btn btn-gold btn-sm" href="#apply" data-pre="'+st.role+'|'+st.sit+'">이 내용으로 상담 신청</a></div>';
    }
    out.innerHTML=h;
    if(anim){out.classList.remove('is-new');void out.offsetWidth;out.classList.add('is-new');
      var go=$('.go',out);if(go){var bar=$('.mbar'),bh=bar&&getComputedStyle(bar).display!=='none'?bar.offsetHeight:0,vh=window.innerHeight-bh,r=go.getBoundingClientRect();
        if(r.bottom>vh-16)window.scrollBy({top:r.bottom-vh+28,behavior:reduce?'auto':'smooth'});}}
  }

  /* ===== 시행일 ===== */
  $$('#dates li').forEach(function(li){var d=parse(li.dataset.date);if(d&&diff(today(),d)<0)li.hidden=true;});

  /* ===== 신청서 ===== */
  var form=$('#form');
  if(form){
    var fSit=$('#f-sit'),fDate=$('#f-date'),fDateLab=$('#f-date-lab'),route=$('#route'),fAi=$('#f-ai'),fAiD=$('#f-ai-d'),fCL=$('#f-contact-lab'),fC=$('#f-contact');
    var fillSit=function(role,keep){var o='';
      if(role==='f')o='<option value="">Choose</option>'+['f_rules','f_memo','f_harass'].map(function(k){return '<option value="'+k+'">'+EXTRA[k]+'</option>';}).join('')+'<option value="other">Other question</option>';
      else if(role)o='<option value="">선택</option>'+ORDER[role].map(function(k){return '<option value="'+k+'">'+SIT[k].label+'</option>';}).join('')+'<option value="other">그 밖의 질문</option>';
      else o='<option value="">먼저 누구신지 골라 주세요</option>';
      fSit.innerHTML=o;if(keep)fSit.value=keep;};
    var updRoute=function(){var k=fSit.value,c=classify(k,fDate.value);
      if(!c){route.innerHTML='<span class="tag none">분류 전</span><span>어떤 일인지와 날짜를 고르면 여기서 분류를 미리 보여 드립니다.</span>';return;}
      var dl=deadline(k,fDate.value),x='';if(dl){x=' 마감 '+fmtS(dl.shifted||dl.end)+', '+leftText(dl.left)+'.';}
      route.innerHTML='<span class="tag '+c+'">'+CLS[c].t+'</span><span>'+CLS[c].m+esc(x)+' <span style="color:var(--muted)">(분류 기준은 예시이며 노무사님이 정합니다)</span></span>';};
    form.addEventListener('change',function(e){
      if(e.target.name==='role')fillSit(e.target.value);
      if(e.target.name==='via'){var v=e.target.value;fCL.textContent=v==='이메일'?'이메일 주소':(v==='카카오톡'?'카카오톡에 쓰는 전화번호':'전화번호');fC.type=v==='이메일'?'email':'tel';}
      var s=SIT[fSit.value];fDateLab.textContent=s&&s.date?s.date:'관련 날짜';updRoute();});
    fDate.addEventListener('input',updRoute);
    var prefill=function(pre){var p=pre.split('|'),role=p[0],k=p[1]||'',d=p[2]||'';
      var r=form.querySelector('input[name=role][value="'+role+'"]');if(r)r.checked=true;fillSit(role,k);
      var s=SIT[k];fDateLab.textContent=s&&s.date?s.date:'관련 날짜';if(d)fDate.value=d;updRoute();
      scrollToEl(form,100);setTimeout(function(){$('#f-msg').focus({preventScroll:true});},500);};
    document.addEventListener('click',function(e){var a=e.target.closest('[data-pre]');if(!a)return;e.preventDefault();prefill(a.dataset.pre);});
    $('#ai-send').addEventListener('click',function(){fAi.value=$('#ai-in').value.trim();fAiD.open=true;scrollToEl(form,100);setTimeout(function(){$('#f-msg').focus({preventScroll:true});},500);});

    form.addEventListener('submit',function(e){e.preventDefault();
      var r=form.querySelector('input[name=role]:checked'),role=r?r.value:null,k=fSit.value,c=classify(k,fDate.value)||'C',dl=deadline(k,fDate.value);
      var who={b:'사업주·인사담당',w:'근로자',f:'외국계 회사'}[role]||'미선택',what=SIT[k]?SIT[k].label:(EXTRA[k]||'미선택');
      var t=new Date(),no=c+'-'+String(t.getMonth()+1).padStart(2,'0')+String(t.getDate()).padStart(2,'0')+'-'+(Math.floor(Math.random()*90)+10);
      var name=$('#f-name').value.trim()||'(이름 미입력)',contact=fC.value.trim()||'(연락처 미입력)',via=form.querySelector('input[name=via]:checked').value,size=$('#f-size').value||'미선택';
      var dateLine=fDate.value?((SIT[k]&&SIT[k].date)||'관련 날짜')+' '+fmtS(parse(fDate.value)):'',dlLine=dl?'마감 '+fmtS(dl.shifted||dl.end)+' ('+leftText(dl.left)+')':'';
      var hm=String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0');
      var h='<p class="msg">실제 사이트에서는 신청이 이렇게 두 곳에 동시에 나타납니다. 시연이라 입력 내용은 이 컴퓨터 밖으로 나가지 않습니다.</p><div class="demo-two"><div><h3>신청하신 분이 보는 화면</h3><div class="rcpt"><p class="no">접수번호 '+no+'</p><p class="big">접수했습니다.</p><p>'+esc(CLS[c].m)+'</p><dl><dt>분류</dt><dd>'+CLS[c].t+'</dd><dt>내용</dt><dd>'+esc(who)+', '+esc(what)+'</dd>'+(dateLine?'<dt>날짜</dt><dd>'+esc(dateLine)+'</dd>':'')+(dlLine?'<dt>기한</dt><dd>'+esc(dlLine)+'</dd>':'')+'<dt>연락</dt><dd>'+esc(via)+'</dd></dl></div></div>'+
        '<div><h3>노무사님 휴대폰에 오는 알림 (예시)</h3><div class="phone"><p class="ts">오늘 '+hm+'</p><div class="bubble"><b>바른컨설팅 홈페이지 상담 신청</b><span class="tagline">['+CLS[c].t+']</span><br>'+esc(who)+'<br>'+esc(what)+(dateLine?'<br>'+esc(dateLine):'')+(dlLine?'<br>'+esc(dlLine):'')+'<br>상시 근로자 '+esc(size)+'<br>'+esc(name)+', '+esc(via)+' '+esc(contact)+(fAi.value.trim()?'<br>AI 답변 첨부':'')+'</div></div><p class="phone-cap">문자, 카카오톡 알림, 메일 중 받는 방법은 노무사님이 정합니다.</p></div></div>'+
        '<p class="foot">분류 기준(남은 기간 30일 이하이면 긴급 등)과 회신 시간은 예시입니다.</p>';
      window.BARUN_LAST='[바른컨설팅 상담 신청 '+no+']\n'+who+', '+what+(dateLine?'\n'+dateLine:'')+(dlLine?'\n'+dlLine:'')+'\n상시 근로자 '+size;
      h=h.replace('<p class="foot">','<p class="kk-send"><a href="#" class="btn btn-kakao" data-kakao-send>같은 내용을 카카오톡으로 보내기</a><span>접수번호와 내용을 복사하고 채널 대화창을 엽니다.</span></p><p class="foot">');
      openDlg('상담 신청이 들어오면',h);});
  }

  var ADDR='서울 성동구 성수이로 118, 성수아카데미타워 628호',Q=encodeURIComponent('서울 성동구 성수이로 118');
  var MAPH='<p class="msg" style="font:600 21px/1.5 var(--serif);color:var(--brown)">'+ADDR+'</p><p class="msg">2호선 성수역 2번 출구에서 걸어서 3~5분</p>'+
    '<div class="maps-dlg"><a class="btn btn-gold" target="_blank" rel="noopener" href="https://map.naver.com/p/search/'+Q+'">네이버 지도</a><a class="btn btn-line" target="_blank" rel="noopener" href="https://map.kakao.com/link/search/'+Q+'">카카오맵</a><button type="button" class="btn btn-line" data-copy="'+ADDR+'">주소 복사</button></div>';
  /* ===== 시연 창 ===== */
  var dlg=$('#dlg');
  function openDlg(t,h){if(!dlg)return;$('#dlg-h').textContent=t;$('#dlg-body').innerHTML=h;if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');}
  window.BARUN_UI={openDlg:openDlg};
  if(dlg)dlg.addEventListener('click',function(e){if(e.target===dlg||e.target.closest('[data-close]'))dlg.close();});
  var touch=window.matchMedia('(pointer:coarse)').matches;
  document.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;var k=a.dataset.dx,href=a.getAttribute('href')||'';
    if(href.indexOf('tel:')===0&&!touch){e.preventDefault();openDlg('전화 연결','<p class="msg">휴대폰에서 누르면 바로 바른컨설팅으로 전화가 걸립니다. 컴퓨터에서는 번호를 보여 드립니다.</p><p class="msg" style="font:600 36px/1.3 var(--serif);color:var(--brown)">02-2039-7143</p>');}
    else if(k==='kakao'){e.preventDefault();if(window.BARUN_KAKAO)window.BARUN_KAKAO.open();}
    else if(k==='map'){e.preventDefault();openDlg('길찾기',MAPH);}});
  /* ===== 연락 버튼: 주소 복사, TOP ===== */
  document.addEventListener('click',function(e){var b=e.target.closest('[data-copy]');if(!b)return;var t=b.dataset.copy,old=b.textContent;
    var done=function(){b.textContent='복사했습니다';setTimeout(function(){b.textContent=old;},1600);};
    if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(t).then(done,function(){prompt('주소',t);});}else{prompt('주소',t);}});
  var dockTop=$$('[data-top]');function onTop(){var on=window.scrollY>600;dockTop.forEach(function(b){b.classList.toggle('off',!on);b.tabIndex=on?0:-1;});}
  window.addEventListener('scroll',onTop,{passive:true});onTop();
  dockTop.forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();window.scrollTo({top:0,behavior:reduce?'auto':'smooth'});});});
})();
