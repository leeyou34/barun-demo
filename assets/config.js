/* 노무법인 바른컨설팅 홈페이지 — 연결 설정 (시안 v7)
   이 파일의 값만 채우면 카카오톡 채널과 블로그 새 글이 실제로 연결됩니다.
   비워 두면 시안(시연) 모드로 동작합니다. */
window.BARUN = {
  kakao: {
    // 카카오톡 채널 관리자센터 > 채널 > 채널 정보에 나오는 주소 두 개를 그대로 붙여 넣습니다.
    channelUrl: '',   // 채널 URL      예) https://pf.kakao.com/_abcde
    chatUrl: '',      // 채팅 URL      예) https://pf.kakao.com/_abcde/chat
    // (선택) 카카오 개발자 사이트에 앱을 만들고 홈페이지 주소를 등록한 경우에만 채웁니다.
    jsKey: '',        // JavaScript 키
    sdkUrl: ''        // developers.kakao.com 'JavaScript SDK 다운로드'에 적힌 최신 주소 (v1은 2026-12-31 지원 종료)
  },
  blog: {
    id: 'barunhrd',
    feedUrl: '',                 // 비어 있으면 data/posts.js 저장본을 보여 줍니다.
    refreshMinutes: 10,          // 몇 분마다 새 글을 다시 확인할지
    show: 6,                     // 홈페이지에 보일 글 수
    categories: ['기업자문', '노동사건', '자료실'],   // 홈페이지에 보일 블로그 분류. 비우면 전체
    excludeTitle: ['후기']       // 제목에 이 말이 들어간 글은 홈페이지 목록에서 뺍니다
  },
  apply: {
    endpoint: ''                 // 상담 신청을 받을 주소. 비어 있으면 시연 모드(입력 내용이 밖으로 나가지 않음)
  }
};
