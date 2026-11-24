// Small helpers. Every page works without this file.
const d=document.getElementById('big');
document.querySelectorAll('[data-big]').forEach(b=>{b.hidden=false;b.addEventListener('click',()=>{const f=b.closest('figure');const s=f.querySelector('svg').cloneNode(true);s.querySelectorAll('[id]').forEach(e=>e.id='big-'+e.id);s.setAttribute('aria-labelledby','big-'+s.getAttribute('aria-labelledby'));s.setAttribute('aria-describedby','big-'+s.getAttribute('aria-describedby'));d.querySelector('.in').replaceChildren(s);d.setAttribute('aria-label',f.querySelector('figcaption').textContent);d.showModal();});});
d&&d.querySelector('button').addEventListener('click',()=>d.close());
const live=document.getElementById('live');
document.querySelectorAll('.st a').forEach(a=>a.addEventListener('click',()=>{navigator.clipboard&&navigator.clipboard.writeText(a.href).then(()=>{live.textContent=live.dataset.t;},()=>{});}));
