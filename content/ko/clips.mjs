// 영상 제목(한국어). 자막은 content/clips.mjs와 content/walk.mjs에 있습니다.
export default {
  overview: { title: '작업에서 하는 일', note: '세 모델 작업인가요? [Gemini Agent 여는 방법](gemini-agent)' }, accounts: { title: '계정과 구독', note: '영상은 온보딩 과정의 규칙을 말합니다. GPT, Dots, Muse에 대해서는 PDF 가이드라인의 내용이 다릅니다. [먼저 작업을 확인하세요](accounts/which).' }, evidence: { title: '필요한 증빙 자료', note: '이 영상 이후 바뀐 점: 앱에 Share 버튼이 있어도 **모든** 실행을 녹화하세요. [녹화하는 방법](record)' }, scenario: { title: '시나리오' }, files: { title: '파일 안전' },
  setup: { title: '모델과 모드 고르기', note: '이 시연에서만 그렇습니다. Neon을 쓸 수 없어서 다른 모델이 나옵니다. 실제 작업에서는 다른 모델로 **절대** 대신할 수 없습니다. Neon이 없나요? 멈추고 프로젝트 팀에 연락하세요. 세 모델 작업인가요? [Gemini Agent 여는 방법](gemini-agent)' }, selection: { title: '선택 화면 스크린샷', note: '이 시연에서만 그렇습니다. Neon을 쓸 수 없어서 Flash가 나옵니다. 실제 작업에서는 다른 모델로 **절대** 대신할 수 없습니다. Neon이 없나요? 멈추고 프로젝트 팀에 연락하세요.' }, conversation: { title: '대화 스크린샷' }, link: { title: '공유 링크 또는 녹화', note: '이 영상 이후 바뀐 점: 공유 링크는 로그인하지 않고 열릴 때만 인정됩니다. 그러니 **모든** 실행을 녹화하세요. [녹화하는 방법](record) 두 모델 작업에는 업로드 다음에 `GPT Run Mode`도 새로 생겼습니다. [무엇을 고르나요?](gpt/mode)' }, ratings: { title: '평가하고 제출하기' },
  'gpt-astra': { title: '항상 Astra 6.3, Instant는 안 됩니다', note: '**이 영상부터 보세요.** 소리 없는 그림이라서 실제 화면과 조금 다를 수 있습니다.' },
  'gpt-chip': { title: '초록색 칩이 있는 GPT', note: 'Shopping Research가 켜진 경우입니다. 새 대화부터 `GPT Run Mode`까지 전체 과정입니다.' }, 'gpt-regular': { title: '초록색 칩이 없는 GPT', note: '이때는 일반 GPT를 씁니다. 새 대화부터 `GPT Run Mode`까지 전체 과정입니다.' },
  'pay-rate': { title: '시급은 절대 보여 주지 마세요', note: '녹화하거나 스크린샷을 찍기 전에 확인할 내용입니다. 영상 속 금액은 실제 금액이 아닙니다.' },

  'w-hub': { title: '작업과 이 허브', at: '시작하기 전에' }, 'w-setup': { title: '두 모델 설정하기', at: '1페이지' }, 'w-chip': { title: '먼저 Shopping Research 시도하기', at: '2페이지' },
  'w-rules': { title: '작업 안내', at: '3페이지' }, 'w-accounts': { title: '데모 계정', at: '4페이지' }, 'w-pause': { title: '작업 일시 정지하기', at: '언제든지' },
  'w-links': { title: '공유 링크 또는 녹화', at: '5페이지', note: '앱에 Share 버튼이 있어도 **모든** 실행을 녹화하는 것이 가장 안전합니다. [녹화하는 방법](record)' }, 'w-scenario': { title: '시나리오', at: '6페이지' }, 'w-files': { title: '파일이 안전한가요?', at: '7페이지' },
  'w-gemini': { title: 'Gemini 실행과 스크린샷 두 장', at: '대화' }, 'w-gpt': { title: 'GPT 실행, 항상 Astra로', at: '대화' }, 'w-regular': { title: 'Shopping Research가 없는 GPT', at: '대화' },
  'w-upload': { title: '증빙 제출하기', at: '8~10페이지', note: '**모든** 모델의 녹화를 올리는 것이 가장 안전합니다. 공유 링크는 로그인하지 않고 열릴 때만 인정됩니다. [녹화하는 방법](record)' }, 'w-rating': { title: '두 모델 평가하기', at: '11페이지' }, 'w-comment': { title: '코멘트, 마지막 확인, 제출', at: '11페이지' }
};
