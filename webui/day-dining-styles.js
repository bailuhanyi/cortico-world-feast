export const DAY_DINING_CSS = `
.feast :is(.feast-today-content,.feast-cottage-host,.feast-menu-page,.feast-together-page){
  container-type:inline-size;
  --day-sea:color-mix(in srgb,#13877c 54%,var(--fe-ink));
  --day-sand:color-mix(in srgb,#cc8b46 9%,var(--fe-card));
  --day-surf:color-mix(in srgb,#24a193 7%,var(--fe-card));
  --day-coral:color-mix(in srgb,#c45630 58%,var(--fe-ink));
  --day-line:color-mix(in srgb,var(--fe-ink) 13%,transparent);
  --day-shadow:0 3px 12px color-mix(in srgb,var(--fe-ink) 4%,transparent)
}
.feast :is(.feast-plan-actions,.feast-day-side,.feast-tray,.feast-pick-actions,.feast-shared-dish) button{
  border-radius:10px;font-size:13px;line-height:1.45;min-height:36px;transition:background .15s,border-color .15s
}
.feast :is(.feast-menu-page,.feast-together-page,.feast-day-side) button.feast-btn-primary,
.feast .feast-plan-actions .feast-plan-edit{
  color:#fff;background:#14766e;border-color:#14766e;font-weight:600
}
.feast :is(.feast-menu-page,.feast-together-page,.feast-day-side,.feast-plan-actions) button:disabled{opacity:.57;cursor:default}
.feast .feast-today-home{grid-template-columns:minmax(0,1fr);gap:14px;align-items:start}
.feast .feast-today-home :is(.feast-today-identity,.feast-timeline-card,.feast-daily-meal,.feast-tomorrow-preview,.feast-today-actual){
  border:1px solid var(--day-line);border-radius:17px;box-shadow:var(--day-shadow);padding:16px;min-width:0
}
.feast .feast-today-top{padding:5px 0 10px;align-items:center}
.feast .feast-work-policy{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 12px}
.feast .feast-work-policy .feast-block-t{margin:0;flex:1 1 130px;text-transform:none;letter-spacing:normal}
.feast .feast-work-policy button.feast-work-toggle{display:inline-flex;align-items:center;gap:9px;min-height:44px;
  padding:4px 6px;background:transparent;border-color:transparent;color:var(--fe-ink)}
.feast .feast-work-toggle::after{content:"";width:38px;height:22px;border-radius:15px;
  background:radial-gradient(circle at 11px 50%,#fff 7.5px,transparent 8.5px) #727a80}
.feast .feast-work-toggle[aria-checked="true"]::after{
  background:radial-gradient(circle at 27px 50%,#fff 7.5px,transparent 8.5px) #14766e}
.feast .feast-today-top .feast-today-title{order:-1;margin:0;flex:1 1 260px;letter-spacing:.025em}
.feast .feast-today-home .feast-today-identity{background-color:var(--day-surf)}
.feast .feast-today-home .feast-timeline-card{background:var(--fe-card)}
.feast .feast-timeline-card .feast-daylight{margin:0 0 16px}
.feast .feast-today-home .feast-timeline-card .feast-current-plan{
  padding:14px;border:1px solid var(--day-line);border-radius:13px;box-shadow:none;background-color:var(--day-surf)
}
.feast .feast-current-heading .feast-block-t{margin:0;color:var(--day-sea)}
.feast .feast-current-plan .feast-stat-v{font-size:17px;line-height:1.55}
.feast .feast-current-plan .feast-stat-v small{display:block;font-size:13px;line-height:1.7;font-weight:400;color:var(--fe-dim);font-variant-numeric:tabular-nums}
.feast .feast-plan-time{display:flex;align-items:center;gap:10px;color:var(--fe-dim);font-size:12px;margin-top:10px;font-variant-numeric:tabular-nums}
.feast .feast-plan-track{flex:1;background:var(--day-line);height:5px;overflow:hidden;border-radius:9px}
.feast .feast-plan-track span{display:block;height:100%;border-radius:9px;background:linear-gradient(100deg,#5cbea8,#14766e)}
.feast .feast-plan-actions,.feast .feast-pick-actions{display:flex;align-items:center;flex-wrap:wrap;gap:6px}
.feast .feast-plan-actions{margin-top:12px}
.feast .feast-plan-actions button{flex:1 1 auto;padding:6px 9px}
.feast .feast-timeline-card [data-ux-island="next"]{border-top:0;padding-top:16px}
.feast .feast-planned-next{display:grid;gap:2px}
.feast .feast-planned-next .feast-next-row{
  display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:baseline;gap:8px;padding:8px 6px;
  border-radius:9px;background:transparent;border:1px solid transparent;text-align:left;width:100%;line-height:1.5
}
.feast .feast-planned-next button.feast-next-row:hover{border-color:var(--day-line);background:var(--day-surf)}
.feast .feast-next-row time{font-weight:600;color:var(--day-sea);font-variant-numeric:tabular-nums}
.feast .feast-next-row small{font-size:12px;color:var(--fe-dim)}
.feast .feast-change-impact:not(:empty){display:flex;gap:5px 12px;flex-wrap:wrap;align-items:baseline;padding:9px 12px;
  background:var(--day-sand);border-radius:9px;margin:10px 0 0;font-size:13px}
.feast .feast-day-side{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;min-width:0}
.feast .feast-day-side .feast-tomorrow-preview{grid-area:auto}
.feast .feast-today-home :is(.feast-today-actual,.feast-tomorrow-preview){background:var(--fe-card)}
.feast .feast-today-identity .feast-today-actual{
  display:grid;grid-template-columns:minmax(0,1fr);gap:14px 22px;margin-top:12px;
  border:0;border-radius:13px;background:linear-gradient(115deg,var(--day-sand),var(--fe-card) 70%);box-shadow:none
}
.feast .feast-day-log:has(.feast-journal:empty),.feast .feast-moment[hidden]{display:none}
.feast .feast-today-actual:not(:has(.feast-moment:not([hidden]))):has(.feast-journal:empty){display:none}
.feast .feast-cottage-journal-host .feast-day-log{margin:0;padding:8px 10px;border-radius:10px;background:var(--fe-card);border:1px solid var(--day-line)}
.feast .feast-cottage-journal-host .feast-day-log:has(.feast-journal:empty){display:block}
.feast .feast-cottage-moment:empty,.feast .feast-cottage-moment:not(:empty)+.feast-cottage-bubble{display:none}
.feast .feast-cottage-moment{width:100%;padding:14px 18px;background:linear-gradient(105deg,var(--day-sand),var(--fe-card));border-top:1px solid var(--day-line)}
.feast .feast-cottage-moment .feast-moment{max-width:760px;margin:auto}
.feast .feast-cottage-moment .feast-moment h2{font-size:21px}
.feast .feast-cottage:not(.is-collapsed):has(.feast-cottage-moment:not(:empty)) .feast-cottage-title-row .feast-cottage-pill{display:none}
.feast .feast-cottage .feast-cottage-actions button:not(.feast-cottage-collapse):not([aria-pressed="true"]){border-color:transparent;background:transparent;color:var(--fe-dim)}
.feast .feast-cottage.is-collapsed .feast-cottage-head{flex-wrap:wrap}
.feast .feast-cottage.is-collapsed .feast-cottage-actions{flex:0 0 auto;max-width:100%;margin-inline-start:auto}
.feast .feast-cottage.is-collapsed .feast-cottage-collapse{white-space:normal}
@container(min-width:610px){
  .feast .feast-cottage-moment .feast-moment:has(.feast-moment-thread){display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);column-gap:24px;align-items:center}
  .feast .feast-cottage-moment .feast-moment h2{grid-area:2/1}
  .feast .feast-cottage-moment .feast-moment-thread{grid-area:1/2;margin:0}
  .feast .feast-cottage-moment .feast-moment-note{grid-area:2/2}
}
.feast .feast-moment{min-width:0;align-self:center;overflow-wrap:anywhere;padding:4px 2px 4px 15px;border-inline-start:3px solid #ce925c}
.feast .feast-moment-meta{display:flex;flex-wrap:wrap;gap:5px 14px;align-items:center;font-size:13px;color:var(--fe-dim);font-variant-numeric:tabular-nums}
.feast .feast-moment-meta span{color:var(--day-coral);font-weight:600;letter-spacing:.08em}
.feast .feast-moment h2{font:600 clamp(21px,3cqi,27px)/1.5 var(--fe-serif);margin:5px 0 1px;letter-spacing:.025em;color:var(--fe-title)}
.feast .feast-moment-thread{font:15px/1.7 var(--fe-serif);margin-top:5px}
.feast .feast-moment-note{display:block;font:13px/1.7 var(--sans,sans-serif);margin-top:3px;color:var(--fe-dim);overflow-wrap:anywhere}
.feast .feast-day-log{min-width:0}
.feast .feast-day-log .feast-block-t{font:600 16px/1.5 var(--fe-serif);margin:0 0 3px;color:var(--day-sea)}
.feast .feast-day-log .feast-empty{padding:4px 0;text-align:start}
.feast .feast-day-log .feast-journal>.feast-note{display:none}
.feast .feast-day-log .feast-actual-row{padding-block:6px;min-height:36px}
.feast .feast-moment-earlier>summary{cursor:pointer;font-size:13px;line-height:2.4;color:var(--day-sea)}
.feast .feast-daily-meal{background:linear-gradient(155deg,var(--day-sand),var(--fe-card) 62%)}
.feast .feast-meal-head,.feast .feast-tray-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.feast .feast-meal-head svg{color:var(--day-coral);flex:none}
.feast .feast-meal-head h2,.feast .feast-tray-head h2{
  flex:1 1 auto;font:600 19px/1.4 var(--fe-serif);letter-spacing:.025em;margin:0;color:var(--fe-title)
}
.feast .feast-meal-head small,.feast .feast-meal-reason{font-size:13px;color:var(--fe-dim);margin:8px 0}
.feast .feast-meal-choice{display:flex;align-items:center;gap:10px;margin-top:8px;padding:10px 12px;
  background:var(--fe-card);border:1px solid var(--day-line);border-radius:11px}
.feast .feast-meal-name{min-width:0;flex:1}
.feast .feast-meal-name strong,.feast .feast-shared-dish strong{font:600 16px/1.6 var(--fe-serif)}
.feast .feast-meal-name small,.feast .feast-shared-dish small{
  display:inline-block;font:12px/1.6 var(--sans,sans-serif);color:var(--fe-dim);margin-inline-start:8px
}
.feast .feast-meal-tags{display:flex;gap:4px 8px;flex-wrap:wrap;align-items:center}
.feast .feast-meal-tags :is(.feast-tags,.feast-insight-tags){margin:3px 0 0;flex-wrap:wrap}
.feast .feast-meal-choice .feast-meal-swap{flex:none;background:transparent}
.feast .feast-day-side .feast-meal-serve{width:100%;min-height:43px;margin-top:12px;font-size:15px;letter-spacing:.03em}
.feast .feast-meal-serve+.feast-note{text-align:center;margin:6px 0 0}
.feast .feast-daily-meal[aria-busy="true"]{opacity:.72}
.feast .feast-last-bite{margin-top:12px;border-top:1px dashed var(--day-line);padding-top:10px;font-size:13px;color:var(--fe-dim)}
.feast .feast-meal-waiting{padding:10px 12px;background:var(--day-surf);border-radius:10px;margin-top:10px}
.feast .feast-together-page .feast-together{
  background:linear-gradient(125deg,var(--day-surf),var(--fe-card));border:1px solid var(--day-line);
  padding:14px 16px;border-radius:16px;box-shadow:var(--day-shadow);margin:0 0 14px;min-width:0
}
.feast .feast-menu-page{display:flex;flex-direction:column;min-height:min(70vh,600px);isolation:isolate}
.feast .feast-menu-page [hidden]{display:none}
.feast .feast-menu-page>[role=tabpanel]{flex:1;min-width:0;padding-bottom:14px;scroll-margin-bottom:85px}
.feast .feast-menu-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;border-radius:15px;
  padding:4px;background:color-mix(in srgb,var(--day-sea) 8%,var(--fe-card));margin:0 0 13px;border:1px solid var(--day-line)}
.feast .feast-menu-tabs button{font-size:14px;min-height:42px;border:1px solid transparent;border-radius:11px;
  padding:6px;background:transparent;color:var(--fe-dim);font-weight:600;line-height:1.35}
.feast .feast-menu-tabs button[aria-selected=true]{color:var(--day-sea);background:var(--surface,#fff);border-color:var(--day-line);box-shadow:0 2px 5px #0000000a}
.feast .feast-sets-status:not(:empty),.feast .feast-sets-intro{font-size:13px;color:var(--fe-dim);margin:0 0 12px}
.feast .feast-sets-status[role=alert]{color:var(--day-coral)}
.feast .feast-sets-status button{margin-inline-start:8px}
.feast .feast-sets-empty{padding:48px 18px;text-align:center;background:var(--day-surf);border-radius:16px}
.feast .feast-sets-empty p{color:var(--fe-dim)}
.feast .feast-menu-page .feast-set{padding:16px;gap:8px;border-radius:16px;box-shadow:var(--day-shadow)}
.feast .feast-set-h .feast-set-n{font:600 18px/1.5 var(--fe-serif);margin:0}
.feast .feast-menu-page .feast-set-m{font-size:13px;font-weight:600;color:var(--day-sea)}
.feast .feast-menu-page .feast-set-d{font-size:13px}
.feast .feast-menu-page .feast-set-dishes{margin:3px 0 6px;gap:6px}
.feast .feast-menu-page .feast-set-dishes span{font-size:13px;padding:3px 9px;border-radius:8px;background:var(--day-sand);border:1px solid var(--day-line)}
.feast .feast-menu-page .feast-set-acts{margin-top:auto;padding-top:10px;border-top:1px dashed var(--day-line)}
.feast .feast-menu-page .feast-set-acts button{padding:6px 12px;font-size:13px;border-radius:10px;flex:1 1 auto}
.feast .feast-set-acts [data-combo-action^="remove:"]{color:var(--day-coral);background:transparent}
.feast .feast-menu-page .feast-tray{position:sticky;bottom:8px;z-index:4;box-sizing:border-box;width:100%;
  max-height:min(56vh,460px);overflow:auto;overscroll-behavior:contain;border:1px solid color-mix(in srgb,var(--day-sea) 33%,var(--fe-card));
  background:linear-gradient(115deg,var(--day-surf),var(--fe-card));border-radius:17px;padding:10px 13px;
  box-shadow:0 9px 24px #0002,0 -4px 16px #00000008;overflow-anchor:none}
.feast .feast-tray-head{flex-wrap:nowrap}
.feast .feast-tray-head h2{margin:0;font-size:17px}
.feast .feast-tray-head button{padding:7px 14px;min-height:42px;line-height:1.35}
.feast .feast-tray-head .feast-tray-fold{display:flex;align-items:center;justify-content:center;gap:10px;
  background:transparent;border-color:transparent;font-weight:600;font-size:15px;color:var(--day-sea);margin-inline-end:auto;min-width:0}
.feast .feast-tray-fold::after{content:"";width:12px;height:7px;background:currentColor;clip-path:polygon(0 78%,50% 0,100% 78%,88% 100%,50% 40%,12% 100%)}
.feast .feast-tray-fold[aria-expanded=true]::after{clip-path:polygon(0 22%,12% 0,50% 60%,88% 0,100% 22%,50% 100%)}
.feast .feast-tray-caption{color:var(--fe-dim);font-size:13px;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.feast .feast-tray-picks{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:6px;
  max-height:26vh;overflow:auto;overscroll-behavior:contain;margin:8px 0;padding:1px}
.feast .feast-tray-item{display:flex;align-items:center;gap:4px;background:var(--fe-card);border:1px solid var(--day-line);border-radius:11px;padding:3px 4px 3px 11px;min-width:0}
.feast .feast-tray-item.is-duplicate{border-color:var(--day-coral)}
.feast .feast-tray-item span{flex:1;min-width:0;font-weight:600}
.feast .feast-tray-item small{display:inline-block;color:var(--fe-dim);margin-inline-start:8px;font-size:12px;font-weight:400}
.feast .feast-tray-item button{border-color:transparent;background:none;padding:4px 7px;flex:none;color:var(--day-sea)}
.feast .feast-tray-item .feast-tray-remove{font-size:20px;color:var(--fe-dim);min-width:36px}
.feast .feast-tray-item button:hover{background:var(--day-surf);border-color:var(--day-line)}
.feast .feast-tray-save{display:flex;gap:7px;align-items:center;flex-wrap:wrap}
.feast .feast-tray-save .feast-search{margin:0;min-width:0;flex:1 1 160px;min-height:40px;border-radius:10px}
.feast .feast-tray-save button{min-height:40px}
.feast .feast-tray-save .feast-tray-store{color:var(--day-sea);font-weight:600;border-color:var(--day-sea)}
.feast .feast-tray-status{margin-top:6px;font-size:13px}
.feast .feast-tray-status[role="alert"]{color:var(--day-coral)}
.feast .feast-tray-status button{margin-left:10px}
.feast .feast-tray-toggle[aria-pressed="true"],.feast .feast-tray-pair{background:var(--day-surf);border-color:var(--day-sea);font-weight:600}
.feast .feast-menu-controls{padding-top:2px}
.feast .feast-menu-page .feast-menu-shortcuts button{flex:0 1 auto}
.feast .feast-filter-set{display:grid;grid-template-columns:auto 1fr;gap:7px 14px;align-items:center}
.feast .feast-filter-set>span{font-size:13px;font-weight:600;color:var(--fe-dim)}
.feast .feast-filter-set :is(.feast-scene-filters,.feast-menu-shortcuts){margin:0;min-width:0}
.feast .feast-filter-set button{font-size:13px;padding:6px 12px;min-height:38px}
.feast .feast-menu-controls :is(input,select,button),.feast .feast-together-bar :is(input,button){border-radius:11px}
.feast :is(.feast-menu-shortcuts,.feast-scene-filters,.feast-together-tabs) button{border-radius:999px}
.feast .feast-menu-discover{border-radius:16px;border:1px solid var(--day-line);padding:14px;background:var(--day-sand)}
.feast .feast-menu-discover .feast-block-t{font-size:16px;color:var(--fe-title);font-family:var(--fe-serif)}
.feast .feast-menu-recommendations{grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:12px}
.feast .feast-menu-recommendations .feast-block{border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:5px}
.feast .feast-menu-recommendations .feast-chip{border:0;background:none;text-align:left;padding:0;font:600 16px/1.55 var(--fe-serif)}
.feast .feast-menu-recommendations .feast-pick-actions{margin-top:auto;padding-top:7px}
.feast .feast-pick-actions button{min-height:42px;padding:6px 9px;border-radius:10px;flex:1 1 auto}
.feast .feast-menu-entry{gap:12px;padding:6px 0}
.feast .feast-menu-entry .feast-card-n{font-size:16px}
.feast .feast-menu-entry .feast-menu-row{border-radius:10px}
.feast .feast-together-tabs{flex-wrap:wrap}
.feast .feast-together-page .feast-daily-title{margin-bottom:2px}
.feast .feast-together-page .feast-together-h{justify-content:start;align-items:center}
.feast .feast-together-h>button{order:1;margin-inline-start:auto}
.feast .feast-together-page .feast-together-bar .feast-search{flex:1 1 140px;min-width:0}
.feast .feast-together-page .feast-together-h+.feast-together-picks{margin-top:10px}
.feast .feast-together-page .feast-together .feast-note{margin:4px 0}
.feast .feast-company-options,.feast .feast-invite-hint{display:flex;gap:6px 9px;align-items:baseline;flex-wrap:wrap}
.feast .feast-together .feast-company-choice{padding:7px 12px;color:var(--day-sea);border-radius:12px;
  font-weight:600;background:var(--fe-card);border-color:var(--day-line);line-height:1.5}
.feast .feast-together .feast-company-choice:hover{border-color:var(--day-sea);background:var(--day-sand)}
.feast .feast-invite-hint .feast-note{flex:1 1 164px}
.feast .feast-quick-notes[open]{flex-basis:100%}
.feast .feast-quick-notes summary,.feast .feast-own-plate summary{width:fit-content;color:var(--day-sea);font-size:13px;padding:7px 0}
.feast .feast-quick-notes .feast-note-capsules{margin-top:0}
.feast .feast-meal-reply{padding:9px 12px;border-radius:11px;background:var(--day-sand)}
.feast .feast-meal-reply span{flex:1 1 155px}
.feast .feast-shared-dishes{display:grid;gap:7px}
.feast .feast-shared-dish{display:flex;gap:7px;align-items:center;flex-wrap:wrap;
  padding:9px 12px;background:var(--fe-card);border-radius:11px;border:1px solid var(--day-line)}
.feast .feast-shared-dish strong{flex:1 1 140px}
.feast .feast-shared-dish .feast-table-bite{background:var(--day-sand)}
.feast .feast-meal-notes{display:flex;flex-flow:row wrap;gap:5px 18px;color:var(--day-sea);
  font-size:14px;line-height:1.6;overflow-wrap:anywhere;margin:6px 0}
.feast .feast-meal-options{margin-top:12px;border-top:1px solid var(--day-line)}
.feast .feast-meal-options>summary{padding:13px 4px;cursor:pointer;color:var(--day-sea);font-weight:600}
.feast .feast-together-picks .feast-together-dish{border-radius:14px;padding:14px;box-shadow:var(--day-shadow)}
.feast .feast-together-dish .feast-together-actions{margin-top:auto;padding-top:8px}
@container(min-width:760px){
  .feast .feast-today-home{grid-template-columns:minmax(0,1.14fr) minmax(0,1fr)}
  .feast .feast-today-actual:has(.feast-moment:not([hidden])):has(.feast-journal:not(:empty)){grid-template-columns:minmax(0,1fr) minmax(0,1.2fr)}
  .feast .feast-menu-entry .feast-menu-main{display:grid;grid-template-columns:minmax(120px,1fr) minmax(0,1fr);align-items:center;gap:4px 16px}
  .feast .feast-menu-entry .feast-menu-meta{grid-column:1;grid-row:2}
  .feast .feast-menu-entry :is(.feast-tags,.feast-insight-tags){margin:0;flex-wrap:wrap}
}
@container(max-width:759px){
  .feast .feast-menu-recommendations{grid-template-columns:minmax(0,1fr)}
  .feast .feast-menu-recommendations .feast-block{display:flex;flex-flow:row wrap;align-items:center;gap:5px 9px}
  .feast .feast-menu-recommendations .feast-chip{flex:1 1 160px;min-height:32px}
  .feast .feast-menu-recommendations .feast-pick-actions{flex:1 1 100%;padding-top:2px}
}
@container(max-width:590px){
  .feast .feast-company-options .feast-company-choice{flex:1 1 126px;padding-inline:6px}
  .feast .feast-company-answer button,.feast .feast-meal-reply button{flex:1 1 auto}
  .feast .feast-filter-set{display:flex;flex-direction:column;align-items:stretch;gap:5px}
  .feast .feast-filter-set>span{display:none}
  .feast .feast-filter-set :is(.feast-scene-filters,.feast-menu-shortcuts){gap:5px}
  .feast .feast-filter-set button{padding:7px;font-size:12.5px}
  .feast .feast-menu-discover .feast-menu-discover-head .feast-note{order:1;flex-basis:100%}
  .feast .feast-together-page .feast-together-h .feast-dim{flex-basis:auto}
  .feast .feast-menu-entry{flex-wrap:wrap;gap:2px;padding-bottom:10px}
  .feast .feast-menu-entry .feast-menu-row,.feast .feast-menu-entry .feast-pick-actions{flex:1 1 100%}
  .feast .feast-menu-entry .feast-menu-row{grid-template-columns:14px minmax(0,1fr)}
  .feast .feast-menu-entry .feast-menu-eaten{grid-column:2}
  .feast .feast-menu-entry :is(.feast-card-n,.feast-menu-meta){white-space:normal}
  .feast .feast-tray-head h2{font-size:17px}
  .feast .feast-menu-page .feast-tray{padding:8px;bottom:5px}
  .feast .feast-tray-caption{display:none}
  .feast .feast-tray-head{gap:5px}
  .feast .feast-tray-head button,.feast .feast-menu-page .feast-set-acts button{padding:6px 8px}
  .feast .feast-tray-head .feast-tray-fold{padding-inline:5px;font-size:13px;gap:7px}
  .feast .feast-tray-save .feast-search{flex-basis:100%}
  .feast .feast-tray-save button{flex:1 1 40%}
  .feast .feast-menu-page .feast-set{padding:12px}
  .feast .feast-menu-tabs button{padding:4px;font-size:13px}
  .feast .feast-today-home :is(.feast-today-identity,.feast-timeline-card,.feast-daily-meal,.feast-tomorrow-preview,.feast-today-actual),
  .feast .feast-tray,.feast .feast-together-page .feast-together,.feast .feast-menu-discover{padding:11px}
  .feast .feast-plan-actions button{flex-basis:42%}
  .feast .feast-shared-dish strong{flex-basis:100%}
  .feast .feast-shared-dish button{flex:1 1 auto}
}
@container(max-width:380px){
  .feast .feast-meal-reply span{flex-basis:100%}
  .feast .feast-together-h .feast-daily-title{flex:1 1 135px;font-size:18px;line-height:1.4}
  .feast .feast-together-h>button{flex:none}
  .feast .feast-invite-hint .feast-note{font-size:12px}
  .feast .feast-planned-next .feast-next-row{grid-template-columns:auto minmax(0,1fr);gap:4px 9px}
  .feast .feast-next-row small{grid-column:2}
  .feast .feast-menu-recommendations .feast-block{padding:10px}
  .feast .feast-pick-actions button{padding:6px;font-size:12.5px}
}
@media(pointer:coarse){
  .feast :is(.feast-tray,.feast-plan-actions,.feast-pick-actions,.feast-day-side,.feast-shared-dish,.feast-planned-next,.feast-filter-set) button{min-height:44px}
}
.feast :is(.feast-home-fold,.feast-home-row,.feast-meal-wish,.feast-meeting,.feast-home-details,.feast-notes){
  min-width:0;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere
}
.feast .feast-home-fold{margin:7px 0;line-height:1.6;font-size:13px;color:var(--fe-ink)}
.feast .feast-home-fold>summary{
  list-style:none;cursor:pointer;display:flex;gap:8px;align-items:center;min-height:30px;
  color:color-mix(in srgb,#13877c 48%,var(--fe-ink));font-size:13px;font-weight:550;letter-spacing:.015em
}
.feast .feast-home-fold>summary::-webkit-details-marker{display:none}
.feast .feast-home-fold>summary::before{
  content:"▸";flex:none;margin:0 1px;font-size:14px;opacity:.75
}
.feast .feast-home-fold[open]>summary::before{content:"▾"}
.feast .feast-home-row{display:flex;gap:7px;align-items:center;flex-wrap:wrap;padding:6px 0}
.feast .feast-home-row>*{max-width:100%;min-width:0;box-sizing:border-box}
.feast .feast-home-row :is(button,select,input:not([type=checkbox])),.feast .feast-home-details button{
  font:inherit;font-size:13px;padding:7px 11px;line-height:1.35;border-radius:12px;white-space:normal;
  height:auto;min-height:34px;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere
}
.feast .feast-home-row :is(select,input:not([type=checkbox])){
  background:var(--fe-card);color:var(--fe-ink);border:1px solid var(--day-line)
}
.feast .feast-home-row .feast-meeting-time{width:min(210px,100%);max-width:100%;box-sizing:border-box}
.feast .feast-home-row .feast-meeting-time[hidden],.feast .feast-home-details[hidden]{display:none}
.feast .feast-home-row .feast-keep-confirm,.feast .feast-home-row .feast-share,.feast .feast-home-row .feast-agree{
  background:var(--day-surf);color:var(--day-sea)
}
.feast .feast-food-name{font:600 15px/1.5 var(--fe-serif);flex:1 1 155px}
.feast .feast-food-name small,.feast .feast-meeting small,.feast .feast-meal-wish small{
  display:block;font:400 12px/1.65 system-ui;color:color-mix(in srgb,var(--fe-ink) 74%,transparent)
}
.feast .feast-food-row+.feast-food-row,.feast .feast-shared-entry+.feast-shared-entry{border-top:1px dashed color-mix(in srgb,var(--fe-ink) 16%,transparent)}
.feast .feast-home-details{display:grid;gap:6px;margin:0 0 10px}
.feast .feast-cottage-home .feast-home-details{margin:0}
.feast .feast-today-identity .feast-rhythm{padding:0 0 8px;border:0;background:transparent;color:var(--fe-dim);font-size:12px;gap:4px 12px}
.feast .feast-today-identity .feast-rhythm-context{flex:0 1 auto}
.feast .feast-journal-today[hidden]{display:none}
.feast .feast-free-settings>summary{margin:0}
.feast .feast-free-settings[open]>summary{margin-bottom:10px}
.feast .feast-diary-card:not([open]){padding:2px 0;background:transparent;border:0;margin-bottom:4px}
.feast .feast-diary-card .feast-diary-head{font-size:13px;padding:5px 0;margin:0}
.feast .feast-cottage-home:empty,.feast .feast-cottage-home:has(.feast-home-details[hidden]){display:none}
.feast .feast-notes,.feast .feast-notes-away{display:grid;gap:6px}
.feast .feast-paper,.feast .feast-meal-wish{
  margin:0;background:linear-gradient(110deg,color-mix(in srgb,#e7ac54 14%,var(--fe-card)),color-mix(in srgb,#ebc986 7%,var(--fe-card)));
  border:1px solid color-mix(in srgb,#c19256 25%,transparent);padding:9px 16px;border-radius:6px 15px 15px 6px;
  transition:border-color .18s ease,box-shadow .18s ease
}
.feast .feast-paper.is-focused{border-color:color-mix(in srgb,#c97e36 72%,var(--fe-accent));box-shadow:0 0 0 2px color-mix(in srgb,#e2a452 28%,transparent)}
.feast .feast-paper>summary,.feast .feast-meal-wish small{color:color-mix(in srgb,#b0763b 45%,var(--fe-ink))}
.feast .feast-paper p.feast-note-text,.feast .feast-meal-wish>div:first-of-type{
  margin:6px 0;color:var(--fe-ink);font:500 16px/1.85 var(--fe-serif);white-space:pre-wrap;overflow-wrap:anywhere
}
.feast .feast-food-row.is-focused{background:color-mix(in srgb,#e2a452 14%,transparent);border-radius:8px;padding:6px 8px;transition:background-color .18s ease}
.feast .feast-paper .feast-note-actions{justify-content:flex-end;padding-bottom:0}
.feast .feast-home-details .feast-meeting-link{justify-self:start;text-align:left;background:var(--day-surf);color:var(--day-sea)}
.feast .feast-meal-wish{margin:8px 0 12px;padding:10px 12px 6px}
.feast .feast-meal-wish .feast-home-row{gap:5px;padding-top:0}
.feast .feast-meal-wish .feast-home-row button{font-size:12px;padding:6px 8px}
.feast .feast-meeting{padding:12px 14px 5px;border-radius:15px;background:var(--day-surf);margin:6px 0}
.feast .feast-meeting>strong,.feast .feast-shared-entry strong{display:block;font:600 16px/1.65 var(--fe-serif);margin:3px 0}
.feast .feast-meeting .feast-meeting-form,.feast .feast-shared-dish .feast-keep-dish{margin:0}
.feast .feast-meeting .feast-meeting-form[open],.feast .feast-shared-dish .feast-keep-dish[open]{flex-basis:100%}
.feast .feast-shared-history{padding:10px 16px;background:var(--fe-card);border:1px solid color-mix(in srgb,var(--fe-ink) 12%,transparent);border-radius:16px}
.feast .feast-shared-entry{padding:10px 0;line-height:1.8}
.feast .feast-together .feast-home-fold{margin:0}
.feast .feast-scene-fact{color:var(--day-sea);font:550 15px/1.7 var(--fe-serif)}
.feast .feast-prep label{display:flex;gap:6px;align-items:center;cursor:pointer}
.feast .feast-prep input[type=checkbox]{width:16px;height:16px;accent-color:var(--day-sea)}
.feast .feast-menu-page .feast-pantry,.feast .feast-home-details .feast-pantry{background:var(--day-surf);border-radius:13px;padding:5px 13px}
.feast.is-cottage-expanded .feast-today-top{padding-top:2px;gap:5px 8px}
.feast .feast-journal-header{display:flex;flex-direction:column;gap:8px;margin-bottom:8px;min-width:0}
.feast .feast-journal-bar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px 10px;min-width:0}
.feast .feast-journal-bar-title{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px 8px;min-width:0}
.feast .feast-journal-bar-title .feast-block-t{margin:0}
.feast .feast-journal-date{font-size:12px;color:var(--fe-dim);font-variant-numeric:tabular-nums}
.feast .feast-journal-bar-actions{display:flex;align-items:center;flex-wrap:wrap;gap:5px;min-width:0}
.feast .feast-journal-bar-actions button{min-height:32px;padding:4px 9px;font-size:12.5px;border-radius:9px;white-space:normal}
.feast .feast-album{padding:14px 0 6px;min-width:0}
.feast .feast-album [hidden],.feast .feast-album[hidden],.feast .feast-album .feast-note:empty{display:none}
.feast .feast-album-tools,.feast .feast-album-links{display:flex;align-items:center;flex-wrap:wrap;gap:6px;min-width:0}
.feast .feast-album-tools>*{min-width:0;max-width:100%}
.feast .feast-album-tools :is(select,small,input){width:100%;box-sizing:border-box}
.feast .feast-album-tools img{max-height:124px;border-radius:6px}
.feast .feast-album-tools small,.feast .feast-album-card small{color:var(--fe-dim);font-size:12px;line-height:1.5}
.feast .feast-album button{font-size:12px;padding:5px 9px;min-height:30px;border-radius:9px}
.feast .feast-album-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,202px),1fr));gap:12px;margin:12px 0}
.feast .feast-album-card{display:flex;flex-direction:column;gap:6px;min-width:0;overflow-wrap:anywhere;line-height:1.6;border-radius:4px 14px 14px 4px;border:1px solid var(--day-line);padding:14px;background:var(--day-surf);box-shadow:var(--day-shadow)}
.feast .feast-album-card.is-writing{background:var(--day-sand);border-left:3px solid color-mix(in srgb,#d7ab6e 58%,transparent)}
.feast .feast-album-card.is-photo{background:var(--fe-card)}
.feast .feast-album-card .feast-album-kind{font-weight:600;color:var(--day-sea)}
.feast .feast-album-card p{white-space:pre-wrap;margin:0 0 8px;font:14px/1.95 var(--font-serif,serif)}
.feast .feast-album-patterns p{color:var(--fe-dim);font-size:13px;overflow-wrap:anywhere}
.feast .feast-album-links{margin-top:auto;justify-content:space-between}
.feast .feast-album-links button{background:none;border-color:transparent;padding-inline:0;color:var(--day-sea)}
.feast .feast-album-zoom{display:block;border:0;padding:0!important;overflow:hidden;cursor:zoom-in}
.feast .feast-album-zoom img{display:block;width:100%;max-height:190px;object-fit:contain}
.feast .feast-album-card.is-large{grid-column:1/-1}
.feast .feast-album-card.is-large img{max-height:75vh;cursor:zoom-out}
.feast :is(.feast-journal-favs-toggle,.feast-album-toggle)[aria-expanded="true"]{border-color:var(--day-sea);background:var(--day-surf);color:var(--day-sea);font-weight:600}
.feast .feast-journal-favs{display:flex;flex-direction:column;gap:6px;padding:9px 11px;border-radius:11px;border:1px solid var(--day-line);background:var(--day-surf);min-width:0}
.feast .feast-journal-favs[hidden]{display:none}
.feast .feast-journal-fav-item{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px 8px;padding:6px 8px;border-radius:9px;background:var(--fe-card);border:1px solid var(--day-line);min-width:0}
.feast .feast-journal-fav-jump{flex:1 1 160px;min-width:0;text-align:left;background:transparent;border-color:transparent;padding:4px 6px;color:var(--fe-ink);display:flex;flex-direction:column;gap:2px}
.feast .feast-journal-fav-jump:hover{background:var(--day-surf);border-color:var(--day-line)}
.feast .feast-journal-fav-title{font-size:13px;font-weight:550;overflow-wrap:anywhere}
.feast .feast-journal-fav-detail{font-size:12px;color:var(--fe-dim);overflow-wrap:anywhere}
.feast .feast-fav-btn{display:inline-flex;align-items:center;gap:4px;min-height:28px;padding:3px 8px;margin-inline-start:6px;border-radius:999px;font-size:12px;background:var(--fe-card);color:var(--fe-dim);border:1px solid var(--day-line);flex:none}
.feast .feast-fav-btn.is-fav{color:var(--day-coral);border-color:color-mix(in srgb,var(--day-coral) 55%,var(--day-line));background:var(--day-sand);font-weight:600}
.feast .feast-diary-card{padding:10px 12px;margin:0 0 10px;border-radius:12px;border:1px solid var(--day-line);background:var(--day-surf);min-width:0;overflow-wrap:anywhere}
.feast .feast-diary-head{font-size:12px;font-weight:600;color:var(--day-sea);margin:0 0 4px}
.feast .feast-diary-summary{margin:0;font-size:13.5px;line-height:1.65;color:var(--fe-ink)}
.feast .feast-diary-quotes{list-style:none;margin:8px 0 0;padding:8px 0 0;border-top:1px dashed var(--day-line);display:flex;flex-direction:column;gap:6px}
.feast .feast-diary-quote{display:flex;flex-direction:column;gap:2px;font-size:13px;line-height:1.55;color:var(--fe-ink)}
.feast .feast-diary-quote-meta{font-size:11.5px;color:var(--fe-dim);font-variant-numeric:tabular-nums}
.feast .feast-diary-quote-text{color:var(--fe-ink);overflow-wrap:anywhere}
.feast .feast-shared-inline{margin-top:6px;padding:7px 10px;border-radius:10px;background:var(--day-surf);border:1px solid var(--day-line);display:flex;flex-direction:column;gap:3px;font-size:12.5px;line-height:1.55;color:var(--fe-ink);min-width:0}
.feast .feast-shared-inline .feast-shared-scene{font-weight:600;color:var(--day-sea)}
.feast .feast-shared-inline .feast-fav-btn{align-self:flex-start;margin-inline-start:0;margin-top:3px}
.feast .feast-shared-cross-date{display:block;margin-top:3px;font-size:12px;color:var(--fe-dim)}
.feast .feast-history-notes{margin-top:10px;padding:10px 12px;border-radius:12px;border:1px solid var(--day-line);background:var(--day-sand);display:flex;flex-direction:column;gap:6px;min-width:0}
.feast .feast-history-notes-head{font-size:12.5px;font-weight:600;color:var(--day-sea)}
.feast .feast-history-notes .feast-history-note{padding:6px 8px;border-radius:8px;background:var(--fe-card);border:1px solid var(--day-line)}
.feast .feast-history-archive{border:1px solid var(--fe-line);border-radius:14px;padding:0 14px;min-width:0}
.feast .feast-history-archive>summary,.feast .feast-shared-history>summary{color:var(--fe-title);font-weight:600;line-height:1.6}
.feast .feast-history-archive>summary{padding:12px 0}
.feast .feast-history-overview{display:block;margin-top:10px;font-weight:400}
.feast .feast-history-overview .feast-block-t{display:block}
.feast .feast-history-overview .feast-history-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.feast .feast-history-overview .feast-stat{min-width:0;overflow-wrap:anywhere}
.feast .feast-history-archive[open]>.feast-block{margin:0 0 12px}
.feast .feast-weekly-summary{background:transparent;border:0;border-left:3px solid var(--fe-accent);border-radius:0;padding:2px 12px}
.feast .feast-weekly-summary .feast-history-subtitle{margin:0;color:var(--fe-dim);font-size:12px}
.feast .feast-weekly-summary p{margin:2px 0;font-size:14px}
.feast .feast-meal-waiting{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;margin:0 0 4px;padding:13px 16px}
.feast .feast-meal-waiting .feast-card-n{font-size:17px;line-height:1.7}
.feast .feast-preview-tags{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.feast .feast-together-preview .feast-invite-dish{color:var(--day-sea,var(--fe-accent));background:transparent;margin-top:auto}
.feast .feast-filter-row{display:flex;align-items:flex-start;gap:8px;margin:0 0 10px}
.feast .feast-menu-filters{flex:1;min-width:0}
.feast .feast-menu-filters>summary{padding:7px 0;color:var(--day-sea);font-weight:600}
.feast .feast-filter-row:has(details[open]){display:block}
.feast .feast-reset-filters,.feast .feast-menu-discover-head button{background:transparent;border:0;color:var(--day-sea);padding:6px 8px;font-size:13px;min-height:36px}
.feast .feast-menu-discover{padding:8px 12px 12px}
.feast .feast-menu-discover-head{gap:2px 6px}
.feast .feast-menu-discover-head .feast-block-t{flex:1 1 auto;margin:0}
.feast .feast-menu-recommendations{margin-top:4px}
.feast .feast-menu-recommendations .feast-block[hidden]{display:none}
.feast .feast-menu-recommendations.is-single{grid-template-columns:minmax(0,1fr)}
.feast .feast-menu-recommendations.is-single .feast-block{flex-flow:row wrap;align-items:center;gap:6px 10px;background:transparent;box-shadow:none;border:0;padding:3px 0}
.feast .feast-menu-recommendations.is-single .feast-pick-actions{padding:0;margin:0 0 0 auto;flex-wrap:wrap}
@container(min-width:740px){
  .feast .feast-cottage-home .feast-home-details:has(.feast-meal-wish):has(.feast-notes,.feast-meeting-link,.feast-pantry){grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px 14px;align-items:start}
  .feast .feast-cottage-home .feast-meal-wish{grid-column:1;grid-row:1 / span 3;margin:0}
}
@container(max-width:350px){
  .feast .feast-menu-controls{gap:6px}
  .feast .feast-menu-controls input{flex:1 1 100%}
  .feast .feast-menu-controls :is(select,button){font-size:12px;padding-inline:5px}
  .feast .feast-menu-controls select{flex:1 1 75px;width:0}
  .feast .feast-menu-discover .feast-block-t{font-size:14px;letter-spacing:normal;text-transform:none}
  .feast .feast-menu-recommendations.is-single .feast-chip{flex:1 1 auto;min-height:34px;font-size:14px}
  .feast .feast-menu-recommendations.is-single .feast-pick-actions button{font-size:12px;padding-inline:6px}
}
.feast .feast-history-note-meta{font-size:11.5px;color:var(--fe-dim);margin-bottom:2px}
.feast .feast-history-note-text{margin:0;font-size:13.5px;line-height:1.65;color:var(--fe-ink);white-space:pre-wrap;overflow-wrap:anywhere}
.feast .feast-threads-fold{margin:10px 0}
@container (max-width:450px){
  .feast .feast-home-row .feast-food-name{flex-basis:100%}
  .feast .feast-home-row button{flex:1 1 auto}
  .feast .feast-paper{padding:8px 12px}
}
@container (max-width:380px){
  .feast .feast-datebar,.feast .feast-journal-bar,.feast .feast-journal-bar-actions,.feast .feast-home-row,.feast .feast-food-row,.feast .feast-daily-meal,.feast .feast-meal-choice{
    min-width:0;max-width:100%;box-sizing:border-box;flex-wrap:wrap
  }
  .feast .feast-datebar button,.feast .feast-journal-bar-actions button{flex:0 1 auto;max-width:100%;white-space:normal}
  .feast .feast-meal-choice{padding:8px}
  .feast .feast-meal-choice .feast-meal-swap{width:100%}
  .feast .feast-journal-fav-item button{max-width:100%}
  .feast .feast-today-home :is(.feast-today-identity,.feast-timeline-card,.feast-daily-meal,.feast-tomorrow-preview,.feast-today-actual){padding:9px}
}
@media (max-width:380px){
  .feast .feast-datebar,.feast .feast-journal-bar,.feast .feast-home-row,.feast .feast-food-row,.feast .feast-daily-meal{
    min-width:0;max-width:100%;box-sizing:border-box;flex-wrap:wrap
  }
  .feast .feast-home-row .feast-meeting-time{width:100%}
}
@media (prefers-reduced-motion:reduce){
  .feast .feast-paper,.feast .feast-food-row.is-focused{transition:none}
}
`;
