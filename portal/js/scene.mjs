export class SceneManager {
  constructor(hero, base) {
    this.hero = hero;
    this.base = base;
    this.images = [...hero.querySelectorAll('[data-scene-image]')];
    this.currentIndex = 0;
    this.current = 'rain';
    this.request = 0;
    this.motion = true;
    this.lowPower = false;
    this.strength = .65;
    this.onPointer = event => {
      if (!this.motion || this.lowPower || event.pointerType === 'touch') return;
      const bounds = hero.getBoundingClientRect();
      hero.style.setProperty('--parallax-x', ((event.clientX - bounds.left) / bounds.width - .5) * -18 * this.strength + 'px');
      hero.style.setProperty('--parallax-y', ((event.clientY - bounds.top) / bounds.height - .5) * -14 * this.strength + 'px');
    };
    hero.addEventListener('pointermove', this.onPointer, { passive:true });
    hero.addEventListener('pointerleave', () => this.resetParallax());
  }
  resetParallax() {
    this.hero.style.setProperty('--parallax-x', '0px');
    this.hero.style.setProperty('--parallax-y', '0px');
  }
  setMotion(motion, lowPower, intensity) {
    this.motion = motion;
    this.lowPower = lowPower;
    this.strength = intensity / 100;
    if (!motion || lowPower || !this.strength) this.resetParallax();
  }
  async setTheme(theme) {
    const request = ++this.request;
    if (this.hero.dataset.fixedImage) {
      this.current = theme;
      this.hero.dataset.theme = theme;
      return true;
    }
    if (theme === this.current) return true;
    const nextIndex = 1 - this.currentIndex;
    const next = this.images[nextIndex];
    const url = new URL('portal/assets/metro/' + theme + '.webp', this.base).href;
    try {
      const preload = new Image();
      preload.src = url;
      await preload.decode();
      if (request !== this.request) return false;
      next.src = url;
      await next.decode();
      if (request !== this.request) return false;
      this.images[this.currentIndex].classList.remove('active');
      next.classList.add('active');
      this.currentIndex = nextIndex;
      this.current = theme;
      this.hero.dataset.theme = theme;
      return true;
    } catch { return false; }
  }
}
const range = (min,max) => min + Math.random() * (max-min);
export class ParticleRenderer {
  constructor(canvas, hero) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.hero = hero;
    this.theme = 'rain';
    this.motion = true;
    this.strength = .65;
    this.lowPower = false;
    this.visible = true;
    this.particles = [];
    this.frame = 0;
    this.last = 0;
    this.time = 0;
    this.nextMeteor = 9;
    this.quality = 1;
    this.samples = [];
    this.resize = this.resize.bind(this);
    this.tick = this.tick.bind(this);
    new ResizeObserver(this.resize).observe(hero);
    new IntersectionObserver(entries => { this.visible = entries[0].isIntersecting; this.sync(); }).observe(hero);
    document.addEventListener('visibilitychange', () => this.sync());
    this.resize();
  }
  resize() {
    const box = this.hero.getBoundingClientRect();
    this.width = Math.max(1, box.width);
    this.height = Math.max(1, box.height);
    const ratio = Math.min(devicePixelRatio || 1, this.lowPower ? 1 : 1.5, Math.sqrt(2400000 / (this.width * this.height)));
    this.canvas.width = Math.round(this.width * ratio);
    this.canvas.height = Math.round(this.height * ratio);
    this.ctx?.setTransform(ratio,0,0,ratio,0,0);
    this.populate();
  }
  configure(theme, motion, intensity, lowPower) {
    const change = theme !== this.theme || lowPower !== this.lowPower || intensity / 100 !== this.strength;
    this.theme = theme;
    this.motion = motion;
    this.strength = intensity / 100;
    this.lowPower = lowPower;
    if (change) { this.time = 0; this.nextMeteor = 9; this.resize(); }
    this.sync();
  }
  populate() {
    const base = this.theme === 'storm' ? 165 : this.theme === 'rain' ? 115 : this.theme === 'snow' ? 100 : this.theme === 'stars' ? 76 : 11;
    const scale = Math.min(1, this.width / 1000) * (this.lowPower ? .48 : 1) * this.strength * this.quality;
    this.particles = Array.from({ length: Math.round(base * scale) }, () => this.createParticle(true));
  }
  createParticle(initial) {
    const depth = range(.3, 1);
    return { x: range(0,this.width), y: initial ? range(0,this.height) : range(-100,-5), depth, phase: range(0,Math.PI*2), speed: range(.65,1.35) };
  }
  sync() {
    const running = this.motion && this.strength > 0 && this.visible && !document.hidden && this.ctx;
    this.hero.classList.toggle('scene-paused', !running);
    if (running) {
      if (!this.frame) { this.last = 0; this.frame = requestAnimationFrame(this.tick); }
    } else {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.ctx?.clearRect(0,0,this.width,this.height);
      this.last = 0;
    }
  }
  tick(timestamp) {
    this.frame = 0;
    if (!this.motion || !this.visible || document.hidden) return;
    if (this.lowPower && this.last && timestamp - this.last < 32) {
      this.frame = requestAnimationFrame(this.tick);
      return;
    }
    const elapsed = this.last ? Math.min(50,timestamp - this.last) : 16.7;
    this.last = timestamp;
    this.time += elapsed/1000;
    const ctx = this.ctx;
    ctx.clearRect(0,0,this.width,this.height);
    if (document.body.dataset.page === "home" && !this.lowPower) this.skyTraffic();
    if (this.theme === 'rain' || this.theme === 'storm') this.rain(elapsed);
    else if (this.theme === 'snow') this.snow(elapsed);
    else if (this.theme === 'stars') this.stars(elapsed);
    else this.clouds(elapsed);
    if (this.theme === 'storm') {
      this.stormClouds();
      const pulse = Math.max(0, Math.sin(this.time * .34) - .985) * 3;
      if (pulse) { ctx.fillStyle = 'rgba(151,184,224,' + pulse + ')'; ctx.fillRect(0,0,this.width,this.height); }
    }
    if (!this.lowPower && elapsed > 0) {
      this.samples.push(elapsed);
      if (this.samples.length === 120) {
        const mean = this.samples.reduce((sum, n) => sum+n,0)/120;
        this.samples.length = 0;
        if (mean > 28 && this.quality > .4) { this.quality *= .8; this.populate(); }
        if (mean < 19 && this.quality < .95) { this.quality = Math.min(1,this.quality+.1); this.populate(); }
      }
    }
    this.frame = requestAnimationFrame(this.tick);
  }
  skyTraffic() {
    const ctx = this.ctx;
    const t = (this.time % 23) / 12;
    if (t >= 1) return;
    ctx.save();
    ctx.translate(this.width * (1.02 - t * .58), this.height * (.21 + .13 * t));
    ctx.scale(1 - t * .75,1 - t * .75);
    ctx.globalAlpha = Math.min(1, (1-t)*6) * this.strength;
    const trail = ctx.createLinearGradient(4,0,92,0);
    trail.addColorStop(0,'#ffb57d');
    trail.addColorStop(1,'#ffad7000');
    ctx.fillStyle = trail;
    ctx.fillRect(4,0,88,1.4);
    ctx.fillStyle = '#152344';
    ctx.beginPath();
    ctx.ellipse(0,0,14,3.3,-.08,0,2*Math.PI);
    ctx.fill();
    ctx.fillStyle = '#a6faff';
    ctx.fillRect(-11,-2,11,1.6);
    ctx.fillStyle = '#ffae62';
    ctx.fillRect(8,0,6,2);
    ctx.restore();
  }
  stormClouds() {
    const ctx = this.ctx;
    for (let index = 0; index < 2; index++) {
      const x = this.width * (.3 + index * .5 + Math.sin(this.time * .12 + index) * .13);
      ctx.save();
      ctx.translate(x, this.height * .1);
      ctx.scale(1, .24);
      const radius = this.width * .45;
      const gradient = ctx.createRadialGradient(0,0,0,0,0,radius);
      gradient.addColorStop(0, 'rgba(12,27,50,' + .26 * this.strength + ')');
      gradient.addColorStop(1, 'rgba(12,27,50,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(-radius,-radius,radius*2,radius*2);
      ctx.restore();
    }
  }
  rain(elapsed) {
    const ctx = this.ctx;
    const storm = this.theme === 'storm';
    for (const p of this.particles) {
      const velocity = (storm ? .72 : .44) * p.depth * p.speed;
      p.y += elapsed * velocity;
      p.x -= elapsed * velocity * (storm ? .4 : .17);
      if (p.y > this.height+30 || p.x < -30) Object.assign(p,this.createParticle(false));
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(194,222,246,' + (.1+p.depth*.35) * this.strength + ')';
      ctx.lineWidth = .35 + p.depth;
      const length = 9 + 38*p.depth;
      ctx.moveTo(p.x,p.y);
      ctx.lineTo(p.x+length*(storm?.4:.17),p.y-length);
      ctx.stroke();
      if (p.y > this.height*.77 && p.depth > .85) {
        ctx.beginPath();
        ctx.ellipse(p.x,p.y,2+Math.sin(this.time*3+p.phase)**2*8,1.4,0,0,Math.PI*2);
        ctx.strokeStyle = 'rgba(174,217,233,.14)';
        ctx.stroke();
      }
    }
  }
  snow(elapsed) {
    const ctx = this.ctx;
    for (const p of this.particles) {
      p.y += elapsed * (.025 + .075*p.depth)*p.speed;
      p.x += Math.sin(this.time*.8+p.phase)*elapsed*.035;
      if (p.y > this.height+8) Object.assign(p,this.createParticle(false));
      ctx.beginPath();
      ctx.fillStyle = 'rgba(246,249,255,' + (.35+p.depth*.48) * this.strength + ')';
      ctx.arc(p.x,p.y,.8+p.depth*p.depth*3,0,Math.PI*2);
      ctx.fill();
    }
  }
  stars(elapsed) {
    const ctx = this.ctx;
    for (const p of this.particles) {
      p.x = (p.x+elapsed*.006*p.depth)%this.width;
      const y = p.y*.59;
      ctx.beginPath();
      ctx.fillStyle = 'rgba(230,238,255,' + (.28+Math.sin(this.time*.62+p.phase)*.20) * this.strength + ')';
      ctx.arc(p.x,y,.5+p.depth*1.1,0,Math.PI*2);
      ctx.fill();
    }
    if (this.time > this.nextMeteor+1.3) this.nextMeteor = this.time+range(12,25);
    const t = this.time-this.nextMeteor;
    if (t >= 0 && t < 1.3) {
      const x = this.width*.72-t*150, y = this.height*.12+t*100;
      const gradient=ctx.createLinearGradient(x+70,y-47,x,y);
      gradient.addColorStop(0,'rgba(255,255,255,0)');
      gradient.addColorStop(1,'rgba(239,249,255,.72)');
      ctx.strokeStyle=gradient;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x+70,y-47);ctx.lineTo(x,y);ctx.stroke();
    }
  }
  clouds(elapsed) {
    const ctx = this.ctx;
    const fog = this.theme === 'fog';
    for (const p of this.particles) {
      p.x += elapsed*(fog?.012:.007)*p.speed;
      if (p.x > this.width+this.width*.3) p.x=-this.width*.3;
      const x = p.x, y = fog ? this.height*(.3+p.depth*.5) : p.y*.48;
      const radius = Math.max(100,this.width*(.14+p.depth*.16));
      ctx.save();ctx.translate(x,y);ctx.scale(1,fog?.23:.35);
      const gradient=ctx.createRadialGradient(0,0,0,0,0,radius);
      gradient.addColorStop(0,'rgba(226,237,242,' + (fog?.18:.069)*this.strength + ')');
      gradient.addColorStop(1,'rgba(226,237,242,0)');
      ctx.fillStyle=gradient;ctx.fillRect(-radius,-radius,radius*2,radius*2);ctx.restore();
    }
  }
}
