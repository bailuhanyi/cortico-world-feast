export const COTTAGE_CSS = `
.feast-cottage-host[hidden],.feast-cottage[hidden],.feast-cottage-body[hidden],.feast-cottage-actions button[hidden],.feast-cottage-canvas[hidden],.feast-cottage-fallback[hidden],.feast-cottage-warning[hidden],.feast-cottage-spots[hidden],.feast-cottage-context[hidden],.feast-cottage-painting-preview[hidden]{display:none}
.feast-cottage{display:flex;flex-direction:column;gap:10px;margin:0 0 18px;padding:14px;border:1px solid color-mix(in srgb,var(--fe-line) 75%,var(--fe-accent));border-radius:var(--radius-md,12px);background:linear-gradient(180deg,color-mix(in srgb,var(--fe-accent) 4%,var(--fe-card)),var(--fe-card));min-width:0;overflow-wrap:anywhere}
.feast-cottage.is-collapsed{padding:10px 14px;gap:0}
.feast-cottage-body{display:flex;flex-direction:column;gap:10px;min-width:0}
.feast-cottage-head{display:flex;align-items:center;justify-content:space-between;gap:8px 12px;flex-wrap:wrap}
.feast-cottage-title-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}
.feast-cottage-title-row .feast-cottage-pill{min-width:0;overflow-wrap:anywhere}
.feast-cottage-title{margin:0;font-family:var(--fe-serif);font-size:18px;font-weight:600;color:var(--fe-title)}
.feast-cottage-pill{display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border-radius:999px;border:1px solid var(--fe-line);background:var(--fe-card);color:var(--fe-ink);font-size:12px;line-height:1.5;max-width:100%}
.feast-cottage-pill.is-accent{border-color:var(--fe-accent);background:color-mix(in srgb,var(--fe-accent) 11%,var(--fe-card));color:var(--fe-title);font-weight:600}
.feast-cottage-pill.is-temp{border-color:color-mix(in srgb,var(--fe-seal) 65%,var(--fe-line));color:var(--fe-title)}
.feast-cottage-pill.is-away{border-style:dashed;color:var(--fe-dim)}
.feast-cottage-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.feast-cottage-actions button{min-height:36px;padding:5px 10px;font-size:13px}
.feast-cottage-actions button[aria-pressed="true"]{border-color:var(--fe-accent);background:color-mix(in srgb,var(--fe-accent) 14%,var(--fe-card));font-weight:600}
.feast-cottage-stage{position:relative;margin:0;border:1px solid color-mix(in srgb,var(--fe-line) 70%,transparent);border-radius:16px;overflow:hidden;background:radial-gradient(ellipse at 50% 42%,color-mix(in srgb,var(--fe-card) 88%,#fff8ec),color-mix(in srgb,var(--fe-card) 75%,#d8c8b2));display:flex;flex-direction:column;align-items:center;justify-content:center}
.feast-cottage-stage.is-night{background:radial-gradient(ellipse at 50% 42%,color-mix(in srgb,var(--fe-card) 55%,#1f263d),color-mix(in srgb,var(--fe-card) 40%,#14192a))}
.feast-cottage-stage.is-dusk{background:radial-gradient(ellipse at 50% 42%,color-mix(in srgb,var(--fe-card) 80%,#f2cdb0),color-mix(in srgb,var(--fe-card) 68%,#c59a86))}
.feast-cottage-stage.is-dark-backdrop{background:#222634}
.feast-cottage-canvas{width:min(100%,760px);max-width:100%;height:auto;aspect-ratio:990/663;display:block;touch-action:pan-y;filter:drop-shadow(0 8px 10px rgba(69,40,20,.14));cursor:default}
.feast-cottage-canvas.is-clickable{cursor:pointer}
.feast-cottage-canvas.is-editing{touch-action:none;cursor:grab}
.feast-cottage-canvas.is-editing:active{cursor:grabbing}
.feast-cottage-bubble{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;width:100%;padding:8px 12px;border-top:1px solid color-mix(in srgb,var(--fe-line) 60%,transparent);background:color-mix(in srgb,var(--fe-card) 92%,transparent);font-size:13px;line-height:1.6;color:var(--fe-ink)}
.feast-cottage-bubble-text{flex:1 1 200px;min-width:0}
.feast .feast-cottage-bubble p{margin:0}
.feast-cottage-bubble-hint{color:var(--fe-dim);font-size:12px}
.feast-cottage-bookmark{display:grid;justify-items:start;gap:5px;padding:11px 14px;border-left:3px solid var(--day-sea);background:var(--day-surf);border-radius:3px 12px 12px 3px;overflow-wrap:anywhere}
.feast-cottage-bookmark strong{font-size:14px;line-height:1.55}
.feast-cottage-fallback{padding:24px 16px;text-align:center;color:var(--fe-dim);font-size:13px}
.feast-cottage-activity-strip{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.feast-cottage-activity-strip button{min-height:32px;padding:3px 9px;border-radius:999px;font-size:12px}
.feast-cottage-activity-strip button[aria-pressed="true"]{border-color:var(--fe-accent);background:color-mix(in srgb,var(--fe-accent) 13%,var(--fe-card));font-weight:600}
.feast-cottage-editor{display:flex;flex-direction:column;gap:8px;padding:10px 12px;border:1px dashed var(--fe-accent);border-radius:10px;background:color-mix(in srgb,var(--fe-accent) 6%,var(--fe-card))}
.feast-cottage-editor[hidden]{display:none}
.feast-cottage-editor-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.feast-cottage-editor-meta{font-size:12px;color:var(--fe-dim);font-variant-numeric:tabular-nums}
.feast-cottage-links,.feast-cottage-quickbar{display:flex;align-items:center;flex-wrap:wrap;gap:6px}
.feast-cottage-links{justify-content:flex-start;gap:4px 18px;border-top:1px solid var(--fe-line);padding-top:3px}
.feast-cottage-links>details[open]{flex:1 0 100%;min-width:0}
.feast-cottage-links>details>summary{color:var(--fe-dim);font-size:13px;line-height:2.6}
.feast-cottage-links>[hidden],.feast-cottage-bubble[hidden],.feast-cottage-bubble p:empty,.feast-cottage-title-row [hidden]{display:none}
.feast-cottage-poses{min-width:0}
.feast-cottage-poses[open]{flex-basis:100%}
.feast-cottage-poses>summary{cursor:pointer;font-size:13px;color:var(--fe-dim);line-height:2.6}
.feast-cottage-quickbar button{min-height:32px;padding:3px 10px;border-radius:999px;font-size:12px}
.feast-cottage-drawer{border-top:1px solid color-mix(in srgb,var(--fe-line) 60%,transparent);padding-top:8px}
.feast-cottage-drawer>summary{cursor:pointer;font-size:13px;color:var(--fe-dim);width:fit-content}
.feast-cottage-drawer-body{display:flex;flex-direction:column;gap:10px;margin-top:10px}
.feast-cottage-drawer-section{display:flex;flex-direction:column;gap:6px;padding-top:6px;border-top:1px dashed color-mix(in srgb,var(--fe-line) 55%,transparent)}
.feast-cottage-drawer-section:first-child{padding-top:0;border-top:none}
.feast-cottage-drawer-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.feast-cottage-drawer-title{margin:0;font-size:12.5px;font-weight:600;color:var(--fe-title)}
.feast-cottage-check{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:var(--fe-ink);cursor:pointer}
.feast-cottage-meta-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:8px}
.feast-cottage-field{display:flex;flex-direction:column;gap:4px;font-size:12.5px;color:var(--fe-dim)}
.feast-cottage-field input,.feast-cottage-field textarea{color:var(--fe-ink)}
.feast-cottage-status{margin:0;font-size:12.5px;color:var(--fe-dim)}
.feast-cottage-status.is-bad{color:var(--danger,#b45950)}
.feast-cottage-status:empty{display:none}
.feast-cottage-warning{padding:8px 10px;border-left:3px solid var(--danger,#b45950);border-radius:6px;background:color-mix(in srgb,var(--danger,#b45950) 8%,var(--fe-card));font-size:12.5px;color:var(--fe-ink)}
.feast-cottage-spots{display:flex;align-items:center;flex-wrap:wrap;gap:6px;min-width:0}
.feast-cottage-spot{min-height:36px;padding:4px 10px;border-radius:999px;font-size:12.5px;line-height:1.4;max-width:100%}
.feast-cottage-spot.is-trace{border-style:dashed}
.feast-cottage-spot[aria-pressed="true"],.feast-cottage-spot.is-active{border-color:var(--fe-accent);background:color-mix(in srgb,var(--fe-accent) 14%,var(--fe-card));color:var(--fe-title);font-weight:600}
.feast-cottage-context{display:flex;flex-direction:column;gap:8px;padding:10px 12px;border:1px solid color-mix(in srgb,var(--fe-accent) 42%,var(--fe-line));border-radius:12px;background:color-mix(in srgb,var(--fe-accent) 4%,var(--fe-card));min-width:0;max-width:100%;overflow-wrap:anywhere}
.feast-cottage-context-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.feast-cottage-context-title{margin:0;font-family:var(--fe-serif);font-size:15px;font-weight:600;color:var(--fe-title)}
.feast-cottage-context-close{min-width:36px;min-height:36px;padding:2px 8px;border-radius:999px;font-size:16px;line-height:1}
.feast-cottage-context-body{display:flex;flex-direction:column;gap:8px;min-width:0}
.feast-cottage-context-text,.feast-cottage-context-note,.feast-cottage-context-subtitle{margin:0;font-size:13px;line-height:1.65;color:var(--fe-ink)}
.feast-cottage-context-note{color:var(--fe-dim);font-size:12.5px}
.feast-cottage-context-subtitle{font-weight:600;color:var(--fe-title)}
.feast-cottage-context-actions{display:flex;align-items:center;flex-wrap:wrap;gap:6px;min-width:0}
.feast-cottage-context-actions:empty{display:none}
.feast-cottage-context-actions button{min-height:36px;padding:5px 11px;font-size:13px}
.feast-cottage-painting-wrap{display:flex;align-items:flex-start;flex-wrap:wrap;gap:12px;min-width:0}
.feast-cottage-painting-preview{width:min(100%,180px);max-height:180px;object-fit:contain;border-radius:10px;border:1px solid var(--fe-line);background:color-mix(in srgb,var(--fe-card) 85%,transparent)}
.feast-cottage-painting-meta{display:flex;flex-direction:column;gap:4px;flex:1 1 180px;min-width:0}
.feast-cottage-painting-label{font-size:14px;color:var(--fe-title)}
.feast-cottage-painting-origin{margin:0;font-size:12.5px;line-height:1.6;color:var(--fe-dim)}
.feast-cottage-upload-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;min-height:36px;padding:5px 11px;border:1px solid var(--fe-line);border-radius:8px;background:var(--fe-card);color:var(--fe-ink);font-size:13px;cursor:pointer}
.feast-cottage-upload-btn.is-disabled{opacity:.55;cursor:default}
.feast-cottage-upload-btn input[type="file"]{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}
.feast-cottage-collectibles{display:flex;flex-direction:column;gap:6px;padding-top:8px;border-top:1px dashed color-mix(in srgb,var(--fe-line) 65%,transparent);min-width:0}
.feast-cottage-collectibles-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:8px}
.feast-cottage-collectible-item{display:flex;align-items:flex-start;gap:8px;padding:8px;border:1px solid var(--fe-line);border-radius:10px;background:var(--fe-card);min-width:0}
.feast-cottage-collectible-item.is-invalid{border-style:dashed;border-color:color-mix(in srgb,var(--danger,#b45950) 55%,var(--fe-line))}
.feast-cottage-collectible-thumb{width:52px;height:52px;object-fit:cover;border-radius:8px;flex:0 0 auto;border:1px solid var(--fe-line)}
.feast-cottage-collectible-meta{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1 1 auto;font-size:12.5px;line-height:1.5}
.feast-cottage-collectible-meta p{margin:0;color:var(--fe-ink)}
.feast-cottage-collectible-invalid{color:var(--danger,#b45950)}
.feast-cottage-journal-host,.feast-cottage-bookshelf-extra{display:flex;flex-direction:column;gap:8px;min-width:0}
.feast-cottage-bookshelf-extra:empty{display:none}
@media(max-width:480px){
  .feast-cottage{padding:10px}
  .feast-cottage-stage{border-radius:10px}
  .feast-cottage-actions button,.feast-cottage-links>button,.feast-cottage-spot,.feast-cottage-context-actions button,.feast-cottage-upload-btn,.feast-cottage-context-close{min-height:44px}
}
@media(max-width:380px){
  .feast-cottage{padding:8px;gap:8px;max-width:100%;box-sizing:border-box}
  .feast-cottage-head,.feast-cottage-title-row,.feast-cottage-actions,.feast-cottage-spots,.feast-cottage-context-actions{min-width:0;max-width:100%;flex-wrap:wrap}
  .feast-cottage-head{gap:6px}
  .feast-cottage-title{font-size:16px}
  .feast-cottage-actions button,.feast-cottage-spot{padding:5px 8px;font-size:12px;max-width:100%;white-space:normal;overflow-wrap:anywhere}
  .feast-cottage-context{padding:9px}
}
@media(pointer:coarse){
  .feast-cottage button,.feast-cottage select,.feast-cottage-upload-btn{min-height:44px}
}
@media(prefers-reduced-motion:reduce){
  .feast-cottage *{transition:none;animation:none}
}
`;
