const I18N={}; let LANG=localStorage.getItem('lang')||'fr';
function t(k,vars){let s=(I18N[LANG]&&I18N[LANG][k])??(I18N.fr&&I18N.fr[k])??k; if(vars)for(const v in vars)s=s.replaceAll('{'+v+'}',vars[v]); return s;}
function applyI18n(){document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=t(e.dataset.i18n)); document.querySelectorAll('[data-i18n-html]').forEach(e=>e.innerHTML=t(e.dataset.i18nHtml));}
