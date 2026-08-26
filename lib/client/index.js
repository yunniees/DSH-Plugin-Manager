const React = require('react');
export const inject = ['slots'];
const ID = '@dsh-external/dsh-plugin-manager';
const API = '/@dsh-external/dsh-plugin-manager/api';
/* =================== 小工具（纯 DOM，无类型依赖） =================== */
function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls)
        e.className = cls;
    if (text !== void 0)
        e.textContent = text;
    return e;
}
function icon(svg, cls) {
    const s = document.createElement('span');
    if (cls)
        s.className = cls;
    s.innerHTML = svg;
    return s;
}
async function api(path, init) {
    const timeout = init?.signal ? init.signal : AbortSignal.timeout(90000);
    const r = await fetch(API + path, { headers: { 'content-type': 'application/json' }, ...init, signal: timeout });
    let json;
    try {
        json = await r.json();
    }
    catch {
        json = { ok: false, message: 'bad response' };
    }
    return { ...json, _status: r.status };
}
function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const CSS = `
.dpm-root{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;color:var(--dsw-alias-label-primary,#eee);font-family:var(--dsw-font-family,-apple-system,Segoe UI,PingFang SC,Microsoft YaHei);animation:dpmIn .18s ease}
.dpm-mask{position:absolute;inset:0;background:var(--dsw-alias-bg-mask-1,rgba(0,0,0,.24));backdrop-filter:var(--dsw-mask-blur,blur(8px))}
@keyframes dpmIn{from{opacity:0}to{opacity:1}}
.dpm-panel{position:relative;z-index:1;display:flex;width:calc(100vw - 32px);height:min(calc(100vh - 48px),1000px);max-width:1800px;border-radius:24px;overflow:hidden;background:var(--dsw-alias-bg-layer-2,#1c1c1e);box-shadow:var(--dsw-shadow-lv3,0 24px 70px rgba(0,0,0,.6));--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2,#333);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2,#444)}
.dpm-panel .dpm-close{position:absolute;top:14px;right:14px;z-index:5;width:30px;height:30px;border-radius:8px;display:grid;place-items:center;color:var(--dsw-alias-label-tertiary,#888);background:transparent;border:none;cursor:pointer;font-size:15px}
.dpm-panel .dpm-close:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(255,255,255,.08))}
.dpm-nav{flex:none;display:flex;flex-direction:column;gap:18px;width:188px;padding:22px 12px 0;box-sizing:border-box}
.dpm-navtitle{padding:0 12px;font-size:16px;line-height:24px;font-weight:500;color:var(--dsw-alias-label-primary,#eee)}
.dpm-navlist{display:flex;flex-direction:column;gap:4px}
.dpm-navcell{display:flex;align-items:center;gap:8px;height:40px;padding:9px 16px 9px 12px;box-sizing:border-box;border:none;border-radius:12px;background:transparent;cursor:pointer;font-family:inherit;font-size:14px;line-height:22px;font-weight:400;color:var(--dsw-alias-label-primary,#eee);text-align:left}
.dpm-navcell:hover{background:var(--dsw-specific-sidebar-nav-item-hover,rgba(255,255,255,.08))}
.dpm-navcell.on{background:var(--dsw-specific-sidebar-nav-item-active,rgba(255,255,255,.14));font-weight:500}
.dpm-navcell svg{flex:none}
.dpm-main{flex:1;min-width:0;overflow:auto;padding:22px 26px 56px;box-sizing:border-box}
.dpm-h1{font-size:20px;font-weight:650;margin:0 0 4px}
.dpm-sub{color:var(--dsw-alias-label-tertiary,#999);font-size:13px;margin-bottom:16px}
.dpm-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:12px 0}
.dpm-btn{display:inline-flex;align-items:center;gap:6px;border-radius:8px;padding:6px 12px;font-size:13px;font-weight:500;cursor:pointer;border:1px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary,#ccc)}
.dpm-btn:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(255,255,255,.08));color:var(--dsw-alias-label-primary,#eee)}
.dpm-btn.primary{background:var(--dsw-static-deepseek-400,#679efe);color:#fff}
.dpm-btn.primary:hover{background:var(--dsw-static-deepseek-500,#4176e6)}
.dpm-btn.ghost{border-color:var(--dsw-alias-border-l3,rgba(255,255,255,.16))}
.dpm-btn.blue{border:1px solid var(--dsw-static-deepseek-400,#679efe);color:var(--dsw-static-deepseek-400,#679efe);background:transparent}
.dpm-btn.blue:hover{background:rgba(103,158,254,.1);color:var(--dsw-static-deepseek-400,#679efe)}
.dpm-btn.green{border:1px solid #22c55e;color:#22c55e;background:transparent}
.dpm-btn.green:hover{background:rgba(34,197,94,.1);color:#22c55e}
.dpm-btn.green.solid{background:#22c55e;color:#fff;border-color:#22c55e}
.dpm-btn.green.solid:hover{background:#16a34a;color:#fff}
.dpm-updateflag{display:inline-flex;align-items:center;gap:4px;color:var(--dsw-static-deepseek-400,#679efe);font-weight:600;font-size:11px;cursor:default}
.dpm-updateflag .dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-static-deepseek-400,#679efe);display:inline-block}
.dpm-btn.ml{background:linear-gradient(135deg,var(--dsw-static-deepseek-400,#679efe),var(--dsw-static-deepseek-500,#4176e6));color:#fff;font-weight:600;box-shadow:0 2px 10px rgba(65,118,230,.35)}
.dpm-btn.sm{padding:3px 9px;font-size:12px;border-radius:6px}
.dpm-model{position:relative;display:inline-block}
.dpm-trigger{display:flex;align-items:center;gap:7px;background:var(--dsw-alias-bg-layer-2,#1c1c1e);border:1px solid var(--dsw-alias-border-l3,rgba(255,255,255,.16));border-radius:8px;padding:6px 9px;font-size:12px;cursor:pointer;color:var(--dsw-alias-label-primary,#eee);max-width:220px}
.dpm-trigger:hover{background:var(--dsw-alias-bg-layer-3,#222)}
.dpm-trigger .sp{width:13px;height:13px;color:var(--dsw-static-deepseek-400,#679efe)}
.dpm-trigger .tt{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.dpm-trigger .cv{width:12px;height:12px;color:var(--dsw-alias-label-caption,#777);transition:transform .15s}
.dpm-model.open .cv{transform:rotate(180deg)}
.dpm-model.warn .dpm-trigger{border-color:rgba(245,158,11,.5)}
.dpm-model.warn .dpm-trigger .tt{color:#f59e0b}
.dpm-menu{position:absolute;top:calc(100% + 6px);left:0;min-width:250px;background:var(--dsw-alias-bg-layer-3,#222);border:1px solid var(--dsw-alias-border-l4,rgba(255,255,255,.2));border-radius:10px;box-shadow:0 12px 40px rgba(0,0,0,.5);padding:6px;z-index:120;display:none;max-height:320px;overflow:auto}
.dpm-model.open .dpm-menu{display:block}
.dpm-grp{font-size:10px;font-weight:600;color:var(--dsw-alias-label-caption,#777);padding:6px 8px 3px;text-transform:uppercase;letter-spacing:.4px}
.dpm-opt{display:flex;align-items:flex-start;gap:8px;padding:7px 8px;border-radius:6px;cursor:pointer;color:var(--dsw-alias-label-secondary,#bbb)}
.dpm-opt:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(255,255,255,.08));color:var(--dsw-alias-label-primary,#eee)}
.dpm-opt.sel{background:var(--dsw-alias-interactive-bg-active,rgba(255,255,255,.14));color:var(--dsw-alias-label-primary,#eee)}
.dpm-opt .ck{width:14px;height:14px;flex:0 0 auto;color:var(--dsw-static-deepseek-400,#679efe);opacity:0;margin-top:1px}
.dpm-opt.sel .ck{opacity:1}
.dpm-opt .mn{font-size:12.5px;font-weight:600}
.dpm-seg{display:flex;background:var(--dsw-alias-bg-layer-2,#1c1c1e);border:1px solid var(--dsw-alias-border-l3,rgba(255,255,255,.16));border-radius:8px;overflow:hidden}
.dpm-seg button{background:transparent;border:none;padding:6px 12px;color:var(--dsw-alias-label-tertiary,#999);cursor:pointer;font-size:12px}
.dpm-seg button.on{background:var(--dsw-alias-interactive-bg-active,rgba(255,255,255,.14));color:var(--dsw-alias-label-primary,#eee)}
.dpm-langwrap{display:flex;align-items:center;gap:8px}
.dpm-langcustom{display:none;align-items:center;gap:6px;background:var(--dsw-alias-bg-layer-2,#1c1c1e);border:1px solid var(--dsw-alias-border-l3,rgba(255,255,255,.16));border-radius:8px;padding:4px 8px}
.dpm-langcustom.show{display:flex}
.dpm-langcustom input{background:none;border:none;outline:none;color:var(--dsw-alias-label-primary,#eee);font-size:12px;width:110px}
.dpm-langcustom .go{font-size:11px;color:var(--dsw-static-deepseek-400,#679efe);cursor:pointer}
.dpm-note{font-size:11px;color:var(--dsw-alias-label-caption,#777);margin-top:6px;display:flex;align-items:center;gap:6px}
.dpm-note.ok{color:#22c55e}.dpm-note.bad{color:#ef4444}
.dpm-sw{position:relative;width:34px;height:19px;border-radius:999px;background:var(--dsw-static-neutral-bluish-600,#818588);cursor:pointer;transition:background .15s}
.dpm-sw::after{content:'';position:absolute;top:1px;left:1px;width:15px;height:15px;border-radius:50%;background:#fff;transition:left .15s}
.dpm-sw.on{background:#22c55e}
.dpm-sw.on::after{left:16px}
.dpm-stats{display:flex;gap:12px;margin:16px 0;flex-wrap:wrap}
.dpm-stat{flex:1;min-width:120px;background:var(--dsw-alias-bg-layer-1,#18181b);border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08));border-radius:12px;padding:12px 14px}
.dpm-stat .k{font-size:22px;font-weight:650}
.dpm-stat .l{font-size:12px;color:var(--dsw-alias-label-tertiary,#999);margin-top:2px}
.dpm-stat .k.grn{color:#22c55e}.dpm-stat .k.red{color:#ef4444}.dpm-stat .k.pur{color:#a855f7}.dpm-stat .k.blu{color:var(--dsw-static-deepseek-400,#679efe)}
.dpm-desc-hint{font-size:12px;line-height:1.6;color:var(--dsw-alias-label-caption,#777)}
.dpm-catbar{display:flex;gap:8px;margin:6px 0 16px;flex-wrap:wrap;align-items:center}
.dpm-cat{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:8px;font-size:12.5px;color:var(--dsw-alias-label-secondary,#bbb);background:var(--dsw-alias-bg-layer-1,#18181b);border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08));cursor:pointer}
.dpm-cat.on{background:var(--dsw-alias-interactive-bg-active,rgba(255,255,255,.14));color:var(--dsw-alias-label-primary,#eee)}
.dpm-cat .cnt{color:var(--dsw-alias-label-caption,#777);font-size:11px}
.dpm-cat .sw{width:8px;height:8px;border-radius:3px;display:inline-block}
.dpm-catsep{color:var(--dsw-alias-label-caption,#777);font-size:12px;padding:0 6px;user-select:none}
.dpm-cat.preset .sw{background:var(--dsw-static-deepseek-400,#679efe)}
.dpm-presetsep{display:flex;align-items:center;gap:10px;margin:26px 0 12px;color:var(--dsw-alias-label-tertiary,#999);font-size:13px;font-weight:600}
.dpm-presetsep .line{flex:1;height:1px;background:var(--dsw-alias-border-l2,rgba(255,255,255,.08))}
.dpm-card.preset-card .dpm-cicon{background:linear-gradient(135deg,#1e2a44,#16203a);color:var(--dsw-static-deepseek-400,#679efe)}
.dpm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
.dpm-card{background:var(--dsw-alias-bg-layer-1,#18181b);border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08));border-radius:12px;padding:15px;display:flex;flex-direction:column;gap:11px;position:relative}
.dpm-card:hover{border-color:var(--dsw-alias-border-l4,rgba(255,255,255,.2))}
.dpm-card.dis{border-style:dashed;opacity:.78}
.dpm-card.broken{border-color:rgba(239,68,68,.4)}
.dpm-ct{display:flex;gap:11px;align-items:flex-start}
.dpm-cicon{width:38px;height:38px;border-radius:10px;flex:0 0 auto;background:linear-gradient(135deg,var(--dsw-static-deepseek-100,#e4edfd),var(--dsw-static-deepseek-50,#edf3fe));display:grid;place-items:center;color:var(--dsw-static-deepseek-500,#4176e6);font-weight:700;font-size:16px}
.dpm-cicon.off{background:linear-gradient(135deg,#2b2b2e,#222);color:#888}
.dpm-ci{flex:1;min-width:0}
.dpm-cn{font-size:14px;font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:nowrap;min-width:0}
.dpm-cn-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;max-width:64%}
.dpm-cn .dpm-badge{flex:none}
.dpm-cpkg{font-size:11px;color:var(--dsw-alias-label-caption,#777);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dpm-cver{font-size:11px;color:var(--dsw-alias-label-tertiary,#999);margin-top:3px}
.dpm-cht{display:flex;flex-direction:column;align-items:flex-end;flex:0 0 auto}
.dpm-badge{font-size:10px;font-weight:600;padding:2px 7px;border-radius:999px}
.dpm-badge.en{background:rgba(34,197,94,.15);color:#22c55e}
.dpm-badge.cat{background:rgba(168,85,247,.15);color:#a855f7}
.dpm-desc{font-size:12.5px;line-height:1.6;color:var(--dsw-alias-label-secondary,#bbb);background:var(--dsw-alias-bg-layer-2,#1c1c1e);border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08));border-radius:8px;padding:9px 11px;max-height:96px;overflow-y:auto;flex:0 0 auto}
.dpm-desc .aitag{display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:600;color:var(--dsw-static-deepseek-400,#679efe);margin-bottom:3px}
.dpm-desc .aitag svg{width:11px;height:11px;flex:0 0 auto;display:block}
.dpm-desc.skel::after{content:'';display:block;height:8px;margin-top:8px;border-radius:4px;background:linear-gradient(90deg,#2a2a2d 25%,#38383b 37%,#2a2a2d 63%);background-size:200% 100%;animation:dpmSh 1.2s infinite}
@keyframes dpmSh{0%{background-position:200% 0}100%{background-position:-200% 0}}
.dpm-cfoot{display:flex;gap:8px;margin-top:auto}
.dpm-cfoot .dpm-btn{flex:1;justify-content:center}
.dpm-morewrap{position:relative;flex:1;display:flex}
.dpm-morewrap .dpm-btn{width:100%}
.dpm-moremenu{position:absolute;bottom:calc(100% + 6px);right:0;min-width:150px;background:var(--dsw-alias-bg-layer-3,#222);border:1px solid var(--dsw-alias-border-l4,rgba(255,255,255,.2));border-radius:10px;box-shadow:0 12px 40px rgba(0,0,0,.5);padding:5px;z-index:130;display:none;flex-direction:column;gap:2px}
.dpm-morewrap.open .dpm-moremenu{display:flex}
.dpm-moreitem{display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:7px;cursor:pointer;font-size:12.5px;color:var(--dsw-alias-label-secondary,#bbb);background:none;border:none;font-family:inherit;text-align:left}
.dpm-moreitem:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(255,255,255,.08));color:var(--dsw-alias-label-primary,#eee)}
.dpm-moreitem.danger{color:#ef4444}
.dpm-moreitem.danger:hover{background:rgba(239,68,68,.12);color:#ef4444}
.dpm-moreitem svg{width:13px;height:13px;flex:0 0 auto}
/* 版本选择面板(风格同官方 Modal:mask 模糊 + 圆角面板) */
.dpm-verroot{position:fixed;inset:0;z-index:10050;display:flex;align-items:center;justify-content:center;font-family:var(--dsw-font-family,-apple-system,Segoe UI,PingFang SC,Microsoft YaHei);animation:dpmIn .15s ease}
.dpm-vermask{position:absolute;inset:0;background:var(--dsw-alias-bg-mask-1,rgba(0,0,0,.24));backdrop-filter:var(--dsw-mask-blur,blur(8px))}
.dpm-verpanel{position:relative;z-index:1;width:440px;max-width:calc(100vw - 64px);max-height:70vh;display:flex;flex-direction:column;border-radius:24px;overflow:hidden;background:var(--dsw-alias-bg-layer-2,#1c1c1e);box-shadow:var(--dsw-shadow-lv3,0 24px 70px rgba(0,0,0,.6))}
.dpm-verhead{display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08))}
.dpm-verhead .t{font-size:16px;font-weight:600}
.dpm-verhead .x{width:28px;height:28px;border-radius:8px;display:grid;place-items:center;color:var(--dsw-alias-label-tertiary,#888);background:transparent;border:none;cursor:pointer;font-size:14px}
.dpm-verhead .x:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(255,255,255,.08))}
.dpm-verbody{flex:1;min-height:0;overflow:auto;padding:12px 14px;display:flex;flex-direction:column;gap:6px}
.dpm-veritem{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 12px;border-radius:10px;cursor:pointer;border:1px solid transparent}
.dpm-veritem:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(255,255,255,.08))}
.dpm-veritem.sel{border-color:var(--dsw-static-deepseek-400,#679efe);background:var(--dsw-alias-interactive-bg-active,rgba(255,255,255,.1))}
.dpm-veritem .vn{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary,#eee)}
.dpm-veritem .vb{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px}
.dpm-veritem .vb.cur{background:rgba(34,197,94,.15);color:#22c55e}
.dpm-veritem .vb.latest{background:rgba(168,85,247,.15);color:#a855f7}
.dpm-verfoot{padding:12px 16px;border-top:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08));display:flex;justify-content:flex-end;gap:8px}
.dpm-verloading{display:flex;flex-direction:column;align-items:center;gap:12px;padding:40px 20px;color:var(--dsw-alias-label-tertiary,#999);font-size:13px}
.dpm-verloading .spin{width:22px;height:22px;border-radius:50%;border:2px solid var(--dsw-alias-border-l3,rgba(255,255,255,.16));border-top-color:var(--dsw-static-deepseek-400,#679efe);animation:dpmSpin .8s linear infinite}
@keyframes dpmSpin{to{transform:rotate(360deg)}}
.dpm-vernone{text-align:center;padding:40px 20px;color:var(--dsw-alias-label-tertiary,#999);font-size:13px}
/* 分享/粘贴面板(同官方 Modal 风格) */
.dpm-shroot{position:fixed;inset:0;z-index:10050;display:flex;align-items:center;justify-content:center;font-family:var(--dsw-font-family,-apple-system,Segoe UI,PingFang SC,Microsoft YaHei);animation:dpmIn .15s ease}
.dpm-shmask{position:absolute;inset:0;background:var(--dsw-alias-bg-mask-1,rgba(0,0,0,.24));backdrop-filter:var(--dsw-mask-blur,blur(8px))}
.dpm-shpanel{position:relative;z-index:1;width:720px;max-width:calc(100vw - 64px);max-height:80vh;display:flex;flex-direction:column;border-radius:24px;overflow:hidden;background:var(--dsw-alias-bg-layer-2,#1c1c1e);box-shadow:var(--dsw-shadow-lv3,0 24px 70px rgba(0,0,0,.6))}
.dpm-shhead{display:flex;align-items:center;justify-content:space-between;padding:16px 20px}
.dpm-shhead .t{font-size:16px;font-weight:600}
.dpm-shhead .x{width:28px;height:28px;border-radius:8px;display:grid;place-items:center;color:var(--dsw-alias-label-tertiary,#888);background:transparent;border:none;cursor:pointer;font-size:14px}
.dpm-shhead .x:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(255,255,255,.08))}
.dpm-shmodes{display:flex;gap:10px;padding:0 20px 14px}
.dpm-shmode{flex:1;height:64px;border-radius:16px;border:1px solid var(--dsw-alias-border-l3,rgba(255,255,255,.16));background:var(--dsw-alias-bg-layer-1,#18181b);display:flex;align-items:center;justify-content:center;gap:8px;font-size:15px;font-weight:600;color:var(--dsw-alias-label-secondary,#bbb);cursor:pointer}
.dpm-shmode.on{border-color:var(--dsw-static-deepseek-400,#679efe);color:var(--dsw-alias-label-primary,#eee);background:var(--dsw-alias-interactive-bg-active,rgba(255,255,255,.08))}
.dpm-shmode svg{width:18px;height:18px}
.dpm-shbody{flex:1;min-height:0;overflow:auto;padding:4px 20px 16px;display:flex;flex-direction:column;gap:10px}
.dpm-shinputrow{display:flex;gap:8px}
.dpm-shinput{flex:1;display:flex;align-items:center;gap:6px;background:var(--dsw-alias-bg-layer-2,#1c1c1e);border:1px solid var(--dsw-alias-border-l3,rgba(255,255,255,.16));border-radius:8px;padding:8px 12px}
.dpm-shinput input{background:none;border:none;outline:none;color:var(--dsw-alias-label-primary,#eee);font-size:13px;width:100%}
.dpm-shgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}
.dpm-shcard{border:2px solid var(--dsw-alias-border-l3,rgba(255,255,255,.16));border-radius:12px;padding:11px 12px;cursor:pointer;background:var(--dsw-alias-bg-layer-1,#18181b);display:flex;flex-direction:column;gap:6px;transition:border-color .12s}
.dpm-shcard:hover{border-color:var(--dsw-alias-border-l4,rgba(255,255,255,.3))}
.dpm-shcard.sel-green{border-color:#22c55e;background:rgba(34,197,94,.07)}
.dpm-shcard.sel-blue{border-color:var(--dsw-static-deepseek-400,#679efe);background:rgba(103,158,254,.07)}
.dpm-shcard .sn{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary,#eee);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dpm-shcard .sp{font-size:10.5px;color:var(--dsw-alias-label-caption,#777);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dpm-shcard .st{display:flex;gap:5px;align-items:center;flex-wrap:wrap;min-height:16px}
.dpm-shbadge{font-size:9.5px;font-weight:600;padding:1px 7px;border-radius:999px}
.dpm-shbadge.ok{background:rgba(34,197,94,.15);color:#22c55e}
.dpm-shbadge.fail{background:rgba(239,68,68,.15);color:#ef4444}
.dpm-shbadge.run{background:rgba(103,158,254,.15);color:var(--dsw-static-deepseek-400,#679efe)}
.dpm-shbadge.core{background:rgba(168,85,247,.15);color:#a855f7}
.dpm-shbadge.cur{background:rgba(34,197,94,.15);color:#22c55e}
.dpm-shfoot{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 20px;border-top:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08))}
.dpm-shbig{flex:1;height:42px;font-size:14px;font-weight:600;justify-content:center}
.dpm-shgen{font-size:11px;color:var(--dsw-alias-label-caption,#777);flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer}
.dpm-shgen:hover{color:var(--dsw-static-deepseek-400,#679efe)}
/* 分享链接弹窗(长条状:左链接省略号 + 右绿色复制按钮) */
.dpm-linkroot{position:fixed;inset:0;z-index:10060;display:flex;align-items:center;justify-content:center;font-family:var(--dsw-font-family,-apple-system,Segoe UI,PingFang SC,Microsoft YaHei);animation:dpmIn .15s ease}
.dpm-linkmask{position:absolute;inset:0;background:var(--dsw-alias-bg-mask-1,rgba(0,0,0,.24));backdrop-filter:var(--dsw-mask-blur,blur(8px))}
.dpm-linkpanel{position:relative;z-index:1;width:760px;max-width:calc(100vw - 48px);display:flex;flex-direction:column;border-radius:24px;overflow:hidden;background:var(--dsw-alias-bg-layer-2,#1c1c1e);box-shadow:var(--dsw-shadow-lv3,0 24px 70px rgba(0,0,0,.6))}
.dpm-linkhead{display:flex;align-items:center;justify-content:space-between;padding:14px 20px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08))}
.dpm-linkhead .t{font-size:15px;font-weight:600}
.dpm-linkhead .x{width:28px;height:28px;border-radius:8px;display:grid;place-items:center;color:var(--dsw-alias-label-tertiary,#888);background:transparent;border:none;cursor:pointer;font-size:14px}
.dpm-linkhead .x:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(255,255,255,.08))}
.dpm-linkbody{display:flex;align-items:center;gap:12px;padding:16px 20px}
.dpm-linktext{flex:1;min-width:0;background:var(--dsw-alias-bg-layer-1,#18181b);border:1px solid var(--dsw-alias-border-l3,rgba(255,255,255,.16));border-radius:10px;padding:12px 14px;font-size:12.5px;line-height:1.5;color:var(--dsw-alias-label-secondary,#bbb);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer;user-select:all}
.dpm-linktext:hover{border-color:var(--dsw-static-deepseek-400,#679efe)}
/* 通用确认弹窗(替换浏览器 confirm,风格同官方 Modal) */
.dpm-warnroot{position:fixed;inset:0;z-index:10070;display:flex;align-items:center;justify-content:center;font-family:var(--dsw-font-family,-apple-system,Segoe UI,PingFang SC,Microsoft YaHei);animation:dpmIn .15s ease}
.dpm-warnmask{position:absolute;inset:0;background:var(--dsw-alias-bg-mask-1,rgba(0,0,0,.24));backdrop-filter:var(--dsw-mask-blur,blur(8px))}
.dpm-warnpanel{position:relative;z-index:1;width:460px;max-width:calc(100vw - 64px);display:flex;flex-direction:column;border-radius:20px;overflow:hidden;background:var(--dsw-alias-bg-layer-2,#1c1c1e);box-shadow:var(--dsw-shadow-lv3,0 24px 70px rgba(0,0,0,.6))}
.dpm-warnbody{padding:22px 22px 8px;font-size:13.5px;line-height:1.7;color:var(--dsw-alias-label-primary,#eee);white-space:pre-line}
.dpm-warnfoot{display:flex;justify-content:flex-end;gap:10px;padding:14px 20px}
.dpm-warnfoot .dpm-btn{min-width:96px;justify-content:center}
.dpm-ov{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:10000;display:none;align-items:flex-start;justify-content:center;overflow:auto;padding:30px 20px}
.dpm-ov.show{display:flex}
.dpm-market{width:1060px;max-width:96vw;max-height:90vh;background:var(--dsw-alias-bg-layer-1,#18181b);border:1px solid var(--dsw-alias-border-l4,rgba(255,255,255,.2));border-radius:16px;display:flex;flex-direction:column;box-shadow:0 24px 70px rgba(0,0,0,.6)}
.dpm-mhead{display:flex;align-items:center;justify-content:space-between;padding:16px 22px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08))}
.dpm-mhead .mt2{font-size:16px;font-weight:650;display:flex;align-items:center;gap:9px}
.dpm-mhead .mt2 svg{width:18px;height:18px;color:var(--dsw-static-deepseek-400,#679efe)}
.dpm-close{width:30px;height:30px;border-radius:8px;display:grid;place-items:center;color:var(--dsw-alias-label-tertiary,#999);cursor:pointer;background:transparent;border:none;font-size:15px}
.dpm-close:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(255,255,255,.08))}
.dpm-mtabs{display:flex;padding:0 22px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08))}
.dpm-mtab{padding:11px 16px;font-size:13px;color:var(--dsw-alias-label-tertiary,#999);cursor:pointer;border-bottom:2px solid transparent}
.dpm-mtab.on{color:var(--dsw-alias-label-primary,#eee);border-bottom-color:var(--dsw-static-deepseek-400,#679efe);font-weight:600}
.dpm-mbody{flex:1;min-height:0;overflow:auto;padding:18px 22px 24px}
.dpm-mmeta{display:flex;justify-content:space-between;margin:2px 2px 10px;font-size:12px;color:var(--dsw-alias-label-caption,#777)}
.dpm-mtoolbar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px}
.dpm-mtoolbar .dpm-search{height:34px;box-sizing:border-box}
.dpm-btn.mbar{height:34px;padding:6px 14px;font-size:13px;box-sizing:border-box;justify-content:center}
.dpm-search{display:flex;align-items:center;gap:6px;flex:1;max-width:380px;background:var(--dsw-alias-bg-layer-2,#1c1c1e);border:1px solid var(--dsw-alias-border-l3,rgba(255,255,255,.16));border-radius:8px;padding:6px 10px}
.dpm-search input{background:none;border:none;outline:none;color:var(--dsw-alias-label-primary,#eee);font-size:13px;width:100%}
.dpm-searchgo{background:none;border:none;outline:none;cursor:pointer;color:var(--dsw-alias-label-tertiary,#888);padding:2px;display:grid;place-items:center;flex:0 0 auto}
.dpm-searchgo:hover{color:var(--dsw-alias-label-primary,#eee)}
.dpm-search.ai .dpm-searchgo{color:var(--dsw-static-deepseek-400,#679efe)}
.dpm-search.ai{border-color:var(--dsw-static-deepseek-400,#679efe);box-shadow:0 0 0 1px var(--dsw-static-deepseek-400,#679efe)}
.dpm-btn.blue.on{background:rgba(103,158,254,.18);color:var(--dsw-static-deepseek-400,#679efe);border-color:var(--dsw-static-deepseek-400,#679efe)}
.dpm-mai{font-size:11.5px;line-height:1.55;color:var(--dsw-alias-label-secondary,#bbb);background:var(--dsw-alias-bg-layer-1,#18181b);border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08));border-radius:8px;padding:8px 10px;display:flex;flex-direction:column;gap:3px}
.dpm-mai .aitag{display:inline-flex;align-items:center;gap:4px;font-size:9.5px;font-weight:600;color:var(--dsw-static-deepseek-400,#679efe)}
.dpm-mai .aitag svg{width:10px;height:10px;display:block}
.dpm-sort{position:relative;display:inline-flex;align-items:center;gap:6px;background:var(--dsw-alias-bg-layer-2,#1c1c1e);border:1px solid var(--dsw-alias-border-l3,rgba(255,255,255,.16));border-radius:8px;padding:6px 10px;cursor:pointer;font-size:12px;color:var(--dsw-alias-label-primary,#eee);font-family:inherit}
.dpm-sort:hover{background:var(--dsw-alias-bg-layer-3,#222)}
.dpm-sort .arr{width:0;height:0;border-left:4px solid transparent;border-right:4px solid transparent;border-top:5px solid var(--dsw-alias-label-caption,#777);transition:transform .15s}
.dpm-sort.open .arr{transform:rotate(180deg)}
.dpm-sortmenu{position:absolute;top:calc(100% + 6px);right:0;min-width:150px;background:var(--dsw-alias-bg-layer-3,#222);border:1px solid var(--dsw-alias-border-l4,rgba(255,255,255,.2));border-radius:10px;box-shadow:0 12px 40px rgba(0,0,0,.5);padding:5px;z-index:130;display:none;flex-direction:column;gap:2px}
.dpm-sort.open .dpm-sortmenu{display:flex}
.dpm-sortmenu .dpm-moreitem.sel{background:var(--dsw-alias-interactive-bg-active,rgba(255,255,255,.14));color:var(--dsw-alias-label-primary,#eee)}
.dpm-mcats{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}
.dpm-mcat{font-size:11.5px;padding:3px 11px;border-radius:999px;border:1px solid var(--dsw-alias-border-l3,rgba(255,255,255,.16));color:var(--dsw-alias-label-secondary,#bbb);cursor:pointer;background:transparent}
.dpm-mcat.on{background:var(--dsw-alias-interactive-bg-active,rgba(255,255,255,.14));color:var(--dsw-alias-label-primary,#eee)}
.dpm-mgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:12px}
.dpm-mcard{background:var(--dsw-alias-bg-layer-2,#1c1c1e);border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08));border-radius:12px;padding:13px 14px;display:flex;flex-direction:column;gap:9px}
.dpm-mcard:hover{border-color:var(--dsw-alias-border-l4,rgba(255,255,255,.2))}
.dpm-mcard.inst{border-color:rgba(34,197,94,.5);background:rgba(34,197,94,.05)}
.dpm-mcard.inst:hover{border-color:#22c55e}
.dpm-btn.ok{background:rgba(34,197,94,.12);color:#22c55e;border:1px solid rgba(34,197,94,.4);cursor:default}
.dpm-btn.fail{background:rgba(239,68,68,.1);color:#ef4444;border:1px solid rgba(239,68,68,.4)}
.dpm-btn.fail:hover{background:rgba(239,68,68,.18)}
.dpm-spin{display:inline-block;width:12px;height:12px;border-radius:50%;border:2px solid rgba(255,255,255,.35);border-top-color:#fff;animation:dpmSpin .7s linear infinite;vertical-align:-2px;margin-right:5px}
.dpm-mc{display:flex;gap:10px;align-items:flex-start}
.dpm-micon{width:34px;height:34px;border-radius:9px;flex:0 0 auto;background:linear-gradient(135deg,var(--dsw-static-deepseek-100,#e4edfd),var(--dsw-static-deepseek-50,#edf3fe));display:grid;place-items:center;color:var(--dsw-static-deepseek-500,#4176e6);font-weight:700;font-size:14px}
.dpm-mi{flex:1;min-width:0}
.dpm-mn2{font-size:13px;font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.dpm-mpkg{font-size:10.5px;color:var(--dsw-alias-label-caption,#777);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dpm-mv{font-size:11px;color:var(--dsw-alias-label-tertiary,#999);display:flex;align-items:center;gap:8px;margin-top:2px}
.dpm-star{color:#f59e0b}
.dpm-md{font-size:11.5px;line-height:1.55;color:var(--dsw-alias-label-secondary,#bbb);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.dpm-mtags{display:flex;gap:5px;flex-wrap:wrap}
.dpm-mtag{font-size:9.5px;padding:1px 7px;border-radius:999px;background:var(--dsw-alias-bg-layer-3,#222);color:var(--dsw-alias-label-tertiary,#999)}
.dpm-mcfoot{display:flex;gap:7px;margin-top:auto}
.dpm-mcfoot .dpm-btn{flex:1;justify-content:center}
.dpm-sentinel{height:1px}
.dpm-loading{text-align:center;color:var(--dsw-alias-label-caption,#777);padding:16px;font-size:12px}
.dpm-toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:var(--dsw-alias-bg-layer-3,#222);border:1px solid var(--dsw-alias-border-l4,rgba(255,255,255,.2));color:var(--dsw-alias-label-primary,#eee);padding:9px 16px;border-radius:9px;font-size:12.5px;z-index:20000;display:none;max-width:70vw}
.dpm-toast.show{display:block;animation:dpmIn .15s ease}
/* 常驻翻译加载指示(翻译期间一直显示转圈,完成后移除) */
.dpm-tl{position:fixed;top:18px;left:50%;transform:translateX(-50%);z-index:20010;display:none;align-items:center;gap:9px;background:var(--dsw-alias-bg-layer-3,#222);border:1px solid var(--dsw-alias-border-l4,rgba(255,255,255,.2));color:var(--dsw-alias-label-primary,#eee);padding:9px 16px;border-radius:9px;font-size:12.5px;box-shadow:0 8px 30px rgba(0,0,0,.4)}
.dpm-tl.show{display:inline-flex;animation:dpmIn .15s ease}
.dpm-tl .spin{width:13px;height:13px;border-radius:50%;border:2px solid var(--dsw-alias-border-l3,rgba(255,255,255,.2));border-top-color:var(--dsw-static-deepseek-400,#679efe);animation:dpmSpin .8s linear infinite;flex:0 0 auto}
/* 插件卡片的 GitHub 来源标记(绿色图标 + 绿色版本号) */
.dpm-ghicon{width:11px;height:11px;flex:0 0 auto;color:#22c55e;display:inline-block;vertical-align:-1px}
.dpm-cver.gh{color:#22c55e}
.dpm-cver.gh .dpm-updateflag{color:var(--dsw-static-deepseek-400,#679efe)}
`;
/** 界面文案字典(zh/en 双语;Other 语言由 /translate 翻译后写入 custom)。 */
const L = {
    zh: {
        'manager.title': '插件管理',
        'overview.title': '已安装的插件',
        'overview.sub': '可视化你的 Harness 插件。AI 可自动分类、按需提炼简介、诊断并尝试修复损坏插件。',
        'market.btn': '插件市场',
        'market.title': '插件市场 · Plugin Market',
        'market.browse': '浏览 / 发现',
        'market.install': '安装插件',
        'market.searchPh': '搜索仓库名、包名或描述',
        'market.sort.best': '按综合',
        'market.sort.stars': '按 ★ 星标',
        'market.sort.updated': '按最近更新',
        'market.loading': '加载中…',
        'market.scroll': '滚动浏览 · 下拉加载更多',
        'market.total': '找到 {n} 个插件',
        'market.notFound': '（未找到插件）',
        'market.loadMore': '加载更多…',
        'market.downMore': '↓ 下拉加载更多 · 滚动浏览',
        'market.fail': '市场加载失败: {m}',
        'market.ghEmpty': '请输入 GitHub 仓库地址',
        'market.aiSearch': 'AI 搜索',
        'market.aiIntro': 'AI 介绍',
        'market.aiSearchPh': '描述你需要的插件,回车 AI 搜索…',
        'market.aiSearchBusy': 'AI 正在搜索匹配的插件…',
        'market.aiSearchDone': 'AI 搜索完成: {q}',
        'market.aiSearchFail': 'AI 搜索失败: {m}',
        'market.aiIntroBusy': 'AI 正在介绍插件…',
        'market.loadingMore': '加载中…',
        'market.aiIntroClear': '长按已触发:确认清除 AI 介绍缓存?清除后已介绍过的插件将重新生成。',
        'market.aiIntroCleared': 'AI 介绍缓存已清除',
        'market.searchGo': '搜索',
        'market.back': '返回',
        'uninstall.btn': '删除插件',
        'uninstall.confirm': '确认删除插件「{p}」?\n删除后将从 profile 卸载并移除文件。',
        'uninstall.busy': '正在删除插件…',
        'uninstall.ok': '插件 {p} 已删除',
        'uninstall.fail': '删除失败: {m}',
        'market.typeAll': '全部类型',
        'market.typePlugin': '插件',
        'market.typePreset': '预设',
        'market.installUrl': 'https://github.com/owner/repo',
        'market.installNote': '自动核验 dsh.bundle 声明；若带 prepare 构建脚本会自动放行 pnpm allowBuilds。',
        'market.installed': '✓ 已安装',
        'market.installBtn': '安装',
        'market.retry': '安装失败(点击重装)',
        'market.detail': '详情',
        'market.unverified': '未验证',
        'market.noDesc': '(无描述)',
        'market.ghInstall': '通过 GitHub 安装',
        'model.placeholder': '请选择 AI 模型…',
        'model.need': '请先选择用于 AI 的模型',
        'model.selected': '已选择模型：{m}',
        'model.none': '（未配置模型）',
        'classify.btn': 'AI 自动分类',
        'summarize.btn': 'AI 生成简介',
        'update.all': '一键更新',
        'update.allDone': '全部已是最新',
        'update.allProgress': '更新中 {n}/{m}…',
        'update.allFail': '更新完成: 成功 {ok} / 失败 {fail}',
        'update.failDialog': '以下更新失败:\n{m}\n\n选择"AI 安装"让 AI 分析原因并重试,或"确定"返回。',
        'update.badge': '有更新',
        'aiInstall.btn': 'AI 安装',
        'aiInstall.busy': 'AI 正在分析并重试安装…',
        'aiInstall.ok': 'AI 安装成功',
        'aiInstall.fail': 'AI 安装失败,原因如下:',
        'market.aiIntroTimeout': 'AI 介绍超时,已停止(可再次启用继续)',
        'classify.start': '对 {n} 个未分类插件做 AI 分类…',
        'classify.done': 'AI 分类完成',
        'classify.fail': '分类失败: {m}',
        'summarize.start': '仅对新安装 / 有实质新增 / 未生成简介的插件做增量简介…',
        'summarize.done': '增量简介完成',
        'summarize.one': '生成/更新简介',
        'summarize.ai': 'AI 提炼',
        'summarize.aiCached': 'AI 提炼 · 已缓存',
        'summarize.aiGen': 'AI 正在生成简介…',
        'summarize.synced': '已同步',
        'summarize.gen': '可生成',
        'summarize.loading': '加载中…',
        'summarize.hint': '请在上方选择 AI 模型后,点击「AI 生成简介」按钮生成插件简介',
        'summarize.fail': '生成失败: {m}',
        'fix.btn': '修复',
        'fix.broken': '尝试修复',
        'fix.confirm': '尝试修复「{p}」？\n将调用 AI + GitHub 找到同名仓库并严格核对，核对通过才重新拉取。',
        'fix.pass': '严格核对通过：{m}',
        'fix.fail': '无法修复：{m}',
        'fix.result': '修复结果：{m}',
        'more.btn': '更多',
        'manager.close': '关闭',
        'stats.all': '全部插件',
        'stats.enabled': '已启用',
        'stats.disabled': '已停用',
        'stats.broken': '需修复',
        'stats.update': '需要更新插件',
        'cat.all': '未分类',
        'cat.clear': '取消分类视图',
        'cat.none': '（暂无插件）',
        'preset.cat': '预设',
        'preset.sep': '预设',
        'preset.files': '个文件',
        'preset.noDesc': '（无描述）',
        'preset.toggle': '启用/停用预设(停用后需重启 DSH 生效)',
        'preset.toggleFail': '操作失败: {m}',
        'preset.source': 'GitHub 主页',
        'switch.enable': '已启用 {p}',
        'switch.disable': '已停用 {p}',
        'update.check': '检查更新',
        'update.checking': '检查中…',
        'update.updating': '更新中…',
        'update.latest': '已是最新版本 (v{v})',
        'update.unable': '无法检测: {r}',
        'update.confirm': '检测到新版本:\n{p}\n当前 v{c} → 最新 v{l}\n确认更新?',
        'update.done': '已更新 {p}',
        'update.fail': '更新失败: {m}',
        'version.pick': '选择版本',
        'version.title': '选择版本',
        'version.loading': '正在加载版本信息…',
        'version.none': '无版本信息',
        'version.networkFail': '加载失败,请检查网络',
        'version.current': '当前版本',
        'version.latest': '最新',
        'version.cancel': '取消',
        'version.confirm': '更新到此版本',
        'version.confirmPick': '确定将 {p} 更新到 {v}?',
        'share.title': '分享 / 粘贴插件',
        'share.paste': '粘贴插件',
        'share.share': '分享插件',
        'share.inputPh': '请粘贴插件链接',
        'share.extract': '提取',
        'share.invalid': '插件链接错误',
        'share.selectAll': '一键全选',
        'share.cancelAll': '取消全选',
        'share.install': '安装',
        'share.installing': '安装中',
        'share.stop': '停止安装',
        'share.reinstall': '重新安装',
        'share.done': '完成',
        'share.installed': '安装完成',
        'share.failed': '安装失败',
        'share.stopped': '已停止',
        'share.genBtn': '分享插件',
        'share.generated': '分享链接已生成,可复制',
        'share.copy': '复制链接',
        'share.copied': '已复制',
        'share.officialWarn': '这是官方自带的核心插件,是否分享?',
        'share.empty': '请先选择要分享的插件',
        'share.parsing': '正在解析链接…',
        'share.linkTitle': '分享链接',
        'share.linkHint': '点击链接或下方按钮复制,发送给其他用户',
        'share.copyGreen': '复制分享',
        'share.installedWarn': '选中插件中有已经安装的插件,是否继续安装?\n确定 = 覆盖安装 / 取消 = 重新选择',
        'share.overwrite': '覆盖安装',
        'share.reselect': '重新选择',
        'share.installedBadge': '已安装',
        'preset.updateConfirm': '检测到预设 {p} 有新版本:\n当前 {c} → 最新 {l}\n确认更新?',
        'dialog.ok': '确定',
        'dialog.cancel': '取消',
        'card.localVer': '本地 · v{v}',
        'card.localDir': '本地目录',
        'card.bundle': 'profile bundle',
        'share.official': '官方',
        'lang.zh': '中文',
        'lang.en': 'English',
        'lang.other': 'Other…',
        'lang.customPh': '输入语言（如 日本語）',
        'lang.apply': '应用并翻译 ✓',
        'lang.will': '将用 {m} 翻译界面为「{v}」',
        'lang.translating': '正在翻译界面为「{v}」…',
        'lang.fail': '翻译失败: {m}',
        'installing': 'dsh plugin add + AI 安装 {r} …',
        'install.ok': '安装成功',
        'install.allow': '（已放行 allowBuilds）',
        'install.fail': '安装失败: {m}',
        'load.pluginsFail': '加载插件失败: {m}',
        'entry.label': '插件管理',
    },
    en: {
        'manager.title': 'Plugin Manager',
        'overview.title': 'Installed Plugins',
        'overview.sub': 'Visualize your Harness plugins. AI can auto-classify, summarize, diagnose and repair broken plugins.',
        'market.btn': 'Plugin Market',
        'market.title': 'Plugin Market',
        'market.browse': 'Browse / Discover',
        'market.install': 'Install',
        'market.searchPh': 'Search repos, packages or descriptions',
        'market.sort.best': 'Best match',
        'market.sort.stars': 'By ★ stars',
        'market.sort.updated': 'By recent update',
        'market.loading': 'Loading…',
        'market.scroll': 'Scroll to load more',
        'market.total': '{n} plugins found',
        'market.notFound': '(No plugins found)',
        'market.loadMore': 'Loading more…',
        'market.downMore': '↓ Scroll down to load more',
        'market.fail': 'Market load failed: {m}',
        'market.ghEmpty': 'Enter a GitHub repository URL',
        'market.aiSearch': 'AI Search',
        'market.aiIntro': 'AI Intro',
        'market.aiSearchPh': 'Describe the plugin you need, press Enter…',
        'market.aiSearchBusy': 'AI is searching for matching plugins…',
        'market.aiSearchDone': 'AI search done: {q}',
        'market.aiSearchFail': 'AI search failed: {m}',
        'market.aiIntroBusy': 'AI is introducing plugins…',
        'market.loadingMore': 'Loading…',
        'market.aiIntroClear': 'Long-press detected: clear AI intro cache? Already-introduced plugins will be regenerated.',
        'market.aiIntroCleared': 'AI intro cache cleared',
        'market.searchGo': 'Search',
        'market.back': 'Back',
        'uninstall.btn': 'Delete plugin',
        'uninstall.confirm': 'Delete plugin "{p}"?\nIt will be uninstalled from the profile and files removed.',
        'uninstall.busy': 'Deleting plugin…',
        'uninstall.ok': 'Plugin {p} deleted',
        'uninstall.fail': 'Delete failed: {m}',
        'market.typeAll': 'All types',
        'market.typePlugin': 'Plugins',
        'market.typePreset': 'Presets',
        'market.installUrl': 'https://github.com/owner/repo',
        'market.installNote': 'Verifies the dsh.bundle declaration; auto-approves pnpm allowBuilds for prepare scripts.',
        'market.installed': '✓ Installed',
        'market.installBtn': 'Install',
        'market.retry': 'Install failed (click to retry)',
        'market.detail': 'Details',
        'market.unverified': 'Unverified',
        'market.noDesc': '(No description)',
        'market.ghInstall': 'Install via GitHub',
        'model.placeholder': 'Select an AI model…',
        'model.need': 'Select an AI model first',
        'model.selected': 'Selected model: {m}',
        'model.none': '(No models configured)',
        'classify.btn': 'AI Auto-Classify',
        'summarize.btn': 'AI Summarize',
        'update.all': 'Update All',
        'update.allDone': 'All up to date',
        'update.allProgress': 'Updating {n}/{m}…',
        'update.allFail': 'Update done: {ok} ok / {fail} failed',
        'update.failDialog': 'Update failed:\n{m}\n\nChoose "AI Install" to analyze and retry, or OK to go back.',
        'update.badge': 'Update available',
        'aiInstall.btn': 'AI Install',
        'aiInstall.busy': 'AI is analyzing and retrying install…',
        'aiInstall.ok': 'AI install succeeded',
        'aiInstall.fail': 'AI install failed. Reason:',
        'market.aiIntroTimeout': 'AI intro timed out, stopped (re-enable to continue)',
        'classify.start': 'Classifying {n} uncategorized plugins…',
        'classify.done': 'AI classification done',
        'classify.fail': 'Classification failed: {m}',
        'summarize.start': 'Summarizing only new / changed / unsynced plugins…',
        'summarize.done': 'Incremental summaries done',
        'summarize.one': 'Generate / Update',
        'summarize.ai': 'AI summary',
        'summarize.aiCached': 'AI summary · cached',
        'summarize.aiGen': 'AI is generating…',
        'summarize.synced': 'Synced',
        'summarize.gen': 'Available',
        'summarize.loading': 'Loading…',
        'summarize.hint': 'Select an AI model above and click "AI Summarize" to generate plugin summaries',
        'summarize.fail': 'Summary failed: {m}',
        'fix.btn': 'Repair',
        'fix.broken': 'Try repair',
        'fix.confirm': 'Try to repair "{p}"?\nAI + GitHub will find the same-named repo and strictly verify before re-pulling.',
        'fix.pass': 'Verification passed: {m}',
        'fix.fail': 'Cannot repair: {m}',
        'fix.result': 'Repair result: {m}',
        'more.btn': 'More',
        'manager.close': 'Close',
        'stats.all': 'All plugins',
        'stats.enabled': 'Enabled',
        'stats.disabled': 'Disabled',
        'stats.broken': 'Needs repair',
        'stats.update': 'Updates available',
        'cat.all': 'Uncategorized',
        'cat.clear': 'Clear category view',
        'cat.none': '(No plugins)',
        'preset.cat': 'Presets',
        'preset.sep': 'Presets',
        'preset.files': 'files',
        'preset.noDesc': '(No description)',
        'preset.toggle': 'Enable/disable preset (restart DSH to apply)',
        'preset.toggleFail': 'Failed: {m}',
        'preset.source': 'GitHub page',
        'switch.enable': 'Enabled {p}',
        'switch.disable': 'Disabled {p}',
        'update.check': 'Check update',
        'update.checking': 'Checking…',
        'update.updating': 'Updating…',
        'update.latest': 'Already up to date (v{v})',
        'update.unable': 'Cannot check: {r}',
        'update.confirm': 'New version available:\n{p}\ncurrent v{c} → latest v{l}\nUpdate now?',
        'update.done': 'Updated {p}',
        'update.fail': 'Update failed: {m}',
        'version.pick': 'Choose version',
        'version.title': 'Choose version',
        'version.loading': 'Loading version info…',
        'version.none': 'No version info',
        'version.networkFail': 'Load failed, check network',
        'version.current': 'Current',
        'version.latest': 'Latest',
        'version.cancel': 'Cancel',
        'version.confirm': 'Update to this version',
        'version.confirmPick': 'Update {p} to {v}?',
        'share.title': 'Share / Paste plugins',
        'share.paste': 'Paste plugins',
        'share.share': 'Share plugins',
        'share.inputPh': 'Paste plugin link',
        'share.extract': 'Extract',
        'share.invalid': 'Invalid plugin link',
        'share.selectAll': 'Select all',
        'share.cancelAll': 'Cancel all',
        'share.install': 'Install',
        'share.installing': 'Installing',
        'share.stop': 'Stop',
        'share.reinstall': 'Reinstall',
        'share.done': 'Done',
        'share.installed': 'Installed',
        'share.failed': 'Failed',
        'share.stopped': 'Stopped',
        'share.genBtn': 'Share plugins',
        'share.generated': 'Share link generated, ready to copy',
        'share.copy': 'Copy link',
        'share.copied': 'Copied',
        'share.officialWarn': 'This is an official core plugin. Share it anyway?',
        'share.empty': 'Select plugins to share first',
        'share.parsing': 'Parsing link…',
        'share.linkTitle': 'Share link',
        'share.linkHint': 'Click the link or the button below to copy and send to others',
        'share.copyGreen': 'Copy share',
        'share.installedWarn': 'Some selected plugins are already installed. Continue?\nOK = overwrite / Cancel = re-select',
        'share.overwrite': 'Overwrite',
        'share.reselect': 'Re-select',
        'share.installedBadge': 'Installed',
        'preset.updateConfirm': 'New version available for preset {p}:\ncurrent {c} → latest {l}\nUpdate now?',
        'dialog.ok': 'OK',
        'dialog.cancel': 'Cancel',
        'card.localVer': 'Local · v{v}',
        'card.localDir': 'Local directory',
        'card.bundle': 'profile bundle',
        'share.official': 'Official',
        'lang.zh': '中文',
        'lang.en': 'English',
        'lang.other': 'Other…',
        'lang.customPh': 'Enter language (e.g. 日本語)',
        'lang.apply': 'Apply & translate ✓',
        'lang.will': 'Will translate UI to "{v}" using {m}',
        'lang.translating': 'Translating UI to "{v}"…',
        'lang.fail': 'Translation failed: {m}',
        'installing': 'Installing {r} with dsh plugin add + AI…',
        'install.ok': 'Installed successfully',
        'install.allow': ' (allowBuilds approved)',
        'install.fail': 'Install failed: {m}',
        'load.pluginsFail': 'Failed to load plugins: {m}',
        'entry.label': 'Plugin Manager',
    },
};
/** 当前生效的字典(zh / en / other:<语言> 的翻译结果;未选择时按浏览器语言)。 */
let DICT = L.zh;
function applyDict() {
    if (S.lang === 'zh')
        DICT = L.zh;
    else if (S.lang === 'en')
        DICT = L.en;
    else if (S.lang.startsWith('other:'))
        DICT = { ...L.zh, ...(S.customDict || {}) };
    else {
        // 未在插件管理选择语言:跟随浏览器语言(近似 DSH 默认界面语言)
        let zh = true;
        try {
            zh = (navigator.language || 'zh').toLowerCase().startsWith('zh');
        }
        catch { /* 默认中文 */ }
        DICT = zh ? L.zh : L.en;
    }
}
/** 当前界面语言名(供 AI 翻译/生成使用):插件管理选择优先,否则浏览器语言。 */
function uiLangName() {
    if (S.lang === 'zh')
        return '中文';
    if (S.lang === 'en')
        return 'English';
    if (S.lang.startsWith('other:'))
        return S.lang.slice(6);
    let zh = true;
    try {
        zh = (navigator.language || 'zh').toLowerCase().startsWith('zh');
    }
    catch { /* ignore */ }
    return zh ? '中文' : 'English';
}
function t(key, vars) {
    let s = DICT[key] ?? L.zh[key] ?? key;
    if (vars)
        for (const [k, v] of Object.entries(vars))
            s = s.replaceAll('{' + k + '}', String(v));
    return s;
}
const S = {
    models: [], selectedModel: '', selectedProvider: '', plugins: [], presets: [],
    state: { categories: {}, descriptionCount: 0 }, lang: '', customDict: null, activeCat: null,
    view: 'overview',
    market: { items: [], page: 1, total: 0, q: '', sort: 'best', typeFilter: '', loading: false, end: false, tab: 'browse', aiSearch: false, aiIntro: false, aiRest: [], scrollBound: false, autoFilled: 0 },
    updates: {}, presetUpdates: {}, catDict: {}, updateChecking: false,
};
applyDict();
let toastTimer = 0;
function toast(msg, isErr = false) {
    let t = document.getElementById('dpm-toast');
    if (!t) {
        t = el('div', 'dpm-toast');
        t.id = 'dpm-toast';
        document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.borderColor = isErr ? '#ef4444' : 'var(--dsw-alias-border-l4,rgba(255,255,255,.2))';
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}
/** 常驻翻译加载指示:翻译期间一直显示转圈,结束后移除。 */
function showTranslateLoading(msg) {
    let t = document.getElementById('dpm-tl');
    if (!t) {
        t = el('div', 'dpm-tl');
        t.id = 'dpm-tl';
        document.body.appendChild(t);
    }
    t.textContent = '';
    const sp = document.createElement('span');
    sp.className = 'spin';
    t.appendChild(sp);
    t.appendChild(document.createTextNode(msg));
    t.classList.add('show');
}
function hideTranslateLoading() {
    const t = document.getElementById('dpm-tl');
    if (t)
        t.classList.remove('show');
}
document.addEventListener('click', () => {
    document.querySelectorAll('.dpm-model').forEach((x) => x.classList.remove('open'));
    document.querySelectorAll('.dpm-morewrap.open').forEach((x) => x.classList.remove('open'));
    document.querySelectorAll('.dpm-sort.open').forEach((x) => x.classList.remove('open'));
});
async function loadModels() {
    const d = await api('/models');
    if (d.ok) {
        S.models = d.providers || [];
        renderModelMenu();
    }
}
async function loadInstalled() {
    const d = await api('/installed');
    if (d.ok) {
        S.plugins = d.plugins || [];
        S.presets = (d.presets || []).map((p) => ({
            ...p,
            aiDesc: d.state?.descriptions?.['preset:' + p.id]?.text ?? '',
            synced: d.state?.descriptions?.['preset:' + p.id]?.synced ?? false,
        }));
        S.state = d.state || S.state;
        // 应用多语言简介缓存:当前语言有缓存则优先显示
        const cache = loadDescCache();
        for (const p of S.plugins) {
            const c = cache[descCacheKey(p.pkg)];
            if (c)
                p.description = c;
        }
        for (const p of S.presets) {
            const c = cache[descCacheKey('preset:' + p.id)];
            if (c)
                p.aiDesc = c;
        }
        renderOverview();
    }
    else
        toast(t('load.pluginsFail', { m: d.message || 'unknown' }), true);
}
function modelTrigger() {
    const w = el('div', 'dpm-model' + (S.selectedModel ? '' : ' warn'));
    const btn = el('button', 'dpm-trigger');
    btn.appendChild(icon('<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 2l1.4 3L12.5 5l-2.6 2 1.4 3.5L8 8.7 4.7 10.5 6.1 7 3 5l3.1.6z"/></svg>', 'sp'));
    btn.appendChild(el('span', 'tt', S.selectedModel || t('model.placeholder')));
    btn.appendChild(icon('<svg viewBox="0 0 16 16" fill="none" class="cv"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'));
    btn.addEventListener('click', (e) => { e.stopPropagation(); w.classList.toggle('open'); });
    w.appendChild(btn);
    w.appendChild(el('div', 'dpm-menu'));
    return w;
}
function renderModelMenu() {
    document.querySelectorAll('.dpm-model .dpm-menu').forEach((menu) => {
        menu.textContent = '';
        let has = false;
        for (const p of S.models) {
            if (!p.models.length)
                continue;
            menu.appendChild(el('div', 'dpm-grp', p.name || p.id));
            for (const md of p.models) {
                const o = el('div', 'dpm-opt' + (S.selectedModel === md && S.selectedProvider === p.id ? ' sel' : ''));
                o.appendChild(icon('<svg viewBox="0 0 16 16" fill="none" class="ck"><path d="M3 8.5l3.5 3.5L13 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'));
                o.appendChild(el('div', 'mn', md));
                o.dataset.provider = p.id;
                o.dataset.model = md;
                o.addEventListener('click', (e) => { e.stopPropagation(); S.selectedProvider = p.id; S.selectedModel = md; renderModelMenu(); refreshModelLabels(); persistModel(); });
                menu.appendChild(o);
                has = true;
            }
        }
        if (!has)
            menu.appendChild(el('div', 'dpm-loading', t('model.none')));
    });
    refreshModelLabels();
}
function refreshModelLabels() {
    document.querySelectorAll('.dpm-model').forEach((w) => {
        if (S.selectedModel) {
            w.classList.remove('warn');
            const tt = w.querySelector('.dpm-trigger .tt');
            if (tt)
                tt.textContent = S.selectedModel;
        }
    });
    const note = document.getElementById('dpm-modelnote');
    if (note) {
        note.classList.toggle('ok', !!S.selectedModel);
        note.classList.toggle('bad', !S.selectedModel);
        note.childNodes.forEach((n) => { if (n.nodeType === 3)
            n.nodeValue = ' ' + (S.selectedModel ? t('model.selected', { m: S.selectedModel }) : t('model.need')); });
    }
}
function needModel() { if (S.selectedModel)
    return true; toast(t('model.need'), true); return false; }
/** 持久化当前选择的模型(重启/重新进入后自动恢复)。 */
function persistModel() {
    try {
        localStorage.setItem('dpm-model', JSON.stringify({ provider: S.selectedProvider, model: S.selectedModel }));
    }
    catch { /* ignore */ }
}
function restoreModel() {
    try {
        const raw = localStorage.getItem('dpm-model');
        if (!raw)
            return;
        const saved = JSON.parse(raw);
        if (saved?.model) {
            S.selectedModel = saved.model;
            S.selectedProvider = saved.provider ?? '';
        }
    }
    catch { /* ignore */ }
}
function renderOverview() {
    const main = document.getElementById('dpm-main');
    if (!main)
        return;
    main.textContent = '';
    main.appendChild(el('div', 'dpm-h1', t('overview.title')));
    main.appendChild(el('div', 'dpm-sub', t('overview.sub')));
    const row = el('div', 'dpm-row');
    row.appendChild(langSeg());
    row.appendChild(modelTrigger());
    const cls = el('button', 'dpm-btn ghost', t('classify.btn'));
    cls.addEventListener('click', runClassify);
    row.appendChild(cls);
    const sum = el('button', 'dpm-btn ghost', t('summarize.btn'));
    sum.addEventListener('click', runSummarizeAll);
    row.appendChild(sum);
    const updAll = el('button', 'dpm-btn blue', t('update.all'));
    updAll.addEventListener('click', runUpdateAll);
    row.appendChild(updAll);
    const share = el('button', 'dpm-btn ghost', t('share.title'));
    share.addEventListener('click', () => openSharePanel());
    row.appendChild(share);
    main.appendChild(row);
    // 时序修复:菜单刚创建,立即用已加载的模型填充(loadModels 可能在面板打开前已完成)
    renderModelMenu();
    // 自动检测更新(静默:失败无反馈;有更新在卡片上标记)
    autoCheckUpdates();
    const note = el('div', 'dpm-note' + (S.selectedModel ? ' ok' : ''));
    note.id = 'dpm-modelnote';
    note.appendChild(document.createTextNode(' ' + (S.selectedModel ? t('model.selected', { m: S.selectedModel }) : t('model.need'))));
    main.appendChild(note);
    const total = S.plugins.length, enabled = S.plugins.filter((p) => p.enabled).length, broken = S.plugins.filter((p) => p.category === '异常').length;
    const needUpdate = S.plugins.filter((p) => S.updates[p.pkg]?.hasUpdate).length + S.presets.filter((p) => S.presetUpdates[p.id]?.hasUpdate).length;
    const stats = el('div', 'dpm-stats');
    stats.appendChild(statC(String(total), t('stats.all')));
    stats.appendChild(statC(String(enabled), t('stats.enabled'), 'grn'));
    stats.appendChild(statC(String(total - enabled), t('stats.disabled')));
    stats.appendChild(statC(String(broken), t('stats.broken'), 'red'));
    stats.appendChild(statC(String(needUpdate), t('stats.update'), 'blu'));
    main.appendChild(stats);
    const cats = {};
    for (const p of S.plugins) {
        const c = p.category || t('cat.all');
        cats[c] = (cats[c] || 0) + 1;
    }
    const catKeys = Object.keys(cats);
    const PRESET_CAT = '__preset__';
    if (catKeys.length || S.presets.length) {
        const cb = el('div', 'dpm-catbar');
        for (const c of catKeys) {
            const pill = el('div', 'dpm-cat' + (S.activeCat === c ? ' on' : ''));
            const sw = el('span', 'sw', '');
            sw.style.background = colorOf(c);
            pill.appendChild(sw);
            pill.appendChild(document.createTextNode(catLabel(c) + ' '));
            pill.appendChild(el('span', 'cnt', String(cats[c])));
            pill.addEventListener('click', () => { S.activeCat = (S.activeCat === c ? null : c); renderOverview(); });
            cb.appendChild(pill);
        }
        if (S.presets.length) {
            // 预设分类:分隔符隔开,恒显示(不依赖 AI 分类)
            const sep = el('span', 'dpm-catsep', '│');
            cb.appendChild(sep);
            const pill = el('div', 'dpm-cat preset' + (S.activeCat === PRESET_CAT ? ' on' : ''));
            pill.appendChild(el('span', 'sw', ''));
            pill.appendChild(document.createTextNode(' ' + t('preset.cat') + ' '));
            pill.appendChild(el('span', 'cnt', String(S.presets.length)));
            pill.addEventListener('click', () => { S.activeCat = (S.activeCat === PRESET_CAT ? null : PRESET_CAT); renderOverview(); });
            cb.appendChild(pill);
        }
        if (S.activeCat && S.activeCat !== PRESET_CAT) {
            const clear = el('button', 'dpm-btn ghost sm', t('cat.clear'));
            clear.addEventListener('click', () => { S.activeCat = null; renderOverview(); });
            cb.appendChild(clear);
        }
        main.appendChild(cb);
    }
    const grid = el('div', 'dpm-grid');
    const shown = S.activeCat === PRESET_CAT ? [] : (S.activeCat ? S.plugins.filter((p) => (p.category || t('cat.all')) === S.activeCat) : S.plugins);
    if (S.activeCat !== PRESET_CAT) {
        if (!shown.length)
            grid.appendChild(el('div', 'dpm-loading', t('cat.none')));
        for (const p of shown)
            grid.appendChild(card(p));
        main.appendChild(grid);
    }
    // 预设区块:分隔线隔开,恒显示(除非选中其他插件分类)
    if (S.presets.length && S.activeCat !== PRESET_CAT && !S.activeCat) {
        const sep = el('div', 'dpm-presetsep');
        sep.appendChild(el('span', '', t('preset.sep')));
        sep.appendChild(el('div', 'line'));
        main.appendChild(sep);
        const pgrid = el('div', 'dpm-grid');
        for (const pr of S.presets)
            pgrid.appendChild(presetCard(pr));
        main.appendChild(pgrid);
    }
    if (S.activeCat === PRESET_CAT) {
        const pgrid = el('div', 'dpm-grid');
        for (const pr of S.presets)
            pgrid.appendChild(presetCard(pr));
        main.appendChild(pgrid);
    }
}
function statC(k, label, cls = '') { const s = el('div', 'dpm-stat'); s.appendChild(el('div', 'k ' + cls, k)); s.appendChild(el('div', 'l', label)); return s; }
/** 结果提示弹窗(单按钮,用于安装成功/失败反馈)。 */
function openResult(message, isErr = false) {
    const root = el('div', 'dpm-warnroot');
    root.id = 'dpm-warnroot';
    const mask = el('div', 'dpm-warnmask');
    mask.addEventListener('click', () => root.remove());
    root.appendChild(mask);
    const panel = el('div', 'dpm-warnpanel');
    const body = el('div', 'dpm-warnbody', message);
    body.style.color = isErr ? '#ef4444' : '#22c55e';
    body.style.fontWeight = '600';
    panel.appendChild(body);
    const foot = el('div', 'dpm-warnfoot');
    const ok = el('button', 'dpm-btn primary', t('dialog.ok'));
    ok.addEventListener('click', () => root.remove());
    foot.appendChild(ok);
    panel.appendChild(foot);
    root.appendChild(panel);
    document.body.appendChild(root);
}
/** 自选语言翻译:分块翻译整本字典,常驻加载指示,结果持久化。 */
async function translateTo(langName) {
    if (!needModel())
        return false;
    const keys = Object.keys(L.zh);
    const out = {};
    showTranslateLoading(t('lang.translating', { v: langName }));
    try {
        const CHUNK = 25;
        for (let i = 0; i < keys.length; i += CHUNK) {
            const chunk = keys.slice(i, i + CHUNK);
            const lines = chunk.map((k) => k + '=' + L.zh[k]).join('\n');
            const d = await api('/translate', { method: 'POST', body: JSON.stringify({ model: S.selectedModel, provider: S.selectedProvider || undefined, targetLang: langName, text: lines }) });
            if (!d.ok) {
                hideTranslateLoading();
                toast(t('lang.fail', { m: d.message || '' }), true);
                return false;
            }
            for (const line of String(d.translated || '').split('\n')) {
                const eq = line.indexOf('=');
                if (eq > 0) {
                    const k = line.slice(0, eq).trim();
                    const v = line.slice(eq + 1).trim();
                    if (chunk.includes(k) && v)
                        out[k] = v;
                }
            }
        }
    }
    finally {
        hideTranslateLoading();
    }
    if (!Object.keys(out).length) {
        toast(t('lang.fail', { m: '翻译结果无法解析' }), true);
        return false;
    }
    S.customDict = out;
    try {
        localStorage.setItem('dpm-customdict', JSON.stringify(out));
    }
    catch { /* ignore */ }
    return true;
}
/** 翻译结果防御校验:异常超长/含大量 key= 行(疑似字典内容)的结果丢弃。 */
function sanitizeTranslation(text, original) {
    const t0 = String(text ?? '').trim();
    if (!t0)
        return null;
    if (t0.length > 1200 || t0.length > String(original ?? '').length * 6)
        return null;
    const eqLines = t0.split('\n').filter((l) => l.includes('=')).length;
    if (eqLines > 3)
        return null;
    return t0;
}
/** 刷新侧边栏导航文本(语言切换后导航栏不重建,需就地更新)。 */
function navRefresh() {
    document.querySelectorAll('.dpm-navcell').forEach((n) => {
        const v = n.dataset.view;
        const span = n.querySelector('span');
        if (span && v === 'overview')
            span.textContent = t('overview.title');
        if (span && v === 'market')
            span.textContent = t('market.btn');
    });
    const title = document.querySelector('.dpm-navtitle');
    if (title)
        title.textContent = t('manager.title');
}
async function translateGeneratedSummaries() {
    const pluginTargets = S.plugins.filter((p) => p.description);
    const presetTargets = S.presets.filter((p) => p.aiDesc);
    if (!pluginTargets.length && !presetTargets.length)
        return;
    if (!needModel())
        return;
    const lang = uiLangName();
    const cache = loadDescCache();
    const jobs = [];
    for (const p of pluginTargets) {
        jobs.push((async () => {
            const d = await api('/translate', { method: 'POST', body: JSON.stringify({ model: S.selectedModel, provider: S.selectedProvider || undefined, targetLang: lang, text: p.description }) });
            const safe = sanitizeTranslation(d.translated, p.description);
            if (d.ok && safe) {
                p.description = safe;
                cache[descCacheKey(p.pkg)] = safe;
                saveDescCache(cache);
            }
        })());
    }
    for (const p of presetTargets) {
        jobs.push((async () => {
            const d = await api('/translate', { method: 'POST', body: JSON.stringify({ model: S.selectedModel, provider: S.selectedProvider || undefined, targetLang: lang, text: p.aiDesc }) });
            const safe = sanitizeTranslation(d.translated, p.aiDesc);
            if (d.ok && safe) {
                p.aiDesc = safe;
                cache[descCacheKey('preset:' + p.id)] = safe;
                saveDescCache(cache);
            }
        })());
    }
    await Promise.all(jobs);
    renderOverview();
}
function langSeg() {
    const wrap = el('div', 'dpm-langwrap');
    const seg = el('div', 'dpm-seg');
    const mk = (k, label) => {
        const b = el('button', S.lang === k ? 'on' : '', label);
        b.addEventListener('click', async () => {
            S.lang = k;
            S.customDict = null;
            applyDict();
            document.querySelectorAll('.dpm-langcustom').forEach((c) => c.classList.toggle('show', k === 'other'));
            if (k === 'other')
                return;
            // 关闭已打开的弹层(分享/版本/链接),避免旧语言残留
            for (const id of ['dpm-shroot', 'dpm-verroot', 'dpm-linkroot', 'dpm-warnroot']) {
                const el0 = document.getElementById(id);
                if (el0)
                    el0.remove();
            }
            renderOverview();
            renderMarketUI();
            navRefresh();
            try {
                localStorage.setItem('dpm-lang', k);
            }
            catch { /* ignore */ }
            // 语言切换:清除 AI 介绍缓存,已生成的简介翻译成目标语言;未知分类名也翻译
            clearIntroCache();
            void translateGeneratedSummaries();
            void translateCategories();
        });
        return b;
    };
    seg.appendChild(mk('zh', t('lang.zh')));
    seg.appendChild(mk('en', t('lang.en')));
    seg.appendChild(mk('other', t('lang.other')));
    wrap.appendChild(seg);
    const custom = el('div', 'dpm-langcustom');
    const inp = document.createElement('input');
    inp.placeholder = t('lang.customPh');
    const go = el('span', 'go', t('lang.apply'));
    go.addEventListener('click', async () => {
        const v = inp.value.trim();
        if (!v)
            return;
        if (await translateTo(v)) {
            S.lang = 'other:' + v;
            applyDict();
            clearIntroCache();
            renderOverview();
            renderMarketUI();
            navRefresh();
            try {
                localStorage.setItem('dpm-lang', S.lang);
            }
            catch { /* ignore */ }
        }
    });
    custom.appendChild(inp);
    custom.appendChild(go);
    wrap.appendChild(custom);
    return wrap;
}
function card(p) {
    const c = el('div', 'dpm-card' + (p.enabled ? '' : ' dis') + (p.category === '异常' ? ' broken' : ''));
    const ct = el('div', 'dpm-ct');
    ct.appendChild(el('div', 'dpm-cicon' + (p.enabled ? '' : ' off'), (p.pkg.match(/[a-zA-Z]/) || ['?'])[0].toUpperCase()));
    const ci = el('div', 'dpm-ci');
    const cn = el('div', 'dpm-cn');
    // 名称超长用 … 截断,悬停显示全名,不换行
    const nm = el('span', 'dpm-cn-name', p.pkg.split('/').pop() || p.pkg);
    nm.title = p.pkg;
    cn.appendChild(nm);
    if (p.category) {
        const b = el('span', 'dpm-badge cat', catLabel(p.category));
        b.style.color = colorOf(p.category);
        b.style.borderColor = colorOf(p.category);
        b.style.background = 'transparent';
        cn.appendChild(b);
    }
    ci.appendChild(cn);
    ci.appendChild(el('div', 'dpm-cpkg', p.pkg));
    const ver = p.version ? (p.local ? t('card.localVer', { v: p.version }) : 'v' + p.version) : (p.local ? t('card.localDir') : t('card.bundle'));
    const verEl = el('div', 'dpm-cver' + (p.repo ? ' gh' : ''), '');
    // GitHub 来源:绿色 GitHub 图标 + 绿色版本号
    if (p.repo) {
        const gh = document.createElement('span');
        gh.className = 'dpm-ghicon';
        gh.innerHTML = '<svg viewBox="0 0 16 16" width="11" height="11" fill="currentColor"><path d="M8 0c4.42 0 8 3.58 8 8 0 3.54-2.29 6.53-5.47 7.59.4-.07.55-.17.55-.38v-1.37c0-.94-.38-1.66-.86-1.95.17-.04.43-.13.6-.24.62-.4 1.19-1.02 1.19-2.35 0-.65-.24-1.21-.64-1.63.06-.16.28-.79-.06-1.65-.51-.17-1.68.63-1.68.63-.49-.13-1.01-.2-1.53-.2-.52 0-1.04.07-1.53.2 0 0-1.17-.8-1.68-.63-.34.86-.12 1.49-.06 1.65-.4.42-.64.98-.64 1.63 0 1.33.57 1.95 1.19 2.35.17.11.43.2.6.24-.48.29-.86.98-.86 1.95v1.37c0 .21.15.31.55.38A8.01 8.01 0 0 1 0 8c0-4.42 3.58-8 8-8z"/></svg>';
        verEl.appendChild(gh);
    }
    verEl.appendChild(document.createTextNode(' ' + ver));
    verEl.dataset.pkg = p.pkg;
    if (S.updates[p.pkg]?.hasUpdate) {
        const flag = el('span', 'dpm-updateflag');
        flag.appendChild(el('span', 'dot'));
        flag.appendChild(el('span', '', t('update.badge')));
        verEl.appendChild(flag);
    }
    ci.appendChild(verEl);
    ct.appendChild(ci);
    const chr = el('div', 'dpm-cht');
    const sw = el('div', 'dpm-sw' + (p.enabled ? ' on' : ''));
    sw.title = t('switch.enable').replace('{p}', '');
    sw.addEventListener('click', () => { p.enabled = !p.enabled; c.classList.toggle('dis', !p.enabled); sw.classList.toggle('on', p.enabled); toast(p.enabled ? t('switch.enable', { p: p.pkg }) : t('switch.disable', { p: p.pkg })); });
    chr.appendChild(sw);
    ct.appendChild(chr);
    c.appendChild(ct);
    const desc = el('div', 'dpm-desc');
    if (p.description) {
        const ai = icon('<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 1l1.7 4 4.3 1.7-4.3 1.7L8 12.3 6.3 8.4 2 6.7 6.3 5z"/></svg>', 'aitag');
        ai.appendChild(el('span', '', t('summarize.ai') + ' · ' + (p.synced ? t('summarize.synced') : t('summarize.gen'))));
        desc.appendChild(ai);
        desc.appendChild(el('div', '', p.description));
    }
    else
        desc.appendChild(el('div', 'dpm-desc-hint', t('summarize.hint')));
    c.appendChild(desc);
    const cf = el('div', 'dpm-cfoot');
    // "更多"二级菜单:低频操作(检查更新/生成简介/修复)收入菜单,卡片保持简洁
    const moreWrap = el('div', 'dpm-morewrap');
    const moreBtn = el('button', 'dpm-btn ghost sm', t('more.btn'));
    const menu = el('div', 'dpm-moremenu');
    const mkItem = (label, fn) => {
        const it = el('button', 'dpm-moreitem', label);
        it.addEventListener('click', () => { moreWrap.classList.remove('open'); fn(); });
        return it;
    };
    if (p.repo) {
        menu.appendChild(mkItem(t('update.check'), () => {
            const upd = moreBtn;
            (async () => {
                upd.textContent = t('update.checking');
                const d = await api('/check-update', { method: 'POST', body: JSON.stringify({ pkg: p.pkg }) });
                upd.textContent = t('more.btn');
                if (!d.ok)
                    return toast(t('update.fail', { m: d.message || '' }), true);
                if (!d.checkable)
                    return toast(t('update.unable', { r: d.reason || '' }), true);
                if (!d.hasUpdate)
                    return toast(t('update.latest', { v: d.current }));
                if (!confirm(t('update.confirm', { p: p.pkg, c: d.current, l: d.latest })))
                    return;
                upd.textContent = t('update.updating');
                const r = await api('/update', { method: 'POST', body: JSON.stringify({ pkg: p.pkg }) });
                upd.textContent = t('more.btn');
                if (r.ok)
                    toast(t('update.done', { p: p.pkg }));
                else
                    toast(t('update.fail', { m: r.message || '' }), true);
                loadInstalled();
            })();
        }));
        menu.appendChild(mkItem(t('version.pick'), () => openVersionPicker(p)));
    }
    menu.appendChild(mkItem(t('summarize.one'), () => summarizeOne(p, desc)));
    menu.appendChild(mkItem(p.category === '异常' ? t('fix.broken') : t('fix.btn'), () => fixPlugin(p)));
    // 删除插件(红色高亮):确认 → 删除中(转圈) → 成功/失败提示
    const delItem = mkItem(t('uninstall.btn'), () => {
        void (async () => {
            if (!await openConfirm(t('uninstall.confirm', { p: p.pkg }), t('dialog.ok'), t('dialog.cancel')))
                return;
            showTranslateLoading(t('uninstall.busy'));
            try {
                const d = await api('/uninstall', { method: 'POST', body: JSON.stringify({ pkg: p.pkg }) });
                if (d.ok)
                    openResult(t('uninstall.ok', { p: p.pkg }));
                else
                    openResult(t('uninstall.fail', { m: d.message || '' }), true);
            }
            catch (e) {
                openResult(t('uninstall.fail', { m: String(e?.message ?? e) }), true);
            }
            finally {
                hideTranslateLoading();
            }
            loadInstalled();
        })();
    });
    delItem.classList.add('danger');
    menu.appendChild(delItem);
    if (p.repo) {
        menu.appendChild(mkItem(t('preset.source'), () => window.open('https://github.com/' + p.repo, '_blank')));
        menu.appendChild(mkItem(t('share.genBtn'), async () => {
            const payload = { type: 'plugin', name: p.pkg.split('/').pop() || p.pkg, repo: p.repo, version: p.version };
            openShareLink(encodeShare([payload]));
        }));
    }
    moreBtn.addEventListener('click', (e) => { e.stopPropagation(); moreWrap.classList.toggle('open'); });
    moreWrap.appendChild(moreBtn);
    moreWrap.appendChild(menu);
    cf.appendChild(moreWrap);
    c.appendChild(cf);
    return c;
}
/** 自动检测更新(静默:失败无反馈;成功且有更新在卡片标记)。插件与预设都检测。 */
async function autoCheckUpdates() {
    if (S.updateChecking)
        return;
    const targets = S.plugins.filter((p) => p.repo);
    const presetTargets = S.presets.filter((p) => p.source);
    if (!targets.length && !presetTargets.length)
        return;
    S.updateChecking = true;
    await Promise.all([
        ...targets.map(async (p) => {
            try {
                const d = await api('/check-update', { method: 'POST', body: JSON.stringify({ pkg: p.pkg }) });
                if (d.ok && d.checkable)
                    S.updates[p.pkg] = { hasUpdate: !!d.hasUpdate, current: d.current, latest: d.latest };
            }
            catch { /* 静默 */ }
        }),
        ...presetTargets.map(async (p) => {
            try {
                const d = await api('/preset-check-update', { method: 'POST', body: JSON.stringify({ id: p.id }) });
                if (d.ok && d.checkable)
                    S.presetUpdates[p.id] = { hasUpdate: !!d.hasUpdate, current: d.current, latest: d.latest };
            }
            catch { /* 静默 */ }
        }),
    ]);
    S.updateChecking = false;
    // 就地更新卡片标记(不整体重渲染,避免闪烁)
    document.querySelectorAll('.dpm-updateflag').forEach((n) => n.remove());
    document.querySelectorAll('.dpm-cver').forEach((n) => {
        const key = n.dataset.pkg ?? n.dataset.preset;
        const u = key ? (S.updates[key] ?? S.presetUpdates[key]) : undefined;
        if (u?.hasUpdate) {
            const flag = el('span', 'dpm-updateflag');
            flag.appendChild(el('span', 'dot'));
            flag.appendChild(el('span', '', t('update.badge')));
            n.appendChild(flag);
        }
    });
}
/** 一键更新:遍历 GitHub 来源插件 + 有来源的预设,逐个检测并更新;失败弹窗(确定/AI 安装)。 */
async function runUpdateAll() {
    const pluginTargets = S.plugins.filter((p) => p.repo);
    const presetTargets = S.presets.filter((p) => p.source);
    const targets = [...pluginTargets, ...presetTargets];
    if (!targets.length)
        return toast(t('update.unable', { r: 'no github plugins' }), true);
    let ok = 0, fail = 0, i = 0;
    let firstError = '';
    let firstSpec = '';
    for (const p of targets) {
        i++;
        toast(t('update.allProgress', { n: i, m: targets.length }));
        const isPreset = 'source' in p && !('repo' in p && p.repo);
        try {
            if (isPreset) {
                const d = await api('/preset-check-update', { method: 'POST', body: JSON.stringify({ id: p.id }) });
                if (d.ok && d.checkable && d.hasUpdate) {
                    const r = await api('/preset-update', { method: 'POST', body: JSON.stringify({ id: p.id }) });
                    if (r.ok) {
                        ok++;
                        S.presetUpdates[p.id] = { hasUpdate: false };
                    }
                    else {
                        fail++;
                        if (!firstError) {
                            firstError = r.message || '未知错误';
                            firstSpec = p.id;
                        }
                    }
                }
            }
            else {
                const d = await api('/check-update', { method: 'POST', body: JSON.stringify({ pkg: p.pkg }) });
                if (d.ok && d.checkable && d.hasUpdate) {
                    const r = await api('/update', { method: 'POST', body: JSON.stringify({ pkg: p.pkg }) });
                    if (r.ok) {
                        ok++;
                        S.updates[p.pkg] = { hasUpdate: false };
                    }
                    else {
                        fail++;
                        if (!firstError) {
                            firstError = r.message || '未知错误';
                            firstSpec = p.pkg;
                        }
                    }
                }
            }
        }
        catch (e) {
            fail++;
            if (!firstError) {
                firstError = String(e?.message ?? e);
                firstSpec = String(p.pkg ?? p.id);
            }
        }
    }
    toast(t('update.allFail', { ok, fail }));
    loadInstalled();
    // 失败:弹窗显示原因,提供"确定/继续"或"AI 安装"
    if (firstError) {
        const doAiInstall = await openConfirm(t('update.failDialog', { m: firstError }), t('aiInstall.btn'), t('dialog.ok'));
        if (doAiInstall)
            void runAiInstall(firstSpec, firstError);
    }
}
/** AI 安装:AI 分析失败原因并重试安装,成功/失败均弹窗反馈。 */
async function runAiInstall(spec, error) {
    if (!needModel())
        return;
    showTranslateLoading(t('aiInstall.busy'));
    let d;
    try {
        d = await api('/ai-install', { method: 'POST', body: JSON.stringify({ model: S.selectedModel, provider: S.selectedProvider || undefined, spec, error }) });
    }
    finally {
        hideTranslateLoading();
    }
    if (d.ok) {
        openResult(t('aiInstall.ok'), false);
        loadInstalled();
    }
    else {
        // AI 写出的失败原因弹窗(仅确定)
        const reason = d.aiReason || d.message || '';
        openResult(t('aiInstall.fail') + '\n' + reason, true);
    }
}
async function runClassify() {
    if (!needModel())
        return;
    const un = S.plugins.filter((p) => !(S.state.categories && S.state.categories[p.pkg]));
    toast(t('classify.start', { n: un.length }));
    const d = await api('/classify', { method: 'POST', body: JSON.stringify({ model: S.selectedModel, provider: S.selectedProvider || undefined, plugins: S.plugins }) });
    if (d.ok) {
        S.state.categories = d.categories;
        for (const p of S.plugins)
            p.category = d.categories[p.pkg] || t('cat.all');
        renderOverview();
        toast(t('classify.done'));
    }
    else
        toast(t('classify.fail', { m: d.message || '' }), true);
}
async function summarizeOne(p, descEl) {
    if (!needModel())
        return;
    descEl.classList.add('skel');
    descEl.textContent = '';
    descEl.appendChild(el('div', 'aitag', t('summarize.aiGen')));
    const lang = uiLangName();
    const d = await api('/summarize', { method: 'POST', body: JSON.stringify({ pkg: p.pkg, text: p.pkg, language: lang, model: S.selectedModel, provider: S.selectedProvider || undefined }) });
    descEl.classList.remove('skel');
    descEl.textContent = '';
    if (d.ok) {
        // 校验:AI 异常输出(如翻译请求误读)不显示也不缓存
        const safe = sanitizeTranslation(d.description, p.pkg);
        if (!safe)
            return toast(t('summarize.fail', { m: 'AI 输出异常,请重试' }), true);
        p.description = safe;
        p.synced = true;
        const cache = loadDescCache();
        cache[descCacheKey(p.pkg)] = safe;
        saveDescCache(cache);
        const ai = icon('<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 1l1.7 4 4.3 1.7-4.3 1.7L8 12.3 6.3 8.4 2 6.7 6.3 5z"/></svg>', 'aitag');
        ai.appendChild(el('span', '', t('summarize.ai') + (d.cached ? ' · ' + t('summarize.aiCached').split('· ')[1] : '')));
        descEl.appendChild(ai);
        descEl.appendChild(el('div', '', safe));
    }
    else
        toast(t('summarize.fail', { m: d.message || '' }), true);
}
async function runSummarizeAll() {
    if (!needModel())
        return;
    toast(t('summarize.start'));
    const targets = S.plugins.filter((p) => !p.synced);
    const lang = uiLangName();
    for (const p of targets) {
        const d = await api('/summarize', { method: 'POST', body: JSON.stringify({ pkg: p.pkg, text: p.pkg, language: lang, model: S.selectedModel, provider: S.selectedProvider || undefined }) });
        if (d.ok) {
            p.description = d.description;
            p.synced = true;
        }
    }
    renderOverview();
    toast(t('summarize.done'));
}
async function fixPlugin(p) {
    if (!needModel())
        return;
    if (!confirm(t('fix.confirm', { p: p.pkg })))
        return;
    const d = await api('/fix', { method: 'POST', body: JSON.stringify({ pkg: p.pkg, model: S.selectedModel }) });
    if (d.ok && d.fixable)
        toast(t('fix.pass', { m: d.message }));
    else
        toast((d.fixable === false ? t('fix.fail') : t('fix.result')) + (d.reason || d.message || ''), true);
}
function presetCard(pr) {
    const c = el("div", "dpm-card preset-card" + (pr.enabled === false ? " dis" : ""));
    const ct = el("div", "dpm-ct");
    ct.appendChild(el("div", "dpm-cicon", "P"));
    const ci = el("div", "dpm-ci");
    const cn = el("div", "dpm-cn");
    const nm = el("span", "dpm-cn-name", pr.name);
    nm.title = pr.name;
    cn.appendChild(nm);
    cn.appendChild(el("span", "dpm-badge cat", t("preset.cat")));
    ci.appendChild(cn);
    ci.appendChild(el("div", "dpm-cpkg", pr.id));
    const verEl = el("div", "dpm-cver" + (pr.source ? " gh" : ""), "");
    verEl.dataset.preset = pr.id;
    if (pr.source) {
        const gh = document.createElement("span");
        gh.className = "dpm-ghicon";
        gh.innerHTML = "<svg viewBox=\"0 0 16 16\" width=\"11\" height=\"11\" fill=\"currentColor\"><path d=\"M8 0c4.42 0 8 3.58 8 8 0 3.54-2.29 6.53-5.47 7.59.4-.07.55-.17.55-.38v-1.37c0-.94-.38-1.66-.86-1.95.17-.04.43-.13.6-.24.62-.4 1.19-1.02 1.19-2.35 0-.65-.24-1.21-.64-1.63.06-.16.28-.79-.06-1.65-.51-.17-1.68.63-1.68.63-.49-.13-1.01-.2-1.53-.2-.52 0-1.04.07-1.53.2 0 0-1.17-.8-1.68-.63-.34.86-.12 1.49-.06 1.65-.4.42-.64.98-.64 1.63 0 1.33.57 1.95 1.19 2.35.17.11.43.2.6.24-.48.29-.86.98-.86 1.95v1.37c0 .21.15.31.55.38A8.01 8.01 0 0 1 0 8c0-4.42 3.58-8 8-8z\"/></svg>";
        verEl.appendChild(gh);
    }
    verEl.appendChild(document.createTextNode(" " + (pr.source ? pr.source : pr.files.length + " " + t("preset.files"))));
    if (S.presetUpdates[pr.id]?.hasUpdate) {
        const flag = el("span", "dpm-updateflag");
        flag.appendChild(el("span", "dot"));
        flag.appendChild(el("span", "", t("update.badge")));
        verEl.appendChild(flag);
    }
    ci.appendChild(verEl);
    ct.appendChild(ci);
    const chr = el("div", "dpm-cht");
    const sw = el("div", "dpm-sw" + (pr.enabled !== false ? " on" : ""));
    sw.title = t("preset.toggle");
    sw.addEventListener("click", async () => {
        sw.classList.toggle("on");
        const d = await api("/preset-toggle", {
            method: "POST",
            body: JSON.stringify({
                id: pr.id,
                enabled: pr.enabled === false
            })
        });
        if (d.ok)
            toast(d.message || "OK");
        else
            toast(t("preset.toggleFail", { m: d.message || "" }), true);
        loadInstalled();
    });
    chr.appendChild(sw);
    ct.appendChild(chr);
    c.appendChild(ct);
    const desc = el("div", "dpm-desc");
    const shownDesc = pr.aiDesc || pr.description;
    if (shownDesc) {
        const ai = icon("<svg viewBox=\"0 0 16 16\" fill=\"currentColor\"><path d=\"M8 1l1.7 4 4.3 1.7-4.3 1.7L8 12.3 6.3 8.4 2 6.7 6.3 5z\"/></svg>", "aitag");
        ai.appendChild(el("span", "", t("summarize.ai") + (pr.aiDesc ? " · " + (pr.synced ? t("summarize.synced") : t("summarize.gen")) : "")));
        desc.appendChild(ai);
        desc.appendChild(el("div", "", shownDesc));
    }
    else
        desc.appendChild(el("div", "dpm-desc-hint", t("summarize.hint")));
    c.appendChild(desc);
    const cf = el("div", "dpm-cfoot");
    const moreWrap = el("div", "dpm-morewrap");
    const moreBtn = el("button", "dpm-btn ghost sm", t("more.btn"));
    const menu = el("div", "dpm-moremenu");
    const mkItem = (label, fn) => {
        const it = el("button", "dpm-moreitem", label);
        it.addEventListener("click", () => {
            moreWrap.classList.remove("open");
            fn();
        });
        return it;
    };
    menu.appendChild(mkItem(t("share.genBtn"), async () => {
        const d = await api("/preset-files", {
            method: "POST",
            body: JSON.stringify({ id: pr.id })
        });
        if (!d.ok || !d.files?.length)
            return toast(t("share.invalid"), true);
        openShareLink(encodeShare([{
                type: "preset",
                name: pr.name,
                id: pr.id,
                files: d.files
            }]));
    }));
    menu.appendChild(mkItem(t("summarize.one"), () => summarizePreset(pr, desc)));
    if (pr.source) {
        menu.appendChild(mkItem(t("update.check"), async () => {
            const d = await api("/preset-check-update", {
                method: "POST",
                body: JSON.stringify({ id: pr.id })
            });
            if (!d.ok)
                return toast(t("update.fail", { m: d.message || "" }), true);
            if (!d.checkable)
                return toast(t("update.unable", { r: d.reason || "" }), true);
            if (!d.hasUpdate)
                return toast(t("update.latest", { v: d.current || "HEAD" }));
            if (!await openConfirm(t("preset.updateConfirm", {
                p: pr.name,
                c: d.current || "",
                l: d.latest || ""
            }), t("dialog.ok"), t("dialog.cancel")))
                return;
            const r = await api("/preset-update", {
                method: "POST",
                body: JSON.stringify({ id: pr.id })
            });
            if (r.ok)
                toast(r.message || "OK");
            else
                toast(t("update.fail", { m: r.message || "" }), true);
            loadInstalled();
        }));
        menu.appendChild(mkItem(t("version.pick"), () => openPresetVersions(pr)));
        menu.appendChild(mkItem(t("preset.source"), () => window.open("https://github.com/" + pr.source, "_blank")));
    }
    moreBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        moreWrap.classList.toggle("open");
    });
    moreWrap.appendChild(moreBtn);
    moreWrap.appendChild(menu);
    cf.appendChild(moreWrap);
    c.appendChild(cf);
    return c;
}
function openVersionPicker(p) {
    const old = document.getElementById("dpm-verroot");
    if (old)
        old.remove();
    const root = el("div", "dpm-verroot");
    root.id = "dpm-verroot";
    const mask = el("div", "dpm-vermask");
    mask.addEventListener("click", () => root.remove());
    root.appendChild(mask);
    const panel = el("div", "dpm-verpanel");
    const head = el("div", "dpm-verhead");
    head.appendChild(el("div", "t", t("version.title") + " · " + (p.pkg.split("/").pop() || p.pkg)));
    const x = el("button", "x", "✕");
    x.addEventListener("click", () => root.remove());
    head.appendChild(x);
    panel.appendChild(head);
    const body = el("div", "dpm-verbody");
    panel.appendChild(body);
    const foot = el("div", "dpm-verfoot");
    const cancel = el("button", "dpm-btn ghost", t("version.cancel"));
    cancel.addEventListener("click", () => root.remove());
    foot.appendChild(cancel);
    const confirmBtn = el("button", "dpm-btn primary", t("version.confirm"));
    confirmBtn.disabled = true;
    confirmBtn.style.opacity = ".5";
    foot.appendChild(confirmBtn);
    panel.appendChild(foot);
    root.appendChild(panel);
    document.body.appendChild(root);
    const loading = el("div", "dpm-verloading");
    loading.appendChild(el("div", "spin"));
    loading.appendChild(el("div", "", t("version.loading")));
    body.appendChild(loading);
    let selected = null;
    const setSelected = (tag) => {
        selected = tag;
        body.querySelectorAll(".dpm-veritem").forEach((n) => n.classList.toggle("sel", n.dataset.tag === tag));
        confirmBtn.disabled = false;
        confirmBtn.style.opacity = "1";
    };
    confirmBtn.addEventListener("click", async () => {
        if (!selected)
            return;
        if (!window.confirm(t("version.confirmPick", {
            p: p.pkg,
            v: selected
        })))
            return;
        confirmBtn.disabled = true;
        confirmBtn.textContent = t("update.updating");
        const r = await api("/update", {
            method: "POST",
            body: JSON.stringify({
                pkg: p.pkg,
                tag: selected
            })
        });
        root.remove();
        if (r.ok)
            toast(t("update.done", { p: p.pkg }));
        else
            toast(t("update.fail", { m: r.message || "" }), true);
        loadInstalled();
    });
    (async () => {
        const d = await api("/versions", {
            method: "POST",
            body: JSON.stringify({ pkg: p.pkg })
        });
        body.textContent = "";
        if (!d.ok || !d.listable) {
            body.appendChild(el("div", "dpm-vernone", t("version.none") + (d?.reason ? "（" + d.reason + "）" : "")));
            return;
        }
        const current = d.current ?? "";
        const first = d.versions?.[0] ?? "";
        for (const tag of d.versions ?? []) {
            const it = el("div", "dpm-veritem" + (tag === current ? " sel" : ""));
            it.dataset.tag = tag;
            const name = el("div", "vn", tag);
            it.appendChild(name);
            const badges = el("div", "");
            if (tag === current)
                badges.appendChild(el("span", "vb cur", t("version.current")));
            if (tag === first && tag !== current)
                badges.appendChild(el("span", "vb latest", t("version.latest")));
            it.appendChild(badges);
            it.addEventListener("click", () => setSelected(tag));
            body.appendChild(it);
        }
        if (current && d.versions?.includes(current))
            selected = current;
        else if (first) {
            selected = first;
            body.querySelectorAll(".dpm-veritem")[0]?.classList.add("sel");
        }
        confirmBtn.disabled = !selected;
        confirmBtn.style.opacity = selected ? "1" : ".5";
    })();
}
function openPresetVersions(pr) {
    const old = document.getElementById("dpm-verroot");
    if (old)
        old.remove();
    const root = el("div", "dpm-verroot");
    root.id = "dpm-verroot";
    const mask = el("div", "dpm-vermask");
    mask.addEventListener("click", () => root.remove());
    root.appendChild(mask);
    const panel = el("div", "dpm-verpanel");
    const head = el("div", "dpm-verhead");
    head.appendChild(el("div", "t", t("version.title") + " · " + pr.name));
    const x = el("button", "x", "✕");
    x.addEventListener("click", () => root.remove());
    head.appendChild(x);
    panel.appendChild(head);
    const body = el("div", "dpm-verbody");
    panel.appendChild(body);
    const foot = el("div", "dpm-verfoot");
    const cancel = el("button", "dpm-btn ghost", t("version.cancel"));
    cancel.addEventListener("click", () => root.remove());
    foot.appendChild(cancel);
    const confirmBtn = el("button", "dpm-btn primary", t("version.confirm"));
    confirmBtn.disabled = true;
    confirmBtn.style.opacity = ".5";
    foot.appendChild(confirmBtn);
    panel.appendChild(foot);
    root.appendChild(panel);
    document.body.appendChild(root);
    const loading = el("div", "dpm-verloading");
    loading.appendChild(el("div", "spin"));
    loading.appendChild(el("div", "", t("version.loading")));
    body.appendChild(loading);
    let selected = null;
    confirmBtn.addEventListener("click", async () => {
        if (!selected)
            return;
        if (!await openConfirm(t("version.confirmPick", {
            p: pr.name,
            v: selected
        }), t("dialog.ok"), t("dialog.cancel")))
            return;
        confirmBtn.disabled = true;
        confirmBtn.textContent = t("update.updating");
        const r = await api("/preset-update", {
            method: "POST",
            body: JSON.stringify({
                id: pr.id,
                tag: selected
            })
        });
        root.remove();
        if (r.ok)
            toast(r.message || "OK");
        else
            toast(t("update.fail", { m: r.message || "" }), true);
        loadInstalled();
    });
    (async () => {
        const d = await api("/preset-versions", {
            method: "POST",
            body: JSON.stringify({ id: pr.id })
        });
        body.textContent = "";
        if (!d.ok || !d.listable) {
            body.appendChild(el("div", "dpm-vernone", t("version.none") + (d?.reason ? "（" + d.reason + "）" : "")));
            return;
        }
        const current = d.current ?? "";
        for (const tag of d.versions ?? []) {
            const it = el("div", "dpm-veritem" + (tag === current ? " sel" : ""));
            it.dataset.tag = tag;
            it.appendChild(el("div", "vn", tag));
            const badges = el("div", "");
            if (tag === current)
                badges.appendChild(el("span", "vb cur", t("version.current")));
            it.appendChild(badges);
            it.addEventListener("click", () => {
                selected = tag;
                body.querySelectorAll(".dpm-veritem").forEach((n) => n.classList.toggle("sel", n.dataset.tag === tag));
                confirmBtn.disabled = false;
                confirmBtn.style.opacity = "1";
            });
            body.appendChild(it);
        }
    })();
}
async function summarizePreset(pr, descEl) {
    if (!needModel())
        return;
    descEl.classList.add("skel");
    descEl.textContent = "";
    descEl.appendChild(el("div", "aitag", t("summarize.aiGen")));
    const lang = uiLangName();
    const d = await api("/summarize", {
        method: "POST",
        body: JSON.stringify({
            pkg: "preset:" + pr.id,
            text: "预设 " + pr.name + ": " + pr.description,
            language: lang,
            model: S.selectedModel,
            provider: S.selectedProvider || void 0
        })
    });
    descEl.classList.remove("skel");
    descEl.textContent = "";
    if (d.ok) {
        const safe = sanitizeTranslation(d.description, pr.name);
        if (!safe)
            return toast(t("summarize.fail", { m: "AI 输出异常,请重试" }), true);
        pr.aiDesc = safe;
        pr.synced = true;
        const cache = loadDescCache();
        cache[descCacheKey("preset:" + pr.id)] = safe;
        saveDescCache(cache);
        const ai = icon("<svg viewBox=\"0 0 16 16\" fill=\"currentColor\"><path d=\"M8 1l1.7 4 4.3 1.7-4.3 1.7L8 12.3 6.3 8.4 2 6.7 6.3 5z\"/></svg>", "aitag");
        ai.appendChild(el("span", "", t("summarize.ai")));
        descEl.appendChild(ai);
        descEl.appendChild(el("div", "", safe));
    }
    else
        toast(t("summarize.fail", { m: d.message || "" }), true);
}
function encodeShare(plugins) {
    const json = JSON.stringify({
        v: 1,
        plugins
    });
    return "dshpm://v1/" + btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function decodeShare(text) {
    const m = /^dshpm:\/\/v1\/([A-Za-z0-9\-_]+)$/.exec(String(text).trim());
    if (!m)
        return null;
    try {
        const b64 = m[1].replace(/-/g, "+").replace(/_/g, "/");
        const json = decodeURIComponent(escape(atob(b64)));
        const data = JSON.parse(json);
        if (data.v !== 1 || !Array.isArray(data.plugins))
            return null;
        const out = [];
        for (const raw of data.plugins) {
            if (!raw || typeof raw !== "object")
                continue;
            const type = raw.type === "preset" ? "preset" : "plugin";
            if (type === "preset") {
                if (Array.isArray(raw.files) && raw.files.length && typeof raw.name === "string")
                    out.push({
                        type,
                        name: raw.name,
                        id: typeof raw.id === "string" ? raw.id : raw.name,
                        files: raw.files
                    });
            }
            else if (typeof raw.repo === "string" && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(raw.repo))
                out.push({
                    type,
                    name: typeof raw.name === "string" ? raw.name : raw.repo,
                    repo: raw.repo,
                    version: typeof raw.version === "string" ? raw.version : void 0
                });
        }
        return out.length ? out : null;
    }
    catch {
        return null;
    }
}
function openSharePanel() {
    const old = document.getElementById("dpm-shroot");
    if (old)
        old.remove();
    const root = el("div", "dpm-shroot");
    root.id = "dpm-shroot";
    const mask = el("div", "dpm-shmask");
    mask.addEventListener("click", () => root.remove());
    root.appendChild(mask);
    const panel = el("div", "dpm-shpanel");
    const head = el("div", "dpm-shhead");
    head.appendChild(el("div", "t", t("share.title")));
    const x = el("button", "x", "✕");
    x.addEventListener("click", () => root.remove());
    head.appendChild(x);
    panel.appendChild(head);
    const modes = el("div", "dpm-shmodes");
    const mkMode = (key, svg, label) => {
        const m = el("div", "dpm-shmode" + (mode === key ? " on" : ""));
        m.dataset.mode = key;
        m.innerHTML = svg + "<span>" + label + "</span>";
        m.addEventListener("click", () => {
            mode = key;
            renderBody();
        });
        return m;
    };
    let mode = "paste";
    modes.appendChild(mkMode("paste", "<svg viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M3 3h7v2H5v8h8V7h2v7a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3z\" stroke=\"currentColor\" stroke-width=\"1.3\"/><path d=\"M12 1h3v3h-1V3h-2V1z\" fill=\"currentColor\"/></svg>", t("share.paste")));
    modes.appendChild(mkMode("share", "<svg viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M6 3a2 2 0 0 1 2-2h6a1 1 0 0 1 1 1v8a2 2 0 0 1-2 2H9a1 1 0 0 1-1-1V7a1 1 0 0 0-1-1H3a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2h2z\" fill=\"currentColor\"/><path d=\"M3 6h7v2H8v5H3V6z\" stroke=\"currentColor\" stroke-width=\"1.2\"/></svg>", t("share.share")));
    panel.appendChild(modes);
    const body = el("div", "dpm-shbody");
    panel.appendChild(body);
    const foot = el("div", "dpm-shfoot");
    panel.appendChild(foot);
    root.appendChild(panel);
    document.body.appendChild(root);
    let pasted = [];
    let pasteSelected = /* @__PURE__ */ new Set();
    let installing = false;
    let stopped = false;
    function renderBody() {
        modes.querySelectorAll(".dpm-shmode").forEach((m) => m.classList.toggle("on", m.dataset.mode === mode));
        body.textContent = "";
        foot.textContent = "";
        if (mode === "paste")
            renderPaste();
        else
            renderShare();
    }
    function renderPaste() {
        body.textContent = "";
        foot.textContent = "";
        const inputRow = el("div", "dpm-shinputrow");
        const inpWrap = el("div", "dpm-shinput");
        const inp = document.createElement("input");
        inp.placeholder = t("share.inputPh");
        inpWrap.appendChild(inp);
        inputRow.appendChild(inpWrap);
        const extract = el("button", "dpm-btn primary", t("share.extract"));
        extract.addEventListener("click", async () => {
            const v = inp.value.trim();
            if (!v)
                return toast(t("share.inputPh"), true);
            extract.textContent = t("share.parsing");
            await new Promise((r) => setTimeout(r, 50));
            const list = decodeShare(v);
            extract.textContent = t("share.extract");
            if (!list)
                return toast(t("share.invalid"), true);
            pasted = list.map((p) => ({
                ...p,
                state: "idle",
                installed: p.type === "preset" ? S.presets.some((x) => x.id === p.id) : S.plugins.some((x) => x.repo === p.repo)
            }));
            pasteSelected = new Set(pasted.map((p) => p.type + ":" + (p.repo ?? p.id)));
            renderPaste();
        });
        inputRow.appendChild(extract);
        body.appendChild(inputRow);
        if (!pasted.length)
            return;
        const selRow = el("div", "dpm-row");
        const allBtn = el("button", "dpm-btn ghost sm", pasteSelected.size === pasted.length ? t("share.cancelAll") : t("share.selectAll"));
        allBtn.addEventListener("click", () => {
            pasteSelected = pasteSelected.size === pasted.length ? /* @__PURE__ */ new Set() : new Set(pasted.map((p) => p.type + ":" + (p.repo ?? p.id)));
            renderPaste();
        });
        selRow.appendChild(allBtn);
        body.appendChild(selRow);
        const grid = el("div", "dpm-shgrid");
        for (const p of pasted) {
            const key = p.type + ":" + (p.repo ?? p.id);
            const card = el("div", "dpm-shcard" + (pasteSelected.has(key) ? " sel-green" : ""));
            card.appendChild(el("div", "sn", p.name));
            card.appendChild(el("div", "sp", p.type === "preset" ? t("preset.cat") + " · " + (p.id ?? "") : p.repo ?? ""));
            const st = el("div", "st");
            if (p.type === "preset")
                st.appendChild(el("span", "dpm-shbadge core", t("preset.cat")));
            if (p.installed)
                st.appendChild(el("span", "dpm-shbadge ok", t("share.installedBadge")));
            if (p.state === "running")
                st.appendChild(el("span", "dpm-shbadge run", t("share.installing")));
            else if (p.state === "ok")
                st.appendChild(el("span", "dpm-shbadge ok", t("share.installed")));
            else if (p.state === "fail")
                st.appendChild(el("span", "dpm-shbadge fail", t("share.failed")));
            else if (p.state === "stopped")
                st.appendChild(el("span", "dpm-shbadge fail", t("share.stopped")));
            card.appendChild(st);
            card.addEventListener("click", () => {
                if (p.state !== "running") {
                    pasteSelected.has(key) ? pasteSelected.delete(key) : pasteSelected.add(key);
                    renderPaste();
                }
            });
            grid.appendChild(card);
        }
        body.appendChild(grid);
        if (installing) {
            const status = el("span", "dpm-shgen", "");
            foot.appendChild(status);
            const stopBtn = el("button", "dpm-btn ghost", t("share.stop"));
            stopBtn.addEventListener("click", () => {
                stopped = true;
            });
            foot.appendChild(stopBtn);
            const runText = el("button", "dpm-btn primary", t("share.installing"));
            runText.disabled = true;
            runText.style.opacity = ".5";
            foot.appendChild(runText);
        }
        else {
            const allDone = pasted.every((p) => p.state === "ok" || p.state === "fail" || p.state === "stopped") && pasted.length > 0;
            const stat = el("span", "dpm-shgen", pasted.filter((p) => p.state === "ok").length + "/" + pasted.length + " " + t("share.installed"));
            foot.appendChild(stat);
            const stopDone = el("button", "dpm-btn ghost dpm-shbig", allDone ? t("share.done") : t("share.stop"));
            if (allDone)
                stopDone.addEventListener("click", () => root.remove());
            else
                stopDone.addEventListener("click", () => {
                    stopped = true;
                    pasted.forEach((p) => {
                        if (p.state === "running")
                            p.state = "stopped";
                    });
                    installing = false;
                    renderPaste();
                });
            foot.appendChild(stopDone);
            const installBtn = el("button", "dpm-btn primary dpm-shbig", allDone ? t("share.reinstall") : t("share.install"));
            installBtn.addEventListener("click", async () => {
                const targets = pasted.filter((p) => pasteSelected.has(p.type + ":" + (p.repo ?? p.id)) && p.state !== "ok");
                if (!targets.length)
                    return toast(t("share.empty"), true);
                if (targets.some((p) => p.installed) && !await openConfirm(t("share.installedWarn"), t("share.overwrite"), t("share.reselect")))
                    return;
                installing = true;
                stopped = false;
                renderPaste();
                for (const p of targets) {
                    if (stopped) {
                        p.state = "stopped";
                        continue;
                    }
                    p.state = "running";
                    body.querySelectorAll(".dpm-shcard").forEach((c) => {
                        const sp = c.querySelector(".sp");
                        if (sp && sp.textContent?.endsWith(p.repo ?? p.id ?? "")) {
                            const st = c.querySelector(".st");
                            if (st) {
                                st.textContent = "";
                                st.appendChild(el("span", "dpm-shbadge run", t("share.installing")));
                            }
                        }
                    });
                    let d;
                    if (p.type === "preset")
                        d = await api("/install-preset", {
                            method: "POST",
                            body: JSON.stringify({
                                name: p.id ?? p.name,
                                files: p.files
                            })
                        });
                    else
                        d = await api("/install-github", {
                            method: "POST",
                            body: JSON.stringify({ repo: p.repo })
                        });
                    if (stopped)
                        p.state = "stopped";
                    else
                        p.state = d.ok ? "ok" : "fail";
                    renderPaste();
                }
                installing = false;
                renderPaste();
                loadInstalled();
            });
            foot.appendChild(installBtn);
        }
    }
    function renderShare() {
        body.textContent = "";
        foot.textContent = "";
        const list = [...S.plugins.filter((p) => p.repo).map((p) => ({
                type: "plugin",
                pkg: p.pkg,
                name: p.pkg.split("/").pop() || p.pkg,
                repo: p.repo,
                version: p.version,
                core: p.pkg.startsWith("@deepseek-ai/")
            })), ...S.presets.map((p) => ({
                type: "preset",
                pkg: p.id,
                name: p.name,
                id: p.id,
                core: false
            }))];
        if (!list.length) {
            body.appendChild(el("div", "dpm-vernone", t("share.empty")));
            return;
        }
        const selRow = el("div", "dpm-row");
        const nonCore = list.filter((p) => !p.core);
        const allBtn = el("button", "dpm-btn ghost sm", shareSelected.size === nonCore.length ? t("share.cancelAll") : t("share.selectAll"));
        allBtn.addEventListener("click", () => {
            if (shareSelected.size === nonCore.length)
                shareSelected = /* @__PURE__ */ new Set();
            else
                shareSelected = new Set(nonCore.map((p) => p.type + ":" + (p.repo ?? p.id)));
            renderShare();
        });
        selRow.appendChild(allBtn);
        body.appendChild(selRow);
        const grid = el("div", "dpm-shgrid");
        for (const p of list) {
            const key = p.type + ":" + (p.repo ?? p.id);
            const card = el("div", "dpm-shcard" + (shareSelected.has(key) ? " sel-blue" : ""));
            card.appendChild(el("div", "sn", p.name));
            card.appendChild(el("div", "sp", p.type === "preset" ? t("preset.cat") + " · " + (p.id ?? "") : p.repo ?? ""));
            const st = el("div", "st");
            if (p.type === "preset")
                st.appendChild(el("span", "dpm-shbadge core", t("preset.cat")));
            if (p.core)
                st.appendChild(el("span", "dpm-shbadge core", t("share.official")));
            if (p.type === "plugin" && p.version)
                st.appendChild(el("span", "dpm-shbadge cur", "v" + p.version));
            card.appendChild(st);
            card.addEventListener("click", () => {
                if (p.core && !shareSelected.has(key)) {
                    if (!window.confirm(t("share.officialWarn")))
                        return;
                }
                shareSelected.has(key) ? shareSelected.delete(key) : shareSelected.add(key);
                renderShare();
            });
            grid.appendChild(card);
        }
        body.appendChild(grid);
        const shareBtn = el("button", "dpm-btn primary dpm-shbig", t("share.genBtn"));
        shareBtn.addEventListener("click", async () => {
            const chosen = list.filter((p) => shareSelected.has(p.type + ":" + (p.repo ?? p.id)));
            if (!chosen.length)
                return toast(t("share.empty"), true);
            shareBtn.textContent = t("share.parsing");
            const payload = [];
            for (const p of chosen)
                if (p.type === "preset") {
                    const d = await api("/preset-files", {
                        method: "POST",
                        body: JSON.stringify({ id: p.id })
                    });
                    if (d.ok && d.files?.length)
                        payload.push({
                            type: "preset",
                            name: p.name,
                            id: p.id,
                            files: d.files
                        });
                }
                else
                    payload.push({
                        type: "plugin",
                        name: p.name,
                        repo: p.repo,
                        version: p.version
                    });
            shareBtn.textContent = t("share.genBtn");
            if (!payload.length)
                return toast(t("share.empty"), true);
            openShareLink(encodeShare(payload));
        });
        foot.appendChild(shareBtn);
    }
    let shareSelected = /* @__PURE__ */ new Set();
    renderBody();
}
function openShareLink(code) {
    const old = document.getElementById("dpm-linkroot");
    if (old)
        old.remove();
    const root = el("div", "dpm-linkroot");
    root.id = "dpm-linkroot";
    const mask = el("div", "dpm-linkmask");
    mask.addEventListener("click", () => root.remove());
    root.appendChild(mask);
    const panel = el("div", "dpm-linkpanel");
    const head = el("div", "dpm-linkhead");
    head.appendChild(el("div", "t", t("share.linkTitle")));
    const x = el("button", "x", "✕");
    x.addEventListener("click", () => root.remove());
    head.appendChild(x);
    panel.appendChild(head);
    const body = el("div", "dpm-linkbody");
    const text = el("div", "dpm-linktext", code);
    text.title = code;
    text.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(code);
            toast(t("share.copied"));
        }
        catch { }
    });
    body.appendChild(text);
    const copyBtn = el("button", "dpm-btn green solid", t("share.copyGreen"));
    copyBtn.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(code);
            toast(t("share.copied"));
        }
        catch {
            toast(code);
        }
    });
    body.appendChild(copyBtn);
    panel.appendChild(body);
    root.appendChild(panel);
    document.body.appendChild(root);
}
const CAT_PALETTE = {
    ai: "#7c5cff",
    tool: "#0e9f6e",
    network: "#2563eb",
    search: "#0e9f6e",
    data: "#d97706",
    agent: "#8e23ce",
    model: "#0e7490",
    chat: "#dc2626",
    code: "#0284c7",
    vision: "#a21caf",
    audio: "#be123c",
    official: "#2563eb",
    other: "#64748b"
};
const CAT_EN = {
    "AI": "AI",
    "Tool": "Tool",
    "Network": "Network",
    "Search": "Search",
    "Data": "Data",
    "Agent": "Agent",
    "Model": "Model",
    "Chat": "Chat",
    "Code": "Code",
    "Vision": "Vision",
    "Audio": "Audio",
    "Official": "Official",
    "Other": "Other"
};
function colorOf(cat) {
    if (CAT_PALETTE[cat])
        return CAT_PALETTE[cat];
    let h = 0;
    for (const ch of cat)
        h = h * 31 + ch.codePointAt(0) >>> 0;
    return `hsl(${h % 360},65%,60%)`;
}
function isChineseUI() {
    if (S.lang === "zh")
        return true;
    if (S.lang === "en" || S.lang.startsWith("other:"))
        return false;
    try {
        return (navigator.language || "zh").toLowerCase().startsWith("zh");
    }
    catch {
        return true;
    }
}
function catLabel(cat) {
    if (isChineseUI())
        return cat;
    if (S.lang === "en")
        return CAT_EN[cat] ?? S.catDict[cat] ?? cat;
    return S.catDict[cat] ?? CAT_EN[cat] ?? cat;
}
async function translateCategories() {
    if (isChineseUI())
        return;
    if (!needModel())
        return;
    const lang = uiLangName();
    const cats = /* @__PURE__ */ new Set();
    for (const p of S.plugins)
        if (p.category)
            cats.add(p.category);
    const need = [...cats].filter((c) => !CAT_EN[c] && !S.catDict[c]);
    if (!need.length)
        return;
    const jobs = need.map(async (c) => {
        const d = await api("/translate", {
            method: "POST",
            body: JSON.stringify({
                model: S.selectedModel,
                provider: S.selectedProvider || void 0,
                targetLang: lang,
                text: c
            })
        });
        if (d.ok && d.translated)
            S.catDict[c] = String(d.translated);
    });
    await Promise.all(jobs);
    renderOverview();
}
function renderMarketGrid() {
    const grid = document.getElementById("dpm-mgrid");
    const sentinel = document.getElementById("dpm-sentinel");
    if (!grid || !sentinel)
        return;
    Array.from(sentinel.parentNode.children).forEach((n) => {
        if (n.classList && n.classList.contains("dpm-loading"))
            n.remove();
    });
    grid.textContent = "";
    const st = S.market;
    for (const it of st.items)
        grid.appendChild(marketCard(it));
    const lb = document.getElementById("dpm-mtotal");
    if (lb)
        lb.textContent = t("market.total", { n: st.total });
    if (st.end && !st.items.length)
        sentinel.before(el("div", "dpm-loading", t("market.notFound")));
    else if (st.loading) {
        const loading = el("div", "dpm-loading");
        const sp = document.createElement("span");
        sp.className = "dpm-spin";
        loading.appendChild(sp);
        loading.appendChild(document.createTextNode(t("market.loadingMore")));
        sentinel.before(loading);
    }
    else if (!st.end)
        sentinel.before(el("div", "dpm-loading", t("market.downMore")));
}
function renderMarketUI() {
    if (S.view === "market")
        renderMarketView();
}
function openManager() {
    const root = document.getElementById("dpm-root");
    if (root) {
        root.style.display = "";
        return;
    }
    const r = el("div", "dpm-root");
    r.id = "dpm-root";
    document.head.appendChild(el("style", "", CSS));
    const mask = el("div", "dpm-mask");
    mask.addEventListener("click", () => {
        r.style.display = "none";
    });
    r.appendChild(mask);
    const panel = el("div", "dpm-panel");
    const nav = el("div", "dpm-nav");
    nav.appendChild(el("div", "dpm-navtitle", t("manager.title")));
    const navList = el("div", "dpm-navlist");
    const mkNav = (view, svg, label) => {
        const n = el("button", "dpm-navcell" + (S.view === view ? " on" : ""));
        n.dataset.view = view;
        n.innerHTML = svg + "<span>" + label + "</span>";
        n.addEventListener("click", () => {
            S.view = view;
            navList.querySelectorAll(".dpm-navcell").forEach((x) => x.classList.remove("on"));
            n.classList.add("on");
            switchView();
        });
        return n;
    };
    navList.appendChild(mkNav("overview", "<svg viewBox=\"0 0 16 16\" width=\"15\" height=\"15\" fill=\"none\"><path d=\"M3 3h10v4H3zM3 9h10v4H3z\" stroke=\"currentColor\" stroke-width=\"1.3\"/></svg>", t("overview.title")));
    navList.appendChild(mkNav("market", "<svg viewBox=\"0 0 16 16\" width=\"15\" height=\"15\" fill=\"currentColor\"><path d=\"M8 0c4.42 0 8 3.58 8 8 0 3.54-2.29 6.53-5.47 7.59.4-.07.55-.17.55-.38v-1.37c0-.94-.38-1.66-.86-1.95.17-.04.43-.13.6-.24.62-.4 1.19-1.02 1.19-2.35 0-.65-.24-1.21-.64-1.63.06-.16.28-.79-.06-1.65-.51-.17-1.68.63-1.68.63-.49-.13-1.01-.2-1.53-.2-.52 0-1.04.07-1.53.2 0 0-1.17-.8-1.68-.63-.34.86-.12 1.49-.06 1.65-.4.42-.64.98-.64 1.63 0 1.33.57 1.95 1.19 2.35.17.11.43.2.6.24-.48.29-.86.98-.86 1.95v1.37c0 .21.15.31.55.38A8.01 8.01 0 0 1 0 8c0-4.42 3.58-8 8-8z\"/></svg>", t("market.btn")));
    nav.appendChild(navList);
    panel.appendChild(nav);
    const close = el("button", "dpm-close", "✕");
    close.title = t("manager.close");
    close.addEventListener("click", () => {
        r.style.display = "none";
    });
    panel.appendChild(close);
    panel.appendChild(nav);
    const main = el("div", "dpm-main");
    main.id = "dpm-main";
    panel.appendChild(main);
    r.appendChild(panel);
    document.body.appendChild(r);
    switchView();
}
function openConfirm(message, okLabel, cancelLabel) {
    return new Promise((resolve) => {
        const old = document.getElementById("dpm-warnroot");
        if (old)
            old.remove();
        const root = el("div", "dpm-warnroot");
        root.id = "dpm-warnroot";
        const mask = el("div", "dpm-warnmask");
        mask.addEventListener("click", () => {
            root.remove();
            resolve(false);
        });
        root.appendChild(mask);
        const panel = el("div", "dpm-warnpanel");
        panel.appendChild(el("div", "dpm-warnbody", message));
        const foot = el("div", "dpm-warnfoot");
        const cancel = el("button", "dpm-btn ghost", cancelLabel);
        cancel.addEventListener("click", () => {
            root.remove();
            resolve(false);
        });
        foot.appendChild(cancel);
        const ok = el("button", "dpm-btn primary", okLabel);
        ok.addEventListener("click", () => {
            root.remove();
            resolve(true);
        });
        foot.appendChild(ok);
        panel.appendChild(foot);
        root.appendChild(panel);
        document.body.appendChild(root);
    });
}
function navHighlight() {
    const list = document.querySelector('.dpm-navlist');
    if (!list)
        return;
    list.querySelectorAll('.dpm-navcell').forEach((x) => x.classList.remove('on'));
    const cells = list.querySelectorAll('.dpm-navcell');
    const target = S.view === 'market' ? 1 : 0;
    if (cells[target])
        cells[target].classList.add('on');
}
/** 按当前 S.view 渲染内容区。 */
function switchView() {
    navHighlight();
    if (S.view === 'market')
        renderMarketView();
    else
        renderOverview();
}
function registerFooterButton(ctx) {
    // 官方 slots API:register(options, Component)
    // 视觉与官方"设置"入口对齐:34px 高、14px 字号、12px 圆角、width calc(100%+8px)、
    // margin 4px -4px、hover 背景高亮;图标用本插件方块图标,颜色/亮度/清晰度与设置同步
    // (label-primary 色 + 1.7 描边,与官方填充图标视觉亮度一致)
    const EntryButton = (props) => React.createElement('button', {
        onClick: () => openManager(),
        onMouseEnter: (e) => { e.currentTarget.style.background = 'var(--dsw-alias-interactive-bg-hover)'; },
        onMouseLeave: (e) => { e.currentTarget.style.background = 'transparent'; },
        style: {
            flex: 'none', display: 'flex', alignItems: 'center', gap: 8,
            width: 'calc(100% + 8px)', height: 34,
            margin: '4px -4px 4px', padding: '6px 2px 6px 10px',
            boxSizing: 'border-box', border: 'none', borderRadius: 12,
            background: 'transparent', cursor: 'pointer', overflow: 'hidden',
            color: 'var(--dsw-alias-label-primary)', fontFamily: 'inherit',
            fontSize: 14, lineHeight: '22px', textAlign: 'left',
        },
    }, React.createElement('svg', { viewBox: '0 0 16 16', width: 17, height: 17, fill: 'none', style: { flex: '0 0 auto' } }, React.createElement('path', { d: 'M2.7 2.7h10.6v4.5H2.7zM2.7 9.1h10.6v4.5H2.7z', stroke: 'currentColor', strokeWidth: 1.5, strokeLinejoin: 'round' })), props.wide ? React.createElement('span', { style: { overflow: 'hidden', whiteSpace: 'nowrap' } }, t('entry.label')) : null);
    ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({ name: 'sidebar.footer.action', id: 'dpm-manager-entry', order: 30, label: t('entry.label') }, EntryButton));
}
/** 在市场视图内渲染浏览/安装 tab。 */
function renderMarketTabs(container) {
    const tabs = el('div', 'dpm-mtabs');
    const mk = (v, label) => {
        const tb = el('div', 'dpm-mtab' + (S.market.tab === v ? ' on' : ''));
        tb.textContent = label;
        tb.addEventListener('click', () => { S.market.tab = v; renderMarketView(); });
        return tb;
    };
    tabs.appendChild(mk('browse', t('market.browse')));
    tabs.appendChild(mk('install', t('market.install')));
    container.appendChild(tabs);
}
/** 在市场视图内渲染浏览内容(工具栏+网格+哨兵)。 */
function renderMarketBrowse(container) {
    const toolbar = el('div', 'dpm-mtoolbar');
    const search = el('div', 'dpm-search' + (S.market.aiSearch ? ' ai' : ''));
    const inp = document.createElement('input');
    inp.placeholder = S.market.aiSearch ? t('market.aiSearchPh') : t('market.searchPh');
    search.appendChild(inp);
    // 放大镜搜索按钮(点击执行搜索)
    const magnifier = el('button', 'dpm-searchgo', '');
    magnifier.title = t('market.searchGo');
    magnifier.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none"><circle cx="7" cy="7" r="4.5" stroke="currentColor" stroke-width="1.5"/><path d="M10.5 10.5L14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
    magnifier.addEventListener('click', () => {
        if (S.market.aiSearch)
            runAiMarketSearch(inp.value);
        else if (inp.value.trim()) {
            S.market.q = inp.value;
            loadMarket(1, true);
        }
    });
    search.appendChild(magnifier);
    toolbar.appendChild(search);
    // 有搜索词(普通或 AI)时显示"返回"按钮:直接关闭面板回到主页
    const hasQuery = !!S.market.q || S.market.aiSearch;
    if (hasQuery) {
        const backBtn = el('button', 'dpm-btn ghost mbar', t('market.back'));
        backBtn.addEventListener('click', () => {
            const root = document.getElementById('dpm-root');
            if (root)
                root.style.display = 'none';
        });
        toolbar.appendChild(backBtn);
    }
    // AI 搜索按钮:未启用为普通样式,启用后蓝色高亮(与搜索框同高)
    const aiSearchBtn = el('button', 'dpm-btn ghost mbar' + (S.market.aiSearch ? ' blue on' : ''), t('market.aiSearch'));
    aiSearchBtn.addEventListener('click', () => {
        S.market.aiSearch = !S.market.aiSearch;
        renderMarketView();
    });
    toolbar.appendChild(aiSearchBtn);
    // AI 介绍按钮:同上;启用后对当前页插件逐个介绍。长按(800ms)弹出清除缓存确认
    const aiIntroBtn = el('button', 'dpm-btn ghost mbar' + (S.market.aiIntro ? ' blue on' : ''), t('market.aiIntro'));
    let pressTimer = 0;
    const clearPress = () => { clearTimeout(pressTimer); };
    aiIntroBtn.addEventListener('pointerdown', () => {
        pressTimer = window.setTimeout(async () => {
            if (!await openConfirm(t('market.aiIntroClear'), t('dialog.ok'), t('dialog.cancel')))
                return;
            try {
                localStorage.removeItem('dpm-intro-cache');
            }
            catch { /* ignore */ }
            for (const it of S.market.items)
                it._aiIntro = undefined;
            toast(t('market.aiIntroCleared'));
            renderMarketGrid();
        }, 800);
    });
    aiIntroBtn.addEventListener('pointerup', clearPress);
    aiIntroBtn.addEventListener('pointerleave', clearPress);
    aiIntroBtn.addEventListener('click', () => {
        clearPress();
        S.market.aiIntro = !S.market.aiIntro;
        if (S.market.aiIntro)
            void introPendingMarketItems();
        renderMarketView();
    });
    toolbar.appendChild(aiIntroBtn);
    // 类型筛选下拉(全部/插件/预设)
    const typeBtn = el('div', 'dpm-sort');
    const typeLabel = el('span', '', t('market.typeAll'));
    const typeArr = el('span', 'arr', '');
    typeBtn.appendChild(typeLabel);
    typeBtn.appendChild(typeArr);
    const typeMenu = el('div', 'dpm-sortmenu');
    const typeOpts = [['', t('market.typeAll')], ['plugin', t('market.typePlugin')], ['preset', t('market.typePreset')]];
    for (const [v, label] of typeOpts) {
        const o = el('button', 'dpm-moreitem' + (S.market.typeFilter === v ? ' sel' : ''), label);
        o.addEventListener('click', () => {
            S.market.typeFilter = v;
            typeBtn.classList.remove('open');
            typeLabel.textContent = label;
            typeMenu.querySelectorAll('.dpm-moreitem').forEach((x) => x.classList.remove('sel'));
            o.classList.add('sel');
            loadMarket(1, true);
        });
        typeMenu.appendChild(o);
    }
    typeBtn.appendChild(typeMenu);
    typeBtn.addEventListener('click', (e) => { e.stopPropagation(); typeBtn.classList.toggle('open'); });
    toolbar.appendChild(typeBtn);
    // 排序:自定义下拉(与"更多"菜单同款风格)
    const sortBtn = el('div', 'dpm-sort');
    const sortLabel = el('span', '', t('market.sort.' + S.market.sort));
    const sortArr = el('span', 'arr', '');
    sortBtn.appendChild(sortLabel);
    sortBtn.appendChild(sortArr);
    const sortMenu = el('div', 'dpm-sortmenu');
    const sortOpts = [['best', t('market.sort.best')], ['stars', t('market.sort.stars')], ['updated', t('market.sort.updated')]];
    for (const [v, label] of sortOpts) {
        const o = el('button', 'dpm-moreitem' + (S.market.sort === v ? ' sel' : ''), label);
        o.addEventListener('click', () => {
            S.market.sort = v;
            sortBtn.classList.remove('open');
            sortLabel.textContent = t('market.sort.' + v);
            sortMenu.querySelectorAll('.dpm-moreitem').forEach((x) => x.classList.remove('sel'));
            o.classList.add('sel');
            loadMarket(1, true);
        });
        sortMenu.appendChild(o);
    }
    sortBtn.appendChild(sortMenu);
    sortBtn.addEventListener('click', (e) => { e.stopPropagation(); sortBtn.classList.toggle('open'); });
    toolbar.appendChild(sortBtn);
    container.appendChild(toolbar);
    const meta = el('div', 'dpm-mmeta');
    const total = el('span', '', '');
    total.id = 'dpm-mtotal';
    total.textContent = t('market.loading');
    meta.appendChild(total);
    meta.appendChild(el('span', '', t('market.scroll')));
    container.appendChild(meta);
    const grid = el('div', 'dpm-mgrid');
    grid.id = 'dpm-mgrid';
    container.appendChild(grid);
    const sentinel = el('div', 'dpm-sentinel');
    sentinel.id = 'dpm-sentinel';
    container.appendChild(sentinel);
    inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            if (S.market.aiSearch)
                runAiMarketSearch(inp.value);
            else {
                S.market.q = inp.value;
                loadMarket(1, true);
            }
        }
    });
    // 普通搜索:防抖 400ms(输入停顿后才搜,避免每敲一个字就请求)
    let debounceTimer = 0;
    inp.addEventListener('input', () => {
        if (S.market.aiSearch)
            return;
        clearTimeout(debounceTimer);
        debounceTimer = window.setTimeout(() => {
            S.market.q = inp.value;
            if (!inp.value) {
                // 清空输入框:恢复默认展示界面
                S.market.sort = 'best';
                S.market.typeFilter = '';
            }
            loadMarket(1, true);
            renderMarketView();
        }, 400);
    });
    // 无限滚动:滚动接近底部(400px)触发加载(滚动容器是 .dpm-main;监听只绑一次)
    const scrollRoot = document.getElementById('dpm-main');
    if (scrollRoot && !S.market.scrollBound) {
        S.market.scrollBound = true;
        scrollRoot.addEventListener('scroll', () => {
            if (scrollRoot.scrollTop + scrollRoot.clientHeight >= scrollRoot.scrollHeight - 400 && !S.market.end && !S.market.loading) {
                loadMarket(S.market.page + 1, false);
            }
        });
    }
    if (!S.market.items.length) {
        loadMarket(1, true);
        // 内容不满一屏时自动补页(最多补 2 页),之后等用户滚动
        setTimeout(() => {
            if (scrollRoot && scrollRoot.scrollHeight <= scrollRoot.clientHeight + 50 && !S.market.end && S.market.autoFilled < 2) {
                S.market.autoFilled++;
                loadMarket(S.market.page + 1, false);
            }
        }, 400);
    }
    else
        renderMarketGrid();
}
/** AI 搜索:AI 自主检索 GitHub 并筛选,返回 20 条 + 剩余候选(滚动时从候选中补批)。 */
async function runAiMarketSearch(desc) {
    if (!needModel())
        return;
    const v = String(desc ?? '').trim();
    if (!v)
        return toast(t('market.aiSearchPh'), true);
    showTranslateLoading(t('market.aiSearchBusy'));
    try {
        const d = await api('/ai-market-search', { method: 'POST', body: JSON.stringify({ model: S.selectedModel, provider: S.selectedProvider || undefined, desc: v }) });
        if (d.ok) {
            S.market.items = d.items || [];
            S.market.aiRest = d.rest || [];
            S.market.page = 1;
            S.market.total = d.total || S.market.items.length;
            S.market.end = !(S.market.aiRest.length > 0);
            S.market.q = v;
            toast(t('market.aiSearchDone', { q: v }));
            renderMarketGrid();
            if (S.market.aiIntro)
                void introPendingMarketItems();
        }
        else
            toast(t('market.aiSearchFail', { m: d.message || '' }), true);
    }
    finally {
        hideTranslateLoading();
    }
}
/** 加载更多:AI 搜索模式从剩余候选中补批;普通模式走 /market 分页。 */
async function loadMarket(page, replace) {
    const st = S.market;
    if (st.loading)
        return;
    st.loading = true;
    if (st.aiSearch) {
        // AI 搜索:从剩余候选补一批(20 条)
        const batch = st.aiRest.slice(0, 20);
        st.aiRest = st.aiRest.slice(20);
        st.items = st.items.concat(batch);
        st.end = !st.aiRest.length;
        st.loading = false;
        renderMarketGrid();
        if (st.aiIntro && S.market.tab === 'browse')
            void introPendingMarketItems();
        return;
    }
    const d = await api('/market?q=' + encodeURIComponent(st.q) + '&page=' + page + '&sort=' + st.sort + '&type=' + encodeURIComponent(st.typeFilter));
    st.loading = false;
    if (d.ok) {
        st.page = page;
        st.total = d.total || st.total;
        if (replace)
            st.items = [];
        st.items = st.items.concat(d.items || []);
        st.end = !d.items || d.items.length === 0;
    }
    else {
        toast(t('market.fail', { m: d.message || '' }), true);
        st.end = true;
    }
    renderMarketGrid();
    // AI 介绍开启时:新加载的条目自动补介绍
    if (S.market.aiIntro && S.market.tab === 'browse')
        void introPendingMarketItems();
}
/** AI 介绍缓存(本地):按语言存储,切换语言后清除,异常内容不写入。 */
function loadIntroCache() {
    try {
        return JSON.parse(localStorage.getItem('dpm-intro-cache') || '{}');
    }
    catch {
        return {};
    }
}
function saveIntroCache(cache) {
    try {
        const entries = Object.entries(cache);
        if (entries.length > 600) {
            // 缓存满:保留最近 500 条,删除最旧 100 条
            const trimmed = {};
            for (const [k, v] of entries.slice(-500))
                trimmed[k] = v;
            localStorage.setItem('dpm-intro-cache', JSON.stringify(trimmed));
        }
        else {
            localStorage.setItem('dpm-intro-cache', JSON.stringify(cache));
        }
    }
    catch { /* 存储失败忽略 */ }
}
/** 已安装插件/预设的简介多语言缓存(一个 key 记录全部,按 包名|语言)。 */
function loadDescCache() {
    try {
        return JSON.parse(localStorage.getItem('dpm-desc-cache') || '{}');
    }
    catch {
        return {};
    }
}
function saveDescCache(cache) {
    try {
        localStorage.setItem('dpm-desc-cache', JSON.stringify(cache));
    }
    catch { /* ignore */ }
}
function descCacheKey(pkg) {
    return pkg + '|' + uiLangName();
}
/** AI 介绍:对当前页面尚未介绍的插件逐个生成简介;缓存命中直接使用;退出/切页立即停止;整体超时保护。 */
async function introPendingMarketItems() {
    if (!needModel())
        return;
    const pending = S.market.items.filter((it) => !it._aiIntro);
    if (!pending.length)
        return;
    const lang = uiLangName();
    const cacheKey = 'intro:' + lang + ':';
    let cache = loadIntroCache();
    showTranslateLoading(t('market.aiIntroBusy'));
    const startedAt = Date.now();
    const MAX_TOTAL_MS = 240000; // 整体最多 4 分钟,超时停止
    try {
        for (const it of pending) {
            // 停止条件:功能关闭 / 不在市场视图 / 面板已关闭 / 整体超时
            const root = document.getElementById('dpm-root');
            if (!S.market.aiIntro || S.view !== 'market' || !root || root.style.display === 'none')
                break;
            if (Date.now() - startedAt > MAX_TOTAL_MS) {
                toast(t('market.aiIntroTimeout'), true);
                break;
            }
            if (it._aiIntro)
                continue;
            const cached = cache[cacheKey + it.full_name];
            if (cached) {
                it._aiIntro = cached;
                continue;
            }
            const d = await api('/market-intro', { method: 'POST', body: JSON.stringify({ model: S.selectedModel, provider: S.selectedProvider || undefined, repo: it.full_name, desc: it.description || '', language: lang }) });
            // 校验:异常超长/疑似字典内容/过短截断(如"一个独一无")一律丢弃,下次重新生成
            const safe = sanitizeTranslation(d.intro, it.description || '');
            if (d.ok && safe && safe.length >= 12) {
                it._aiIntro = safe;
                cache[cacheKey + it.full_name] = safe;
                saveIntroCache(cache);
            }
        }
    }
    finally {
        hideTranslateLoading();
    }
    renderMarketGrid();
}
/** 语言切换时清除 AI 介绍缓存(新语言重新介绍)。 */
function clearIntroCache() {
    try {
        localStorage.removeItem('dpm-intro-cache');
    }
    catch { /* ignore */ }
}
/** 面板内市场视图。 */
function renderMarketView() {
    const main = document.getElementById('dpm-main');
    if (!main)
        return;
    main.textContent = '';
    renderMarketTabs(main);
    const bodyEl = el('div', 'dpm-mbody');
    bodyEl.id = 'dpm-mbody';
    main.appendChild(bodyEl);
    if (S.market.tab === 'install') {
        bodyEl.innerHTML = '<div class="dpm-h1" style="margin-bottom:12px">' + esc(t('market.install')) + '</div>' +
            '<div class="dpm-row"><div class="dpm-search" style="max-width:none"><input id="dpm-ghurl" placeholder="' + esc(t('market.installUrl')) + '"/></div><button class="dpm-btn primary" id="dpm-ghinstall">' + esc(t('market.ghInstall')) + '</button></div>' +
            '<div class="dpm-note">' + esc(t('market.installNote')) + '</div>';
        bodyEl.querySelector('#dpm-ghinstall').addEventListener('click', async () => {
            const u = bodyEl.querySelector('#dpm-ghurl').value.trim();
            if (!u)
                return toast(t('market.ghEmpty'), true);
            if (!needModel())
                return;
            const btn = bodyEl.querySelector('#dpm-ghinstall');
            btn.disabled = true;
            const sp = document.createElement('span');
            sp.className = 'dpm-spin';
            btn.textContent = '';
            btn.appendChild(sp);
            btn.appendChild(document.createTextNode(t('share.installing')));
            const d = await api('/install-github', { method: 'POST', body: JSON.stringify({ repo: u.replace(/^https?:\/\/github\.com\//, ''), model: S.selectedModel }) });
            btn.disabled = false;
            btn.textContent = t('market.ghInstall');
            if (d.ok)
                openResult(t('install.ok') + (d.allowBuilds ? t('install.allow') : ''));
            else
                openResult(t('install.fail', { m: d.message || '' }), true);
            loadInstalled();
        });
    }
    else {
        renderMarketBrowse(bodyEl);
    }
}
export function apply(ctx) {
    ctx.effect(() => {
        // 恢复上次语言/模型/自选翻译设置
        try {
            const saved = localStorage.getItem('dpm-lang');
            if (saved === 'en' || saved === 'zh') {
                S.lang = saved;
                applyDict();
            }
            else if (saved?.startsWith('other:')) {
                S.lang = saved;
                try {
                    const cd = localStorage.getItem('dpm-customdict');
                    if (cd)
                        S.customDict = JSON.parse(cd);
                }
                catch { /* ignore */ }
                applyDict();
            }
        }
        catch { /* ignore */ }
        restoreModel();
        registerFooterButton(ctx);
        loadModels();
        loadInstalled();
        return () => { };
    }, ID + ': client');
}
//# sourceMappingURL=index.js.map