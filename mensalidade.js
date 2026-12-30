/* Verificação de mensalidade. Vai na pasta do site de cada cliente.
   Troque só o código abaixo, o mesmo cadastrado no Painel de Mensalidades. */
(() => {
  const CODIGO = 'person';
  const URL_STATUS = 'https://uhsapldiruugchmdbxjl.supabase.co/rest/v1/rpc/pm_status';
  const CHAVE = 'sb_publishable_mKh1HoKyOLByj5RmMCVmMQ_Jo4c0kk_'; // chave pública

  function caixa(id, texto, estilo) {
    let el = document.getElementById(id);
    if (!texto) { if (el) el.remove(); return; }
    if (!el) {
      el = document.createElement('div');
      el.id = id;
      el.setAttribute('role', 'alert');
      document.body.appendChild(el);
    }
    el.style.cssText = 'position:fixed;z-index:2147483647;font:600 16px/1.5 system-ui,sans-serif;text-align:center;' + estilo;
    el.textContent = texto;
  }

  async function verificar() {
    try {
      const r = await fetch(URL_STATUS, {
        method: 'POST',
        headers: { apikey: CHAVE, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_codigo: CODIGO })
      });
      if (!r.ok) return; // banco fora do ar: o sistema continua liberado
      const s = await r.json();
      caixa('mens-bloqueio', s.bloqueado ? s.msg : '',
        'inset:0;background:#111;color:#fff;display:flex;align-items:center;justify-content:center;padding:32px');
      caixa('mens-aviso', s.bloqueado ? '' : s.aviso,
        'left:12px;right:12px;bottom:12px;background:#fde68a;color:#3b2f00;padding:12px;border-radius:8px;font-size:14px;pointer-events:none');
    } catch (e) { /* sem internet: não bloqueia */ }
  }

  document.addEventListener('DOMContentLoaded', () => {
    verificar();
    setInterval(verificar, 5 * 60 * 1000);
  });
})();
