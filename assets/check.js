/* 바른컨설팅 시안 v7 — 노무관리 자가진단표
   문항은 안(案)이며 노무사가 확정한다. 근거 조문은 국가법령정보센터 현행 법령(2026-11-26 확인).
   min: 그 문항이 적용되는 상시 근로자 수의 하한(0 = 모든 사업장). 근로기준법 제11조, 시행령 별표 1, 제93조. */
(function(){
  'use strict';
  var ITEMS=[
    {g:'근로계약과 서류',n:1,s:'근로계약서',q:'모든 직원과 근로계약서를 서면(전자문서 포함)으로 쓰고 한 부씩 주었다.',law:'근로기준법 제17조',min:0,see:'임금, 소정근로시간, 휴일, 연차 유급휴가가 계약서에 들어 있는지와 교부 방법'},
    {n:2,s:'명부·서류 보존',q:'근로자 명부를 작성하고, 근로계약에 관한 중요한 서류를 3년간 보존한다.',law:'근로기준법 제41조, 제42조',min:0,see:'보존할 서류의 범위와 보관 방법'},
    {g:'임금',n:3,s:'임금대장·임금명세서',q:'임금대장을 쓰고, 임금을 줄 때마다 임금명세서를 준다.',law:'근로기준법 제48조',min:0,see:'임금명세서에 적을 사항과 전달 방법'},
    {n:4,s:'최저임금',q:'모든 직원에게 최저임금 이상을 지급하고, 최저임금을 직원이 볼 수 있게 알렸다.',law:'최저임금법 제6조, 제11조',min:0,see:'수당을 포함한 시급 환산과 알리는 방법'},
    {n:5,s:'퇴직 정산',q:'퇴직한 직원의 임금과 퇴직금을 14일 안에 지급한다.',law:'근로기준법 제36조, 근로자퇴직급여 보장법 제9조',min:0,see:'지급 기일을 연장하는 합의와 퇴직급여 제도'},
    {n:6,s:'가산수당',q:'연장·야간·휴일근로 시간을 기록하고 가산수당을 계산해 지급한다.',law:'근로기준법 제56조',min:5,see:'근로시간 기록 방법과 포괄임금 계약의 수당 계산'},
    {g:'근로시간과 휴가',n:7,s:'연장근로 한도',q:'연장근로가 1주 12시간을 넘지 않도록 관리한다.',law:'근로기준법 제50조, 제53조',min:5,see:'근로시간 관리 방법과 유연근무 제도'},
    {n:8,s:'연차휴가',q:'연차 유급휴가를 법에 정한 일수대로 주고 사용 내역을 관리한다.',law:'근로기준법 제60조',min:5,see:'입사일 기준과 회계연도 기준 계산, 사용 촉진 절차(제61조)'},
    {g:'규정과 절차',n:9,s:'취업규칙',q:'취업규칙을 작성해 고용노동부에 신고했고, 바뀐 법을 반영해 고쳤다.',law:'근로기준법 제93조, 제94조',min:10,see:'필수 기재 사항과 변경 절차(의견 청취, 불리한 변경의 동의)'},
    {n:10,s:'괴롭힘 조사 절차',q:'직장 내 괴롭힘 신고가 들어오면 누가 어떻게 조사할지 정해 두었다.',law:'근로기준법 제76조의3',min:5,see:'조사 담당과 절차, 피해 근로자 보호 조치'},
    {n:11,s:'해고 예고·서면 통지',q:'직원을 해고할 때 30일 전에 예고하고, 사유와 시기를 서면으로 알린다.',law:'근로기준법 제26조, 제27조',min:0,note4:'상시 4명 이하 사업장에는 제26조(해고의 예고)만 적용됩니다.',see:'해고 사유와 절차, 통지서 작성'},
    {g:'교육과 일·가정 양립',n:12,s:'성희롱 예방 교육',q:'직장 내 성희롱 예방 교육을 올해 실시했다.',law:'남녀고용평등법 제13조',min:0,see:'교육 방법과 기록, 그 밖의 법정의무교육 해당 여부'},
    {n:13,s:'육아휴직·근로시간 단축',q:'육아휴직이나 육아기 근로시간 단축 신청이 들어오면 처리할 기준이 있다.',law:'남녀고용평등법 제19조, 제19조의2',min:0,see:'허용 예외 사유와 절차, 관련 지원금'}
  ];
  (function(){var cur='';ITEMS.forEach(function(it){if(it.g)cur=it.g;it.grp=cur;});})();
  var SIZES=[{v:4,t:'4명 이하'},{v:5,t:'5~9명'},{v:10,t:'10~29명'},{v:30,t:'30명 이상'}];
  var ANS=[{v:'y',t:'예'},{v:'n',t:'아니오'},{v:'u',t:'모름'}];
  var $=function(s){return document.querySelector(s);};
  var body=$('#chk-body'),res=$('#chk-res'),sizeBox=$('#chk-size');
  if(!body)return;
  var printAll=/[?&]print=1/.test(location.search);
  var size=printAll?30:null,ans={};
  function minTag(m){return m>=10?'상시 10명 이상':(m>=5?'상시 5명 이상':'');}
  function shown(){return ITEMS.filter(function(it){return size===null||printAll||it.min<=size;});}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

  sizeBox.innerHTML=SIZES.map(function(s){return '<label><input type="radio" name="size" value="'+s.v+'"><span>'+s.t+'</span></label>';}).join('');
  sizeBox.addEventListener('change',function(e){size=+e.target.value;draw();});

  function draw(){
    var list=shown(),h='',g='';
    list.forEach(function(it){
      if(it.grp!==g){g=it.grp;h+='<tr class="grp"><th colspan="3" scope="colgroup">'+esc(g)+'</th></tr>';}
      var tag=minTag(it.min),note=(it.note4&&(size===4||printAll))?'<span class="n4">'+esc(it.note4)+'</span>':'';
      h+='<tr><td class="no">'+it.n+'</td><td class="it"><p>'+esc(it.q)+'</p><p class="law">'+esc(it.law)+(tag?'<span class="mt">'+tag+'</span>':'')+'</p>'+note+'</td><td class="an"><div class="seg" role="radiogroup" aria-label="'+it.n+'번 응답">'+
        ANS.map(function(a){return '<label><input type="radio" name="q'+it.n+'" value="'+a.v+'"'+(ans[it.n]===a.v?' checked':'')+'><span>'+a.t+'</span></label>';}).join('')+'</div></td></tr>';
    });
    body.innerHTML=h;
    document.documentElement.classList.toggle('chk-on',size!==null);
    result();
  }
  body.addEventListener('change',function(e){var m=/^q(\d+)$/.exec(e.target.name);if(m){ans[+m[1]]=e.target.value;result();}});

  function sizeText(){var s=SIZES.filter(function(x){return x.v===size;})[0];return s?s.t:'';}
  function summary(){
    var list=shown(),no=list.filter(function(it){return ans[it.n]==='n';}),un=list.filter(function(it){return ans[it.n]==='u';});
    var t='[노무관리 자가진단표 결과] 상시 근로자 '+sizeText()+'\n';
    t+='아니오: '+(no.length?no.map(function(it){return it.n+'번 '+it.s;}).join(', '):'없음')+'\n';
    t+='모름: '+(un.length?un.map(function(it){return it.n+'번 '+it.s;}).join(', '):'없음');
    return t;
  }
  function li(it){return '<li><b>'+it.n+'. '+esc(it.s)+'</b><span>상담에서 보는 것: '+esc(it.see)+'</span><span class="law">'+esc(it.law)+'</span></li>';}
  function result(){
    if(!res||printAll)return;
    if(size===null){res.innerHTML='<h2>노무사와 함께 볼 항목</h2><p class="st">먼저 상시 근로자 수를 골라 주세요. 해당하는 질문만 보여 드립니다.</p>';return;}
    var list=shown(),done=list.filter(function(it){return ans[it.n];}).length;
    var no=list.filter(function(it){return ans[it.n]==='n';}),un=list.filter(function(it){return ans[it.n]==='u';});
    var h='<h2>노무사와 함께 볼 항목</h2><p class="st"><b class="num">'+list.length+'</b>문항 중 <b class="num">'+done+'</b>문항에 답했습니다.</p>';
    if(!done){h+='<p class="st">질문에 답하면 \'아니오\'와 \'모름\'으로 답한 항목이 여기에 모입니다.</p>';}
    else if(!no.length&&!un.length){h+='<p class="st">\'아니오\'나 \'모름\'으로 답한 항목이 아직 없습니다.</p>';}
    else{
      if(no.length)h+='<h3>아니오 <span class="num">'+no.length+'</span></h3><ul>'+no.map(li).join('')+'</ul>';
      if(un.length)h+='<h3>모름 <span class="num">'+un.length+'</span></h3><ul>'+un.map(li).join('')+'</ul>';
    }
    if(done){
      h+='<div class="acts"><button type="button" class="btn btn-gold" id="chk-apply">이 결과로 상담 신청</button>'+
         '<button type="button" class="btn btn-kakao" id="chk-kakao">카카오톡으로 보내기</button>'+
         '<button type="button" class="btn btn-line" id="chk-copy">결과 복사</button></div>';
    }
    h+='<p class="fine">\'아니오\'나 \'모름\'이 법 위반이라는 뜻은 아닙니다. 사업장 사정에 따라 적용이 달라 노무사가 확인합니다. 답한 내용은 이 화면에만 있고, 상담 신청이나 보내기를 누르기 전에는 어디에도 전송하지 않습니다.</p>';
    res.innerHTML=h;
  }
  if(res)res.addEventListener('click',function(e){
    var id=e.target.id;if(!id)return;
    if(id==='chk-apply'){try{sessionStorage.setItem('barun_check',JSON.stringify({size:sizeText(),text:summary()}));}catch(err){}location.href='index.html#apply';}
    else if(id==='chk-kakao'){if(window.BARUN_KAKAO)window.BARUN_KAKAO.send(summary());}
    else if(id==='chk-copy'){var b=e.target,t=summary(),old=b.textContent,ok=function(){b.textContent='복사했습니다';setTimeout(function(){b.textContent=old;},1600);};
      if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(ok,function(){});else{var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy');ok();}catch(err){}document.body.removeChild(a);}}
  });
  var pb=$('#chk-print');if(pb)pb.addEventListener('click',function(){window.print();});
  if(printAll)document.documentElement.classList.add('chk-print');
  draw();
})();
