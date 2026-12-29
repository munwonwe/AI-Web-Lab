import { defaults, themes, readSettings, storeSettings, normalizeSettings, activeTheme, randomTheme } from './settings.mjs';
import { initExplorer } from './projects.mjs';
import { SceneManager, ParticleRenderer } from './scene.mjs';
import { AudioManager } from './audio.mjs';

const base = new URL(document.body.dataset.root, document.baseURI);
let settings = readSettings();
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 760px)');
const hero = document.querySelector('.hero');
const explorer = document.querySelector('[data-explorer]');
const motionEnabled = () => settings.motion && !reduced.matches;
const lowPower = () => settings.lowPower || mobile.matches;
let setExplorerMode = null;
let renderSettings = () => {};
function patchSettings(patch) {
  settings = normalizeSettings({ ...settings, ...patch });
  storeSettings(settings);
  document.documentElement.classList.toggle('motion-off', !motionEnabled());
  renderSettings();
}
document.documentElement.classList.toggle('motion-off', !motionEnabled());
if (explorer) setExplorerMode = initExplorer(explorer, base, settings, patchSettings);

const menu = document.querySelector('.mobile-toggle');
const navigation = document.querySelector('#primary-nav');
function closeMenu() {
  navigation?.classList.remove('open');
  menu?.setAttribute('aria-expanded','false');
  menu?.setAttribute('aria-label','메뉴 열기');
}
menu?.addEventListener('click', () => {
  if (navigation.classList.contains('open')) closeMenu();
  else {
    navigation.classList.add('open');
    menu.setAttribute('aria-expanded','true');
    menu.setAttribute('aria-label','메뉴 닫기');
  }
});
navigation?.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown',event => { if(event.key === 'Escape' && navigation?.classList.contains('open')) { closeMenu(); menu.focus(); } });
document.querySelectorAll('[data-top]').forEach(button => button.addEventListener('click', () => {
  window.scrollTo({ top:0, behavior:motionEnabled() ? 'smooth' : 'instant' });
}));
const sections = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && motionEnabled()) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        entry.target.classList.remove('pending');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold:.04 });
  sections.forEach(section => { section.classList.add('pending'); observer.observe(section); });
}
let audio, scene, particles;
if (hero) {
  hero.dataset.theme = 'rain';
  scene = new SceneManager(hero,base);
  particles = new ParticleRenderer(document.querySelector('#weather-canvas'),hero);
  audio = new AudioManager();
  const dialog = document.querySelector('#settings-dialog') || document.querySelector('[data-settings-panel]');
  const inline = dialog.hasAttribute('data-settings-panel');
  const themeButtons = themes.map(theme => '<button type="button" data-theme-choice="' + theme.id + '" aria-pressed="false"><span aria-hidden="true">' + theme.symbol + '</span><span>' + theme.name + '<br>' + theme.label + '</span></button>').join('');
  dialog.innerHTML = '<div class="settings-heading"><h2 id="settings-title">환경 설정</h2><button type="button" data-close aria-label="닫기" autofocus>×</button></div><p class="settings-note">가상 도시의 환경입니다. 자동 모드는 현지 시각에 따라 전환됩니다.</p><fieldset><legend>환경 모드</legend><div class="setting-modes" role="group" aria-label="환경 모드"><button type="button" data-environment="manual">수동</button><button type="button" data-environment="auto">시간 자동</button><button type="button" data-environment="random">랜덤</button></div></fieldset><fieldset><legend>날씨 테마</legend><div class="theme-grid">' + themeButtons + '</div></fieldset><label class="setting-row">환경 애니메이션 <input type="checkbox" data-motion></label><label class="setting-slider">애니메이션 강도 <output data-intensity-value></output><input type="range" min="0" max="100" step="5" data-intensity aria-label="애니메이션 강도"></label><label class="setting-row">저사양 모드 <input type="checkbox" data-power></label><button type="button" class="setting-action" data-audio aria-pressed="false">환경음 재생</button><label class="setting-slider">환경음 볼륨 <output data-volume-value></output><input type="range" min="0" max="100" step="5" data-volume aria-label="환경음 볼륨"></label><label class="setting-row">음소거 <input type="checkbox" data-mute></label><button type="button" class="setting-action" data-fullscreen>전체 화면</button><button type="button" class="setting-action" data-reset>초기 설정 복원</button><p class="settings-feedback" aria-live="polite" data-feedback></p>';
  const feedback = dialog.querySelector('[data-feedback]');
  let desired = null;
  let displayed = 'rain';
  const updateTime = () => {
    const now = new Date();
    const local = new Intl.DateTimeFormat('ko-KR',{hour:'2-digit',minute:'2-digit',hour12:false}).format(now);
    document.querySelector('[data-local-time]').textContent = local + ' 현지';
  };
  function updateWeatherStatus(id) {
    const theme = themes.find(item => item.id === id);
    document.querySelector('[data-weather-name]').textContent = theme.name;
    document.querySelector('[data-weather-label]').textContent = theme.label + (settings.mode === 'auto' ? ' · 자동' : settings.mode === 'random' ? ' · 랜덤' : '');
    document.querySelector('[data-weather-symbol]').textContent = theme.symbol;
  }
  function renderAudio() {
    const button = dialog.querySelector('[data-audio]');
    button.setAttribute('aria-pressed',String(audio.playing));
    button.textContent = audio.playing ? '환경음 중지' : '환경음 재생';
    dialog.querySelector('[data-mute]').checked = settings.muted;
    dialog.querySelector('[data-volume]').value = settings.volume;
    dialog.querySelector('[data-volume-value]').textContent = settings.volume + '%';
    audio.setVolume(settings.volume,settings.muted);
  }
  renderSettings = () => {
    const theme = activeTheme(settings);
    dialog.querySelectorAll('[data-environment]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.environment === settings.mode)));
    dialog.querySelectorAll('[data-theme-choice]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.themeChoice === theme)));
    dialog.querySelector('[data-motion]').checked = motionEnabled();
    dialog.querySelector('[data-motion]').disabled = reduced.matches;
    dialog.querySelector('[data-intensity]').value = settings.intensity;
    dialog.querySelector('[data-intensity-value]').textContent = settings.intensity + '%';
    dialog.querySelector('[data-power]').checked = lowPower();
    dialog.querySelector('[data-power]').disabled = mobile.matches;
    scene.setMotion(motionEnabled(),lowPower(),settings.intensity);
    particles.configure(displayed,motionEnabled(),settings.intensity,lowPower());
    renderAudio();
    updateWeatherStatus(displayed);
    if (desired !== theme) {
      desired = theme;
      scene.setTheme(theme).then(loaded => {
        if (desired !== theme) return;
        if (!loaded) { desired = null; feedback.textContent = '배경을 불러오지 못했습니다. 테마를 다시 선택해 주세요.'; return; }
        displayed = theme;
        updateWeatherStatus(theme);
        particles.configure(theme,motionEnabled(),settings.intensity,lowPower());
        audio.change(themes.find(item => item.id === theme).sound);
      });
    }
  };
  let opener;
  document.querySelectorAll('[data-settings]').forEach(button => button.addEventListener('click',() => {
    closeMenu();
    opener = button;
    feedback.textContent = reduced.matches ? '기기에서 동작 감소 설정을 사용 중입니다.' : settings.audioRequested && !audio.playing ? '저장된 환경음 설정이 있습니다. 환경음 재생을 누르면 소리가 다시 시작됩니다.' : '';
    if (inline) {
      dialog.scrollIntoView({block:'start',behavior:motionEnabled()?'smooth':'instant'});
      dialog.querySelector('[data-environment]').focus({preventScroll:true});
    } else {
      dialog.showModal();
      dialog.querySelector('[data-close]').focus();
    }
  }));
  dialog.addEventListener('close',() => opener?.focus());
  dialog.addEventListener('click',async event => {
    if (!inline && event.target === dialog) {
      const box = dialog.getBoundingClientRect();
      if(event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) dialog.close();
      return;
    }
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-close')) dialog.close();
    else if (button.hasAttribute('data-theme-choice')) patchSettings({mode:'manual', theme:button.dataset.themeChoice});
    else if (button.hasAttribute('data-environment')) {
      const mode = button.dataset.environment;
      if (mode === 'random') patchSettings({mode,randomTheme:randomTheme(activeTheme(settings))});
      else patchSettings({mode});
    } else if (button.hasAttribute('data-reset')) {
      audio.stop();
      patchSettings({...defaults});
      setExplorerMode?.(defaults.explorer);
      feedback.textContent = '초기 환경으로 복원했습니다.';
    } else if (button.hasAttribute('data-audio')) {
      if (audio.playing) { audio.stop(); patchSettings({audioRequested:false}); }
      else {
        button.disabled = true;
        try {
          await audio.start(themes.find(theme => theme.id === displayed).sound);
          audio.change(themes.find(theme => theme.id === displayed).sound);
          patchSettings({audioRequested:true});
          feedback.textContent = '환경음이 재생 중입니다.';
        } catch { feedback.textContent = '이 브라우저에서 환경음을 시작하지 못했습니다.'; }
        finally { button.disabled = false; renderAudio(); }
      }
    }
  });
  dialog.addEventListener('input',event => {
    const input = event.target;
    if(input.hasAttribute('data-motion')) patchSettings({motion:input.checked});
    if(input.hasAttribute('data-intensity')) patchSettings({intensity:Number(input.value)});
    if(input.hasAttribute('data-power')) patchSettings({lowPower:input.checked});
    if(input.hasAttribute('data-volume')) patchSettings({volume:Number(input.value)});
    if(input.hasAttribute('data-mute')) patchSettings({muted:input.checked});
  });
  function syncDevice() {
    document.documentElement.classList.toggle('motion-off',!motionEnabled());
    renderSettings();
  }
  reduced.addEventListener('change',syncDevice);
  mobile.addEventListener('change',syncDevice);
  document.addEventListener('visibilitychange',() => {
    if (!document.hidden) { updateTime(); renderSettings(); }
  });
  updateTime();
  renderSettings();
  const clock = setInterval(() => {
    if (!document.hidden) { updateTime(); renderSettings(); }
  },15000);
  const shuffle = setInterval(() => {
    if (!document.hidden && settings.mode === 'random') patchSettings({randomTheme:randomTheme(settings.randomTheme)});
  },300000);
  window.addEventListener('pagehide',event => {
    audio.stop();
    if (!event.persisted) { clearInterval(clock);clearInterval(shuffle);audio.close(); }
  });
  window.addEventListener('pageshow',() => {
    settings = readSettings();
    document.documentElement.classList.toggle('motion-off',!motionEnabled());
    setExplorerMode?.(settings.explorer);
    updateTime();renderSettings();
    if (settings.audioRequested && !audio.playing) feedback.textContent = '환경음을 다시 재생할 수 있습니다.';
  });
  window.addEventListener('storage',() => {
    settings = readSettings();
    setExplorerMode?.(settings.explorer);
    syncDevice();
  });
}
const fullscreenButtons = [...document.querySelectorAll('[data-fullscreen]')];
function updateFullscreen() {
  for (const button of fullscreenButtons) {
    button.disabled = !document.fullscreenEnabled;
    const label = document.fullscreenElement ? '전체 화면 종료' : '전체 화면';
    button.setAttribute('aria-label',label);
    button.title = label;
    if (!button.classList.contains('icon-button')) button.textContent = label;
  }
}
fullscreenButtons.forEach(button => button.addEventListener('click',async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { document.querySelector('[data-feedback]')?.replaceChildren('전체 화면을 사용할 수 없습니다.'); }
}));
document.addEventListener('fullscreenchange',updateFullscreen);
updateFullscreen();
