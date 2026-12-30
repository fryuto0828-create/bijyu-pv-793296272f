// ==========================================================
// 株式会社美樹 — Site interactions
// ==========================================================

document.addEventListener('DOMContentLoaded', () => {

  // ---- ヘッダースクロール時の見た目変化 ----
  const header = document.getElementById('header');
  const setHeaderState = () => {
    if (window.scrollY > 20) header.classList.add('is-scrolled');
    else header.classList.remove('is-scrolled');
  };
  setHeaderState();
  window.addEventListener('scroll', setHeaderState, { passive: true });

  // ---- モバイルメニュー ----
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('nav');
  const closeNav = () => {
    nav.classList.remove('is-open');
    hamburger.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
  };
  if (hamburger && nav) {
    hamburger.addEventListener('click', () => {
      const open = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', open);
      hamburger.classList.toggle('is-open', open);
      hamburger.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('nav-open', open);
    });
    nav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        if (nav.classList.contains('is-open')) closeNav();
      });
    });
    document.addEventListener('click', (e) => {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(e.target) || hamburger.contains(e.target)) return;
      closeNav();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) closeNav();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 960 && nav.classList.contains('is-open')) closeNav();
    });
  }

  // ---- スクロール連動 Reveal ----
  const revealTargets = [
    '.hero__tag', '.hero__title', '.hero__lead', '.hero__cta', '.hero__note',
    '.section__header',
    '.greeting__photo', '.greeting__body',
    '.problem__item', '.problem__cta',
    '.strength__card',
    '.service__card',
    '.service__targets',
    '.service__partner',
    '.ba',
    '.kmap__canvas', '.kmap__legend-item',
    '.flow__step',
    '.company__table',
    '.contact__method', '.contact__form-wrap'
  ];
  const revealEls = document.querySelectorAll(revealTargets.join(','));
  revealEls.forEach((el, i) => {
    el.classList.add('reveal');
    const delayMod = i % 4;
    if (delayMod > 0) el.classList.add(`reveal--delay-${delayMod}`);
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => io.observe(el));

  // ---- スムーススクロール（ヘッダー高さ考慮） ----
  document.querySelectorAll('a[href^="#"]:not([data-line-link])').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#' || href.length < 2) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const headerH = header.offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH + 1;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // ---- LINEリンク（URL未設定時のフォールバック案内） ----
  // ▼ ここに公式LINEのURLが決まったら window.LINE_URL = 'https://line.me/R/ti/p/@xxxxx' のように設定
  //   もしくは index.html 内の該当<a>のhrefを書き換えてください。
  const LINE_URL = window.LINE_URL || null;
  document.querySelectorAll('[data-line-link]').forEach(link => {
    if (LINE_URL) {
      link.setAttribute('href', LINE_URL);
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    } else {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        alert('LINE公式アカウントは現在準備中です。\nお急ぎの場合はお電話（050-1074-7770）または\nメール（info@bijyu113.co.jp）までお問い合わせください。');
      });
    }
  });

  // ---- 施工事例タブ切り替え ----
  const worksTabs = document.querySelectorAll('.works__tab');
  const worksPages = document.querySelectorAll('.works__page');
  worksTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const page = tab.dataset.page;
      worksTabs.forEach(t => { t.classList.remove('is-active'); t.setAttribute('aria-selected', 'false'); });
      worksPages.forEach(p => p.classList.add('works__page--hidden'));
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      const target = document.getElementById('works-page-' + page);
      if (target) target.classList.remove('works__page--hidden');
    });
  });

  // ---- フォーム送信 → info@bijyu113.co.jp へ直接送信 (FormSubmit) ----
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name    = form.querySelector('#f-name').value.trim();
      const email   = form.querySelector('#f-email').value.trim();
      const message = form.querySelector('#f-message').value.trim();

      if (!name || !email || !message) {
        alert('必須項目（お名前・メールアドレス・ご相談内容）をご入力ください。');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert('メールアドレスの形式が正しくありません。');
        return;
      }

      const submitBtn = form.querySelector('#contactSubmit');
      const originalHTML = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.7';
        submitBtn.style.cursor = 'wait';
        submitBtn.innerHTML = '<span class="btn__label">送信中…</span>';
      }

      try {
        const formData = new FormData(form);
        const response = await fetch(form.action, {
          method: 'POST',
          body: formData,
          headers: { 'Accept': 'application/json' }
        });

        if (response.ok) {
          // 成功: フォームを完了画面に差し替え
          const wrap = form.closest('.contact__form-wrap');
          if (wrap) {
            wrap.innerHTML = `
              <div class="contact__form-success">
                <div class="contact__form-success-icon" aria-hidden="true">
                  <svg viewBox="0 0 48 48" width="36" height="36">
                    <path d="M10 24l10 10L40 12" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </div>
                <h3>お問い合わせを受け付けました</h3>
                <p>
                  この度はお問い合わせいただき、誠にありがとうございます。<br />
                  内容を確認の上、2営業日以内に担当者よりご連絡いたします。
                </p>
                <p class="contact__form-success-sub">
                  お急ぎの場合は <a href="tel:05010747770">050-1074-7770</a> または<br />
                  <a href="https://lin.ee/sWKV5Gq" target="_blank" rel="noopener noreferrer">LINE</a> からもご連絡いただけます。
                </p>
              </div>
            `;
            wrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        } else {
          throw new Error('送信失敗 (status: ' + response.status + ')');
        }
      } catch (err) {
        console.error(err);
        alert('送信中にエラーが発生しました。\n\nお手数ですが、お電話（050-1074-7770）または\nメール（info@bijyu113.co.jp）まで直接ご連絡ください。');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.style.opacity = '';
          submitBtn.style.cursor = '';
          submitBtn.innerHTML = originalHTML;
        }
      }
    });
  }

});
