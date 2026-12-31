// 화면에 쓰는 말(한국어). content/en/ui.mjs와 같은 구조입니다.
export default {
  name: 'Honeycomb Hub', skip: '본문으로 건너뛰기', newTab: '(새 탭에서 열림)', soon: '링크 준비 중',
  sections: { home: '홈', onboarding: '온보딩', start: '시작하기', task: '작업', rate: '평가', quality: '품질', troubleshooting: '문제 해결', help: '도움말' },
  isNew: '처음이세요?', pages: '이 메뉴의 페이지', hubSections: '메뉴', menu: '메뉴', close: '닫기', language: '언어',
  themeDark: '어두운 화면으로 바꾸기', themeLight: '밝은 화면으로 바꾸기',
  very: '매우 중요', inHub: '허브에서 보기:',
  selfHelp: '빠른 도움말', selfHelpTip: '문제를 입력하면 답이 바로 나옵니다 (어느 페이지에서나 Ctrl+F)', warRoomTip: 'Google Meet 실시간 도움', recGo: '녹화',
  tour: {
    start: '둘러보기', time: '1분', end: '둘러보기 끝내기', stop: '{a}/{n}',
    hello: { t: 'Honeycomb Hub에 오신 것을 환영합니다', d: '1분만 둘러보면 어디에 무엇이 있는지 알 수 있습니다.', go: '둘러보기 시작', no: '나중에' },
    stops: [
      { t: '모든 페이지가 여기에 있습니다', d: '메뉴별로 정리되어 있습니다.' },
      { t: '처음이세요? 온보딩부터 시작하세요', d: '짧은 여덟 단계: 플랫폼, 도움받는 곳, 계정, 첫 작업.' },
      { t: '두 모델인가요, 세 모델인가요?', d: '작업에서 비교하는 모델 수를 고르세요. 그러면 어디서나 맞는 단계가 나옵니다.' },
      { t: '막혔나요?', d: '문제를 입력하면 답이 나옵니다. 어느 페이지에서나 됩니다.' },
      { t: '작업을 한 단계씩', d: '이 페이지를 작업 옆에 열어 두고 한 단계씩 따라 하세요.' },
      { t: '평가를 확인하세요', d: '제출하기 전에 입력해 보세요. 앞뒤가 맞는지 바로 알 수 있습니다.' },
      { t: '사람에게 물어보세요', d: '지금 어느 QM이 있는지 내 시계로 볼 수 있습니다. War Room은 팀과 하는 실시간 통화입니다.' }
    ],
    bye: { t: '끝났습니다!', d: '처음이세요? 온보딩을 이어서 하세요. 이미 작업이 있나요? 한 단계씩 따라 하세요.', go: '온보딩 시작', task: '내 작업으로' }
  },
  search: '허브에서 검색', searchPh: '검색하거나 문제를 입력하세요', searchShort: '검색', answer: '답변', nothing: '“{q}”에 대한 결과가 없습니다. 단어를 줄이거나 다른 말로 찾아보세요.',
  copy: '복사', copied: '복사했습니다', copyFail: '선택해서 복사하세요', enlarge: '크게 보기',
  do: '이렇게 하세요', dont: '이렇게 하지 마세요', next: '다음', back: '이전', nextUp: '다음 페이지', steps: '단계', stepOf: '{n}단계 중 {a}단계',
  ticked: '{n}개 중 {a}개 완료', untick: '모두 해제', again: '처음부터', done: '완료', fullRule: '전체 규칙', where: '작업 페이지 이름',
  watch: '재생', showMe: '클릭 순서 보기', stopShow: '멈추기', watchStep: '이 단계 영상 보기', showPicture: '그림 보기', clipFail: '여기서는 이 영상을 재생할 수 없습니다.', clipOf: '영상 {n}개 중 {a}번째', nextClip: '다음 영상', autoNext: '다음 영상이 자동으로 시작됩니다.', clipCount: '영상 {n}개', contents: '이 페이지의 내용',
  type: { label: '작업에서 모델을 몇 개 비교하나요?', two: '두 모델', three: '세 모델' },
  share: { no: '이것은 안 됩니다. 브라우저 위쪽 주소는 본인에게만 열립니다.', yes: '이것을 쓰세요. Share 버튼이 만들어 주는 링크입니다.' },
  shared: { one: 'Google 계정 하나', own: '계정 {n}', draft: '초안', event: '일정', no: 'Muse가 Dots의 작업물을 찾아서, 직접 만들지 않고 그것을 고칩니다.', yes: '모델마다 계정이 따로 있어서, 각자 초안과 일정을 만듭니다.' },
  reset: { empty: '대화가 비어 있습니다' }, gpt: { none: '초록색 칩 없음' },
  model: { done: 'Astra 6.3이 선택되었습니다' }, sharelink: { copied: '링크가 복사되었습니다' },
  payrate: { rate: '시급', no: '이렇게 하면 안 됩니다. 화면에 시급이 보입니다.', yes: '이렇게 하세요. 화면에 모델만 보입니다.' },
  turns: { first: '첫 프롬프트', mid: '후속 질문', last: '마지막', stop: '여섯 번째는 없음' },
  foot: '업데이트: {d}', footRule: '기준은 언제나 공식 가이드라인입니다.', footOpen: '가이드라인 열기', footHelp: '이해되지 않는 점이 있나요? 도움 받기', footBy: '만든 사람: {n}',
  faq: {
    ph: '예: 공유 링크, Neon이 없어요, 모델이 멈췄어요', label: '문제를 설명해 주세요', topics: '주제별로 보기', clear: '지우기', tryOne: '예를 들면:',
    most: '자주 묻는 질문', all: '답변 총 {n}개', count: '답변 {n}개', one: '답변 1개', closest: '가장 비슷한 결과', fixed: '“{q}” 검색 결과', more: '{n}개 모두 보기', less: '접기',
    none: '아직 답변이 없습니다', noneText: '단어를 줄이거나 다른 말로 찾아보거나, [프로젝트 팀에 물어보세요](help).', pages: '허브의 페이지', copyLink: '이 답변의 링크 복사', still: '아직 해결되지 않았나요? 도움 받기',
    title: '빠른 도움말', keys: ['선택', '열기', '닫기', '한 번 더: 브라우저 검색']
  },
  scenarioTip: '항목을 누르면 무엇에 쓰는지 알려 드립니다.',
  finder: { label: '무엇이 잘못되었나요?', ph: '무엇이 잘못되었나요? 예: 가격이 틀림, 느림, 파일이 안 열림', none: '맞는 항목이 없습니다. 다른 단어로 찾거나, 칸을 비우고 여섯 가지를 모두 살펴보세요.' },
  home: { artAlt: '프롬프트 하나를 두 모델에, 이어서 세 모델에 보냅니다. 모델마다 벌집 칸에 꿀이 다르게 차고, 가장 좋은 모델에 표시가 붙습니다.' }
};
