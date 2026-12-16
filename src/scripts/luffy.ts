export function initLuffy() {
(function () {
    const btnElement = document.getElementById('luffy-fab-btn');
    const fabWrap = document.getElementById('luffy-fab');
    const moonRoot = document.getElementById('luffy-moon-root');
    if (!btnElement || !fabWrap) return;
    const btn = btnElement as HTMLButtonElement;

    function setVisible(yes: boolean) {
      const el = document.getElementById('luffy-fab');
      if (!el) return;
      el.setAttribute('aria-hidden', yes ? 'false' : 'true');
    }

    function update() {
      const theme = document.body.getAttribute('data-theme') || '';
      const isLuffy = theme === 'luffy';
      setVisible(isLuffy);
      try {
        btn.disabled = !isLuffy;
        if (isLuffy) {
          btn.removeAttribute('tabindex');
          btn.setAttribute('aria-pressed', 'false');
        } else {
          btn.setAttribute('tabindex', '-1');
          btn.removeAttribute('aria-pressed');
        }
      } catch (err) {
        // ignore
      }
    }

    update();
    new MutationObserver(() => update()).observe(document.body, { attributes: true });

    function createMoonElements() {
      if (!moonRoot) return null;
      const container = document.createElement('div');
      container.className = 'luffy-moon-wrapper pointer-events-none';

      const moon = document.createElement('div');
      moon.className = 'luffy-moon';
      const core = document.createElement('div');
      core.className = 'moon-core';
      moon.appendChild(core);

      const trail = document.createElement('div');
      trail.className = 'luffy-trail';

      const lightning = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      lightning.setAttribute('viewBox', '0 0 200 200');
      lightning.classList.add('luffy-lightning');
      lightning.innerHTML = `
        <defs>
          <linearGradient id="g1" x1="0" x2="1">
            <stop stop-color="#fff6e6" offset="0" />
            <stop stop-color="#ffd6e9" offset="1" />
          </linearGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <g fill="none" stroke="url(#g1)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)">
          <path d="M140 30 L110 84 L130 84 L90 170" opacity="0.98" />
        </g>
      `;

      container.appendChild(trail);
      container.appendChild(moon);
      container.appendChild(lightning);
      moonRoot.appendChild(container);
      return { container, moon, trail, lightning };
    }

    function createGlowBurst(x: number, y: number, color = 'rgba(255,200,120,0.5)') {
      if (!moonRoot) return;
      const burst = document.createElement('div');
      burst.className = 'glow-burst';
      burst.style.left = `${x}px`;
      burst.style.top = `${y}px`;
      burst.style.width = '60px';
      burst.style.height = '60px';
      burst.style.marginLeft = '-30px';
      burst.style.marginTop = '-30px';
      burst.style.background = `radial-gradient(circle, ${color} 0%, transparent 70%)`;
      burst.style.animation = 'burst-pop 600ms ease-out forwards';
      moonRoot.appendChild(burst);
      setTimeout(() => burst.remove(), 620);
    }

    // Add burst animation to global styles
    const style = document.createElement('style');
    style.textContent = `
      @keyframes burst-pop {
        0% { 
          transform: scale(0.1) rotate(0deg);
          opacity: 1;
          filter: blur(2px);
        }
        60% {
          opacity: 1;
          filter: blur(4px);
        }
        100% { 
          transform: scale(2.5) rotate(180deg);
          opacity: 0;
          filter: blur(8px);
        }
      }
    `;
    document.head.appendChild(style);

    btn.addEventListener('click', async (e) => {
      e.stopPropagation();

      if (document.body.getAttribute('data-theme') !== 'luffy') return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // play audio with energy
      try { 
        const audioDrums = new Audio('/drums-of-liberation.mp3');
        audioDrums.preload = 'none';
        await audioDrums.play();
      } catch (err) {}

      // extreme aura pulse
      const aura1 = document.querySelector('#luffy-fab .aura-layer-1');

      if (aura1) {
        aura1.animate([
          { transform: 'scale(1)', boxShadow: '0 8px 32px rgba(255,200,120,0.3)' },
          { transform: 'scale(1.18)', boxShadow: '0 16px 56px rgba(255,200,120,0.5), 0 0 32px rgba(255,150,200,0.3) inset', offset: 0.35 },
          { transform: 'scale(1)', boxShadow: '0 8px 32px rgba(255,200,120,0.3)' },
        ], { duration: 560, easing: 'cubic-bezier(.22,.9,.2,1)' });
      }

      // rubber bounce with multiple pop phases
      btn.animate([
        { transform: 'translateY(0) scale(1)', offset: 0 },
        { transform: 'translateY(-18px) scaleY(0.92) scaleX(1.1)', offset: 0.25 },
        { transform: 'translateY(2px) scaleY(1.08) scaleX(0.92)', offset: 0.5 },
        { transform: 'translateY(-8px) scale(1.04)', offset: 0.75 },
        { transform: 'translateY(0) scale(1)', offset: 1 }
      ], { duration: 680, easing: 'cubic-bezier(.22,.9,.35,1)' });

      // extra rubber squash on image
      const img = btn.querySelector('img');
      if (img) {
        img.animate([
          { filter: 'brightness(95%)' },
          { filter: 'brightness(100%) contrast(1.1)' },
          { filter: 'brightness(95%)' }
        ], { duration: 680 });
      }

      if (reduced || !moonRoot) return;

      const rect = btn.getBoundingClientRect();
      const startX = rect.left + rect.width / 2;
      const startY = rect.top + rect.height / 2;

      const vw = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
      const vh = Math.max(document.documentElement.clientHeight || 0, window.innerHeight || 0);

      // create multiple glow bursts on launch
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          const angle = (i / 3) * Math.PI * 2;
          const dist = 40;
          createGlowBurst(startX + Math.cos(angle) * dist, startY + Math.sin(angle) * dist, [
            'rgba(255,200,120,0.6)',
            'rgba(255,150,200,0.5)',
            'rgba(255,220,150,0.55)'
          ][i]);
        }, 100 * (i + 1));
      }

      const el = createMoonElements();
      if (!el) return;
      const { container, moon, trail, lightning } = el;

      container.style.left = `${startX - 80}px`;
      container.style.top = `${startY - 80}px`;
      container.style.opacity = '0';
      moon.style.transform = 'scale(0.12) rotate(-60deg)';
      lightning.style.opacity = '0';

      requestAnimationFrame(() => {
        container.style.transition = 'opacity 360ms cubic-bezier(.2,.9,.2,1)';
        container.style.opacity = '1';
        moon.style.transition = 'transform 480ms cubic-bezier(.2,.9,.2,1)';
        moon.style.transform = 'scale(1) rotate(0deg)';
      });

      const endX = -Math.max(vw * 0.6, 240);
      const midY = vh * 0.32 - (Math.random() * vh * 0.12);

      const travel = container.animate([
        { transform: `translate3d(0px, 0px, 0)`, offset: 0 },
        { transform: `translate3d(${(endX - startX + 80) * 0.4}px, ${midY - startY - 20}px, 0)`, offset: 0.35 },
        { transform: `translate3d(${(endX - startX + 80) * 0.75}px, ${midY - startY - 60}px, 0)`, offset: 0.65 },
        { transform: `translate3d(${endX - startX + 80}px, ${midY - startY - 40}px, 0)`, offset: 1 }
      ], { duration: 2400, easing: 'cubic-bezier(.15,.9,.25,1)', fill: 'forwards' });

      trail.style.left = `${startX - 210}px`;
      trail.style.top = `${startY - 50}px`;
      trail.animate([
        { transform: 'scaleX(0.08)', opacity: 0.95 },
        { transform: 'scaleX(0.8)', opacity: 0.92, offset: 0.35 },
        { transform: 'scaleX(1.3)', opacity: 0.75, offset: 0.65 },
        { transform: 'scaleX(1.8)', opacity: 0.0 }
      ], { duration: 2200, easing: 'cubic-bezier(.15,.9,.25,1)', fill: 'forwards' });

      // enhanced lightning with multiple flashes
      const flashTimes = [680, 1100, 1450];
      flashTimes.forEach((time, idx) => {
        setTimeout(() => {
          lightning.style.left = `${startX - 100}px`;
          lightning.style.top = `${startY - 100}px`;
          const duration = [520, 380, 280][idx];
          lightning.animate([
            { opacity: 0 },
            { opacity: 0.8 + (idx * 0.1) },
            { opacity: 0 }
          ], { duration, easing: 'cubic-bezier(.22,.9,.2,1)' });
        }, time);
      });

      // intense glow pulse during travel
      moon.animate([
        { boxShadow: '0 12px 72px rgba(255,200,120,0.15), 0 0 40px rgba(255,150,200,0.12) inset, 0 2px 16px rgba(255,220,240,0.08) inset' },
        { boxShadow: '0 28px 120px rgba(255,180,200,0.28), 0 8px 60px rgba(255,200,120,0.25) inset, 0 4px 24px rgba(255,220,240,0.15) inset', offset: 0.35 },
        { boxShadow: '0 32px 140px rgba(255,200,200,0.32), 0 12px 80px rgba(255,170,180,0.3) inset, 0 6px 32px rgba(255,220,200,0.18) inset', offset: 0.65 },
        { boxShadow: '0 12px 72px rgba(255,200,120,0.15), 0 0 40px rgba(255,150,200,0.12) inset, 0 2px 16px rgba(255,220,240,0.08) inset' }
      ], { duration: 2400, easing: 'ease-in-out' });

      // landing burst
      travel.onfinish = () => {
        // create landing glow bursts
        for (let i = 0; i < 4; i++) {
          const angle = (i / 4) * Math.PI * 2;
          const dist = 60;
          const burstX = parseFloat(container.style.left) + 80 + Math.cos(angle) * dist;
          const burstY = parseFloat(container.style.top) + 80 + Math.sin(angle) * dist;
          createGlowBurst(burstX, burstY, [
            'rgba(255,200,120,0.6)',
            'rgba(255,150,200,0.5)',
            'rgba(255,220,150,0.55)',
            'rgba(255,180,220,0.5)'
          ][i]);
        }

        container.style.transition = 'opacity 520ms ease-out, transform 520ms ease-out';
        container.style.opacity = '0';
        container.style.transform = 'translateY(-16px) scale(0.88)';
        setTimeout(() => {
          if (container && container.parentNode) container.parentNode.removeChild(container);
        }, 540);
      };
    });

    // wild rubber hover animations on hover
    btn.addEventListener('pointerenter', () => {
      if (document.body.getAttribute('data-theme') !== 'luffy') return;
      if (window.matchMedia('(hover: hover)').matches) {
        btn.animate([
          { transform: 'translateY(0) scale(1)', offset: 0 },
          { transform: 'translateY(-7px) scaleX(1.04) scaleY(0.96) rotate(-1deg)', offset: 0.2 },
          { transform: 'translateY(1px) scaleX(0.96) scaleY(1.07) rotate(1deg)', offset: 0.42 },
          { transform: 'translateY(-4px) scaleX(1.02) scaleY(0.98) rotate(-0.5deg)', offset: 0.62 },
          { transform: 'translateY(0) scaleX(0.985) scaleY(1.02)', offset: 0.82 },
          { transform: 'translateY(0) scale(1)', offset: 1 }
        ], { duration: 760, easing: 'cubic-bezier(.18,.86,.28,1)' });
      }
    });

    // Let the rubber body lean and stretch toward the pointer.
      const art = btn.querySelector<HTMLElement>('.luffy-art');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (art && !reducedMotion.matches) {
      btn.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch' || document.body.getAttribute('data-theme') !== 'luffy') return;
        const rect = btn.getBoundingClientRect();
        const x = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const y = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        const clampedX = Math.max(-1, Math.min(1, x));
        const clampedY = Math.max(-1, Math.min(1, y));
        art.style.transform = `translate(${clampedX * 3}px, ${clampedY * 3}px) rotate(${clampedX * 7}deg) scaleX(${1 + Math.abs(clampedX) * 0.045}) scaleY(${1 + Math.abs(clampedY) * 0.035})`;
      });

      btn.addEventListener('pointerleave', () => {
        art.style.transform = '';
      });
    }

    // fun click feedback with double tap detection
    let lastClickTime = 0;
    btn.addEventListener('click', () => {
      const now = Date.now();
      if (now - lastClickTime < 300) {
        // double tap - extra large bounce!
        btn.animate([
          { transform: 'translateY(0) scale(1)' },
          { transform: 'translateY(-28px) scale(1.12)' },
          { transform: 'translateY(0) scale(1)' }
        ], { duration: 720, easing: 'cubic-bezier(.22,.9,.35,1)' });
      }
      lastClickTime = now;
    });
  })();

}
