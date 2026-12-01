
const $ = s => document.querySelector(s);

// Barra de progresso
const progress = $('#progress');
const glow = $('#glow');

window.addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;

  progress.style.width =
    (max ? scrollY / max * 100 : 0) + '%';
}, { passive: true });

// Efeito de brilho seguindo o mouse
window.addEventListener('pointermove', e => {
  glow.style.left = e.clientX + 'px';
  glow.style.top = e.clientY + 'px';
}, { passive: true });

// Animações ao rolar a página
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(e => {
  observer.observe(e);
});

// Ano automático
$('#year').textContent = new Date().getFullYear();

// Notificações
const toast = $('#toast');
let toastTimeout;

function notify(s) {
  toast.textContent = s;
  toast.classList.add('show');

  clearTimeout(toastTimeout);

  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 2800);
}

// Copiar e-mail
$('#copy-email').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(
      'itgabrielamoura@gmail.com'
    );

    notify('E-MAIL COPIADO ✓');
  } catch {
    notify('itgabrielamoura@gmail.com');
  }
});

// Sistema de áudio
let sound = false;
let audioCtx;

async function playSound(freq = 440) {
  if (!sound) return;

  try {
    // Cria o contexto de áudio
    if (!audioCtx || audioCtx.state === 'closed') {
      audioCtx = new (
        window.AudioContext || window.webkitAudioContext
      )();
    }

    // Libera o áudio no navegador
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }

    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    // Som suave de interface de jogo
    osc.type = 'sine';

    // Pequena variação de frequência
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(
      freq * 1.12,
      now + 0.09
    );

    // Volume baixo com entrada e saída suaves
    gain.gain.setValueAtTime(0.0001, now);

    gain.gain.exponentialRampToValueAtTime(
      0.035,
      now + 0.015
    );

    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + 0.14
    );

    // Conecta o áudio
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    // Reproduz o efeito
    osc.start(now);
    osc.stop(now + 0.15);

  } catch (err) {
    console.error('Erro no áudio:', err);
  }
}

$('#sound').addEventListener('click', async () => {
  sound = !sound;

  $('#sound').textContent =
    'SOM: ' + (sound ? 'LIGADO' : 'DESLIGADO');

  if (sound) {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();

    await audioCtx.resume();
    playSound(520);
  }
});
// Som ao clicar em links e botões
document.querySelectorAll('a, button').forEach(el => {
  // Evita som duplicado no botão de áudio
  if (el.id === 'sound') return;

  el.addEventListener('click', () => {
    playSound(390);
  });
});


 // Som de vitória ao chegar ao final da página
let victoryPlayed = false;

function playVictory() {
  if (!sound || victoryPlayed) return;

  victoryPlayed = true;

  const notes = [392, 494, 587, 784];

  notes.forEach((freq, i) => {
    setTimeout(() => {
      playSound(freq);
    }, i * 130);
  });
}

window.addEventListener('scroll', () => {
  const atBottom =
    window.innerHeight + window.scrollY >=
    document.documentElement.scrollHeight - 30;

  if (atBottom) {
    playVictory();
  }
}, { passive: true });
