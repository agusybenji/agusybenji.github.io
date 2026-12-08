/* ============================================================
   CONFIGURACIÓN: cambiá estos datos y listo
   ============================================================ */
const CONFIG = {
  fechaEvento: '2027-02-27T20:00:00-03:00',   // fecha y hora (hora Argentina)
  // Pegá acá la URL del Apps Script (termina en /exec):
  rsvpUrl: 'https://script.google.com/macros/s/AKfycbx3YTHyZopGBQTU46dlj_rISSvVkCm5JnrOt_hHVTfNixMuyLiP6m9phq0qwDItEkq4Ag/exec',
  evento: {
    titulo: 'Casamiento de Agus y Benji',
    lugar: 'Mosconi 3845, CABA',
    duracionHoras: 7
  }
};

const params = new URLSearchParams(location.search);
if (params.has('preview')) document.body.classList.add('preview');

/* ---------- Cuenta regresiva ---------- */
(function countdown(){
  const target = new Date(CONFIG.fechaEvento).getTime();
  const els = {}; document.querySelectorAll('#countdown b').forEach(b=>els[b.dataset.u]=b);
  const pad = n => String(n).padStart(2,'0');
  function tick(){
    let s = Math.max(0, Math.floor((target - Date.now())/1000));
    const d=Math.floor(s/86400); s%=86400; const h=Math.floor(s/3600); s%=3600; const m=Math.floor(s/60); s%=60;
    els.d.textContent=d; els.h.textContent=pad(h); els.m.textContent=pad(m); els.s.textContent=pad(s);
  }
  tick(); setInterval(tick,1000);
})();

/* ---------- Fotos: ocultar el texto si la foto existe ---------- */
document.querySelectorAll('.ph').forEach(ph=>{
  const m = /url\(['"]?([^'")]+)/.exec(ph.style.getPropertyValue('--img')); if (!m) return;
  const img = new Image(); img.onload = ()=>ph.classList.add('loaded'); img.src = m[1];
});

/* ---------- Regalos ---------- */
const gt = document.getElementById('gift-toggle');
gt?.addEventListener('click', ()=>{
  const box = document.getElementById('gift-box');
  box.hidden = !box.hidden; gt.setAttribute('aria-expanded', String(!box.hidden));
  gt.textContent = box.hidden ? 'Ver datos para transferir' : 'Ocultar datos';
});
document.querySelectorAll('.copy').forEach(btn=>btn.addEventListener('click', async ()=>{
  const txt = document.getElementById(btn.dataset.copy).textContent.trim();
  try { await navigator.clipboard.writeText(txt); } catch(e) {
    const t=document.createElement('textarea'); t.value=txt; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove();
  }
  const old = btn.textContent; btn.textContent='¡copiado!'; setTimeout(()=>btn.textContent=old,1600);
}));

/* ---------- RSVP ---------- */
(function rsvp(){
  const form = document.getElementById('rsvp-form'); if (!form) return;
  const ifYes = form.querySelector('.if-yes'); const msg = document.getElementById('form-msg');
  form.querySelectorAll('input[name=asiste]').forEach(r=>r.addEventListener('change',()=>{
    ifYes.hidden = form.asiste.value === 'No';
  }));
  form.addEventListener('submit', async e=>{
    e.preventDefault(); msg.className='form-msg';
    if (!form.nombre.value.trim()) { msg.textContent='Poné tu nombre así sabemos quién sos 😊'; msg.classList.add('err'); form.nombre.focus(); return; }
    if (!form.asiste.value) { msg.textContent='Contanos si venís o no 🙏'; msg.classList.add('err'); return; }
    if (form.website.value) return; // anti-spam
    const data = new URLSearchParams(new FormData(form));
    data.delete('website');
    if (form.asiste.value === 'No') ['alimentacion','alim_detalle','cancion'].forEach(k=>data.delete(k));
    const btn = form.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Enviando…';
    try {
      if (!CONFIG.rsvpUrl) throw new Error('sin-url');
      await fetch(CONFIG.rsvpUrl, { method:'POST', mode:'no-cors', body:data });
      form.querySelectorAll('input,select,textarea,button').forEach(el=>el.disabled=true);
      msg.textContent = form.asiste.value === 'Sí' ? '¡Gracias! Ya te anotamos. ¡Nos vemos en la pista! 💃' : '¡Gracias por avisarnos! Te vamos a extrañar 💚';
      msg.classList.add('ok'); btn.textContent = '¡Listo!';
    } catch(err) {
      msg.textContent = err.message==='sin-url' ? '(Vista previa: el formulario todavía no está conectado a la planilla)' : 'Uy, algo falló. Probá de nuevo en un ratito.';
      msg.classList.add('err'); btn.disabled = false; btn.textContent = 'Confirmar asistencia';
    }
  });
})();

/* ---------- Animación suave al scrollear ---------- */
(function reveal(){
  const els = document.querySelectorAll('.section > *, .wavy-card');
  if (!('IntersectionObserver' in window)) return;
  els.forEach(el=>el.classList.add('reveal'));
  const io = new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} }),{threshold:.12});
  els.forEach(el=>io.observe(el));
})();
