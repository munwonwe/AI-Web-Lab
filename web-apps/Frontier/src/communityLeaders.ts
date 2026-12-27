// Public editorial content only. These roles are unrelated to demo authorization.
export const communityLeaders = [
  {
    id: 'leader',
    name: '제이',
    role: '모임장',
    englishRole: 'Community Leader',
    theme: 'cobalt',
    introduction: '함께 나아갈 방향을 그리고, 새로운 경험이 이어질 수 있도록 FRONTIER의 운영을 조율합니다.',
    responsibilities: [
      'FRONTIER 운영 총괄',
      '커뮤니티 운영 방향 및 비전 설정',
      '주요 활동 기획 및 운영 조율',
      '운영진 간 협력 및 주요 의사결정',
    ],
  },
  {
    id: 'finance',
    name: '성심국',
    role: '재무담당',
    englishRole: 'Finance Manager',
    theme: 'emerald',
    introduction: '함께하는 활동의 기반을 다지며, 모두가 신뢰할 수 있는 투명한 재정 운영을 지향합니다.',
    responsibilities: [
      '모임 회비 관리',
      '활동비 및 공동 지출 정산',
      '수입과 지출 관리',
      '투명하고 체계적인 재정 운영',
    ],
  },
  {
    id: 'community',
    name: '화야',
    role: 'CCO',
    englishRole: 'Chief Community Officer',
    theme: 'bougainvillea',
    introduction: '서로의 이야기가 자연스럽게 이어지고, 누구나 편안하게 참여할 수 있는 커뮤니티 문화를 함께 만들어갑니다.',
    responsibilities: [
      '회원 간 소통 및 교류 활성화',
      '커뮤니티 분위기 및 문화 조성',
      '회원 의견 수렴',
      '신규 회원의 적응 및 참여 지원',
      '커뮤니티 활동 활성화',
    ],
  },
] as const

export type CommunityLeader = typeof communityLeaders[number]
