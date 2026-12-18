// ============================================
// API_URL
// ============================================
const API_URL = 'https://script.google.com/macros/s/AKfycbyCi62jDbZE_99vUX3WAO24Sdp1CfRD8oYE1Suy0PQhKtTY2oFqOQwAJ296JXJcUQv0Xg/exec';

// ============================================
// أصوات خفيفة وسريعة
// ============================================
let audioCtx = null;
function getAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}
function playTone(freq, duration, type = 'sine', volume = 0.12) {
  try {
    const ctx = getAudio();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = volume;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.stop(ctx.currentTime + duration);
  } catch (e) {}
}
function soundSuccess() {
  playTone(523, 0.12);
  setTimeout(() => playTone(659, 0.12), 100);
  setTimeout(() => playTone(784, 0.22), 200);
}
function soundMid() {
  playTone(523, 0.12);
  setTimeout(() => playTone(659, 0.2), 100);
}
function soundError() {
  playTone(280, 0.18, 'sawtooth', 0.08);
  setTimeout(() => playTone(180, 0.25, 'sawtooth', 0.08), 120);
}
function soundClick() {
  playTone(780, 0.04, 'square', 0.06);
}

// ============================================
// Confetti خفيف
// ============================================
function fireConfetti() {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999';
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const colors = ['#F5C451', '#FFD700', '#4FACFE', '#00F2FE', '#2ECC71', '#FF6B9D'];
  const pieces = [];

  for (let i = 0; i < 120; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.4,
      vx: (Math.random() - 0.5) * 7,
      vy: 3 + Math.random() * 5,
      size: 6 + Math.random() * 7,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 10,
      shape: Math.random() > 0.5 ? 'rect' : 'circle'
    });
  }

  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      p.rotation += p.rotSpeed;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation * Math.PI / 180);
      ctx.fillStyle = p.color;
      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
    frame++;
    if (frame < 240) requestAnimationFrame(draw);
    else canvas.remove();
  }
  draw();
}

// ============================================
// API
// ============================================
async function api(action, payload = {}) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify({ action, ...payload })
  });
  const data = await res.json();
  if (data.status === 'error') throw new Error(data.message || 'حدث خطأ');
  return data.data;
}

// ============================================
// Toast
// ============================================
function toast(msg, type = 'success') {
  let t = document.querySelector('.toast');
  if (!t) {
    t = document.createElement('div');
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.className = 'toast ' + type;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 3200);
}

// ============================================
// Session
// ============================================
function saveSession(user) {
  localStorage.setItem('cq_user', JSON.stringify(user));
}
function getSession() {
  try { return JSON.parse(localStorage.getItem('cq_user')); }
  catch { return null; }
}
function logout() {
  localStorage.removeItem('cq_user');
  location.href = 'index.html';
}

// ============================================
// Scroll Reveal خفيف (مرة واحدة فقط)
// ============================================
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  els.forEach(el => io.observe(el));
}

// ============================================
// صفحة اللوجن
// ============================================
function initLoginPage() {
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.tab;
      document.getElementById('loginSection').style.display = target === 'login' ? 'block' : 'none';
      document.getElementById('signupSection').style.display = target === 'signup' ? 'block' : 'none';
    });
  });

  const loginBtn = document.getElementById('loginBtn');
  if (loginBtn) {
    loginBtn.addEventListener('click', async () => {
      const code = document.getElementById('loginCode').value.trim().toUpperCase();
      if (!code) return toast('اكتب الكود بتاعك', 'error');
      loginBtn.disabled = true;
      loginBtn.textContent = 'جاري الدخول...';
      try {
        const user = await api('login', { code });
        saveSession(user);
        toast('أهلاً ' + user.nameAr);
        setTimeout(() => location.href = 'dashboard.html', 600);
      } catch (e) {
        toast(e.message, 'error');
        loginBtn.disabled = false;
        loginBtn.textContent = 'دخول';
      }
    });
  }

  const signupBtn = document.getElementById('signupBtn');
  if (signupBtn) {
    signupBtn.addEventListener('click', async () => {
      const fields = {
        nameAr: document.getElementById('nameAr').value.trim(),
        nameEn: document.getElementById('nameEn').value.trim(),
        email: document.getElementById('email').value.trim(),
        school: document.getElementById('school').value,
        grade: document.getElementById('grade').value,
        whatsapp: document.getElementById('whatsapp').value.trim(),
        fatherPhone: document.getElementById('fatherPhone').value.trim(),
        motherPhone: document.getElementById('motherPhone').value.trim(),
        confessionFather: document.getElementById('confessionFather').value.trim(),
        address: document.getElementById('address').value.trim(),
        facebook: document.getElementById('facebook').value.trim(),
        instagram: document.getElementById('instagram').value.trim(),
        bestFriend: document.getElementById('bestFriend').value.trim(),
        hobby: document.getElementById('hobby').value.trim()
      };

      if (!fields.nameAr || !fields.nameEn || !fields.email) {
        return toast('الاسم بالعربي والإنجليزي والإيميل إلزاميين', 'error');
      }

      signupBtn.disabled = true;
      signupBtn.textContent = 'جاري التسجيل...';
      try {
        const res = await api('register', fields);
        document.getElementById('signupSection').style.display = 'none';
        document.getElementById('successSection').style.display = 'block';
        document.getElementById('generatedCode').textContent = res.code;
        toast('تم التسجيل بنجاح! احفظ الكود ده');
        soundSuccess();
      } catch (e) {
        toast(e.message, 'error');
        signupBtn.disabled = false;
        signupBtn.textContent = 'إنشاء الحساب';
      }
    });
  }

  const copyBtn = document.getElementById('copyCodeBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const code = document.getElementById('generatedCode').textContent;
      navigator.clipboard.writeText(code);
      toast('تم نسخ الكود ✅');
      soundClick();
    });
  }
}

// ============================================
// الداشبورد
// ============================================
async function initDashboard() {
  const user = getSession();
  if (!user) return location.href = 'index.html';

  document.getElementById('userName').textContent = user.nameAr;
  document.getElementById('userCode').textContent = 'كودك: ' + user.code;
  document.getElementById('counter').textContent = user.counter || 0;

  const container = document.getElementById('content');
  container.innerHTML = '<div class="loading"><div class="spinner"></div><br>جاري التحميل...</div>';

  try {
    const data = await api('getDashboard', { code: user.code });
    document.getElementById('counter').textContent = data.user.counter || 0;

    const byBook = {};
    data.chapters.forEach(c => {
      if (!byBook[c.book]) byBook[c.book] = [];
      byBook[c.book].push(c);
    });

    let html = '';
    Object.keys(byBook).forEach(book => {
      html += `
        <div class="book-section reveal">
          <div class="book-header">
            <div class="book-title">📖 رسالة ${book}</div>
            <div style="color:var(--text-dim);font-size:13.5px">${byBook[book].length} إصحاح</div>
          </div>
          <div class="chapters-grid">
      `;
      byBook[book].forEach(ch => {
        const classes = ['chapter-card'];
        if (ch.solved) classes.push('solved');
        else if (ch.isToday) classes.push('today');
        else if (!ch.isOpen) classes.push('locked');

        let statusText = '';
        if (ch.solved) statusText = '✓ تم الحل (' + ch.score + '/5)';
        else if (ch.isToday) statusText = '🔥 ابدأ الآن';
        else if (!ch.isOpen) statusText = '🔒 قريباً';
        else statusText = 'حل متأخر';

        html += `
          <div class="${classes.join(' ')}" onclick="openChapter('${ch.book}',${ch.chapter})">
            ${ch.solved ? `<div class="score-badge">${ch.score}</div>` : ''}
            <div class="ch-num">${ch.chapter}</div>
            <div class="ch-label">إصحاح</div>
            <div class="ch-status">${statusText}</div>
          </div>
        `;
      });
      html += '</div></div>';
    });
    container.innerHTML = html;
    initReveal();
  } catch (e) {
    container.innerHTML = `<div class="card" style="text-align:center;color:#ff4757">${e.message}</div>`;
  }
}

function openChapter(book, chapter) {
  soundClick();
  sessionStorage.setItem('cq_book', book);
  sessionStorage.setItem('cq_chapter', chapter);
  location.href = 'exam.html';
}

// ============================================
// الامتحان
// ============================================
async function initExam() {
  const user = getSession();
  if (!user) return location.href = 'index.html';

  const book = sessionStorage.getItem('cq_book');
  const chapter = sessionStorage.getItem('cq_chapter');
  if (!book || !chapter) return location.href = 'dashboard.html';

  document.getElementById('examTitle').textContent = `رسالة ${book} - الإصحاح ${chapter}`;

  const container = document.getElementById('examContent');
  container.innerHTML = '<div class="loading"><div class="spinner"></div><br>جاري تحميل الأسئلة...</div>';

  try {
    const data = await api('getExam', { code: user.code, book, chapter });
    if (data.alreadySolved) {
      renderResult(data.result);
      return;
    }
    renderQuestions(data.questions, book, chapter);
  } catch (e) {
    container.innerHTML = `<div class="card" style="text-align:center;color:#ff4757">${e.message}</div>`;
  }
}

function renderQuestions(questions, book, chapter) {
  const container = document.getElementById('examContent');
  const user = getSession();

  let html = `
    <div class="exam-header">
      <div><strong>${questions.length}</strong> أسئلة</div>
      <div class="progress-bar"><div class="progress-fill" id="progressFill"></div></div>
      <div id="progressText">0 / ${questions.length}</div>
    </div>
  `;

  questions.forEach(q => {
    html += `
      <div class="question-card" data-q="${q.no}">
        <div class="question-num">سؤال ${q.no}</div>
        <div class="question-text">${q.text}</div>
        <div class="choices">
          ${['A', 'B', 'C', 'D'].map(l => `
            <label class="choice" data-letter="${l}">
              <input type="radio" name="q${q.no}" value="${l}">
              <span class="letter">${l}</span>
              <span>${q[l]}</span>
            </label>
          `).join('')}
        </div>
      </div>
    `;
  });

  html += `<button class="btn btn-success btn-block" id="submitBtn" disabled>📤 تسليم الإجابات</button>`;
  html += `<div style="height:14px"></div><a href="dashboard.html" class="btn btn-outline btn-block">← رجوع</a>`;
  container.innerHTML = html;

  let answered = new Set();
  container.querySelectorAll('.choice').forEach(ch => {
    ch.addEventListener('click', () => {
      soundClick();
      const parent = ch.closest('.question-card');
      const qNo = parent.dataset.q;
      parent.querySelectorAll('.choice').forEach(c => c.classList.remove('selected'));
      ch.classList.add('selected');
      parent.querySelector('input').checked = true;
      answered.add(qNo);

      const pct = (answered.size / questions.length) * 100;
      document.getElementById('progressFill').style.width = pct + '%';
      document.getElementById('progressText').textContent = `${answered.size} / ${questions.length}`;
      document.getElementById('submitBtn').disabled = answered.size !== questions.length;
    });
  });

  document.getElementById('submitBtn').addEventListener('click', async () => {
    const answers = {};
    questions.forEach(q => {
      const selected = container.querySelector(`.question-card[data-q="${q.no}"] .choice.selected`);
      if (selected) answers[q.no] = selected.dataset.letter;
    });

    if (Object.keys(answers).length !== questions.length) {
      return toast('جاوب على كل الأسئلة الأول', 'error');
    }
    if (!confirm('متأكد إنك خلصت؟ مش هتقدر تعدل بعد التسليم!')) return;

    const btn = document.getElementById('submitBtn');
    btn.disabled = true;
    btn.textContent = 'جاري التسليم...';

    try {
      const result = await api('submitExam', { code: user.code, book, chapter, answers });
      renderResult(result);
    } catch (e) {
      toast(e.message, 'error');
      btn.disabled = false;
      btn.textContent = '📤 تسليم الإجابات';
    }
  });
}

function renderResult(result) {
  const container = document.getElementById('examContent');
  const score = result.score;
  const total = result.total || 5;
  let cls = 'bad';
  let emoji = '😢';
  let msg = 'محتاج تراجع الإصحاح تاني';
  if (score >= 4) { cls = 'good'; emoji = '🎉'; msg = 'ممتاز! عمل رائع'; }
  else if (score >= 3) { cls = 'mid'; emoji = '👍'; msg = 'كويس، لكن تقدر أحسن'; }

  if (score >= 4) { soundSuccess(); fireConfetti(); }
  else if (score >= 3) soundMid();
  else soundError();

  let reasonHtml = '';
  if (result.countsForCounter !== undefined) {
    const isCounted = result.countsForCounter;
    reasonHtml = `
      <div class="reason-box ${isCounted ? 'counted' : 'not-counted'}">
        <strong>${isCounted ? '✅ محسوبة في الكاونتر' : '⏰ مش محسوبة في الكاونتر'}</strong>
        ${result.reason ? `<div class="reason-text">${result.reason}</div>` : ''}
      </div>
    `;
  }

  let html = `
    <div class="result-card">
      <div style="font-size:56px">${emoji}</div>
      <div class="score-circle ${cls}">${score}/${total}</div>
      <h2 style="margin-bottom:8px">${msg}</h2>
      ${reasonHtml}
  `;

  if (result.corrections && result.corrections.length) {
    html += '<div class="correction-list">';
    html += '<h3 style="margin-bottom:12px">📋 مراجعة الإجابات</h3>';
    result.corrections.forEach(c => {
      html += `
        <div class="correction-item ${c.isRight ? '' : 'wrong'}">
          <div class="q-text">س${c.no}: ${c.question}</div>
          <div class="ans-row">إجابتك: 
            <span class="${c.isRight ? 'correct' : 'wrong'}">
              ${c.userAnswerText || c.userAnswer || 'لم تجب'}
            </span>
          </div>
          ${!c.isRight ? `
            <div class="ans-row">الإجابة الصحيحة: 
              <span class="correct">${c.correctAnswerText || c.correctAnswer}</span>
            </div>
          ` : ''}
        </div>
      `;
    });
    html += '</div>';
  }

  html += `<div style="height:18px"></div><a href="dashboard.html" class="btn btn-primary btn-block">← رجوع للداشبورد</a>`;
  html += '</div>';

  container.innerHTML = html;
}
