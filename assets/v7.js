/* 바른컨설팅 시안 v7 — 카카오톡 채널 연결, 블로그 새 글, 자가진단표 연결.
   연결 값은 assets/config.js. 값이 비어 있으면 시연 모드로 동작한다. */
(function(){
  'use strict';
  var CFG=window.BARUN||{},K=CFG.kakao||{},B=CFG.blog||{};
  var $=function(s,r){return (r||document).querySelector(s);};
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function openDlg(t,h){if(window.BARUN_UI)window.BARUN_UI.openDlg(t,h);}

  /* ===== 알림 한 줄 ===== */
  var toastEl,toastT;
  function toast(msg){
    if(!toastEl){toastEl=document.createElement('p');toastEl.className='toast';toastEl.setAttribute('role','status');}
    (document.querySelector('dialog[open]')||document.body).appendChild(toastEl);
    toastEl.textContent=msg;toastEl.classList.add('on');
    clearTimeout(toastT);toastT=setTimeout(function(){toastEl.classList.remove('on');},3200);
  }
  /* ===== 복사 ===== */
  function copyOld(t){var host=document.querySelector('dialog[open]')||document.body,a=document.createElement('textarea');
    a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:0;left:0;opacity:0';host.appendChild(a);a.select();
    var ok=false;try{ok=document.execCommand('copy');}catch(e){}host.removeChild(a);return ok;}
  function copy(t){
    if(navigator.clipboard&&window.isSecureContext){return navigator.clipboard.writeText(t).then(function(){return true;},function(){return copyOld(t);});}
    return Promise.resolve(copyOld(t));
  }

  /* ===== 카카오톡 채널 ===== */
  var kakaoReady=!!(K.chatUrl||K.channelUrl);
  function channelId(){return (K.channelUrl||K.chatUrl||'').replace(/^https?:\/\/pf\.kakao\.com\//,'').replace(/[\/?#].*$/,'');}
  function openByLink(){window.open(K.chatUrl||K.channelUrl,'_blank','noopener');}
  function openChat(){
    if(!(K.jsKey&&K.sdkUrl)){openByLink();return;}
    var go=function(){try{if(!window.Kakao.isInitialized())window.Kakao.init(K.jsKey);window.Kakao.Channel.chat({channelPublicId:channelId()});}catch(e){openByLink();}};
    if(window.Kakao){go();return;}
    var s=document.createElement('script');s.src=K.sdkUrl;s.async=true;s.onload=go;s.onerror=openByLink;document.head.appendChild(s);
  }
  var MENU=['사업주 상담 예약','근로자 사건 문의','English · 日本語','상담 시간 · 오시는 길'];
  function demoDlg(text){
    var h='<p class="msg">카카오톡 채널을 열고 채널 주소를 설정 파일에 넣으면, 이 버튼이 바른컨설팅 카카오톡 상담창을 바로 엽니다. 왼쪽은 손님 휴대폰에 열리는 화면의 예시입니다.</p>'+
      '<div class="kk-two"><div class="phone kk"><p class="ts">노무법인 바른컨설팅</p>'+
      '<div class="bubble">안녕하세요, 노무법인 바른컨설팅입니다. 아래에서 고르시거나 내용을 적어 주세요. 개별 사안은 노무사가 직접 답합니다.</div>'+
      '<div class="kk-menu">'+MENU.map(function(m){return '<span>'+m+'</span>';}).join('')+'</div>'+
      (text?'<div class="bubble me">'+esc(text).replace(/\n/g,'<br>')+'</div><p class="kk-note">손님이 붙여 넣은 내용</p>':'')+
      '</div><div class="kk-need"><h3>연결 순서</h3><ol>'+
      '<li><b>채널 개설</b><span>노무사님 카카오 계정으로 카카오톡 채널을 만들고, 1:1 채팅을 \'사용함\'으로 바꾼 뒤 채팅 가능 요일과 시간을 정합니다.</span></li>'+
      '<li><b>주소 두 줄 입력</b><span>관리자센터의 채널 정보에 나오는 채널 URL과 채팅 URL을 홈페이지 설정 파일에 붙여 넣습니다. 홈페이지의 카카오톡 버튼이 모두 한 번에 연결됩니다.</span></li>'+
      '<li><b>채팅방 메뉴</b><span>관리자센터의 채팅방 메뉴에 왼쪽 네 가지 같은 안내 메뉴를 넣습니다. 메뉴 문구는 노무사님이 정합니다.</span></li></ol>'+
      '<p class="kk-rule">법률 질문에 자동으로 답하는 챗봇은 두지 않습니다. 메뉴는 길 안내만 하고, 답은 노무사가 합니다.</p></div></div>';
    openDlg('카카오톡 채널 상담',h);
  }
  function kakaoOpen(){if(kakaoReady)openChat();else demoDlg('');}
  function kakaoSend(text){
    copy(text).then(function(ok){
      if(kakaoReady){toast(ok?'내용을 복사했습니다. 카카오톡 대화창에 붙여 넣어 주세요.':'카카오톡 대화창을 엽니다.');openChat();}
      else demoDlg(text);
    });
  }
  window.BARUN_KAKAO={open:kakaoOpen,send:kakaoSend,ready:kakaoReady};
  document.addEventListener('click',function(e){
    var a=e.target.closest('[data-kakao-send]');if(!a)return;e.preventDefault();
    kakaoSend(a.getAttribute('data-kakao-send')||window.BARUN_LAST||'');
  });
  /* 채널이 연결되면 '개설 후' 꼬리표를 지운다 */
  if(kakaoReady){[].forEach.call(document.querySelectorAll('[data-kakao-pending]'),function(n){n.hidden=true;});}

  /* ===== 블로그 새 글 ===== */
  var feedBox=$('#feed-list'),feedSt=$('#feed-st');
  function fmtDate(s){var p=String(s).split('-');return p.length===3?p[0]+'. '+(+p[1])+'. '+(+p[2])+'.':s;}
  function isNew(s){var t=new Date(s+'T00:00:00+09:00').getTime();return !isNaN(t)&&(Date.now()-t)<7*864e5;}
  function hm(d){return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');}
  function pick(items){var cats=B.categories||[],ex=B.excludeTitle||[];
    return (items||[]).filter(function(p){return (!cats.length||cats.indexOf(p.cat)>=0)&&!ex.some(function(w){return p.title.indexOf(w)>=0;});}).slice(0,B.show||6);}
  function renderFeed(data,live){
    if(!feedBox)return;var list=pick(data.items);
    if(!list.length){feedBox.innerHTML='<li class="none">표시할 글이 없습니다. 블로그에서 전체 글을 볼 수 있습니다.</li>';return;}
    feedBox.innerHTML=list.map(function(p,i){
      return '<li'+(i===0?' class="lead"':'')+'><a href="'+esc(p.url)+'" target="_blank" rel="noopener">'+
        '<span class="m"><time datetime="'+esc(p.date)+'">'+fmtDate(p.date)+'</time><span class="c">'+esc(p.cat)+'</span>'+(isNew(p.date)?'<span class="nw">새 글</span>':'')+'</span>'+
        '<b>'+esc(p.title)+'</b>'+(i===0&&p.excerpt?'<span class="ex">'+esc(p.excerpt)+'</span>':'')+'</a></li>';}).join('');
    if(feedSt){
      if(live)feedSt.textContent='블로그에서 가져왔습니다. '+hm(new Date())+' 확인, '+(B.refreshMinutes||10)+'분마다 다시 확인합니다.';
      else{var d=new Date(data.savedAt);feedSt.innerHTML='시안에서는 '+(isNaN(d)?'':(d.getMonth()+1)+'월 '+d.getDate()+'일 '+hm(d)+' ')+'저장본을 보여 드립니다. 실제 사이트에서는 블로그에 글을 올리면 '+(B.refreshMinutes||10)+'분 안에 이 목록에 나타납니다.';}
    }
  }
  function loadFeed(){
    if(!B.feedUrl)return;
    var ctl=window.AbortController?new AbortController():null,t=setTimeout(function(){if(ctl)ctl.abort();},8000);
    fetch(B.feedUrl,{cache:'no-store',signal:ctl?ctl.signal:undefined}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();})
      .then(function(j){clearTimeout(t);if(j&&j.items&&j.items.length)renderFeed(j,true);})
      .catch(function(){clearTimeout(t);if(feedSt)feedSt.textContent='블로그 연결이 잠시 끊겨 저장해 둔 목록을 보여 드립니다.';});
  }
  if(feedBox){
    if(window.BARUN_POSTS)renderFeed(window.BARUN_POSTS,false);
    loadFeed();
    if(B.feedUrl){setInterval(function(){if(!document.hidden)loadFeed();},(B.refreshMinutes||10)*60000);
      document.addEventListener('visibilitychange',function(){if(!document.hidden)loadFeed();});}
  }

  /* ===== 자가진단표에서 넘어온 결과를 상담 신청서에 채운다 ===== */
  var form=$('#form');
  if(form){
    var o=null;try{var raw=sessionStorage.getItem('barun_check');if(raw){sessionStorage.removeItem('barun_check');o=JSON.parse(raw);}}catch(e){}
    if(o&&o.text){
      var r=form.querySelector('input[name=role][value="b"]');
      if(r){r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}));}
      var sit=$('#f-sit');if(sit){sit.value='b_advice';sit.dispatchEvent(new Event('change',{bubbles:true}));}
      var size=$('#f-size');if(size&&o.size){size.value=o.size;}
      var msg=$('#f-msg');if(msg){msg.value=o.text;}
      setTimeout(function(){var y=form.getBoundingClientRect().top+window.scrollY-100;window.scrollTo(0,y);toast('자가진단 결과를 상담 내용에 넣었습니다.');},350);
    }
  }
})();
