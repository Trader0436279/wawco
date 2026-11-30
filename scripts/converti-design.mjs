import fs from 'node:fs';
import path from 'node:path';
const [src, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });

const PAGES = {
  'Main.dc.html': { out: 'index.html', url: '/', title: 'WAW & CO. – Copytrading e arbitraggio', desc: 'Tre strategie di copytrading e un servizio di arbitraggio, con risultati pubblicati e il rischio sempre in vista.' },
  'Copytrading.dc.html': { out: 'copytrading.html', url: '/copytrading', title: 'Copytrading – WAW & CO.', desc: 'Le strategie di copytrading Millennium, Sniper e Flip: rendimenti, drawdown e livello di rischio.' },
  'Arbitraggio.dc.html': { out: 'arbitraggio.html', url: '/arbitraggio', title: 'Arbitraggio – WAW & CO.', desc: 'Come funziona l\'arbitraggio sugli swap tra broker e quali sono i rischi.' },
  'Recensioni.dc.html': { out: 'recensioni.html', url: '/recensioni', title: 'Recensioni – WAW & CO.', desc: 'Cosa dicono i clienti di WAW & CO.' },
  'Contatti.dc.html': { out: 'contatti.html', url: '/contatti', title: 'Contatti – WAW & CO.', desc: 'Richiedi una prima consulenza gratuita a WAW & CO.' },
};

class DCLogic { constructor(props) { this.props = props || {}; this.state = {}; } setState() {} }
function vals(html) {
  const m = html.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/);
  const Component = new Function('DCLogic', m[1] + '\nreturn Component;')(DCLogic);
  return new Component({}).renderVals();
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const get = (scope, p) => p.trim().split('.').reduce((o, k) => (o == null ? undefined : o[k]), scope);

function findClose(str, tag, from) {
  const re = new RegExp(`<${tag}\\b|</${tag}>`, 'g'); re.lastIndex = from; let depth = 1, m;
  while ((m = re.exec(str))) { depth += m[0].startsWith('</') ? -1 : 1; if (!depth) return m.index; }
  throw new Error('unclosed ' + tag);
}
function render(str, scope) {
  let outStr = '', i = 0;
  const open = /<(sc-for|sc-if)\b([^>]*)>/g;
  let m;
  while ((m = open.exec(str))) {
    outStr += subst(str.slice(i, m.index), scope);
    const tag = m[1], attrs = m[2], start = m.index + m[0].length, close = findClose(str, tag, start);
    const inner = str.slice(start, close);
    const attr = (n) => (attrs.match(new RegExp(`${n}="\\{\\{([^}]+)\\}\\}"`)) || attrs.match(new RegExp(`${n}="([^"]*)"`)))[1];
    if (tag === 'sc-for') {
      const list = get(scope, attr('list')) || [], as = attr('as');
      for (const item of list) outStr += render(inner, { ...scope, [as]: item });
    } else {
      const key = attr('value');
      outStr += get(scope, key) ? render(inner, scope) : `<div data-show-when="${key}" hidden>${render(inner, scope)}</div>`;
    }
    i = close + `</${tag}>`.length; open.lastIndex = i;
  }
  return outStr + subst(str.slice(i), scope);
}
function subst(s, scope) {
  return s.replace(/\s+on[A-Z][a-z]+="\{\{[^}]+\}\}"/g, '').replace(/\{\{([^}]+)\}\}/g, (_, p) => {
    const v = get(scope, p); if (v === undefined || typeof v === 'function') throw new Error('missing ' + p); return esc(v);
  });
}
const parts = (html) => ({
  helmet: html.match(/<helmet>([\s\S]*?)<\/helmet>/)[1],
  body: html.match(/<\/helmet>([\s\S]*?)<\/x-dc>/)[1],
});
const links = (s) => s.replace(/href="([A-Za-z]+\.dc\.html)(#[^"]*)?"/g, (_, f, h = '') => `href="${PAGES[f].url}${h}"`);

const footerHtml = fs.readFileSync(path.join(src, 'Footer.dc.html'), 'utf8');
const footer = links(render(parts(footerHtml).body, vals(footerHtml))).trim();

const extraCss = `
html{scroll-behavior:smooth}
*{box-sizing:border-box}
img,svg{max-width:100%}
.visually-hidden{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (max-width:720px){
  h1{font-size:44px!important;line-height:1.08!important}
  h2{font-size:34px!important}
  header nav{gap:18px!important}
  section{padding-top:72px!important;padding-bottom:72px!important}
  section [style*="padding: 48px"],section [style*="padding: 44px"],section [style*="padding: 40px"]{padding:28px!important}
}`;

for (const [file, meta] of Object.entries(PAGES)) {
  const html = fs.readFileSync(path.join(src, file), 'utf8');
  const v = vals(html);
  const { helmet, body } = parts(html);
  let b = links(render(body, v)).replace(/<dc-import name="Footer"[^>]*><\/dc-import>/, footer);
  let head = render(helmet, v).trim().replace('</style>', extraCss + '\n</style>');
  let scripts = '';
  if (file === 'Contatti.dc.html') {
    b = b.replace('<form style=', '<form name="contatti" method="POST" action="/contatti" data-netlify="true" netlify-honeypot="bot-field" style=')
      .replace(/(<form name="contatti"[^>]*>)/, '$1\n<input type="hidden" name="form-name" value="contatti">\n<p class="visually-hidden" aria-hidden="true"><label>Non compilare questo campo: <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>\n<input type="hidden" name="subject" value="Nuova richiesta dal sito WAW &amp; CO.">')
      .replace('<button type="button" style=', '<button type="button" data-action="reset" style=')
      .replace('<div style="font-size: 13px; color: #8C8C8C">I campi senza', '<div data-form-error role="alert" hidden style="font-size: 14px; color: #EF5350; flex-basis: 100%">Invio non riuscito. Riprova oppure scrivici su WhatsApp.</div>\n<div style="font-size: 13px; color: #8C8C8C">I campi senza');
    scripts = `<script>
(function(){
  var form=document.querySelector('form[name="contatti"]');
  var sent=document.querySelector('[data-show-when="sent"]');
  var box=form.closest('[data-show-when="notSent"]')||form;
  var err=form.querySelector('[data-form-error]');
  var btn=form.querySelector('button[type="submit"]');
  box.hidden=false;
  form.addEventListener('submit',function(e){
    e.preventDefault(); err.hidden=true; btn.disabled=true;
    fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(form)).toString()})
      .then(function(r){ if(!r.ok) throw new Error(r.status); form.reset(); box.hidden=true; sent.hidden=false; sent.scrollIntoView({block:'center'}); })
      .catch(function(){ err.hidden=false; })
      .finally(function(){ btn.disabled=false; });
  });
  document.querySelector('[data-action="reset"]').addEventListener('click',function(){ sent.hidden=true; box.hidden=false; });
})();
</script>`;
  }
  const page = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.desc)}">
<meta name="theme-color" content="#121212">
${head}
</head>
<body>
${b.trim()}
${scripts}
</body>
</html>
`;
  fs.writeFileSync(path.join(out, meta.out), page);
  console.log('wrote', meta.out, page.length);
}
