export const projects = [
  { folder:'business-toolbox', name:'Business Toolbox', label:'사장님 계산기', district:'경영·금융 연구센터', image:'business.webp', status:'공개 운영', description:'매출, 손익, 현금흐름을 분석하는 소상공인 경영 도구.', x:17,y:23 },
  { folder:'hwaro-samjung', name:'Hwaro Samjung', label:'화로삼중', district:'정원 다이닝', image:'hwaro.webp', status:'예약 데모', description:'따뜻한 정원과 숯불 미식이 만나는 프리미엄 다이닝 콘셉트.', x:17,y:66 },
  { folder:'Frontier', name:'Frontier', label:'FRONTIER', district:'외곽 탐험 기지', image:'frontier.webp', status:'커뮤니티 데모', description:'여행, 문화, 우정과 모험이 이어지는 활동형 커뮤니티.', x:51,y:18 },
  { folder:'EnglishTown', name:'Evergreen English Village', label:'Evergreen English Village', korean:'에버그린 영어 마을', district:'언어·문화 마을', image:'english.webp', status:'학습 체험', description:'마을을 여행하며 영어 미션을 수행하고 성장하는 학습 세계.', x:84,y:24 },
  { folder:'My-Universe-Picture', name:'My Universe Picture', label:'비 오는 다락방', district:'골목 끝 다락방', image:'attic.webp', status:'공개 운영', description:'기록과 사진, 감성적인 미니룸과 Attic AI가 함께하는 개인 공간.', x:82,y:68 },
  { folder:'Inner-Universe', name:'Inner Universe', label:'내면의 우주', district:'밤의 천문관', image:'dome.png', status:'감성 전시', description:'열두 개의 장면을 지나 나와 서로의 마음을 만나는 곳', x:50,y:76 },
];

export function initExplorer(container, base, settings, update) {
  const asset = filename => new URL('portal/assets/' + filename, base).href;
  const link = folder => new URL(folder + '/', base).href;
  const card = project => [
    '<article class="project-card">',
    '<img class="project-card-image" src="' + asset(project.image) + '" alt="" loading="lazy" decoding="async">',
    '<span class="project-tag">' + project.status + '</span>',
    '<div class="project-card-content"><p class="district">' + project.district + '</p>',
    '<h3>' + project.name + '</h3><p class="korean">' + (project.korean || project.label) + '</p>',
    '<p class="description">' + project.description + '</p>',
    '<a class="project-enter" href="' + link(project.folder) + '" aria-label="' + project.label + '">방문하기 <span aria-hidden="true">↗</span></a></div></article>'
  ].join('');
  container.innerHTML = '<div class="explorer-toolbar"><p>여섯 구역</p><div class="mode-switch" role="group" aria-label="탐험 보기"><button type="button" data-mode="list">▤ 목록 보기</button><button type="button" data-mode="map">◈ 도시 탐험</button></div></div><div class="project-grid" data-list>' + projects.map(card).join('') + '</div><div data-map hidden><div class="map-layout"><div class="city-map"><img data-city-art alt="중앙 역에서 이어진 금융 타워, 숯불 식당, 산악 기지, 시계탑 마을, 다락방과 밤의 천문관"><svg class="atlas-dome" viewBox="0 0 300 290" aria-hidden="true"><defs><linearGradient id="dome-light" x2="1" y2="1"><stop stop-color="#baffff" stop-opacity="0"/><stop offset="1" stop-color="#baffff" stop-opacity=".65"/></linearGradient></defs><ellipse cx="150" cy="245" rx="145" ry="38" fill="#0e2547" stroke="#6dcbff" stroke-width="4"/><image href="' + asset('dome.png') + '" x="0" y="5" width="300" height="275"/><path d="M52 44L-34 15L-4 -38L62 29Z" fill="url(#dome-light)"/></svg>' + projects.map((p,i) => '<button class="map-pin" type="button" data-district="' + i + '" style="--x:' + p.x + '%;--y:' + p.y + '%" aria-label="' + p.district + ' 선택" aria-pressed="false">' + (i+1) + '<span>' + p.district + '</span></button>').join('') + '</div><aside class="map-detail" aria-live="polite"></aside></div><div class="map-districts" role="group" aria-label="도시 구역">' + projects.map((p,i) => '<button type="button" data-district="' + i + '" aria-pressed="false">' + (i+1) + ' · ' + p.district + '</button>').join('') + '</div></div>';
  const list = container.querySelector('[data-list]');
  const map = container.querySelector('[data-map]');
  const cityArt = container.querySelector('[data-city-art]');
  const detail = container.querySelector('.map-detail');
  let selected = 0;
  function selectDistrict(index) {
    selected = index;
    const project = projects[index];
    for (const button of container.querySelectorAll('[data-district]')) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.district) === index));
    }
    detail.innerHTML = '<img src="' + asset(project.image) + '" alt=""><span class="project-tag">' + project.status + '</span><h3>' + project.name + '</h3><p class="korean">' + (project.korean || project.label) + '</p><p>' + project.description + '</p><a class="primary-button" href="' + link(project.folder) + '" aria-label="' + project.label + '">방문하기 <span aria-hidden="true">↗</span></a>';
  }
  function setMode(mode) {
    list.hidden = mode !== 'list';
    map.hidden = mode !== 'map';
    for (const button of container.querySelectorAll('[data-mode]')) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    if (mode === 'map') {
      if (!cityArt.hasAttribute('src')) cityArt.src = asset('metro/atlas.webp');
      selectDistrict(selected);
    }
  }
  container.addEventListener('click', event => {
    const mode = event.target.closest('[data-mode]');
    const district = event.target.closest('[data-district]');
    if (mode) { setMode(mode.dataset.mode); update({ explorer: mode.dataset.mode }); }
    if (district) selectDistrict(Number(district.dataset.district));
  });
  if (new URL(location.href).searchParams.get("view") === "map") {
    update({explorer:"map"});
    const route = new URL(location.href);
    route.searchParams.delete('view');
    history.replaceState(null,'',route);
    setMode("map");
  } else setMode(settings.explorer);
  return setMode;
}
