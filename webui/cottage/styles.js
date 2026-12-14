export const COTTAGE_CSS = `
.feast-cottage-host[hidden],.feast-cottage[hidden],.feast-cottage-body[hidden],.feast-cottage-actions button[hidden],.feast-cottage-canvas[hidden],.feast-cottage-fallback[hidden],.feast-cottage-companion[hidden],.feast-cottage-warning[hidden]{display:none}
.feast-cottage{display:flex;flex-direction:column;gap:10px;margin:0 0 18px;padding:14px;border:1px solid color-mix(in srgb,var(--fe-line) 75%,var(--fe-accent));border-radius:var(--radius-md,12px);background:linear-gradient(180deg,color-mix(in srgb,var(--fe-accent) 4%,var(--fe-card)),var(--fe-card));min-width:0;overflow-wrap:anywhere}
.feast-cottage.is-collapsed{padding:10px 14px;gap:0}
.feast-cottage-body{display:flex;flex-direction:column;gap:10px;min-width:0}
.feast-cottage-head{display:flex;align-items:center;justify-content:space-between;gap:8px 12px;flex-wrap:wrap}
.feast-cottage-title-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}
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
.feast-cottage-bubble-hint{color:var(--fe-dim);font-size:12px}
.feast-cottage-fallback{padding:24px 16px;text-align:center;color:var(--fe-dim);font-size:13px}
.feast-cottage-companion{display:flex;flex-direction:column;gap:8px;padding:10px 12px;border:1px solid color-mix(in srgb,var(--fe-accent) 40%,var(--fe-line));border-radius:10px;background:color-mix(in srgb,var(--fe-accent) 5%,var(--fe-card))}
.feast-cottage-companion-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:13px}
.feast-cottage-companion-line{margin:0;font-size:13.5px;line-height:1.7;color:var(--fe-ink)}
.feast-cottage-companion-choices{display:flex;flex-wrap:wrap;gap:6px}
.feast-cottage-companion-choices button{min-height:38px;padding:5px 11px;font-size:13px}
.feast-cottage-activity-strip{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.feast-cottage-activity-strip button{min-height:32px;padding:3px 9px;border-radius:999px;font-size:12px}
.feast-cottage-activity-strip button[aria-pressed="true"]{border-color:var(--fe-accent);background:color-mix(in srgb,var(--fe-accent) 13%,var(--fe-card));font-weight:600}
.feast-cottage-editor{display:flex;flex-direction:column;gap:8px;padding:10px 12px;border:1px dashed var(--fe-accent);border-radius:10px;background:color-mix(in srgb,var(--fe-accent) 6%,var(--fe-card))}
.feast-cottage-editor[hidden]{display:none}
.feast-cottage-editor-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.feast-cottage-editor-meta{font-size:12px;color:var(--fe-dim);font-variant-numeric:tabular-nums}
.feast-cottage-quickbar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding-top:4px;border-top:1px solid color-mix(in srgb,var(--fe-line) 60%,transparent)}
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
@media(max-width:480px){
  .feast-cottage{padding:10px}
  .feast-cottage-stage{border-radius:10px}
  .feast-cottage-actions button,.feast-cottage-companion-choices button{min-height:44px}
}
@media(pointer:coarse){
  .feast-cottage button,.feast-cottage select{min-height:44px}
}
@media(prefers-reduced-motion:reduce){
  .feast-cottage *{transition:none;animation:none}
}
`;
