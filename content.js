/**
 * 편집 가능한 포트폴리오 텍스트 설정 (Editable Content Config)
 * ------------------------------------------------------------
 * 히어로 페이지의 모든 텍스트와 섹션 콘텐츠를 이곳에서 언제든 수정할 수 있습니다.
 * 웹사이트 우측 하단의 'Edit Text' 버튼으로도 화면에서 바로 편집하고 내보낼 수 있습니다.
 */
window.PORTFOLIO_CONTENT = {
  meta: {
    pageTitle: "Jiyeon Kim — Pro-filer (027) Creative Portfolio",
    description: "LG H&H Junior Designer's Portfolio for Promotion — 2027 CNP Creative Unit."
  },
  header: {
    leftLine1: "Jiyeon Kim",
    leftLine2: "Creative Portfolio",
    centerLine1: "LG H&H Junior Designer’s Portfolio for Promotion",
    centerLine2: "2027 CNP Creative Unit.",
    rightLine1: "2027 © paper.jiyeon@lghnh.com",
    rightLine2: "all rights reserved."
  },
  hero: {
    tabs: [
      { id: "qa", label: "Q&A" },
      { id: "future-vision", label: "Future Vision" },
      { id: "role-expansion", label: "Role Expansion" },
      { id: "proactive", label: "Proactive" },
      { id: "performance", label: "Performance" }
    ],
    editionNumber: "(027)",
    mainTitle: "Pro-filer",
    monogram: "Y",
    tapeSubtitle: "직장인 Y 프로파일링 노트",
    phone: "+82 10 2456 0511",
    scrollHint: "Scroll to unfold the dossier"
  },
  film: {
    frameCount: 162,
    fps: 24,
    framePathPattern: "assets/frames/frame_{index}.webp",
    endCaptionEyebrow: "ARCHIVE 027 — UNSEALED",
    endCaptionTitle: "The Mark of a Junior Designer",
    endCaptionKo: "스크롤로 펼쳐진 프로파일링 노트 속, 다섯 가지 기록을 확인하세요."
  },
  chapters: [
    {
      id: "performance",
      index: "01",
      tabId: "performance",
      subtitleKo: "성과와 결과로 증명한 크리에이티브",
      summary: "브랜드의 본질적인 메시지를 시각 언어로 번역하고, 캠페인과 패키징 전반에서 측정 가능한 임팩트를 만들어낸 핵심 프로젝트 기록입니다."
    },
    {
      id: "proactive",
      index: "02",
      tabId: "proactive",
      subtitleKo: "주도적으로 문제를 발견하고 제안한 순간들",
      summary: "주어진 브리프에 머무르지 않고, 사용자와 시장의 빈틈을 먼저 포착하여 새로운 비주얼 시스템과 프로세스를 제안한 시도들을 담았습니다."
    },
    {
      id: "role-expansion",
      index: "03",
      tabId: "role-expansion",
      subtitleKo: "경계를 넓히며 확장한 디자이너의 역할",
      summary: "그래픽과 패키지를 넘어 모션, 디지털 인터랙션, AI 워크플로우까지 협업의 스펙트럼을 확장해온 성장의 궤적입니다."
    },
    {
      id: "future-vision",
      index: "04",
      tabId: "future-vision",
      subtitleKo: "2027, 다음 챕터를 향한 크리에이티브 방향성",
      summary: "CNP Creative Unit 안에서 브랜드의 일관된 품격과 동시대적 실험을 동시에 이끌어갈 향후 3년의 비전과 실행 전략입니다."
    },
    {
      id: "qa",
      index: "05",
      tabId: "qa",
      subtitleKo: "프로파일링 노트 Q&A",
      summary: "디자이너 김지연의 작업 태도, 협업 방식, 그리고 승격 이후 그려나갈 다음 목표에 대한 솔직한 질문과 답변을 정리했습니다."
    }
  ]
};
