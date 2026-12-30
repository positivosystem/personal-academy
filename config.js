/* WOLF FIT + Supabase. Substitui o google.script.run, então os HTML quase não mudam. */
const SUPABASE_URL = 'https://uhsapldiruugchmdbxjl.supabase.co';
const SUPABASE_KEY = 'sb_publishable_mKh1HoKyOLByj5RmMCVmMQ_Jo4c0kk_'; // chave pública, pode ir pro GitHub

async function wfChamar(fn, args) {
  if (fn === 'getGifMapPublic') return {};
  if (fn === 'getExerciseGuide') {
    return { success: true, guide: typeof EXERCISE_GUIDE === 'object' ? EXERCISE_GUIDE : {} };
  }
  const r = await fetch(SUPABASE_URL + '/rest/v1/rpc/wf_api', {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ fn: fn, args: args })
  });
  if (!r.ok) throw new Error('Falha no servidor (' + r.status + ')');
  return r.json();
}

function wfRunner(ok, falha) {
  return new Proxy({}, {
    get(_, nome) {
      if (nome === 'withSuccessHandler') return f => wfRunner(f, falha);
      if (nome === 'withFailureHandler') return f => wfRunner(ok, f);
      return (...args) => { wfChamar(nome, args).then(ok, falha); };
    }
  });
}
window.google = { script: { run: wfRunner() } };

/* Ajustes que antes o Apps Script fazia na hora de abrir a página */
document.addEventListener('DOMContentLoaded', () => {
  // GIFs vêm do Storage: bucket público "gifs", ex.: supino_reto.gif
  const abrirModal = openExerciseModal;
  openExerciseModal = async nome => {
    await abrirModal(nome);
    const caixa = document.getElementById('ex-modal-gif-wrap');
    const img = new Image();
    img.className = 'ex-modal-gif';
    img.alt = nome;
    img.onload = () => {
      if (document.getElementById('ex-modal-title').textContent === nome) caixa.replaceChildren(img);
    };
    img.src = SUPABASE_URL + '/storage/v1/object/public/gifs/' + normalizeName(nome) + '.gif';
  };

  if (typeof renderSettings !== 'function') return; // daqui pra baixo, só personal.html

  const login = renderLogin;
  renderLogin = app => {
    login(app);
    app.querySelectorAll('p.muted').forEach(p => p.textContent = p.textContent.replace(' • personal / personal123', ''));
  };
  if (state.screen === 'login' && document.getElementById('btn-login')) render();

  const detalhe = renderWorkoutDetail;
  renderWorkoutDetail = app => {
    detalhe(app);
    document.getElementById('btn-refresh').onclick = async () => {
      await reloadTreinoAtual();
      render();
      showToast('Atualizado', 'info');
    };
  };

  const ajustes = renderSettings;
  renderSettings = app => {
    ajustes(app);
    app.insertAdjacentHTML('beforeend',
      '<div class="card"><label class="label">Senha atual</label><input class="input" type="password" id="s-atual">' +
      '<label class="label">Nova senha (mínimo 8)</label><input class="input" type="password" id="s-nova">' +
      '<button class="btn btn-secondary" id="btn-senha">Trocar senha</button></div>');
    document.getElementById('btn-senha').onclick = async () => {
      try {
        const r = await api('alterarSenha', state.token,
          document.getElementById('s-atual').value, document.getElementById('s-nova').value);
        showToast(r.success ? 'Senha alterada' : r.message, r.success ? 'success' : 'error');
      } catch (e) { showToast('Erro: ' + e.message, 'error'); }
    };
  };
});