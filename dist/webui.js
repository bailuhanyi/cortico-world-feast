const VISUAL_CSS = `
.feast .feast-meal-group{min-width:0;flex:1 1 160px}
.feast .feast-meal-group-title{color:var(--fe-title);font-size:13px;margin-bottom:6px;overflow-wrap:anywhere}
.feast .feast-meal-dishes{display:flex;flex-wrap:wrap;gap:6px}
.feast .feast-meal-dish{display:inline-flex;align-items:center;flex-wrap:wrap;gap:4px;max-width:100%;padding:3px 8px;border:1px solid var(--fe-line);border-radius:8px;background:var(--fe-card);color:var(--fe-ink);overflow-wrap:anywhere}
.feast-daylight{min-width:0;margin:0 0 14px;overflow-wrap:anywhere}
.feast-daylight-labels{display:flex;justify-content:space-between;gap:8px;color:var(--fe-dim);font-size:11.5px;font-variant-numeric:tabular-nums}
.feast-daylight-track{position:relative;height:12px;margin:7px 5px;background:var(--fe-line);border-radius:999px}
.feast-daylight-segment{position:absolute;top:0;height:100%;border-radius:3px;background:var(--fe-timeline-tone,var(--fe-line))}
.feast-daylight-segment[data-category="sleep"]{--fe-timeline-tone:color-mix(in srgb,var(--fe-dim) 55%,var(--fe-card))}
.feast-daylight-segment[data-category="work"]{--fe-timeline-tone:color-mix(in srgb,var(--fe-title) 45%,var(--fe-card))}
.feast-daylight-segment[data-category="commute"]{--fe-timeline-tone:color-mix(in srgb,var(--fe-accent) 50%,var(--fe-card))}
.feast-daylight-segment[data-category="meal"]{--fe-timeline-tone:color-mix(in srgb,var(--fe-seal) 60%,var(--fe-card))}
.feast-daylight-segment[data-category="personal"]{--fe-timeline-tone:color-mix(in srgb,var(--fe-seal) 28%,var(--fe-card))}
.feast-daylight-now{position:absolute;top:1px;margin-left:-5px;width:10px;height:10px;border-radius:50%;background:var(--fe-ink);border:2px solid var(--fe-card);box-shadow:0 0 0 1px var(--fe-ink);pointer-events:none}
.feast-current-heading{display:flex;align-items:center;gap:8px}
.feast-current-badge{width:24px;height:24px;flex:none;fill:none;stroke:var(--fe-title);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.feast :is(.feast-tl,.feast-actual-stream){--fe-journal-line:color-mix(in srgb,var(--fe-dim) 25%,var(--fe-line));display:flex;flex-direction:column;gap:0;min-width:0}
.feast :is(.feast-tl-row,.feast-actual-row){position:relative;min-width:0;min-height:44px;padding:11px 10px 11px 28px;gap:6px 12px;overflow-wrap:anywhere}
.feast .feast-actual-row{border-bottom:0}
.feast .feast-tl-row::before,.feast .feast-actual-row::after{content:"";position:absolute;left:11px;top:0;bottom:0;width:0;border-left:1px dashed var(--fe-journal-line);background:none;pointer-events:none}
.feast .feast-tl-row:first-child::before,.feast .feast-actual-row:first-child::after{top:21px}
.feast .feast-tl-row:last-child::before,.feast .feast-actual-row:last-child::after{bottom:calc(100% - 21px)}
.feast .feast-tl-row:only-child::before,.feast .feast-actual-row:only-child::after{display:none}
.feast .feast-actual-row::before{content:"";position:absolute;left:7.5px;top:17px;width:8px;height:8px;border:1px solid color-mix(in srgb,var(--fe-accent) 55%,var(--fe-dim));border-radius:50%;background:var(--fe-card);box-shadow:0 0 0 3px var(--fe-card);pointer-events:none;z-index:1}
.feast .feast-tl-dot{border:1.5px solid color-mix(in srgb,var(--fe-timeline-tone,var(--fe-accent)) 60%,var(--fe-dim));background:var(--fe-card);z-index:1}
.feast .feast-tl-row.is-past .feast-tl-a{color:color-mix(in srgb,var(--fe-ink) 78%,var(--fe-dim));font-weight:400}
.feast .feast-tl-row.is-past .feast-tl-dot{opacity:.65;border-color:var(--fe-dim)}
.feast .feast-tl-row.is-now{background:color-mix(in srgb,var(--fe-accent) 7%,var(--fe-card))}
.feast .feast-tl-row.is-now::before{border-color:color-mix(in srgb,var(--fe-accent) 50%,var(--fe-journal-line))}
.feast .feast-tl-row.is-now .feast-tl-dot{border-color:var(--fe-accent);background:var(--fe-card)}
.feast :is(.feast-tl-row,.feast-actual-row)>:is(.feast-meal,.feast-category){display:inline-flex;align-items:center;align-self:baseline;flex:0 1 auto;min-width:0;max-width:100%;min-height:24px;margin-block:2px;padding:1px 8px;line-height:1.6;overflow-wrap:anywhere}
.feast .feast-actual-row>.feast-item-t{min-width:3.2em;font-variant-numeric:tabular-nums}
.feast .feast-actual-row>.feast-item-n{min-width:0}
@media(max-width:480px){
.feast :is(.feast-tl-row,.feast-actual-row){padding:10px 6px 12px 28px;gap:5px 8px}
.feast .feast-tl-t,.feast .feast-tl-n,.feast .feast-actual-row>.feast-item-n{flex-basis:100%;width:auto;min-width:0}
.feast :is(.feast-tl-t,.feast-item-t,.feast-meal,.feast-category){font-size:13px}
.feast .feast-actual-row>input[type="checkbox"]{min-width:44px;min-height:44px;width:44px;height:44px}
}
@media(pointer:coarse){
.feast .feast-tl-row[role="button"]{min-height:44px}
.feast .feast-actual-row>input[type="checkbox"]{min-width:44px;min-height:44px;width:44px;height:44px}
}
.feast-tl-row.is-now .feast-tl-dot::after{content:"";position:absolute;inset:-6px;border:1px solid var(--fe-accent);border-radius:50%;animation:feast-breathe 3.6s ease-in-out infinite;pointer-events:none}
@keyframes feast-breathe{0%,100%{opacity:.12;transform:scale(.8)}50%{opacity:.4;transform:scale(1.25)}}
.feast .feast-flavor-band{border-inline-start:2px solid var(--fe-line)}
.feast .feast-flavor-band[data-flavor="辣"],.feast .feast-flavor-band[data-flavor="麻"]{border-inline-start-color:color-mix(in srgb,var(--fe-seal) 78%,var(--fe-line))}
.feast .feast-flavor-band[data-flavor="甜"],.feast .feast-flavor-band[data-flavor="酸"]{border-inline-start-color:color-mix(in srgb,var(--fe-seal) 42%,var(--fe-line))}
.feast .feast-flavor-band[data-flavor="鲜"],.feast .feast-flavor-band[data-flavor="咸"]{border-inline-start-color:color-mix(in srgb,var(--fe-seal) 35%,var(--fe-title))}
.feast .feast-flavor-band[data-flavor="苦"],.feast .feast-flavor-band[data-flavor="油"],.feast .feast-flavor-band[data-flavor="香"]{border-inline-start-color:color-mix(in srgb,var(--fe-seal) 55%,var(--fe-dim))}
.feast .feast-set.is-cur{border-color:var(--fe-accent);border-inline-start-color:var(--fe-accent);box-shadow:0 0 0 1px var(--fe-accent)}
.feast-invite-reason{margin:3px 0 7px;color:var(--fe-dim);font-size:12.5px;line-height:1.7;overflow-wrap:anywhere}
.feast-heatmap{display:grid;grid-template-columns:repeat(14,minmax(0,1fr));gap:6px;width:100%;margin:8px 0 10px}
.feast .feast-heat-cell{min-width:0;min-height:44px;padding:4px 0;border:1px solid var(--fe-line);border-radius:6px;background:color-mix(in srgb,var(--fe-accent) 5%,var(--fe-card));color:var(--fe-title);font-size:13px;font-variant-numeric:tabular-nums;cursor:pointer}
.feast .feast-heat-cell[data-level="1"]{background:color-mix(in srgb,var(--fe-accent) 28%,var(--fe-card))}
.feast .feast-heat-cell[data-level="2"]{background:color-mix(in srgb,var(--fe-accent) 62%,var(--fe-card))}
.feast .feast-heat-cell[aria-pressed="true"]{border:3px solid var(--fe-title);font-weight:700;box-shadow:inset 0 0 0 2px var(--fe-card)}
.feast .feast-heat-cell:focus-visible{outline:3px solid var(--fe-title);outline-offset:2px}
.feast-heatmap-detail{margin:12px 0;padding:12px;border:1px solid var(--fe-line);border-radius:8px;background:var(--fe-card);overflow-wrap:anywhere}
.feast-heatmap-detail[hidden]{display:none}
.feast-heatmap-detail h4{margin-top:12px}
.feast-heatmap-note+.feast-heatmap-note{margin-top:10px}
@container(max-width:720px){.feast-heatmap{grid-template-columns:repeat(7,minmax(0,1fr))}}
@media(max-width:720px){.feast-heatmap{grid-template-columns:repeat(7,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){.feast .feast-heat-cell,.feast-heatmap-detail{animation:none;transition:none}}
.feast-chart-legend{display:flex;flex-wrap:wrap;gap:6px 16px;color:var(--fe-dim);font-size:12px;margin:6px 0 12px;overflow-wrap:anywhere}
.feast-chart-legend>span{display:inline-flex;align-items:center;gap:6px}
.feast-heat-key{width:12px;height:12px;border:1px solid var(--fe-line);border-radius:3px;background:color-mix(in srgb,var(--fe-accent) 5%,var(--fe-card))}
.feast-heat-key[data-level="1"]{background:color-mix(in srgb,var(--fe-accent) 28%,var(--fe-card))}
.feast-heat-key[data-level="2"]{background:color-mix(in srgb,var(--fe-accent) 62%,var(--fe-card))}
.feast-radar-recent{fill:none;stroke:var(--fe-seal);stroke-width:2;stroke-dasharray:5 4}
.feast-radar-key{width:22px;border-top:2px solid var(--fe-accent)}
.feast-radar-key.is-recent{border-top:2px dashed var(--fe-seal)}
.feast-memory-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:10px}
.feast-liked-memory{min-width:0;padding:10px 12px;border:1px solid var(--fe-line);border-radius:8px;background:var(--fe-card);overflow-wrap:anywhere}
.feast-memory-note{margin:8px 0 0;padding-inline-start:10px;border-inline-start:2px solid var(--fe-line);white-space:pre-wrap;color:var(--fe-ink)}
.feast-note-capsules,.feast-current-labels{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;min-width:0}
.feast .feast-note-capsules button,.feast .feast-wishlist-button{min-width:44px;min-height:44px;border-radius:999px}
.feast .feast-wishlist-button[aria-pressed="true"]{border-color:var(--fe-accent);background:color-mix(in srgb,var(--fe-accent) 8%,var(--fe-card))}
.feast-current-label{max-width:100%;padding:2px 8px;border:1px solid var(--fe-line);border-radius:999px;color:var(--fe-dim);font-size:12px;overflow-wrap:anywhere}
.feast :is(.feast-today-identity,.feast-current-plan){--fe-phase-tone:var(--fe-card);--fe-phase-strength:6%;--fe-weather-tone:var(--fe-card);--fe-weather-strength:5%}
.feast :is(.feast-today-identity,.feast-current-plan)[data-phase="dawn"]{--fe-phase-tone:var(--fe-seal);--fe-phase-strength:6%}
.feast :is(.feast-today-identity,.feast-current-plan)[data-phase="morning"]{--fe-phase-tone:var(--fe-accent);--fe-phase-strength:6%}
.feast :is(.feast-today-identity,.feast-current-plan)[data-phase="noon"]{--fe-phase-tone:var(--fe-seal);--fe-phase-strength:8%}
.feast :is(.feast-today-identity,.feast-current-plan)[data-phase="afternoon"]{--fe-phase-tone:var(--fe-seal);--fe-phase-strength:5%}
.feast :is(.feast-today-identity,.feast-current-plan)[data-phase="evening"]{--fe-phase-tone:var(--fe-seal);--fe-phase-strength:10%}
.feast :is(.feast-today-identity,.feast-current-plan)[data-phase="night"]{--fe-phase-tone:var(--fe-title);--fe-phase-strength:7%}
.feast :is(.feast-today-identity,.feast-current-plan)[data-phase="lateNight"]{--fe-phase-tone:var(--fe-dim);--fe-phase-strength:6%}
.feast :is(.feast-today-identity,.feast-current-plan)[data-weather="clear"]{--fe-weather-tone:var(--fe-accent);--fe-weather-strength:7%}
.feast :is(.feast-today-identity,.feast-current-plan)[data-weather="hot"]{--fe-weather-tone:var(--fe-seal);--fe-weather-strength:10%}
.feast :is(.feast-today-identity,.feast-current-plan)[data-weather="cold"]{--fe-weather-tone:var(--fe-dim);--fe-weather-strength:8%}
.feast :is(.feast-today-identity,.feast-current-plan)[data-weather="rain"]{--fe-weather-tone:var(--fe-accent);--fe-weather-strength:6%}
.feast :is(.feast-today-identity,.feast-current-plan)[data-weather="snow"]{--fe-weather-tone:var(--fe-ink);--fe-weather-strength:5%}
.feast :is(.feast-today-identity,.feast-current-plan)[data-weather="muggy"]{--fe-weather-tone:var(--fe-seal);--fe-weather-strength:6%}
.feast :is(.feast-today-identity,.feast-current-plan)[data-weather="cloudy"]{--fe-weather-tone:var(--fe-dim);--fe-weather-strength:5%}
.feast :is(.feast-today-identity,.feast-current-plan):is([data-phase],[data-weather]){color:var(--fe-ink);background:linear-gradient(125deg,color-mix(in srgb,var(--fe-phase-tone) var(--fe-phase-strength),var(--fe-card)),var(--fe-card) 55%,color-mix(in srgb,var(--fe-weather-tone) var(--fe-weather-strength),var(--fe-card)));background-size:180% 180%;box-shadow:inset 0 0 8px color-mix(in srgb,var(--fe-phase-tone) 8%,transparent),0 0 12px color-mix(in srgb,var(--fe-weather-tone) 6%,transparent);animation:feast-atmosphere 32s ease-in-out infinite alternate}
.feast-weather-pill{max-width:100%;padding:1px 8px;border:1px solid var(--fe-line);border-radius:999px;background:color-mix(in srgb,var(--fe-accent) 5%,var(--fe-card));color:var(--fe-ink);font-size:12px;overflow-wrap:anywhere}
@keyframes feast-atmosphere{from{background-position:0% 25%}to{background-position:100% 75%}}
@media(prefers-reduced-motion:reduce){.feast :is(.feast-today-identity,.feast-current-plan):is([data-phase],[data-weather]){animation:none;transition:none;background-position:50% 50%}}
@media(prefers-reduced-motion:reduce){.feast-tl-row.is-now .feast-tl-dot::after{animation:none;transition:none;transform:none;opacity:.18}}
`;

const INSIGHT_CSS = `
.feast-rhythm,.feast-history-insights,.feast-weekly-summary{min-width:0;color:var(--foreground);background:color-mix(in srgb,var(--accent) 5%,var(--surface));border:1px solid color-mix(in srgb,var(--border) 85%,var(--accent));border-radius:8px;padding:9px 11px;font-size:13px;line-height:1.65;overflow-wrap:anywhere}
.feast-rhythm{flex-basis:100%;display:flex;flex-wrap:wrap;gap:4px 12px}
.feast-rhythm-context{flex:1 1 220px}
.feast-rhythm-counts{color:color-mix(in srgb,var(--foreground) 75%,var(--surface))}
.feast-rhythm:empty,.feast-insight-tags:empty{display:none}
.feast-insight-tags{display:flex;flex-wrap:nowrap;gap:5px;min-width:0;max-width:100%;margin-top:4px}
.feast-insight-tag{display:inline-block;flex:0 1 auto;min-width:0;max-width:100%;padding:1px 7px;border:1px solid color-mix(in srgb,var(--border) 85%,var(--accent));border-radius:999px;background:color-mix(in srgb,var(--accent) 6%,var(--surface));color:var(--foreground);font-size:12px;line-height:1.6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;vertical-align:middle}
.feast-history-insights{margin:12px 0}
.feast-history-insights p,.feast-weekly-summary p{margin:6px 0 0}
.feast .feast-scene-filters{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0;min-width:0}
.feast .feast-scene-filters button{min-width:44px;min-height:44px;border-radius:999px;background:var(--surface);border-color:var(--border);color:var(--foreground)}
.feast .feast-scene-filters button[aria-pressed="true"]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--surface))}
@media(pointer:coarse){.feast-insight-tag{font-size:13px}}
`;

/**
 * 鱼的每一天面板的浏览器端（Coo WebUI 扩展面板）。
 *
 * 约定（见 build/cortico/src/web/shared/client-panel.ts）：
 *   · 默认导出 `{ panels: { <panelId>: { mount(ctx) } } }`
 *   · 只往 `ctx.root` 里写 DOM，不碰 document.body
 *   · 数据一律走 `ctx.invoke(method, args)`
 *
 * 样式随面板注入 ctx.root：实测只靠 dist/webui.css 的面板在宿主里会吃不到，
 * 而宿主可能是普通 DOM 也可能是 shadow root，注入 <style> 两边都成立。
 * 颜色主要走宿主主题的自定义属性（--surface/--foreground/--border/--accent…），
 * 自定义属性会继承进 shadow root，所以明暗两套主题都不用自己写。
 * 菜单纸皮肤（深浅宿主都生效）：把暖色颜料按固定比例混进宿主题色
 * （color-mix：浅底 → 米纸色，深底 → 暖炭色），菜名走衬线 --fe-serif
 * 与暖调墨 --fe-title，「端给她」等主按钮用固定的印章红 --fe-seal。
 *
 * 四个面板：
 *   menu    —— 翻菜单、看九维口味和实吃描写、点「端给她」
 *   combo   —— 一桌一桌地端：现成套餐，或自己攒一桌
 *   history —— 她吃过什么、攒出来的口味画像
 *   today   —— 她自己写下的这一天：此刻在哪一段、今天/明天的时间线、往期
 */

const CSS = ".feast{--fe-line:color-mix(in srgb,var(--border,#e3e4e3) 88%,#a08050);--fe-ink:var(--foreground,#1b1a1e);--fe-dim:var(--muted-foreground,#5c5c60);--fe-card:color-mix(in srgb,var(--surface,#fbfbfb) 90%,#c9a26a);--fe-accent:var(--accent,#00a870);--fe-seal:#a32d2d;--fe-title:color-mix(in srgb,var(--foreground,#1b1a1e) 92%,#c9a26a);--fe-serif:var(--font-serif,\"Noto Serif SC\",\"Songti SC\",\"SimSun\",serif);font:14px/1.65 var(--sans,-apple-system,\"Segoe UI\",\"PingFang SC\",\"Microsoft YaHei\",sans-serif);color:var(--fe-ink);padding:4px 2px 24px;overflow-wrap:anywhere}\n.feast *{box-sizing:border-box}\n.feast-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}\n.feast input,.feast select,.feast button,.feast textarea{font:inherit;color:inherit;background:var(--fe-card);border:1px solid var(--fe-line);border-radius:var(--radius-sm,6px);padding:6px 10px;min-width:0;max-width:100%}\n.feast :is(button,input,select,summary,textarea,[role=\"button\"],a[href]):focus-visible{outline:2px solid var(--fe-accent);outline-offset:3px}\n.feast input:focus,.feast select:focus,.feast textarea:focus{border-color:var(--fe-accent)}\n.feast textarea{width:100%;min-height:80px;resize:vertical}\n.feast summary{cursor:pointer}\n.feast-search{flex:1 1 150px;min-width:min(100%,150px)}\n.feast button{cursor:pointer;transition:background .12s,border-color .12s;white-space:normal}\n.feast button:hover{border-color:var(--fe-accent)}\n.feast .feast-btn-primary{background:var(--fe-seal);border-color:var(--fe-seal);color:#fcebeb;font-weight:600}\n.feast .feast-btn-primary:hover{border-color:var(--fe-seal);filter:brightness(1.06)}\n.feast .feast-btn-primary[disabled]{opacity:.55;cursor:default;filter:none}\n.feast-strip{border:1px solid var(--fe-line);border-left:3px solid var(--fe-accent);border-radius:var(--radius-sm,6px);padding:8px 11px;margin-bottom:12px;background:var(--fe-card);display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}\n.feast-strip b{font-weight:600}\n.feast-strip .feast-dim{color:var(--fe-dim)}\n.feast-strip .feast-left{color:var(--fe-dim);font-size:12px;white-space:nowrap;margin-left:auto;font-variant-numeric:tabular-nums}\n.feast-count{color:var(--fe-dim);font-size:12px;margin:2px 0 10px}\n.feast-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,232px),1fr));gap:12px}\n.feast-card{text-align:left;border:1px solid color-mix(in srgb,var(--fe-line) 65%,transparent);border-radius:var(--radius-md,10px);background:var(--fe-card);padding:12px 14px;min-width:0;cursor:pointer;display:flex;flex-direction:column;gap:5px;transition:border-color .12s}\n.feast-card:hover{border-color:var(--fe-accent)}\n.feast-card-h{display:flex;justify-content:space-between;gap:6px 10px;align-items:baseline;flex-wrap:wrap}\n.feast-card-n{font-family:var(--fe-serif);font-weight:600;font-size:15px;color:var(--fe-title)}\n.feast-card-m{color:var(--fe-dim);font-size:12px}\n.feast-card-s{color:var(--fe-dim);font-size:12.5px;line-height:1.65;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}\n.feast-tags{display:flex;gap:5px;flex-wrap:wrap;margin-top:2px}\n.feast-tag{font-size:11.5px;padding:1px 6px;border-radius:999px;border:1px solid var(--fe-line);color:var(--fe-dim)}\n.feast-once{font-size:11.5px;color:var(--fe-accent);border:1px solid var(--fe-accent);border-radius:999px;padding:1px 6px;white-space:nowrap}\n.feast-detail{display:flex;flex-direction:column;gap:12px;max-width:760px}\n.feast-detail-h{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap;border-bottom:3px double var(--fe-line);padding-bottom:10px}\n.feast-detail-n{font-family:var(--fe-serif);font-size:19px;font-weight:600;line-height:1.3;color:var(--fe-title)}\n.feast-detail-m{color:var(--fe-dim);font-size:12px;margin-top:2px}\n.feast-block{border:1px solid color-mix(in srgb,var(--fe-line) 65%,transparent);border-radius:var(--radius-md,10px);background:var(--fe-card);padding:12px 14px;min-width:0}\n.feast-block-t{margin:0 0 7px;font-weight:600;font-size:13px;letter-spacing:.04em;color:var(--fe-dim);margin-bottom:7px;text-transform:uppercase}\n.feast-prose{line-height:1.85;white-space:pre-wrap}\n.feast-taste{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,168px),1fr));gap:5px 16px}\n.feast-taste-row{display:flex;align-items:center;gap:8px;min-width:0}\n.feast-taste-k{width:1.6em;color:var(--fe-dim);font-size:12px;flex:none}\n.feast-taste-bar{flex:1;height:6px;border-radius:999px;background:color-mix(in srgb,var(--fe-ink) 10%,transparent);overflow:hidden}\n.feast-taste-bar i{display:block;height:100%;border-radius:999px}\n.feast-taste-v{width:2.2em;text-align:right;color:var(--fe-dim);font-size:11.5px;flex:none;font-variant-numeric:tabular-nums}\n.feast-ing{display:flex;gap:6px;flex-wrap:wrap}\n.feast-ing span{font-size:12px;padding:2px 8px;border-radius:999px;background:color-mix(in srgb,var(--fe-ink) 7%,transparent)}\n.feast-line{color:var(--fe-dim)}\n.feast-line b{color:var(--fe-ink);font-weight:600}\n.feast-stats{display:flex;gap:12px;flex-wrap:wrap}\n.feast-stat{flex:1;min-width:min(100%,96px);border:1px solid color-mix(in srgb,var(--fe-line) 65%,transparent);border-radius:var(--radius-md,10px);background:var(--fe-card);padding:12px 14px}\n.feast-stat-v{font-size:20px;font-weight:600;line-height:1.35}\n.feast-stat-k{font-size:12px;color:var(--fe-dim);margin-top:3px}\n.feast-list{display:flex;flex-direction:column;gap:0}\n.feast-item{display:flex;gap:6px 10px;align-items:baseline;flex-wrap:wrap;padding:8px 2px;border-bottom:1px solid var(--fe-line)}\n.feast-item:last-child{border-bottom:0}\n.feast-item-t{color:var(--fe-dim);font-size:12px;flex:none;font-variant-numeric:tabular-nums}\n.feast-item-n{flex:1;min-width:0}\n.feast-flag{font-size:11.5px;padding:1px 6px;border-radius:999px;border:1px solid var(--fe-line);color:var(--fe-dim);flex:none;max-width:100%}\n.feast-flag.is-owner{border-color:var(--fe-accent);color:var(--fe-accent)}\n.feast-empty{color:var(--fe-dim);padding:18px 4px}\n.feast-empty.is-bad{color:var(--danger,#b45950)}\n.feast-toast{position:relative;display:flex;align-items:center;gap:12px;margin:12px 0;border:1px solid var(--fe-dim);border-radius:var(--radius-sm,6px);background:var(--surface);padding:7px 11px;font-size:13px;box-shadow:0 3px 12px color-mix(in srgb,var(--foreground) 12%,transparent)}\n.feast-toast>span{flex:1;min-width:0}\n.feast-toast.is-bad{border-color:var(--danger,#b45950)}\n/* --- 套餐面板 --- */\n.feast-combo-h{font-size:12px;letter-spacing:.04em;color:var(--fe-dim);text-transform:uppercase;margin:20px 0 9px}\n.feast-combo-h:first-of-type{margin-top:4px}\n.feast-set{border:1px solid color-mix(in srgb,var(--fe-line) 65%,transparent);border-radius:var(--radius-md,10px);background:var(--fe-card);padding:12px 14px;display:flex;flex-direction:column;gap:7px;min-width:0}\n.feast-set-h{display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap}\n.feast-set-n{font-family:var(--fe-serif);font-weight:600;font-size:15px;color:var(--fe-title)}\n.feast-set-m{color:var(--fe-dim);font-size:12px}\n.feast-set-d{color:var(--fe-dim);font-size:12.5px;line-height:1.65}\n.feast-set-dishes{display:flex;gap:5px;flex-wrap:wrap}\n.feast-set-dishes span{font-size:11.5px;padding:2px 8px;border-radius:999px;background:color-mix(in srgb,var(--fe-ink) 7%,transparent)}\n.feast-set-acts{display:flex;gap:7px;flex-wrap:wrap;margin-top:2px}\n.feast-set.is-cur{border-color:var(--fe-accent)}\n.feast-pick{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:6px;max-height:300px;overflow:auto;padding:4px}\n.feast-chip{display:flex;gap:6px;align-items:center;border:1px solid var(--fe-line);border-radius:var(--radius-sm,6px);background:var(--fe-card);padding:6px 9px;min-width:0;cursor:pointer;text-align:left;font-size:13px}\n.feast-combo-selected{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:5px}\n.feast-combo-selected-item{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;min-height:44px;padding:3px 4px 3px 10px;border:1px solid var(--fe-line);border-radius:var(--radius-sm,6px);background:color-mix(in srgb,var(--fe-accent) 7%,var(--fe-card))}\n.feast-combo-selected-item>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.feast-combo-page .feast-chip{min-height:44px}\n.feast-combo-page :is(.feast-chip-m,.feast-set-m,.feast-set-dishes span){font-size:12.5px}\n.feast-combo-selected-item button,.feast-set-acts button{min-width:44px;min-height:44px}\n.feast-combo-selected-item button{flex:none;padding:6px 10px}\n.feast-chip:hover{border-color:var(--fe-accent)}\n.feast-chip.is-on{border-color:var(--fe-accent);background:color-mix(in srgb,var(--fe-accent) 12%,var(--fe-card))}\n.feast-chip-n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.feast-chip-m{color:var(--fe-dim);font-size:11.5px;flex:none}\n.feast-build{display:flex;flex-direction:column;gap:9px;border:1px solid var(--fe-line);border-radius:var(--radius-md,10px);background:var(--fe-card);padding:12px 14px;min-width:0}\n.feast-build-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center}\n.feast-build-bar .feast-search{min-width:min(100%,130px)}\n.feast-build>.feast-search{flex:none;min-height:44px}\n.feast-miss{color:var(--danger,#b45950);font-size:12px}\n.feast-strip .feast-left.is-done{color:var(--fe-accent)}\n/* --- 一起吃饭（会话条；挂在菜单面板顶部，不新开面板） --- */\n.feast-together{display:flex;flex-direction:column;gap:7px;border:1px solid var(--fe-accent);border-radius:var(--radius-md,10px);background:var(--fe-card);padding:9px 12px;margin-top:10px}\n.feast-together-h{display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap}\n.feast-together-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;color:var(--fe-dim);font-size:12px}\n.feast-together-bar{display:flex;gap:7px;align-items:center;flex-wrap:wrap}\n.feast-together-bar .feast-search{flex:1 1 130px;min-width:min(100%,130px)}\n.feast-together-tabs{display:flex;gap:6px;margin:14px 0 10px}\n.feast-together-tabs button[aria-pressed=\"true\"]{border-color:var(--fe-accent);background:color-mix(in srgb,var(--fe-accent) 12%,var(--fe-card));color:var(--fe-ink)}\n.feast-together-picks{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,232px),1fr));gap:10px}\n.feast-together-dish{display:flex;flex-direction:column;gap:5px;min-width:0}\n.feast-together-dish .feast-card-n{font-family:var(--fe-serif);font-weight:600;font-size:15px;color:var(--fe-title)}\n.feast-together-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}\n.feast-together-actions button{flex:1 1 100px}\n.feast-together-menu{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:8px}\n.feast-together-menu-item{display:flex;gap:7px 10px;align-items:center;flex-wrap:wrap;border-bottom:1px solid var(--fe-line);padding:8px 2px}\n.feast-together-menu-item b{font-weight:600}\n.feast-together-menu-item .feast-card-m{flex:1 1 100px}\n.feast-together-empty{border:1px dashed var(--fe-line);border-radius:var(--radius-md,10px);padding:18px;text-align:center;color:var(--fe-dim)}\n/* --- 今天（她的一天）面板 --- */\n.feast-tl{display:flex;flex-direction:column;gap:0}\n.feast-tl-row{position:relative;display:flex;gap:6px 12px;align-items:baseline;flex-wrap:wrap;padding:11px 10px 11px 28px;min-width:0;border:0;border-radius:var(--radius-sm,6px)}\n.feast-tl-row::before{content:\"\";position:absolute;left:11px;top:0;bottom:0;width:1px;background:var(--fe-line);pointer-events:none}\n.feast-tl-row:first-child::before{top:21px}\n.feast-tl-row:last-child::before{bottom:calc(100% - 21px)}\n.feast-tl-row:only-child::before{display:none}\n.feast-tl-row.is-now{background:color-mix(in srgb,var(--fe-accent) 7%,transparent)}\n.feast-tl-row.is-now::before{background:color-mix(in srgb,var(--fe-accent) 55%,var(--fe-line))}\n.feast-tl-row.is-past{opacity:1}\n.feast-tl-row.is-past::before{opacity:.45}\n.feast-tl-t{color:var(--fe-dim);font-size:12px;flex:none;width:6.8em;font-variant-numeric:tabular-nums}\n.feast-tl-n{flex:1 1 140px;display:flex;flex-direction:column;gap:3px;min-width:0}\n.feast-tl-a{font-size:14px;font-weight:600;line-height:1.65}\n.feast-tl-d{color:var(--fe-dim);font-size:12.5px;line-height:1.65}\n.feast-tl-row.is-now .feast-tl-a{font-size:15px;color:var(--fe-title)}\n.feast-day{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap;margin:20px 0 9px}\n.feast-day b{font-size:15px;font-weight:600}\n.feast-day:first-child{margin-top:0}\n.feast-day .feast-dim{color:var(--fe-dim);font-size:12px}\n.feast-form{display:flex;gap:8px;flex-wrap:wrap;align-items:center;min-width:0}\n.feast-form .feast-time{flex:0 1 5.6em;width:5.6em;min-width:0;text-align:center;font-variant-numeric:tabular-nums}\n.feast-form .feast-activity{flex:1 1 160px;min-width:min(100%,130px)}\n.feast-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}\n.feast-note{color:var(--fe-dim);font-size:12.5px;line-height:1.65;margin-top:6px}\n.feast-item.is-click{cursor:pointer}\n.feast-item.is-click:hover .feast-item-n{text-decoration:underline}\n/* --- 时间线：可点、饭点标记 --- */\n.feast-tl-row.is-click{cursor:pointer}\n.feast-tl-row.is-click:hover{background:color-mix(in srgb,var(--fe-accent) 5%,transparent)}\n.feast-tl-row.is-click:hover .feast-tl-a{text-decoration:underline}\n.feast-tl-row.is-now.is-click:hover{background:color-mix(in srgb,var(--fe-accent) 9%,transparent)}\n.feast-meal{font-size:11.5px;padding:1px 6px;border-radius:999px;border:1px dashed var(--fe-line);color:var(--fe-dim);flex:none;max-width:100%;white-space:normal;font-variant-numeric:tabular-nums}\n.feast-meal.is-done{border-style:solid;border-color:var(--fe-accent);color:var(--fe-accent)}\n.feast-invite-note{flex:1 1 150px;min-width:min(100%,150px)}\n/* --- 今天：首页状态与分类时间轴 --- */\n.feast-today-home{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:16px 20px;margin-bottom:20px}\n.feast-today-home .feast-stat{min-width:0;border:0;border-top:1px solid var(--fe-line);border-radius:0;background:transparent;padding:12px 0 0}\n.feast-today-status{grid-column:1/-1;display:flex;flex-direction:column;gap:7px}\n.feast-today-status-h{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}\n.feast-today-title{font-family:var(--fe-serif);font-size:18px;font-weight:600;line-height:1.45;color:var(--fe-title)}\n.feast-today-mood{color:var(--fe-dim);font-size:12.5px}\n.feast-status-line{display:flex;gap:7px;align-items:baseline;flex-wrap:wrap;font-size:12.5px;color:var(--fe-dim)}\n.feast-work-pill{border:1px solid var(--fe-line);border-radius:999px;padding:1px 7px;color:var(--fe-dim);font-size:11.5px;max-width:100%}\n.feast-work-pill.is-on{border-color:var(--fe-accent);color:var(--fe-accent)}\n.feast-work-retained,.feast-reminders{padding-top:8px;border-top:1px solid color-mix(in srgb,var(--fe-line) 65%,transparent);overflow-wrap:anywhere}\n.feast-reminders{margin-top:9px}\n.feast-reminders b{color:var(--fe-title);font-variant-numeric:tabular-nums}\n.feast-actual-stream{display:flex;flex-direction:column;gap:0}\n.feast-actual-row{display:flex;gap:6px 9px;align-items:baseline;flex-wrap:wrap;padding:8px 0;border-bottom:1px solid color-mix(in srgb,var(--fe-line) 65%,transparent)}\n.feast-actual-row:last-child{border-bottom:0}\n/* 宿主隐藏原生勾选框后，通用 input 背景会盖住勾选态；记录选择交回浏览器绘制。 */\n.feast .feast-actual-row>input[type=\"checkbox\"]{appearance:auto;-webkit-appearance:auto;flex:none;width:18px;height:18px;padding:0;margin:0;accent-color:var(--fe-accent)}\n.feast-category{display:inline-block;font-size:11.5px;font-weight:400;line-height:1.5;padding:1px 6px;border:1px solid var(--fe-line);border-radius:999px;color:var(--fe-dim);white-space:normal;max-width:100%;flex:none}\n.feast-tl-row[data-category=\"sleep\"]{--fe-timeline-tone:#8fa0bd}\n.feast-tl-row[data-category=\"work\"]{--fe-timeline-tone:#c3a274}\n.feast-tl-row[data-category=\"commute\"]{--fe-timeline-tone:#86b7aa}\n.feast-tl-row[data-category=\"meal\"]{--fe-timeline-tone:#d5a082}\n.feast-tl-row[data-category=\"personal\"]{--fe-timeline-tone:#ad9cc5}\n.feast-tl-dot{position:absolute;left:7.5px;top:17px;width:8px;height:8px;border-radius:50%;background:var(--fe-timeline-tone,var(--fe-line));pointer-events:none}\n.feast-tl-row.is-now .feast-tl-dot{background:var(--fe-accent);outline:3px solid color-mix(in srgb,var(--fe-accent) 18%,var(--fe-card));outline-offset:2px}\n.feast-tl-row.is-past .feast-tl-dot{opacity:.5}\n.feast-work-preview{border:1px solid var(--fe-accent);border-radius:var(--radius-md,10px);padding:9px 11px;margin-top:9px;background:color-mix(in srgb,var(--fe-accent) 5%,var(--fe-card))}\n.feast-work-compare{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:8px}\n.feast-work-side{border:1px solid var(--fe-line);border-radius:var(--radius-sm,6px);padding:7px 9px;min-width:0}\n.feast-work-side ul{margin:5px 0 0;padding-left:19px;color:var(--fe-dim)}\n.feast-work-actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px}\n.feast-tomorrow-state{margin:6px 0 10px;padding:7px 10px;border-left:2px solid var(--fe-line);background:color-mix(in srgb,var(--fe-ink) 3%,transparent);color:var(--fe-dim)}\n.feast-free-plan{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:10px 0;padding:9px 11px;border:1px solid var(--fe-line);border-radius:var(--radius-md,10px);background:var(--fe-card)}\n.feast-free-plan .feast-note{margin:0;flex:1 1 180px;min-width:min(100%,180px)}\n.feast-timeline-toggle{display:flex;justify-content:space-between;align-items:center;width:100%;margin:10px 0 4px;text-align:left}\n.feast-tl-row[role=\"button\"]:focus-visible,.feast-timeline-toggle:focus-visible{outline:2px solid var(--fe-accent);outline-offset:2px}\n.feast-timeline-details[hidden]{display:none}\n.feast-today-top{grid-column:1/-1;display:flex;gap:7px 10px;align-items:baseline;flex-wrap:wrap;padding:4px 0 15px;border-bottom:1px solid var(--fe-line)}\n.feast-today-top>b{font-size:13px;font-weight:500;color:var(--fe-dim)}\n.feast-today-actual{grid-column:1/-1}\n.feast-today-top .feast-today-title{flex:1 1 100%;font-size:22px;line-height:1.4}\n.feast-current-plan,.feast-today-home .feast-current-plan{grid-column:1/-1;min-width:0;border:0;border-left:3px solid var(--fe-accent);border-radius:var(--radius-sm,6px);padding:14px 16px;background:var(--fe-card)}\n.feast-current-plan .feast-stat-v{font-size:15px;line-height:1.65;color:var(--fe-title)}\n.feast-current-plan .feast-note{margin:4px 0 8px}\n.feast-today-controls{margin-top:24px;padding-top:12px;border-top:1px solid var(--fe-line);min-width:0}\n.feast-today-controls>summary{width:fit-content;max-width:100%;padding:5px 0;font-size:13px;color:var(--fe-dim)}\n.feast-today-controls[open]>summary{margin-bottom:12px;color:var(--fe-ink)}\n/* --- 生活记录、套餐预览与就地回执 --- */\n.feast-journal{display:flex;flex-direction:column;gap:12px;min-width:0;margin-top:16px}\n.feast-memory-card{min-width:0;padding:12px 0;border-bottom:1px solid color-mix(in srgb,var(--fe-line) 65%,transparent);font-size:14px;line-height:1.75}\n.feast-memory-card:last-child{border-bottom:0}\n.feast-memory-card .feast-note{margin-top:4px}\n.feast-memory-card :is(h3,h4){margin:0 0 6px;font-family:var(--fe-serif);font-size:15px;font-weight:600;color:var(--fe-title)}\n.feast-memory-card p{margin:5px 0}\n.feast-preset-preview{min-width:0;margin-top:10px;padding:11px 13px;border:1px solid color-mix(in srgb,var(--fe-line) 65%,transparent);border-radius:var(--radius-sm,6px);background:var(--fe-card);font-size:13px;line-height:1.7}\n.feast-preset-preview .feast-set-n{display:block;margin-bottom:5px}\n.feast-menu-shortcuts{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:10px 0 4px;min-width:0}\n.feast-menu-shortcuts button{flex:0 1 auto;font-size:13px}\n.feast-menu-shortcuts button[aria-pressed=\"true\"]{border-color:var(--fe-accent);background:color-mix(in srgb,var(--fe-accent) 10%,var(--fe-card));font-weight:600}\n.feast [data-menu-feedback] button,.feast [data-combo-status] button{min-width:44px;min-height:44px}\n.feast-menu-page .feast-menu-back{display:inline-flex;align-self:flex-start;align-items:center;width:fit-content;max-width:100%;min-height:44px;margin:0 0 12px}\n.feast-menu-page :is(h2,h3),.feast-combo-page :is(h2,h3){font-weight:600;margin:0 0 7px}\n.feast-combo-page .feast-combo-h{margin:20px 0 9px}\n.feast-menu-list{display:flex;flex-direction:column;gap:3px;border-top:1px solid var(--fe-line)}\n.feast-menu-page :is(button,[role=\"button\"]){min-width:44px;min-height:44px}\n.feast-menu-controls :is(input,select,button),.feast-build-bar :is(input,select){min-height:44px}\n.feast-build>button:not(.feast-chip){min-height:44px}\n.feast-menu-list .feast-menu-row{display:grid;grid-template-columns:18px minmax(0,1fr) auto;align-items:center;gap:8px;width:100%;min-height:44px;padding:8px 10px;border:0;border-bottom:1px solid var(--fe-line);border-radius:0;background:transparent;text-align:left}\n.feast-menu-list .feast-menu-row:hover{background:color-mix(in srgb,var(--fe-accent) 5%,transparent)}\n.feast-menu-mark{position:relative;width:14px;height:14px;border:1px solid color-mix(in srgb,var(--fe-seal) 70%,var(--fe-line));border-radius:50%;opacity:.8}\n.feast-menu-mark::before,.feast-menu-mark::after{content:\"\";position:absolute;background:var(--fe-seal);opacity:.62}\n.feast-menu-mark::before{left:5px;top:2px;width:2px;height:8px;border-radius:2px;transform:rotate(35deg)}\n.feast-menu-mark::after{left:2px;top:5px;width:8px;height:2px;border-radius:2px;transform:rotate(-20deg)}\n.feast-menu-main{display:flex;flex-direction:column;gap:1px;min-width:0}\n.feast-menu-row .feast-card-n{font-size:14px;line-height:1.45;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.feast-menu-meta{color:var(--fe-dim);font-size:12.5px;line-height:1.4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.feast-menu-eaten{color:var(--fe-dim);font-size:12px;white-space:nowrap}\n.feast-menu-discover{margin:14px 0 10px;padding:10px 11px;border:1px solid color-mix(in srgb,var(--fe-line) 75%,var(--fe-accent));border-left:3px solid var(--fe-accent);border-radius:var(--radius-md,10px);background:color-mix(in srgb,var(--fe-accent) 3%,var(--fe-card))}\n.feast-menu-discover-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n.feast-menu-discover-head .feast-block-t{margin:0;flex:1 1 120px}\n.feast-menu-discover-head .feast-note{margin:0;flex:2 1 180px}\n.feast-menu-discover .feast-chip{min-height:44px}\n.feast-menu-recommendations{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:6px;margin-top:8px}\n.feast-menu-recommendations .feast-chip{width:100%;min-height:44px}\n.feast-menu-shortcuts button,.feast-menu-discover button{min-height:44px}\n.feast :is(input,select,textarea){max-width:100%}\n.feast-memory-card textarea{display:block;width:100%;min-width:0;min-height:8em;resize:vertical;line-height:1.65}\n.feast-feedback{margin-top:10px;padding:8px 11px;border-left:2px solid var(--fe-dim);border-radius:var(--radius-sm,6px);background:var(--fe-card);font-size:13px;line-height:1.65;overflow-wrap:anywhere}\n.feast-feedback.is-bad{border-left-color:var(--danger,#b45950)}\n.feast-feedback button{margin-inline-start:10px}\n.feast :is(h1,h2,h3).feast-today-title{margin:0}\n.feast h2.feast-combo-h,.feast h2.feast-day{font-weight:600}\n.feast-daily-title{margin:0 0 12px;font-family:var(--fe-serif);font-size:20px;color:var(--fe-title)}\n.feast-today-content{container-type:inline-size}\n.feast-today-home{grid-template-columns:minmax(0,1fr)}\n.feast-tomorrow-preview{min-width:0}\n.feast-today-home .feast-current-plan{grid-column:auto}\n.feast-today-home .feast-tomorrow-preview{border-top:2px solid var(--fe-line)}\n.feast-tomorrow-preview .feast-combo-h{margin:0 0 8px}\n.feast-tomorrow-preview .feast-tomorrow-state{margin:6px 0;padding:6px 9px}\n.feast-invitation{padding:9px 11px;border:1px solid var(--fe-line);border-radius:6px;margin:10px 0;font-size:14px}\n.feast-thread-day{margin:12px 0 4px;font-size:13px;color:var(--fe-dim)}\n@container(min-width:900px){.feast-today-home{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}.feast-today-home .feast-current-plan{grid-column:1}.feast-today-home .feast-tomorrow-preview{grid-column:2;grid-row:2 / span 2}.feast-today-home [data-ux-island=\"next\"]{grid-column:1}}\n@media(pointer:coarse){.feast-today-content :is(button,input,select,summary,[role=\"button\"]),.feast-date-navigation button,.feast-together-page :is(button,input,select),.feast-view-status button{min-height:44px}.feast-date-navigation button{min-width:44px}.feast-today-content :is(.feast-form,.feast-act),.feast-together-bar,.feast-together-actions{gap:8px}.feast :is(.feast-today-content,.feast-together-page) :is(.feast-flag,.feast-work-pill,.feast-meal,.feast-category,.feast-item-t,.feast-tl-t,.feast-note,.feast-card-m,.feast-tag){font-size:13px}}\n.feast-feedback:empty,.feast-preset-preview:empty{display:none}\n@media(pointer:coarse){\n.feast-combo-page :is(.feast-pick,.feast-set-acts,.feast-combo-selected),.feast-menu-page .feast-menu-recommendations{gap:8px}\n.feast-menu-list{gap:8px}\n}\n@media(max-width:480px){\n.feast-grid{gap:10px}.feast-card,.feast-block,.feast-set,.feast-build{padding:11px 12px}\n.feast-today-home{grid-template-columns:minmax(0,1fr);gap:14px}.feast-today-top .feast-today-title{font-size:20px}\n.feast-today-home .feast-current-plan{padding:12px 13px}\n.feast-tl-row{gap:3px 8px;flex-wrap:wrap;padding:10px 6px 12px 26px}\n.feast-tl-t{width:auto;flex-basis:100%;font-size:12px}.feast-tl-n{flex-basis:100%}.feast-tl-d{font-size:12.5px}\n.feast-actual-row{gap:5px 8px}.feast-actual-row .feast-item-n{flex-basis:100%}\n.feast-form :is(.feast-activity,select),.feast-free-plan .feast-note{flex:1 1 100%;min-width:0}\n.feast-bar .feast-search,.feast-build-bar .feast-search,.feast-together-bar .feast-search{min-width:0;flex-basis:100%}\n.feast-together-bar>input,.feast-free-plan .feast-note{min-width:0}.feast-strip .feast-left{white-space:normal;margin-left:0}\n.feast-item-n{flex-basis:140px}.feast-menu-shortcuts button{flex:1 1 120px}\n.feast-menu-list .feast-menu-row{grid-template-columns:16px minmax(0,1fr);gap:5px 8px;padding:8px 7px}\n.feast-menu-row .feast-menu-eaten{grid-column:2}\n.feast-menu-discover{padding:9px}\n.feast-combo-selected{grid-template-columns:minmax(0,1fr)}\n.feast-build-bar>select{flex:1 1 140px}\n}\n.feast-date-navigation{position:sticky;top:0;z-index:2;max-width:100%;padding:7px 0;background:var(--fe-card);border-bottom:1px solid var(--fe-line);margin-bottom:12px}\n.feast-datebar{display:flex;flex-wrap:wrap;align-items:center;gap:7px}\n.feast-datebar .feast-date-current{font-weight:600;min-width:11em}\n.feast-calendar{max-width:340px;margin-top:8px;padding:10px;border:1px solid var(--fe-line);border-radius:var(--radius-md,10px);background:var(--fe-card)}\n.feast-calendar-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}\n.feast-calendar-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}\n.feast-calendar-grid>span{text-align:center;color:var(--fe-dim);font-size:12px}\n.feast-calendar-grid button{min-width:0;min-height:42px;padding:3px;display:flex;flex-direction:column;align-items:center;gap:1px}\n.feast-calendar-grid button[aria-pressed=\"true\"]{border-color:var(--fe-accent);background:color-mix(in srgb,var(--fe-accent) 10%,var(--fe-card))}\n.feast-calendar-grid button:disabled{opacity:.4;cursor:default}\n.feast-calendar-marks{font-size:11.5px;line-height:1;color:var(--fe-accent);min-height:1em}\n.feast-view-status:empty{display:none}.feast-view-status{margin-bottom:8px}\n.feast-history{container-type:inline-size;display:grid;gap:14px;min-width:0}.feast-history-tools{display:flex;justify-content:flex-end;margin-bottom:10px}.feast-history-status{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 12px}.feast-history-status:empty{display:none}.feast-history-stats{margin:0}.feast-history-stats .feast-stat{display:flex;flex-direction:column;border:0;background:transparent;padding:4px 0;min-width:min(100%,96px)}.feast-history-stats dt{margin:3px 0 0}.feast-history-stats dd{order:-1;margin:0}.feast-history-subtitle,.feast-history-date{margin:0 0 8px;font-size:13px;font-weight:600;line-height:1.6;color:var(--fe-title)}.feast-history-chart .feast-taste-k{width:4.8em}.feast-history-note{margin:0 0 9px}.feast-history-chart+.feast-history-note{margin-top:10px}.feast-history-profile-details{margin-top:10px;padding-top:8px;border-top:1px solid var(--fe-line)}.feast-history-profile-details>summary{width:fit-content;max-width:100%;padding:3px 0;color:var(--fe-dim)}.feast-history-profile-lines{margin:8px 0 0;padding-left:20px;white-space:pre-wrap}.feast-history-profile-lines li+li{margin-top:5px}.feast-history-list{list-style:none;padding:0;margin:0}.feast-history-date-group+.feast-history-date-group{margin-top:14px}.feast-history-date{padding-bottom:4px;border-bottom:1px solid var(--fe-line)}.feast-history-entry .feast-item-t{min-width:3.2em}.feast-history-toggle{margin-top:12px}.feast-history-steps{margin:0;padding-left:20px}.feast-history-steps li+li{margin-top:5px}\n@container(max-width:480px){.feast-today-content :is(.feast-flag,.feast-work-pill,.feast-meal,.feast-category,.feast-item-t,.feast-tl-t,.feast-note){font-size:13px}.feast-history :is(.feast-item-t,.feast-flag,.feast-taste-k,.feast-taste-v,.feast-count){font-size:13px}}\n@media(pointer:coarse){.feast-history :is(button,summary),.feast-history-tools button,.feast-history-status button{min-height:44px}.feast-history :is(.feast-item-t,.feast-flag,.feast-taste-k,.feast-taste-v,.feast-count){font-size:13px}}\n@media(prefers-reduced-motion:reduce){.feast,.feast *,.feast *::before,.feast *::after{animation:none!important;transition:none!important;transform:none!important;scroll-behavior:auto!important}}\n.feast-today-top,.feast-together{border:1px solid var(--fe-line);border-left:4px solid var(--fe-accent);border-radius:var(--radius-md,10px);padding:14px;background:color-mix(in srgb,var(--accent) 5%,var(--fe-card))}\n.feast-today-identity{grid-column:1/-1;border:1px solid var(--fe-line);border-left:4px solid var(--fe-accent);border-radius:10px;padding:12px;background:var(--fe-card)}\n.feast-today-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;border:0;padding:8px 0;background:transparent}\n.feast-today-identity .feast-date-navigation{position:static;margin:0;background:transparent}\n.feast-today-home .feast-timeline-card{grid-column:1;min-width:0;border:1px solid var(--fe-line);border-radius:10px;background:var(--fe-card);padding:14px}\n.feast-timeline-card .feast-current-plan{border:0;padding:0 0 12px;border-bottom:1px solid var(--fe-line)}\n.feast-timeline-card .feast-stat-v{font-size:18px}\n.feast-today-home .feast-today-actual{background:color-mix(in srgb,var(--accent) 6%,var(--surface));padding:12px;border-radius:10px}\n.feast-actual-row::before{content:\"\";width:7px;height:7px;background:var(--fe-accent);border-radius:2px;flex:none}\n.feast-tl-dot{background:var(--fe-card);border:1.5px dashed var(--fe-accent)}\n.feast-tl-row.is-now .feast-tl-dot{background:var(--fe-card)}\n.feast-management,.feast-today-controls{background:transparent;border:1px solid var(--fe-line);border-radius:8px;padding:10px;margin-top:12px}\n.feast-menu-entry{display:flex;gap:6px;align-items:center;min-width:0;border-bottom:1px solid var(--fe-line)}\n.feast-menu-entry .feast-menu-row{flex:1;min-width:0;border-bottom:0}\n.feast-menu-entry>button{flex:none}\n.feast-menu-flavors{margin-top:3px}\n.feast-together-page{container-type:inline-size}\n.feast-together-picks{grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr))}\n@container(min-width:800px){.feast-together-picks{grid-template-columns:repeat(3,minmax(0,1fr))}}\n.feast-combo-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}\n.feast-combo-tabs [aria-selected=\"true\"]{border-color:var(--fe-accent);background:color-mix(in srgb,var(--accent) 12%,var(--surface))}\n.feast-combo-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:12px}\n.feast-combo-page{container-type:inline-size}\n@container(min-width:700px){.feast-combo-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}\n.feast-history-chart{grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}\n.feast-history-chart .feast-taste-row{flex-wrap:wrap;gap:4px}\n.feast-history-chart .feast-taste-k{width:auto;flex:1}\n.feast-history-chart .feast-taste-bar{flex-basis:100%;order:3}\n.feast-radar{display:block;width:100%;max-width:340px;height:auto;margin:0 auto 14px}\n.feast-radar-grid{fill:none;stroke:var(--fe-line);stroke-width:1}\n.feast-radar-area{fill:color-mix(in srgb,var(--fe-accent) 24%,transparent);stroke:var(--fe-accent);stroke-width:2}\n.feast-radar-label{fill:var(--fe-dim);font-size:12px;text-anchor:middle;dominant-baseline:middle}\n@media(pointer:coarse){.feast :is(button,input,select,summary,textarea,[role=\"button\"],a[href]){min-width:44px;min-height:44px}.feast .feast-actual-row>input[type=\"checkbox\"]{width:44px;height:44px}}\n@media(max-width:420px){.feast-menu-entry{flex-wrap:wrap;padding-bottom:6px}.feast-menu-entry .feast-menu-row{flex-basis:100%}.feast-menu-entry>button{margin-left:auto}.feast-datebar .feast-date-current{min-width:0}.feast-calendar{padding:0;border:0;max-width:100%}.feast-today-identity .feast-calendar{margin-inline:-12px;width:calc(100% + 24px);max-width:none}.feast-calendar-grid{gap:0}}\n";

const TABLE = {
  zh: {
    mealTableCount: (count) => `一桌 ${count} 道`,
    daylightRibbon: '24 小时日程 · 00:00–24:00',
    currentBadge: { moon: '月色 · 慢慢休息', sun: '晨光 · 新的一天', cup: '茶歇 · 从容片刻' },
    historyHeatmap: '近 14 天饮食',
    historyHeatmapHint: '按世界时区汇总近 14 天留存的用餐记录，每条计一次；点选日期翻看当日食记。空格不代表当天没有吃饭。',
    historyHeatmapFallbackHint: '按当前可用的最近记录与设备时区统计，每条计一次；点选日期翻看食记。空格不代表当天没有吃饭。',
    historyDayTitle: '当日食记',
    historyDayEmpty: '这一天还没有留下食记，留一页空白也很好。',
    historyDayMeals: '吃过的菜',
    historyDayNotes: '她的感受',
    historyDayNoNotes: '这一天还没有留下感受。',
    historyDayOwner: '你端的',
    historyDaySelf: '她自己选的',
    historyDayBite: '共餐 · 喂她一口',
    historyDayTimeHint: '时间按世界时区显示',
    historyMealCount: (date, count) => `${date} · ${count} 顿`,
    historyHeatLevels: ['0 顿', '1–2 顿', '3+ 顿'],
    historyTasteAll: '累计口味',
    historyTasteRecent: '近 7 天口味',
    historyTasteCompare: '累计口味与近 7 天口味对比',
    togetherFlavorReason: { '辣': '一点热辣，想和你一起热闹起来。', '麻': '舌尖微微发麻，想与你分享这份有趣。', '咸': '熟悉的咸香，适合陪你慢慢吃。', '鲜': '这一口鲜美，想留一半给你。', '甜': '留一点甜，陪你把今天过得柔软些。', '酸': '一点清爽酸意，想和你换换口味。', '苦': '慢慢品这份回甘，也慢慢聊一会儿。', '油': '丰润的一口，想和你分着尝。', '香': '循着这一缕香气，想与你坐一会儿。' },
    togetherCuisineReason: (cuisine) => `想和你慢慢尝尝${cuisine}的滋味。`,
    togetherSimpleReason: '留一个位置，想和你慢慢吃。',
    closeFeedback: '关闭反馈',
    rerollMenu: '换一批',
    togetherPreview: '她最近的口味 · 今日三道',
    inviteDish: (name) => `想和你一起尝尝${name}`,
    comboPresetTab: '现成套餐',
    comboCustomTab: '我攒的桌',
    historyExpandTop: '展开全部',
    historyCollapseTop: '收起为前四道',
    uiActionUncertain: "暂未确认操作结果，请先重试读取。",
    uiReadUpdated: "显示已更新，请核对操作结果。",
    historyRefresh: "刷新记录",
    historyUpdated: "记录已更新。",
    historyLoadFailed: "吃过的记录暂时无法读取，请重试。",
    historyOverview: "吃过的记录",
    historyStart: "从第一口开始",
    historyEmpty: "这里还没有吃过的记录。",
    historyEmptyMenu: "打开「菜单」面板，选一道菜并端给她。",
    historyEmptyReturn: "等她实际吃过，再回到这里点「刷新记录」。只端上桌还不算吃过。",
    historyEatenChart: "吃过的口味均值 · 0–100",
    historyExperienceSummary: "图表描述吃过的经历，每道菜最多按三次计入；吃过不代表喜欢。",
    historyNoGraph: "当前没有可用的口味均值；吃过与明确喜欢是两种记录。",
    historyExplicitLikes: "按每道菜的最新有效反馈，目前明确喜欢 {count} 道。",
    historyProfileDetails: "展开完整画像与原始数值",
    historyMostEatenHint: "最多列出十二道；次数只表示吃过，不代表喜欢。",
    historyRecentHint: "按原记录顺序由近及远，日期和时间按当前设备时区显示。",
    historyRecentCount: "显示当前可用的 {total} 条记录中的 {shown} 条。",
    historyExpandRecent: "展开全部可用记录",
    historyCollapseRecent: "收起为最近 10 条",
    historyReactionsHint: "以下是最近记录的反应；画像按每道菜的最新有效反馈归纳。",
    historyUnknownDate: "日期未知",
    historyUnknownTime: "时间未知",
    historyTasteLabels: {"辣":"辣","麻":"麻","咸":"咸","鲜":"鲜","甜":"甜","酸":"酸","苦":"苦","油":"油","香":"香"},
    uiInitialFailed: "暂时无法读取，请重试。",
    uiActionFailed: "操作未完成，请稍后再试。",
    uiActionDone: "✓ 操作已完成。",
    todayStartLabel: "开始时间（HH:MM）",
    todayEndLabel: "结束时间（HH:MM）",
    todayActivityLabel: "临时安排的活动（可留空）",
    todayTomorrowReady: "明天已安排好",
    todayTomorrowEdit: "调整明天",
    todayTodayOpen: "展开完整时间线",
    todayTodayClose: "收起完整时间线",
    todayTomorrowOpen: "展开明天的时间线",
    todayTomorrowClose: "收起明天的时间线",
    togetherDeclineHint: "「今天不了」只收起这条邀请，不会通知她。",
    togetherIntro: "可以邀请她、为这桌加菜，或互相喂一口。邀请会告诉她；回应由她自己决定。",
    todayInviteHint: "请在「一起吃饭」面板回应。",
    uiContentLanguage: "界面使用英文，菜品与日程保留原文。",
    outfitLabel: "穿着",
    allCuisines: '全部菜系',
    uiUpdating: "正在更新…",
    uiRefreshFailed: "暂未刷新，原内容已保留。",
    uiSavedRefreshFailed: "操作已完成，显示暂未更新；可重试读取。",
    uiDetailFailed: "菜品详情暂未读取，原页面已保留。",
    uiRetry: "重试读取",
    uiSearch: '搜索',
    uiInviteSent: "邀请已发出，等待她回应。",
    uiServeWaiting: (name) => `${name || "餐点"}已上桌，等待她来吃。`,
    uiPresetSaved: (name) => `已应用${name}，已有日程保持原样。`,
    uiReviewTitle: (date) => `${date}的回顾`,
    uiReviewLoading: (date) => `正在读取${date}的回顾…`,
    uiPreviousDay: "上一天",
    uiNextDay: "下一天",
    uiReturnToday: "回到今天",
    uiOpenCalendar: "选择日期",
    uiPreviousMonth: "上个月",
    uiNextMonth: "下个月",
    uiCalendarLoading: "正在读取这个月的记录标记…",
    uiCalendarFailed: "日期标记暂未更新，仍可选择日期。",
  uiCalendarLegend: "● 有实际记录；无标记不代表当天没有活动。",
    uiHasActual: "有可用实际记录",
    uiUnknownRecords: "部分记录暂时无法读取",
    uiNoAvailableRecords: "当前没有可用记录标记",
    uiNewDay: "已经进入新的一天，当前阅读内容和草稿仍保留。",
    uiPlanSent: "邀请已发出，原计划保留，等待她回应。",
    uiRecordsUpdated: "有新记录，已更新实际记录列表。",
    uiExpandRecords: "展开全部实际记录",
    uiCollapseRecords: "收起较早记录",
    uiHistoryPlan: "当时的计划",
    uiHistoryActual: "这一天留下的实际记录",
  actualEmpty: "这一天没有可用的实际记录。",
  actualCoverage: "只列当前仍保存的实际记录；没有记录不代表当天什么也没做。日程只是打算。",
    uiNothingSelected: "请选择日期查看回顾。",
    quickAll: "全部",
    quickLiked: "她喜欢的",
    quickUntried: "还没尝过",
    quickRecent: "最近吃过",
    menuFilterGroup: "筛选菜单",
    discoverTitle: "给你几道推荐",
    discover: "今天换换口味",
    discoverEmpty: "当前筛选下没有可推荐的菜。",
    discoverHint: "最多三道候选，挑选不等于吃过。",
    saving: "正在保存…",
    saved: "已保存",
    previewing: "正在预览…",
    controlsTitle: "生活设置与调整",
    pastTitle: "生活回顾与往期",
    presetTitle: "生活提醒预设",
    presetHint: "只调整下面列出的提醒设置，不改工作规则、饭点时刻、联动或已有日程。应用后仍能单独调整。",
    presetQuiet: "安静陪伴",
    presetDaily: "日常生活",
    presetLively: "多一点互动",
    presetPreview: "预览修改",
    presetApply: "确认应用这套设置",
    presetCancel: "取消预览",
    presetCurrent: "当前",
    presetAfter: "应用后",
    presetNoChanges: "已经是这套设置，无需修改。",
    presetUnavailable: "当前宿主未提供保存配置接口，只能预览。",
    presetOn: "开启",
    presetOff: "关闭",
    presetEmpty: "未设置",
    presetFields: {"mealReminder":"饭点提醒","mealMaxRetries":"每顿最多再催几次","lifeFreeEnabled":"自由时间提醒","lifeFreeSlots":"自由时间档位","lifeFreeBusyCall":"忙着的时候也叫","lifeMomentEvents":"时段切换事件","lifeFreeAskReport":"提醒她报备"},
    allCats: '全部类别',
    search: '搜菜名 / 产地 / 食材',
    random: '随机一道',
    serve: '端给她',
    serving: '端过去了…',
    back: '← 回菜单',
    pending: '还在她面前',
    pendingHint: '等她用 feast_eat 尝',
    pendingLeft: (m) => (m > 0 ? `还剩约 ${m} 分钟` : '就快收了'),
    pendingGone: '已经收走了',
    matched: (n, total) => `筛出 ${n} 道 / 共 ${total} 道`,
    all: (n) => `共 ${n} 道菜`,
    eatenTimes: (n) => (n ? `吃过 ${n} 回` : '还没吃过'),
    ingredients: '食材',
    method: '做法',
    servingLabel: '上桌',
    taste: '味道',
    texture: '口感',
    aroma: '香气',
    finish: '余韵',
    prose: '这一道吃下去',
    tags: '标签',
    statTotal: '吃过多少回',
    statToday: '今天',
    statKnown: '尝过的菜',
    profile: '口味画像',
    noProfile: '还没吃过什么，画像还是空的。',
    top: '吃得最多',
    recent: '最近几口',
    reactions: '她记过的反应',
    miss: '那次不太对付',
    owner: '主人端的',
    ownerBite: '主人喂的一口',
    like: '好吃',
    dislike: '不对付',
    ok: '一般',
    empty: '没有符合条件的菜。',
    loading: '翻菜单…',
    failed: (e) => `取不到数据：${e}`,
    served: (n) => `端过去了：${n}`,
    /* --- 通用回执（0.7.2：以前这些是散在各处的硬编码中文，切英文也不变） --- */
    sayOk: '记下了',
    sayNo: '不行',
    sayCancel: '取消',
    retract: '收回',
    retracted: (n) => `收回来了：${n}`,
    retractNone: '现在没有摆在她面前的菜。',
    more: (n) => `再看 ${n} 道`,
    shownOf: (a, b) => `画了 ${a} / ${b} 道`,
    /* --- 套餐面板 --- */
    comboPresets: '现成的套餐',
    comboCustom: '你自己攒的',
    comboNone: '还没攒过。下面勾几道，起个名字存下来。',
    comboBuild: '攒一桌',
    comboNamePh: '给这一桌起个名字',
    comboSearchPh: '搜菜名 / 菜系 / 关键词',
    comboCandidates: '候选菜',
    comboSelected: '已选内容',
    comboRemoveOne: '移除',
    comboNoSelected: '还没选菜；搜索后点候选加入。',
    comboNoCandidates: '没有符合条件的候选菜。',
    comboCandidateCount: (n, total) => `候选 ${n} / ${total} 道`,
    comboRemoveDish: (name) => `移除 ${name}`,
    comboLimit: (max) => `一桌最多 ${max} 道。`,
    comboSize: (n) => `${n} 道`,
    comboSaved: (name) => `存下来了：${name}`,
    comboUpdated: (name) => `改好了：${name}`,
    comboDeleted: '删掉了。',
    comboPicked: (n, max) => `已选 ${n} / ${max} 道`,
    comboPick: '换一桌',
    comboServe: '端这一桌',
    comboPicking: '配菜中…',
    comboSaving: '存…',
    comboRemove: '删',
    comboConfirmRemove: '再点一次就删掉',
    comboEdit: '改',
    comboEmpty: '这一桌配不出菜来。',
    comboHint: '搜索或筛选候选，点选加入；已选区可移除。可以直接端桌，也能起名保存。',
    comboTable: '这一桌',
    comboLeft: (n, t) => `还剩 ${n} / ${t} 道`,
    comboMissing: (s) => `少配了：${s}`,
    comboNoDish: '这一桌一道菜都选上',
    /* --- 一起吃饭（菜单面板顶部那条） --- */
    togetherNow: (min) => `正一起吃${min ? ` · ${min} 分钟了` : ''}`,
    togetherStartedByOwner: '起头的是主人',
    togetherStartedByHer: '起头的是她',
    togetherInvite: '🍽 一起吃',
    togetherInvitePh: '想先跟她说一句（可留空）',
    togetherHerAsk: (m) => `🍽 她说想和你一起吃饭（还剩约 ${m} 分钟）`,
    togetherAccept: '好，一起吃',
    togetherDecline: '今天不了',
    togetherEnd: '散桌',
    togetherOwnerAte: '主人也在吃',
    togetherNoDish: '只按你说的这句记',
    togetherBites: (n) => `喂过 ${n} 口`,
    togetherBack: (n) => `她分了你一口 ${n}`,
    togetherBackOk: '接过来',
    togetherBackNo: '下次吧',
    togetherBackYes: '接过去了',
    togetherBackNoDone: '这次没要',
    togetherTakePh: '我在吃…（一句话就行）',
    togetherTake: '记下来',
    togetherTakeThis: '我也吃这道',
    togetherBiteThis: '喂她一口',
    togetherLastEnd: (why) => `刚才那顿：${why}`,
    togetherEndWhyFinished: '她那份吃完了',
    togetherEndWhyOwner: '主人说散了',
    togetherEndWhyTtl: '放太久了，收了',
    togetherEndWhyHer: '她先收了',
    /* --- 一起吃饭页（0.16.0 独立面板） --- */
    togetherPageIdle: '现在没在一起吃',
    togetherPageEmpty: (m) => `她那份吃完了 · 还能再加一道（约 ${m} 分钟）`,
    togetherAddTitle: '再来一道',
    togetherSearchPh: '搜菜名 / 食材 / 口味',
    togetherFeedThis: '端进这桌',
    togetherNoResult: '没搜到菜',
    togetherOnTable: (n) => `桌上还有 ${n} 道`,
    togetherHint: '她吃完不会立刻收桌：宽限之内可以再加菜、喂一口，或者你自己散桌。',
    togetherRecommendTab: '推荐',
    togetherRecommendTitle: '先挑几道',
    togetherAllTab: (n) => `全部菜单 · ${n}`,
    togetherRecommendHint: '随口挑了几道；不合口味就换一批。',
    togetherReroll: '换一批',
    togetherUntried: '还没吃过，尝个新味道',
    togetherEaten: (n) => `吃过 ${n} 回`,
    togetherRecommendEmpty: '这批没挑出来，去全部菜单慢慢选。',
    togetherAllCount: (n) => `当前筛出 ${n} 道`,
    togetherMore: (n) => `再看 ${n} 道`,
    togetherShown: (shown, total) => `已显示 ${shown} / ${total} 道`,
    togetherBackRecommend: '回到推荐',
    togetherGoPage: '完整操作在「一起吃饭」页',
    /* --- 今天（她的一天）面板 --- */
    dayNow: '此刻',
    dayNowAt: (hm) => `现在是 ${hm}`,
    daySleeping: '她睡着了',
    dayNothingNow: '这会儿没有安排',
    dayToday: '今天',
    dayTomorrow: '明天',
    dayPast: '往期',
    dayNoDay: '这一天她还没想好怎么过。',
    dayOff: '「她的一天」现在关着。到世界配置 →「她的一天」打开总开关。',
    dayAsk: '请她写明天',
    dayAsking: '已经跟她说了…',
    dayAskAgain: '请她重新想想',
    dayAskAgainHint: '她写好了才会盖掉现在这一版；不想改就留着。',
    dayRewriteConfirm: '明天她已经写好了。要请她重写吗？她想好了才会盖掉现在这一版。',
    dayWaiting: '在等她写。她没写的话，会先按一份简单安排过这一天。',
    daySourceCoo: '她自己写的',
    daySourceTemplate: '系统先排的',
    daySourcePending: '等她写',
    daySourceManual: '改过的',
    dayChange: '临时改主意',
    dayChangePh: '做什么（留空 = 不做了）',
    dayChangeGo: '改这一段时间',
    dayChangeHint: '填一段时间和一件事；不想做了就把「做什么」留空，那一段时间会空出来。原来压在这段上的安排会被截断或拆开。已经过去的时间改不了（那是事实）。点时间线上任意一段，会把它填进这里。',
    dayChangePicked: (s, e, a) => `已填入 ${s}–${e} ${a}，改完按「改这一段时间」。`,
    dayChanges: (n) => `临时改过 ${n} 次`,
    dayCount: (n) => `${n} 段`,
    dayClickHint: '点这一段改主意',
    dayNoPast: '还没有往期的那一天。',
    dayBack: '← 收起',
    dayMeal: '饭点',
    todayPlanTitle: '此刻的安排', todayActualTitle: '今天留下的事', todayNextTitle: '接下来',
    todayPlanDisclaimer: '这是计划，不代表事情已经发生。', todayActualEmpty: '还没有记下事情。',
    todayUpcoming: '接下来', todayPendingMeal: '有一份餐点还在等她', todayTogetherInvite: '她邀请你一起吃饭', todayTogetherActive: '你们正在一起吃饭',
    todayDate: '日期', todayMood: (m) => `心情：${m}`, todayWorking: '今天上班', todayNotWorking: '今天不上班', todayWorkUnknown: '还没安排',
    todayWorkReadError: '今天的安排读取失败', todayWorkRetained: '已关闭后续排班，今天的工作安排仍保留。', todayWorkAdjust: '调整今天',
    tomorrowWorkRetained: '已关闭后续排班，明天的工作安排仍保留。',
    reminderMeal: '饭点提醒', reminderFree: '自由时间提醒', reminderOff: '提醒已关闭', reminderUnavailable: '记录读取失败',
    reminderMealPaused: '她说今天不吃了', reminderFreePaused: '今天先别叫了', reminderUnconfigured: '未设置档位', reminderFinished: '今天没有下一档',
    reminderHer: '她自己定的', reminderConfig: '来自设置', reminderBusy: '按当前安排，这一档忙时不提醒',
    reminderAsleep: '按当前安排，这一档睡着时不提醒', reminderCheckIn: '按当前安排，这一档忙时只报备',
    reminderDue: '已到时间，等待下一次检查', reminderCatchUp: '待补提醒', reminderRetry: '待再次提醒',
    reminderWaiting: '这一档已提醒，等待回应', reminderCatchUpSlot: '补一档',
    reminderFreeSkipped: (slot, doing) => `${slot === '补' ? '补提醒' : slot} 没提醒 · ${doing ? `当时在${doing}` : '当时正忙'}`,
    todayCategory: { sleep: '睡眠', work: '工作', commute: '通勤', meal: '用餐', personal: '个人' },
    todayTomorrowEmpty: '明天还没有计划。', todayTomorrowPending: '已经请求她写明天，仍在等待回应。', todaySourceMissing: '尚未生成',
    todayTomorrowPendingAt: (s) => `请求发出于 ${s}`, todayTomorrowRequestAt: (s) => `请求时间：${s}`, todayTomorrowUpdatedAt: (s) => `更新时间：${s}`, todayTomorrowSummary: '明天摘要', todayTomorrowNoActivities: '还没有主要活动。', homeLabel: '家', todayTomorrowCoo: '明天的计划由她写下。', todayTomorrowTemplate: '明天暂由日程模板安排。',
    todayFreePlan: '请她想想空出来的时间', todayFreePending: '已经请她看看空出来的时间。', todayFreeNone: '今天没有明确留出的时间段。',
    workCompareTitle: '确认今天不上班', workBefore: '当前安排', workAfter: '不上班后', workNoChanges: '没有识别到工作或通勤时段；只会更新上班状态。',
    workCancel: '取消', workConfirm: '确认修改', workConflictNote: (n) => `仍有 ${n} 段工作安排未清理。`, workUndo: '撤销关闭上班', workUndoing: '正在撤销…',
    todayPlanSendAt: (s) => `请求时间：${s}`, todayPlanUpdatedAt: (s) => `更新时间：${s}`, todayTimelineLabel: '分类时间轴', todayTimelineOpen: '展开完整时间线', todayTimelineClose: '收起完整时间线', todayCategoryAuto: '自动分类', todayCategoryLabel: '活动分类', workPreviewTitle: '原安排与自由安排', workPreviewCancel: '取消', workPreviewConfirm: '确认今天不上班',
    workCategory: '工作', sleepCategory: '睡眠', commuteCategory: '通勤', mealCategory: '用餐', personalCategory: '个人',
    workActivity: '上班', sleepActivity: '睡觉', commuteActivity: '通勤', mealActivity: '吃饭', personalActivity: '自己的时间',
    workPreviewStale: '预览已过期，请重新预览后确认。',
    todayActualMeal: '餐食', todayActualActivity: '活动',
    todayStorage: '存储问题', todayReload: '重新读取', todayRestore: '从备份恢复', todayRestoreConfirm: (n) => `确认从备份恢复「${n}」？当前内容会被替换。`,
    todayThreadTitle: '还想继续的小事', todayThreadPh: '记下一个想法…', todayThreadAdd: '记下想法', todayThreadOwner: '主人记下', todayThreadCoo: '她留下', todayThreadDone: '做过了', todayThreadDrop: '先放下', todayThreadDoneLabel: '做过了', todayThreadDropLabel: '先放下',
    todayPlanRetry: '重新发送', todayPlanRetryConfirm: '明天的计划还在等待中。要重新发送请求吗？',
    /* --- 长期工作排程 / 仅修改今天的安排 --- */
    workTitle: '上不上班（持续生效）', workOn: '开启长期工作排程', workOff: '关闭长期工作排程',
    workPolicyEnabled: '长期工作排程：开启', workPolicyDisabled: '长期工作排程：关闭',
    workPolicyHint: '关闭后，所有上班类日型（上班、加班、摸鱼、居家轻办公）的权重都会变为 0，直到重新开启。已有计划不会自动更改，可在下方另行调整。',
    workPolicyError: '工作排程规则读取或保存失败，暂时无法切换。', workPolicySaving: '正在保存…',
    workDailyTitle: '仅修改今天的安排', workTodayOn: '今天照原安排上班', workTodayOff: '今天不上班（仅今天）',
    workHint: '这里只改今天的日程，不影响长期工作排程。不上班会先显示预览，确认后移除日程里的工作事件，其他安排保留。',
    workNone: '今天还没有可修改的日程；长期工作排程开关仍可使用。',
    mealByHer: '饭点由她定',
    mealByConfig: '饭点走配置',
    mealHerSlots: (s) => `她定的是 ${s}`,
    mealDefaultSlots: (s) => `默认档位 ${s}`,
    /* --- 自由时间 --- */
    freeTitle: '她自己的时间',
    freeOff: '自由时间关着。',
    freeDone: (n) => `今天记了 ${n} 件`,
    freeNext: (hm) => `下一档 ${hm}`,
    freeNone: '还没有排档',
    freeSkipped: '今天不按点叫了（她随时能自己动）',
    freeNotYet: '今天还没记过什么（不记也不影响她做事）。',
    freeHint: '到点轻声提醒她。清单只是例子，想做什么、做多少都由她。睡着时不叫；忙时是否提醒可在配置里调整。',
    freeSkippedSlot: (doing) => `没叫：她那会儿在${doing}`,
    freeSkippedHint: '（想让她上班时也叫：配置 →「她自己的时间」→「忙着的时候也叫」）',
    freeSkipToday: '今天先别叫了',
    freeSkipDone: '好了，今天剩下的档不叫了。',
    freeStart: '现在就想动',
    freeStartDone: '行，这会儿就由她自己安排。',
  },
  en: {
    mealTableCount: (count) => `Meal · ${count} dishes`,
    daylightRibbon: '24-hour schedule · 00:00–24:00',
    currentBadge: { moon: 'Moonlight · Time to rest', sun: 'Morning light · A new day', cup: 'Tea break · A quiet moment' },
    historyHeatmap: 'Meals over the last 14 days',
    historyHeatmapHint: 'Retained meal records over 14 days in the world time zone, counting each record once. Select a date to read its food journal; an empty cell does not mean no meals were eaten.',
    historyHeatmapFallbackHint: 'Available recent records in your device time zone, counting each record once. Select a date to read its journal; an empty cell does not mean no meals were eaten.',
    historyDayTitle: 'Daily food journal',
    historyDayEmpty: 'No food memories were saved for this day. It is fine to leave a little space.',
    historyDayMeals: 'Dishes eaten',
    historyDayNotes: 'Her thoughts',
    historyDayNoNotes: 'No thoughts were saved for this day yet.',
    historyDayOwner: 'Served by you',
    historyDaySelf: 'Chosen by her',
    historyDayBite: 'Together · a bite fed by you',
    historyDayTimeHint: 'Times shown in the world time zone',
    historyMealCount: (date, count) => `${date} · ${count} ${count === 1 ? 'meal' : 'meals'}`,
    historyHeatLevels: ['0 meals', '1–2 meals', '3+ meals'],
    historyTasteAll: 'Overall taste',
    historyTasteRecent: 'Last 7 days',
    historyTasteCompare: 'Overall taste compared with the last 7 days',
    togetherFlavorReason: { '辣': 'A little heat to share a lively moment with you.', '麻': 'A playful tingle worth sharing with you.', '咸': 'Familiar savory comfort for a slow meal together.', '鲜': 'A delicious savory bite, with half saved for you.', '甜': 'A little sweetness to soften the day together.', '酸': 'A bright, tangy bite to try together.', '苦': 'Let’s linger over the mellow finish and a little conversation.', '油': 'A rich bite to split and savor together.', '香': 'Follow the aroma and sit with me a while.' },
    togetherCuisineReason: (cuisine) => `Let’s take our time exploring ${cuisine} together.`,
    togetherSimpleReason: 'A place saved for you, and time to eat slowly.',
    closeFeedback: 'Dismiss feedback',
    rerollMenu: 'Show another three',
    togetherPreview: 'Her recent tastes · Three for today',
    inviteDish: (name) => `Let’s try ${name} together`,
    comboPresetTab: 'Ready-made tables',
    comboCustomTab: 'My tables',
    historyExpandTop: 'Show all',
    historyCollapseTop: 'Show the first four',
    uiActionUncertain: "The action result is unconfirmed. Read the latest state before trying again.",
    uiReadUpdated: "The display is updated. Please check the action result.",
    historyRefresh: "Refresh records",
    historyUpdated: "Records updated.",
    historyLoadFailed: "Eating history could not be loaded. Please retry.",
    historyOverview: "Eating history",
    historyStart: "Start with a first bite",
    historyEmpty: "No meals have been recorded here yet.",
    historyEmptyMenu: "Open the Menu panel, choose a dish and serve it to her.",
    historyEmptyReturn: "After she eats it, return here and choose Refresh records. Serving alone does not count as eating.",
    historyEatenChart: "Eaten flavour averages · 0–100",
    historyExperienceSummary: "This chart describes what she ate, counting each dish up to three times. Eating a dish does not mean she likes it.",
    historyNoGraph: "No flavour averages are available. Eating a dish and explicitly liking it are separate records.",
    historyExplicitLikes: "Based on each dish’s latest valid feedback, {count} dishes are explicitly liked.",
    historyProfileDetails: "Show full profile and exact values",
    historyMostEatenHint: "Up to twelve dishes. Counts describe eating history, not likes.",
    historyRecentHint: "Newest records first, in their original order. Dates and times use this device’s time zone.",
    historyRecentCount: "Showing {shown} of {total} currently available records.",
    historyExpandRecent: "Show all available records",
    historyCollapseRecent: "Show only the latest 10",
    historyReactionsHint: "These are recent logged reactions. The profile uses each dish’s latest valid feedback.",
    historyUnknownDate: "Unknown date",
    historyUnknownTime: "Unknown time",
    historyTasteLabels: {"辣":"Heat","麻":"Numbing","咸":"Saltiness","鲜":"Umami","甜":"Sweetness","酸":"Sourness","苦":"Bitterness","油":"Oiliness","香":"Aroma"},
    uiInitialFailed: "Could not load. Please try again.",
    uiActionFailed: "The action did not complete. Please try again later.",
    uiActionDone: "✓ Action completed.",
    todayStartLabel: "Start time (HH:MM)",
    todayEndLabel: "End time (HH:MM)",
    todayActivityLabel: "Activity for this time (optional)",
    todayTomorrowReady: "Tomorrow is planned",
    todayTomorrowEdit: "Adjust tomorrow",
    todayTodayOpen: "Expand full timeline",
    todayTodayClose: "Collapse full timeline",
    todayTomorrowOpen: "Expand tomorrow’s timeline",
    todayTomorrowClose: "Collapse tomorrow’s timeline",
    togetherDeclineHint: "“Not today” only dismisses this invitation. She will not be notified.",
    togetherIntro: "Invite her, add dishes to the table, or share a bite. The invitation tells her; she decides how to respond.",
    todayInviteHint: "Respond on the Eating together panel.",
    uiContentLanguage: "The interface is in English. Dishes and plans keep their original language.",
    outfitLabel: "Wearing",
    allCuisines: 'All cuisines',
    uiUpdating: "Updating…",
    uiRefreshFailed: "Could not refresh. The current content is still here.",
    uiSavedRefreshFailed: "The action completed, but the view has not refreshed. Retry reading.",
    uiDetailFailed: "Could not load this dish. The current view is still here.",
    uiRetry: "Retry reading",
    uiSearch: 'Search',
    uiInviteSent: "Invitation sent; waiting for her response.",
    uiServeWaiting: (name) => `${name || "The meal"} is on the table, waiting for her.`,
    uiPresetSaved: (name) => `${name} applied. Existing plans stay as they are.`,
    uiReviewTitle: (date) => `Review of ${date}`,
    uiReviewLoading: (date) => `Loading the review for ${date}…`,
    uiPreviousDay: "Previous day",
    uiNextDay: "Next day",
    uiReturnToday: "Back to today",
    uiOpenCalendar: "Choose a date",
    uiPreviousMonth: "Previous month",
    uiNextMonth: "Next month",
    uiCalendarLoading: "Loading this month’s record markers…",
    uiCalendarFailed: "Could not update the markers. Dates are still selectable.",
  uiCalendarLegend: "● Actual records available. No marker does not mean nothing happened.",
    uiHasActual: "Actual records available",
    uiUnknownRecords: "Some records could not be read",
    uiNoAvailableRecords: "No available record markers",
    uiNewDay: "A new day has started. Your current view and drafts are still here.",
    uiPlanSent: "Invitation sent. The original plan stays until she responds.",
    uiRecordsUpdated: "New actual records are shown below.",
    uiExpandRecords: "Show all actual records",
    uiCollapseRecords: "Hide earlier records",
    uiHistoryPlan: "The plan for that day",
  actualEmpty: "No actual records are available for this day.",
  actualCoverage: "Only records still stored are listed. Missing records do not mean nothing happened. Plans remain intentions.",
    uiHistoryActual: "Actual records for this day",
    uiNothingSelected: "Choose a date to review.",
    quickAll: "All",
    quickLiked: "She likes",
    quickUntried: "Not tried",
    quickRecent: "Recently eaten",
    menuFilterGroup: "Filter menu",
    discoverTitle: "A few picks for you",
    discover: "Try a different flavour",
    discoverEmpty: "No recommendations match these filters.",
    discoverHint: "Up to three ideas. Choosing is not eating.",
    saving: "Saving…",
    saved: "Saved",
    previewing: "Preparing preview…",
    controlsTitle: "Life settings and adjustments",
    pastTitle: "Life reviews and past days",
    presetTitle: "Life reminder presets",
    presetHint: "Only the reminder settings listed below change. Work rules, meal times, integrations and existing plans stay as they are. You can still adjust settings individually.",
    presetQuiet: "Quiet company",
    presetDaily: "Everyday life",
    presetLively: "A little more interaction",
    presetPreview: "Preview changes",
    presetApply: "Confirm and apply these settings",
    presetCancel: "Cancel preview",
    presetCurrent: "Current",
    presetAfter: "After applying",
    presetNoChanges: "These settings already match.",
    presetUnavailable: "This host does not provide configuration saving. Preview only.",
    presetOn: "On",
    presetOff: "Off",
    presetEmpty: "Not set",
    presetFields: {"mealReminder":"Meal reminders","mealMaxRetries":"Maximum meal retries","lifeFreeEnabled":"Free-time reminders","lifeFreeSlots":"Free-time slots","lifeFreeBusyCall":"Call while busy","lifeMomentEvents":"Schedule-change events","lifeFreeAskReport":"Ask for a check-in"},
    allCats: 'All categories',
    search: 'Search name / region / ingredient',
    random: 'Surprise me',
    serve: 'Put it down for her',
    serving: 'Serving…',
    back: '← Back to menu',
    pending: 'waiting in front of her',
    pendingHint: 'until she eats it with feast_eat',
    pendingLeft: (m) => (m > 0 ? `about ${m} min left` : 'almost over'),
    pendingGone: 'already cleared away',
    matched: (n, total) => `${n} of ${total} dishes`,
    all: (n) => `${n} dishes`,
    eatenTimes: (n) => (n ? `eaten ${n}×` : 'never eaten'),
    ingredients: 'Ingredients',
    method: 'Method',
    servingLabel: 'At the table',
    taste: 'Flavour',
    texture: 'Texture',
    aroma: 'Aroma',
    finish: 'Aftertaste',
    prose: 'How it eats',
    tags: 'Tags',
    statTotal: 'Meals eaten',
    statToday: 'Today',
    statKnown: 'Dishes known',
    profile: 'Taste profile',
    noProfile: 'Nothing eaten yet.',
    top: 'Most eaten',
    recent: 'Recent bites',
    reactions: 'Logged reactions',
    miss: 'that one missed',
    owner: 'served',
    ownerBite: 'a bite, fed by you',
    like: 'liked',
    dislike: 'missed',
    ok: 'ok',
    empty: 'Nothing matches.',
    loading: 'Loading…',
    failed: (e) => `Failed to load: ${e}`,
    served: (n) => `Served: ${n}`,
    /* --- shared receipts (0.7.2: these used to be hard-coded Chinese) --- */
    sayOk: 'Noted',
    sayNo: 'Cannot',
    sayCancel: 'Cancel',
    retract: 'Take back',
    retracted: (n) => `Taken back: ${n}`,
    retractNone: 'Nothing is sitting in front of her right now.',
    more: (n) => `Show ${n} more`,
    shownOf: (a, b) => `showing ${a} of ${b}`,
    /* --- combo panel --- */
    comboPresets: 'Ready-made sets',
    comboCustom: 'Your own tables',
    comboNone: 'None yet. Pick a few dishes below and save the table.',
    comboBuild: 'Build a table',
    comboNamePh: 'Name this table',
    comboSearchPh: 'Search dish / cuisine / keyword',
    comboCandidates: 'Candidates',
    comboSelected: 'Selected',
    comboRemoveOne: 'Remove',
    comboNoSelected: 'No dishes picked. Search and choose a candidate to add it.',
    comboNoCandidates: 'No candidates match this search.',
    comboCandidateCount: (n, total) => `${n} of ${total} candidates`,
    comboRemoveDish: (name) => `Remove ${name}`,
    comboLimit: (max) => `A table can hold up to ${max} dishes.`,
    comboSize: (n) => `${n} dishes`,
    comboSaved: (name) => `Saved: ${name}`,
    comboUpdated: (name) => `Updated: ${name}`,
    comboDeleted: 'Table deleted.',
    comboPicked: (n, max) => `${n} / ${max} picked`,
    comboPick: 'Preview',
    comboServe: 'Serve this table',
    comboPicking: 'Resolving…',
    comboSaving: 'Saving…',
    comboRemove: 'Delete',
    comboConfirmRemove: 'Click again to delete',
    comboEdit: 'Edit',
    comboEmpty: 'Nothing resolves for this table.',
    comboHint: 'Search or filter candidates, then choose dishes. Remove them under Selected. Serve now, or name and save the table.',
    comboTable: 'This table',
    comboLeft: (n, t) => `${n} of ${t} left`,
    comboMissing: (s) => `Missing: ${s}`,
    comboNoDish: 'Pick at least one dish',
    /* --- eating together (the bar at the top of the menu panel) --- */
    togetherNow: (min) => `Eating together${min ? ` · ${min} min in` : ''}`,
    togetherStartedByOwner: 'you started it',
    togetherStartedByHer: 'she started it',
    togetherInvite: '🍽 Eat together',
    togetherInvitePh: 'Say something first (optional)',
    togetherHerAsk: (m) => `🍽 She asked you to eat together (about ${m} min left)`,
    togetherAccept: 'Okay, let’s eat',
    togetherDecline: 'Not today',
    togetherEnd: 'Clear the table',
    togetherOwnerAte: 'you are eating',
    togetherNoDish: 'from your words',
    togetherBites: (n) => `${n} bites fed`,
    togetherBack: (n) => `She offered you a bite of ${n}`,
    togetherBackOk: 'Take it',
    togetherBackNo: 'Next time',
    togetherBackYes: 'taken',
    togetherBackNoDone: 'declined',
    togetherTakePh: 'I am eating… (one line is enough)',
    togetherTake: 'Note it',
    togetherTakeThis: 'I’m having this too',
    togetherBiteThis: 'Feed her a bite',
    togetherLastEnd: (why) => `Last meal: ${why}`,
    togetherEndWhyFinished: 'her share was finished',
    togetherEndWhyOwner: 'you called it',
    togetherEndWhyTtl: 'it sat too long',
    togetherEndWhyHer: 'she closed it',
    /* --- eating-together page (own panel, 0.16.0) --- */
    togetherPageIdle: 'Not eating together right now',
    togetherPageEmpty: (m) => `She finished · you can still add one more (about ${m} min)`,
    togetherAddTitle: 'Add one more dish',
    togetherSearchPh: 'Search dish, ingredient or taste',
    togetherFeedThis: 'Put it on this table',
    togetherNoResult: 'No dish found',
    togetherOnTable: (n) => `${n} left on the table`,
    togetherHint: 'The table no longer closes the moment she finishes: add a dish or feed her within the grace period, or clear it yourself.',
    togetherRecommendTab: 'Recommended',
    togetherRecommendTitle: 'A few picks for you',
    togetherAllTab: (n) => `All dishes · ${n}`,
    togetherRecommendHint: 'A few random picks. Not your taste? Roll again.',
    togetherReroll: 'Roll again',
    togetherUntried: 'Not tried yet',
    togetherEaten: (n) => `Eaten ${n} times`,
    togetherRecommendEmpty: 'No picks this time. Browse all dishes instead.',
    togetherAllCount: (n) => `${n} dishes match`,
    togetherMore: (n) => `Show ${n} more`,
    togetherShown: (shown, total) => `Showing ${shown} / ${total}`,
    togetherBackRecommend: 'Back to picks',
    togetherGoPage: 'Full controls are on the Eating together page',
    /* --- 今天（她的一天）面板 --- */
    dayNow: 'Right now',
    dayNowAt: (hm) => `${hm} now`,
    daySleeping: 'She is asleep',
    dayNothingNow: 'Nothing planned this minute',
    dayToday: 'Today',
    dayTomorrow: 'Tomorrow',
    dayPast: 'Earlier days',
    dayNoDay: 'She has not decided how to spend this day yet.',
    dayOff: 'Her day is off. Open World settings → Her day to turn it on.',
    dayAsk: 'Ask her to write tomorrow',
    dayAsking: 'Asked her…',
    dayAskAgain: 'Ask her to rethink it',
    dayAskAgainHint: 'Her version is only replaced if she actually writes a new one.',
    dayRewriteConfirm: 'She has already written tomorrow. Ask her to rewrite it? Only a new reply from her replaces the current one.',
    dayWaiting: 'Waiting for her. A simple schedule will be used if she does not write one.',
    daySourceCoo: 'written by her',
    daySourceTemplate: 'a simple schedule',
    daySourcePending: 'waiting for her',
    daySourceManual: 'adjusted',
    dayChange: 'Change of plan',
    dayChangePh: 'what she does (blank = skip it)',
    dayChangeGo: 'Change this block',
    dayChangeHint: 'Give a time range and an activity; leave the activity blank to skip that stretch instead. Whatever was planned there is trimmed or split. Hours that are already over cannot be changed — they are what happened. Clicking any row on the timeline fills it in here.',
    dayChangePicked: (s, e, a) => `Filled in ${s}–${e} ${a} — press “Change this block”.`,
    dayChanges: (n) => `adjusted ${n}×`,
    dayCount: (n) => `${n} blocks`,
    dayClickHint: 'Click to change this stretch',
    dayNoPast: 'Nothing here yet.',
    dayBack: '← Close',
    dayMeal: 'Meal',
    todayPlanTitle: 'Planned for now', todayActualTitle: 'What happened today', todayNextTitle: 'Up next',
    todayPlanDisclaimer: 'This is a plan, not a record of what happened.', todayActualEmpty: 'Nothing has been noted yet.',
    todayUpcoming: 'Coming up', todayPendingMeal: 'A meal is still waiting for her', todayTogetherInvite: 'She invited you to eat together', todayTogetherActive: 'You are eating together',
    todayDate: 'Date', todayMood: (m) => `Mood: ${m}`, todayWorking: 'Working today', todayNotWorking: 'Off today', todayWorkUnknown: 'Not scheduled yet',
    todayWorkReadError: 'Could not load today’s plans', todayWorkRetained: 'Future work scheduling is off. Today’s work plans are still on the schedule.', todayWorkAdjust: 'Adjust today',
    tomorrowWorkRetained: 'Future work scheduling is off. Tomorrow’s work plans are still on the schedule.',
    reminderMeal: 'Meal reminder', reminderFree: 'Free-time reminder', reminderOff: 'Reminders are off', reminderUnavailable: 'Could not load records',
    reminderMealPaused: 'She chose to skip meals today', reminderFreePaused: 'Paused for today', reminderUnconfigured: 'No times set', reminderFinished: 'No more slots today',
    reminderHer: 'Set by her', reminderConfig: 'From settings', reminderBusy: 'With the current plan, skipped if she’s busy',
    reminderAsleep: 'With the current plan, skipped if she’s asleep', reminderCheckIn: 'With the current plan, check-in only if she’s busy',
    reminderDue: 'Due; waiting for the next check', reminderCatchUp: 'Catch-up reminder due', reminderRetry: 'Repeat reminder due',
    reminderWaiting: 'This slot was sent; waiting for a response', reminderCatchUpSlot: 'catch-up',
    reminderFreeSkipped: (slot, doing) => `${slot === '补' ? 'Catch-up reminder' : slot} skipped · ${doing ? `Busy with ${doing}` : 'She was busy'}`,
    todayCategory: { sleep: 'Sleep', work: 'Work', commute: 'Commute', meal: 'Meal', personal: 'Personal' },
    todayTomorrowEmpty: 'Tomorrow has no plan yet.', todayTomorrowPending: 'She has been asked to write tomorrow; waiting for her reply.', todaySourceMissing: 'Not generated yet',
    todayTomorrowPendingAt: (s) => `Request sent at ${s}`, todayTomorrowRequestAt: (s) => `Request time: ${s}`, todayTomorrowUpdatedAt: (s) => `Updated: ${s}`, todayTomorrowSummary: 'Tomorrow summary', todayTomorrowNoActivities: 'No main activities yet.', homeLabel: 'Home', todayTomorrowCoo: 'Tomorrow’s plan was written by her.', todayTomorrowTemplate: 'Tomorrow is temporarily using the day template.',
    todayFreePlan: 'Ask her to think about the open time', todayFreePending: 'She has been asked to look at the open time.', todayFreeNone: 'There are no clearly open stretches today.',
    workCompareTitle: 'Confirm off work today', workBefore: 'Current schedule', workAfter: 'After switching off work', workNoChanges: 'No work or commute blocks were identified; only the work status will change.',
    workCancel: 'Cancel', workConfirm: 'Confirm change', workConflictNote: (n) => `${n} work blocks remain in the schedule.`, workUndo: 'Undo off-work change', workUndoing: 'Undoing…',
    todayPlanSendAt: (s) => `Request time: ${s}`, todayPlanUpdatedAt: (s) => `Updated: ${s}`, todayTimelineLabel: 'Category timeline', todayTimelineOpen: 'Expand full timeline', todayTimelineClose: 'Collapse full timeline', todayCategoryAuto: 'Automatic category', todayCategoryLabel: 'Activity category', workPreviewTitle: 'Original and free schedule', workPreviewCancel: 'Cancel', workPreviewConfirm: 'Confirm day off',
    workCategory: 'Work', sleepCategory: 'Sleep', commuteCategory: 'Commute', mealCategory: 'Meal', personalCategory: 'Personal',
    workActivity: 'Work', sleepActivity: 'Sleep', commuteActivity: 'Commute', mealActivity: 'Meal', personalActivity: 'Own time',
    workPreviewStale: 'This preview is out of date. Preview again before confirming.',
    todayActualMeal: 'Meal', todayActualActivity: 'Activity',
    todayStorage: 'Storage issues', todayReload: 'Reload', todayRestore: 'Restore from backup', todayRestoreConfirm: (n) => `Restore “${n}” from backup? This replaces the current contents.`,
    todayThreadTitle: 'Little things to return to', todayThreadPh: 'Note an idea…', todayThreadAdd: 'Add note', todayThreadOwner: 'Noted by you', todayThreadCoo: 'Left by her', todayThreadDone: 'Did it', todayThreadDrop: 'Leave it for now', todayThreadDoneLabel: 'Did it', todayThreadDropLabel: 'Set aside',
    todayPlanRetry: 'Resend request', todayPlanRetryConfirm: 'Tomorrow’s plan is still pending. Resend the request?',
    /* --- persistent work scheduling / today-only changes --- */
    workTitle: 'Working or not (ongoing schedule)', workOn: 'Work schedule on', workOff: 'Work schedule off',
    workPolicyEnabled: 'Ongoing work schedule: on', workPolicyDisabled: 'Ongoing work schedule: off',
    workPolicyHint: 'When disabled, work, overtime, and slacking-off day types all have weight 0 until re-enabled. Existing plans are not changed automatically; adjust them below if needed.',
    workPolicyError: 'The work-scheduling rule could not be loaded or saved. Switching is temporarily unavailable.', workPolicySaving: 'Saving…',
    workDailyTitle: 'Change today’s schedule only', workTodayOn: 'Work as planned today', workTodayOff: 'Off work today (today only)',
    workHint: 'This only changes today’s schedule, not the ongoing work rule. Turning work off previews the changes first; confirming removes work events while keeping other arrangements.',
    workNone: 'There is no schedule to change today. The ongoing work-schedule switch is still available.',
    mealByHer: 'Her own meal times',
    mealByConfig: 'Meal times from config',
    mealHerSlots: (s) => `she set ${s}`,
    mealDefaultSlots: (s) => `default slots ${s}`,
    /* --- free time --- */
    freeTitle: 'Her own time',
    freeOff: 'Free time is off.',
    freeDone: (n) => `${n} logged today`,
    freeNext: (hm) => `next ${hm}`,
    freeNone: 'no slots',
    freeSkipped: 'no scheduled wake-ups today (she can still do anything)',
    freeNotYet: 'Nothing logged yet (not logging does not stop her doing things).',
    freeHint: 'A gentle reminder at these times. The list is only examples; what she does is up to her. Quiet while asleep; reminders while busy follow your settings.',
    freeSkippedSlot: (doing) => `skipped: she was ${doing}`,
    freeSkippedHint: 'To reach her while she is busy too: config → "Her own time" → "Call her while she is busy".',
    freeSkipToday: 'No wake-ups today',
    freeSkipDone: 'Done — no more scheduled wake-ups today.',
    freeStart: 'Start something now',
    freeStartDone: 'Fine — she can do whatever she likes right now.',
  },
};

function tableFor(language) {
  return language === 'zh' || language === 'zh-Hant' ? TABLE.zh : TABLE.en;
}

function groupMealEntries(entries, dayKey = (at) => {
  const date = new Date(at);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}) {
  const groups = [];
  const tableOf = (entry) => typeof entry.table === 'string' ? entry.table.trim() : '';
  const isMeal = (entry) => (!entry.kind || entry.kind === 'meal') && entry.bite !== true;
  for (const entry of entries) {
    const previous = groups[groups.length - 1];
    const at = entry.at;
    const valid = typeof at === 'number' && Number.isFinite(new Date(at).getTime());
    const matches = valid && isMeal(entry) && previous?.every((other) => {
      if (!isMeal(other) || typeof other.at !== 'number' || !Number.isFinite(new Date(other.at).getTime()) || dayKey(at) !== dayKey(other.at)) return false;
      const table = tableOf(entry), otherTable = tableOf(other);
      if (table && otherTable && table !== otherTable) return false;
      return at === other.at || (table && table === otherTable && Math.abs(at - other.at) <= 15 * 60_000);
    });
    if (matches) previous.push(entry);
    else groups.push([entry]);
  }
  return groups;
}

function mealGroupContent(entries, t, detail = false) {
  const content = el('div', 'feast-item-n feast-meal-group');
  const table = entries.find((entry) => typeof entry.table === 'string' && entry.table.trim())?.table;
  content.appendChild(el('div', 'feast-meal-group-title', table ? `${table} · ${t.mealTableCount(entries.length)}` : t.mealTableCount(entries.length)));
  const dishes = el('div', 'feast-meal-dishes');
  for (const entry of entries) {
    const dish = el('span', 'feast-meal-dish');
    dish.appendChild(el('span', null, entry.text || entry.name || entry.id));
    if (entry.by === 'owner') dish.appendChild(el('span', 'feast-flag is-owner', detail ? t.historyDayOwner : t.owner));
    else if (detail && entry.by === 'self') dish.appendChild(el('span', 'feast-flag', t.historyDaySelf));
    if (entry.miss) dish.appendChild(el('span', 'feast-flag', t.miss));
    dishes.appendChild(dish);
  }
  content.appendChild(dishes);
  return content;
}

/** 九维口味的条色，按维度固定，扫一眼就能认出这道菜往哪边走。 */
const TASTE_COLOR = {
  辣: '#e0533f',
  麻: '#a06be0',
  咸: '#6b7f99',
  鲜: '#3aa76d',
  甜: '#e07aa8',
  酸: '#d8a92c',
  苦: '#8a6a4f',
  油: '#c98a3c',
  香: '#3fa8a0',
};
const TASTE_ORDER = ['辣', '麻', '咸', '鲜', '甜', '酸', '苦', '油', '香'];

const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = String(text);
  return node;
};

/** <option> 也一样用 document 建，别依赖全局 Option。 */
const option = (label, value) => {
  const o = document.createElement('option');
  o.textContent = label;
  o.value = value;
  return o;
};

function tasteRows(taste) {
  const wrap = el('div', 'feast-taste');
  for (const k of TASTE_ORDER) {
    const v = Number(taste?.[k] ?? 0);
    const row = el('div', 'feast-taste-row');
    row.appendChild(el('span', 'feast-taste-k', k));
    const bar = el('span', 'feast-taste-bar');
    const fill = el('i');
    fill.style.width = `${Math.max(0, Math.min(100, v))}%`;
    fill.style.background = TASTE_COLOR[k] ?? 'currentColor';
    bar.appendChild(fill);
    row.appendChild(bar);
    row.appendChild(el('span', 'feast-taste-v', v));
    wrap.appendChild(row);
  }
  return wrap;
}

function tasteTags(dish, t) {
  const tags = el('span', 'feast-tags feast-menu-flavors');
  for (const tag of (dish.tasteTags ?? []).slice(0, 2)) tags.appendChild(el('span', 'feast-tag', t.historyTasteLabels[tag] ?? tag));
  return tags;
}

function dominantTaste(dish) {
  let dominant = '';
  let highest = 0;
  for (const key of TASTE_ORDER) {
    const value = dish?.taste?.[key];
    if (Number.isFinite(value) && value > highest) { dominant = key; highest = value; }
  }
  if (dominant) return dominant;
  if (TASTE_ORDER.includes(dish?.flavor)) return dish.flavor;
  return Array.isArray(dish?.tasteTags) ? dish.tasteTags.find((tag) => TASTE_ORDER.includes(tag)) ?? '' : '';
}

function flavorBand(node, dish) {
  node.classList.add('feast-flavor-band');
  node.setAttribute('data-flavor', dominantTaste(dish));
  return node;
}

function svgNode(tag, attributes = {}) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

function historyVisuals(records, t, now = Date.now(), heatmapDays = null, timeZone = '') {
  let zonedDate;
  try {
    zonedDate = timeZone ? new Intl.DateTimeFormat('en-CA', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    }) : null;
  } catch {}
  const dayKey = (date) => {
    if (zonedDate) {
      const parts = Object.fromEntries(zonedDate.formatToParts(date).map((part) => [part.type, part.value]));
      return `${parts.year}-${parts.month}-${parts.day}`;
    }
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };
  const today = dayKey(new Date(now));
  const [year, month, day] = today.split('-').map(Number);
  const days = Array.from({ length: 14 }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1, day - 13 + index));
    return { date: date.toISOString().slice(0, 10), count: 0, meals: [], notes: [] };
  });
  const displayDays = Array.isArray(heatmapDays) && heatmapDays.length === 14 ? heatmapDays : days;
  const counts = new Map(days.map((day) => [day.date, day]));
  const tastes = [];
  for (const entry of Array.isArray(records) ? records : []) {
    if (typeof entry?.at !== 'number' && (typeof entry?.at !== 'string' || !entry.at.trim())) continue;
    const date = new Date(entry.at);
    if (!Number.isFinite(date.getTime()) || date.getTime() > now) continue;
    const key = dayKey(date);
    if (counts.has(key)) {
      counts.get(key).count += 1;
      counts.get(key).meals.push(entry);
    }
    if (key >= displayDays[7].date && key <= displayDays[13].date && TASTE_ORDER.every((axis) => Number.isFinite(entry.taste?.[axis]))) tastes.push(entry.taste);
  }
  const heatmap = el('div', 'feast-heatmap');
  heatmap.setAttribute('role', 'group');
  heatmap.setAttribute('aria-label', t.historyHeatmap);
  displayDays.forEach((day) => {
    const square = el('button', 'feast-heat-cell', day.date.slice(-2));
    square.type = 'button';
    square.setAttribute('data-level', day.count >= 3 ? 2 : day.count ? 1 : 0);
    square.setAttribute('data-date', day.date);
    square.setAttribute('data-count', day.count);
    square.setAttribute('aria-pressed', 'false');
    square.setAttribute('aria-label', t.historyMealCount(day.date, day.count));
    square.title = t.historyMealCount(day.date, day.count);
    heatmap.appendChild(square);
  });
  const recentTaste = tastes.length >= 2 ? Object.fromEntries(TASTE_ORDER.map((axis) => [axis, tastes.reduce((sum, taste) => sum + Math.max(0, Math.min(100, taste[axis])), 0) / tastes.length])) : null;
  return { heatmap, recentTaste, days: displayDays };
}

function tasteRadar(taste, t, recentTaste = null) {
  const point = (index, radius) => {
    const angle = index * 2 * Math.PI / 9 - Math.PI / 2;
    return [160 + Math.cos(angle) * radius, 160 + Math.sin(angle) * radius];
  };
  const polygon = (radius) => TASTE_ORDER.map((key, index) => point(index, radius).join(',')).join(' ');
  const svg = svgNode('svg', { viewBox: '-24 -24 368 368', class: 'feast-radar', role: 'img', 'aria-label': t.historyEatenChart });
  const title = svgNode('title', {});
  title.textContent = TASTE_ORDER.map((key) => `${t.historyTasteLabels[key]}: ${Number(taste[key]) || 0}`).join(' · ');
  svg.appendChild(title);
  for (const radius of [30, 60, 90, 120]) svg.appendChild(svgNode('polygon', { points: polygon(radius), class: 'feast-radar-grid' }));
  TASTE_ORDER.forEach((key, index) => {
    const [axisX, axisY] = point(index, 120);
    svg.appendChild(svgNode('line', { x1: 160, y1: 160, x2: axisX, y2: axisY, class: 'feast-radar-grid' }));
    const [labelX, labelY] = point(index, 144);
    const label = svgNode('text', { x: labelX, y: labelY, class: 'feast-radar-label' });
    label.textContent = t.historyTasteLabels[key];
    svg.appendChild(label);
  });
  svg.appendChild(svgNode('polygon', { class: 'feast-radar-area', points: TASTE_ORDER.map((key, index) => point(index, Math.max(0, Math.min(100, Number(taste[key]) || 0)) * 1.2).join(',')).join(' ') }));
  if (recentTaste && TASTE_ORDER.every((key) => Number.isFinite(recentTaste[key]))) {
    svg.setAttribute('aria-label', t.historyTasteCompare);
    const recent = svgNode('polygon', { class: 'feast-radar-recent', points: TASTE_ORDER.map((key, index) => point(index, Math.max(0, Math.min(100, recentTaste[key])) * 1.2).join(',')).join(' ') });
    const recentTitle = svgNode('title');
    recentTitle.textContent = `${t.historyTasteRecent}: ` + TASTE_ORDER.map((key) => `${t.historyTasteLabels[key]}: ${Math.round(recentTaste[key])}`).join(' · ');
    recent.appendChild(recentTitle);
    svg.appendChild(recent);
    title.textContent = `${t.historyTasteAll}: ${title.textContent} · ${recentTitle.textContent}`;
  }
  return svg;
}

function block(title, content) {
  const b = el('section', 'feast-block');
  b.setAttribute('aria-label', title);
  b.appendChild(el('h2', 'feast-block-t', title));
  if (typeof content === 'string') b.appendChild(el('div', 'feast-prose', content));
  else if (content) b.appendChild(content);
  return b;
}

function withPlace(text, place, language) {
  return String(text ?? '') + (place ? (language === 'en' ? ` (${place})` : `（${place}）`) : '');
}

function line(label, value) {
  const p = el('div', 'feast-line');
  p.appendChild(el('b', null, `${label}：`));
  p.appendChild(document.createTextNode(String(value ?? '')));
  return p;
}

// Browsing preferences are persisted; text drafts remain in this module session only.
const viewSessionMemory = new Map();
const viewFallbackScopes = new WeakMap();
let viewFallbackSequence = 0;
async function viewMemory(ctx, panelId) {
  let context = {};
  try { context = await ctx.invoke('viewState', []) || {}; } catch { /* old host: session-only fallback */ }
  const persistent = typeof context.scope === 'string' && /^[a-zA-Z0-9:_-]{8,160}$/.test(context.scope);
  let scope = context.scope;
  if (!persistent) {
    if (!viewFallbackScopes.has(ctx.root)) viewFallbackScopes.set(ctx.root, 'local-' + (++viewFallbackSequence));
    scope = viewFallbackScopes.get(ctx.root);
  }
  const key = 'fish-every-day.ui.v1.' + scope + '.' + panelId;
  let entry = viewSessionMemory.get(key);
  if (!entry) {
    let browse = {};
    if (persistent) try {
      const saved = JSON.parse(globalThis.localStorage?.getItem(key) || 'null');
      if (saved?.version === 1 && saved.browse && typeof saved.browse === 'object' && !Array.isArray(saved.browse)) browse = saved.browse;
    } catch { /* storage is optional and may be denied */ }
    entry = { browse, drafts: {} }; viewSessionMemory.set(key, entry);
  }
  return { get browse() { return entry.browse; }, drafts: entry.drafts, context,
    saveBrowse(value) {
      try {
        const encoded = JSON.stringify({ version: 1, browse: value });
        if (encoded.length > 16000) return;
        entry.browse = JSON.parse(encoded).browse;
        if (persistent) try { globalThis.localStorage?.setItem(key, encoded); } catch { /* keep session copy */ }
      } catch { /* browsing state must never interrupt a business action */ }
    },
  };
}
function viewScrollOwner(root, wrap) {
  const candidates = []; let node = wrap;
  for (let depth = 0; node && depth < 10; depth += 1) {
    if (!candidates.includes(node)) candidates.push(node);
    node = node.parentElement || node.parentNode || node.host || null;
  }
  if (root && !candidates.includes(root)) candidates.push(root);
  for (const candidate of candidates) {
    try {
      const style = typeof getComputedStyle === 'function' ? getComputedStyle(candidate) : null;
      if (/(auto|scroll)/.test(style?.overflowY || '') && candidate.scrollHeight > candidate.clientHeight) return candidate;
    } catch { /* Document and ShadowRoot are not elements */ }
  }
  return candidates.find((candidate) => Number(candidate.scrollTop) > 0) || wrap || root;
}
function viewScrollTop(root, wrap) { return Math.max(0, Number(viewScrollOwner(root, wrap)?.scrollTop) || 0); }
function setViewScrollTop(root, wrap, value) {
  const owner = viewScrollOwner(root, wrap); if (owner) owner.scrollTop = Math.max(0, Number(value) || 0);
}
function replaceViewIsland(oldNode, nextNode) {
  if (!oldNode?.parentNode) return nextNode;
  if (typeof oldNode.replaceWith === 'function') oldNode.replaceWith(nextNode);
  else oldNode.parentNode.replaceChild(nextNode, oldNode);
  return nextNode;
}

/** 首屏一次画多少张卡；「再看 N 道」往上加。800 张全画是 8000 多个节点。 */
const MENU_PAGE = 24;

function toast(root, ctx, text, bad = false) {
  const old = root.querySelector('.feast-toast');
  if (old) old.remove();
  const node = el('div', `feast-toast${bad ? ' is-bad' : ''}`);
  node.appendChild(el('span', null, text));
  const close = el('button', null, '×');
  close.setAttribute('aria-label', tableFor(ctx.language).closeFeedback);
  close.onclick = () => node.remove();
  node.appendChild(close);
  node.setAttribute('role', bad ? 'alert' : 'status');
  node.setAttribute('aria-live', bad ? 'assertive' : 'polite');
  root.appendChild(node);
  if (!bad) ctx.timeout(() => node.remove(), 4000);
}

// ---------------------------------------------------------------------------
// 菜单面板
// ---------------------------------------------------------------------------

{ CSS };

const INSIGHT_EN = {
  '应季': 'Seasonal', '解腻': 'Refreshing', '暖胃': 'Warming', '她偏爱': 'Her favourites',
  '清晨': 'Early morning', '上午': 'Morning', '午间': 'Midday', '下午': 'Afternoon', '傍晚': 'Evening', '夜间': 'Night', '深夜': 'Late night',
  '平稳': 'Steady', '饱满': 'Energised', '有点累': 'A little tired', '犯困': 'Sleepy',
  '夜已经很深了，手边的事还带着一点余兴，也慢慢有了困意。': 'It is late; a little interest in the day lingers as sleepiness settles in.',
  '这会儿带着困意，周围也像安静了下来。': 'Feeling sleepy now, with everything a little quieter around her.',
  '这一阵节奏有些紧，心里想给自己留一点喘息的空隙。': 'Things have been busy lately; a little breathing room would feel nice.',
  '刚才那一口没太合心意，想换一点轻松的心情。': 'That last bite was not quite her favourite; a change might feel nice.',
  '刚才吃到合心意的味道，心情也跟着暖了一点。': 'A flavour she enjoyed has brought a little warmth to her mood.',
  '刚做过喜欢的事，那一点开心还留在心里。': 'A little happiness lingers after doing something she enjoys.',
  '有件惦记的小事落了定，心里松快了一点。': 'Something on her mind is settled, leaving her a little more at ease.',
  '刚吃过东西，心里安稳了一点，想慢慢接着过。': 'Having eaten, she feels settled and ready to take things slowly.',
  '在家的节奏松紧相间，手边的事可以一点点接着做。': 'The day at home has its pauses and busy moments, with room to take things bit by bit.',
  '今天跟着手边的安排走，心里也留着一点自己的念头。': 'Following today’s plans, with a little room for her own thoughts.',
  '今天的节奏舒展着，想给随手的小兴致留一点空白。': 'Today feels unhurried, with room for small passing interests.',
  '心里还放着几件小事，什么时候想起，再慢慢接上也好。': 'A few little things are on her mind, ready to return to whenever she feels like it.',
  '刚开吃': 'Just getting started', '均衡': 'A gentle mix', '偏甜腻': 'Sweet flavours lately', '偏重口': 'Rich flavours lately', '缺汤水': 'Room for a little soup',
  '今天还没记下吃过什么，想吃的时候慢慢挑。': 'No meals recorded today yet. There is time to choose when she feels like eating.',
  '今天才刚开吃，接下来按心情搭配就好。': 'Today’s meals are just beginning; there is room to follow her mood.',
  '今天的口味搭配还算平和，按心情慢慢吃就好。': 'Today’s flavours have been a gentle mix, with room to eat at her own pace.',
  '今天甜口多了些，下顿配点清淡的或温热茶水也不错。': 'There have been a few sweet flavours today; something light or warm tea could be nice next.',
  '最近几口滋味比较浓，下顿搭点清淡的或热汤会更舒服。': 'Recent bites have been rich; something light or a warm soup could feel nice next.',
  '今天记下的几道还没见汤水，想换口味时可以添一碗汤。': 'No soup among today’s recorded dishes yet; a bowl could be a pleasant change.',
  '今天几种菜和汤水搭配得刚好，慢慢吃很舒服。': 'Today’s dishes and soups have made a pleasant mix to enjoy slowly.',
  '最近几口都是凉的，下一道也可以搭点温热的。': 'Recent bites have been cool; something warm could be nice alongside them.',
  '春': 'Spring', '夏': 'Summer', '秋': 'Autumn', '冬': 'Winter',
  '春天里，清爽的小菜和温热的汤都很合拍。': 'Fresh little dishes and warm soups both suit spring nicely.',
  '夏天里，可以搭一道凉爽的小菜或清淡汤水。': 'A cool side dish or light soup can feel nice in summer.',
  '秋天里，一碗温热的汤也很适合慢慢喝。': 'Autumn is a lovely time to linger over a bowl of warm soup.',
  '冬天里，热菜和汤羹端在手边很熨帖。': 'Warm dishes and soups feel comforting close at hand in winter.',
  '外面闷热又有雨，清爽的小菜配些汤水也很舒服。': 'It is muggy and rainy outside; fresh sides with a little soup could feel nice.',
  '外面有些热，来点清爽的或凉饮也很舒服。': 'It is warm outside; something fresh or a cool drink could feel nice.',
  '外面有些冷，热菜或热汤端在手边会很暖和。': 'It is chilly outside; a warm dish or hot soup could feel comforting.',
  '外面阴雨，来碗热乎的汤也很熨帖。': 'With grey, rainy weather outside, a bowl of warm soup could feel comforting.',
};

function isInsightChinese(language) {
  return language === 'zh' || language === 'zh-Hant';
}

function insightText(value, language) {
  if (typeof value !== 'string') return '';
  return isInsightChinese(language) ? value : INSIGHT_EN[value] ?? value;
}

function sceneFilters(language) {
  return isInsightChinese(language)
    ? [['', '全部'], ['seasonal', '应季'], ['light', '清淡解腻'], ['warm', '暖胃'], ['favorite', '她偏爱']]
    : [['', 'All'], ['seasonal', 'Seasonal'], ['light', 'Light & fresh'], ['warm', 'Warming'], ['favorite', 'Her favourites']];
}

function insightTags(dish, language) {
  const tags = el('span', 'feast-insight-tags');
  const values = Array.isArray(dish?.insightTags) ? dish.insightTags : [];
  for (const value of [...new Set(values.filter((tag) => typeof tag === 'string' && tag.trim()))].slice(0, 2)) {
    const text = insightText(value, language);
    const tag = el('span', 'feast-insight-tag', text);
    tag.title = text;
    tags.appendChild(tag);
  }
  return tags;
}

function rhythmStrip(rhythm, language) {
  const strip = el('div', 'feast-rhythm');
  const chinese = isInsightChinese(language);
  const phase = insightText(rhythm?.phaseLabel, language);
  const energy = insightText(rhythm?.energy, language);
  const vibe = insightText(rhythm?.vibe, language);
  const context = [phase, energy && `${chinese ? '精力' : 'Energy'} ${energy}`, vibe].filter(Boolean);
  if (context.length) strip.appendChild(el('span', 'feast-rhythm-context', context.join(' · ')));
  const counts = [];
  if (Number.isFinite(rhythm?.mealCount)) counts.push(chinese ? `已记 ${rhythm.mealCount} 餐` : `Meals recorded: ${rhythm.mealCount}`);
  if (Number.isFinite(rhythm?.actualCount)) counts.push(chinese ? `${rhythm.actualCount} 件日常` : `Activities recorded: ${rhythm.actualCount}`);
  if (counts.length) strip.appendChild(el('span', 'feast-rhythm-counts', counts.join(' · ')));
  return strip;
}

function weeklyCompanionSummary(data, language, now = Date.now()) {
  const chinese = isInsightChinese(language);
  const traditional = language === 'zh-Hant';
  const empty = chinese
    ? (traditional ? '這幾天還沒記下一起吃的飯，想吃什麼隨時翻翻菜單。' : '这几天还没记下一起吃的饭，想吃什么随时翻翻菜单。')
    : 'No meals together have been recorded these past few days; the menu is here whenever something sounds nice.';
  const current = new Date(now);
  if (!Number.isFinite(current.getTime())) return empty;
  let calendar = null;
  if (typeof data?.heatmapTimezone === 'string' && data.heatmapTimezone) {
    try {
      calendar = new Intl.DateTimeFormat('en', { timeZone: data.heatmapTimezone, year: 'numeric', month: '2-digit', day: '2-digit' });
    } catch {}
  }
  const dayKey = (date) => {
    if (calendar) {
      const parts = Object.fromEntries(calendar.formatToParts(date).map(({ type, value }) => [type, value]));
      return `${parts.year}-${parts.month}-${parts.day}`;
    }
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };
  const lastDay = dayKey(current);
  const start = new Date(`${lastDay}T00:00:00Z`);
  start.setUTCDate(start.getUTCDate() - 6);
  const firstDay = start.toISOString().slice(0, 10);
  const records = Array.isArray(data?.heatmapDays)
    ? data.heatmapDays.flatMap((day) => Array.isArray(day?.meals) ? day.meals : [])
    : Array.isArray(data?.recent) ? data.recent : [];
  let meals = 0;
  let together = 0;
  for (const entry of records) {
    if (typeof entry?.at !== 'number' && (typeof entry?.at !== 'string' || !entry.at.trim())) continue;
    const date = new Date(entry.at);
    if (!Number.isFinite(date.getTime()) || date.getTime() > current.getTime()) continue;
    const day = dayKey(date);
    if (day < firstDay || day > lastDay) continue;
    meals += 1;
    if (entry.by === 'owner' || entry.bite === true) together += 1;
  }
  if (!meals) return empty;
  const name = data?.favorites?.[0]?.name;
  const favorite = typeof name === 'string' ? name.trim() : '';
  const balance = {
    '刚开吃': ['这几天的饭桌故事才刚开始', '這幾天的飯桌故事才剛開始', 'these days at the table are a little story just beginning'],
    '均衡': ['几种滋味陪着日子慢慢走过', '幾種滋味陪著日子慢慢走過', 'a mix of flavours has kept these days company'],
    '偏甜腻': ['回忆里也多了些甜甜的滋味', '回憶裡也多了些甜甜的滋味', 'a little sweetness lingers in these memories'],
    '偏重口': ['回忆里也留着浓浓的滋味', '回憶裡也留著濃濃的滋味', 'rich flavours linger in these memories'],
    '缺汤水': ['想喝汤时，一碗热汤也可以是小小的陪伴', '想喝湯時，一碗熱湯也可以是小小的陪伴', 'a warm bowl of soup could be a little comfort whenever it sounds nice'],
  };
  const status = typeof data?.balance?.status === 'string' && Object.hasOwn(balance, data.balance.status)
    ? balance[data.balance.status][chinese ? (traditional ? 1 : 0) : 2] : '';
  const memories = [];
  if (favorite) memories.push(chinese
    ? (traditional ? `「${favorite}」還在她喜歡的味道裡` : `「${favorite}」还在她喜欢的味道里`)
    : `${favorite} is still among her favourite flavours`);
  if (status) memories.push(status);
  if (chinese) {
    const counts = traditional
      ? `這 7 天記下了 ${meals} 次用餐，其中 ${together} 次有你端來的菜或一起吃的一口。`
      : `这 7 天记下了 ${meals} 次用餐，其中 ${together} 次有你端来的菜或一起吃的一口。`;
    return counts + (memories.join('，') || (traditional ? '下一餐，想吃什麼再慢慢挑' : '下一餐，想吃什么再慢慢挑')) + '。';
  }
  return `Over the last 7 days, ${meals} ${meals === 1 ? 'meal was' : 'meals were'} recorded, including ${together} ${together === 1 ? 'time' : 'times'} you served a dish or shared a bite. `
    + (memories.length ? `Along the way, ${memories.join(', and ')}` : 'There is time to choose whatever sounds nice for the next meal') + '.';
}

function weeklySummaryCard(data, language, now = Date.now()) {
  const card = el('section', 'feast-weekly-summary');
  const title = isInsightChinese(language)
    ? (language === 'zh-Hant' ? '本週陪伴小結' : '本周陪伴小结') : 'This week together';
  card.appendChild(el('h3', 'feast-history-subtitle', title));
  card.appendChild(el('p', 'feast-weekly-summary-text', weeklyCompanionSummary(data, language, now)));
  return card;
}

function historyInsights(data, language) {
  const chinese = isInsightChinese(language);
  const card = el('section', 'feast-history-insights');
  card.appendChild(el('h3', 'feast-history-subtitle', chinese ? '近期饮食节奏 & 季节感' : 'Recent food rhythm & the season'));
  const status = insightText(data.balance?.status, language);
  if (status) card.appendChild(el('span', 'feast-insight-tag', status));
  card.appendChild(el('p', 'feast-balance-summary', insightText(data.balance?.summary, language)
    || (chinese ? '按心情慢慢吃，饮食节奏会随记录慢慢浮现。' : 'Enjoy meals at your own pace; a rhythm will emerge as meals are recorded.')));
  const season = [insightText(data.season?.name, language), insightText(data.season?.hint, language)].filter(Boolean);
  card.appendChild(el('p', 'feast-season-summary', season.join(' · ')
    || (chinese ? '季节的滋味，留给下一餐慢慢发现。' : 'There is time to discover the season’s flavours with another meal.')));
  return card;
}

const menuPanel = {
  async mount(ctx) {
    const t = tableFor(ctx.language);
    const wishes = t === TABLE.zh
      ? { filter: '想端清单', title: '下次想端给她', want: '⭐ 想端', wanted: '⭐ 已在清单', added: '已经记下，下次想端给她。', removed: '已从想端清单移出，随时可以再添。', empty: '看到想端给她的菜，轻点「⭐ 想端」就能留在这里。' }
      : { filter: 'Wishlist', title: 'To serve her next time', want: '⭐ Save for later', wanted: '⭐ On the list', added: 'Saved for a meal with her another time.', removed: 'Removed from the list. You can add it again anytime.', empty: 'See a dish you would like to serve her? Tap “⭐ Save for later” to keep it here.' };
    const root = ctx.root;
    root.classList.add('feast');
    const style = el('style');
    style.textContent = INSIGHT_CSS + CSS + VISUAL_CSS;
    root.appendChild(style);

    const memory = await viewMemory(ctx, 'menu');
    if (ctx.signal?.aborted) return { dispose() {} };
    const browse = memory.browse ?? {};
    const drafts = memory.drafts;
    const filter = {};
    for (const key of ['query', 'cuisine', 'category', 'quick']) {
      if (typeof browse.filter?.[key] === 'string') filter[key] = browse.filter[key];
    }
    if (sceneFilters(ctx.language).some(([value]) => value === browse.filter?.quickFilter)) filter.quickFilter = browse.filter.quickFilter;
    const state = { filter, cuisines: [], categories: [], categoryCuisines: {}, wishlist: [], detail: typeof browse.detailId === 'string' ? browse.detailId : null, pending: null, together: null, last: null, recommendations: null };
    let shownCount = Math.max(MENU_PAGE, Math.floor(Number(browse.shownCount) || MENU_PAGE));
    let listScroll = browse.listScroll && typeof browse.listScroll === 'object' ? { ...browse.listScroll } : {};
    let anchorDishId = typeof browse.anchorDishId === 'string' ? browse.anchorDishId : null;
    let listScrollOwner = null;
    let disposed = false;
    let listSeq = 0;
    let detailSeq = 0;
    let recommendSeq = 0;
    let searchTimer = null;
    let composing = false;
    let pendingBox = null;
    let wishlistWriting = false;
    let wishlistReadPending = false;
    let wishlistVersion = 0;
    const alive = () => !disposed && !ctx.signal?.aborted;
    const feedback = el('div', 'feast-note');
    feedback.setAttribute('data-menu-feedback', 'true');
    const updating = el('div', 'feast-note');
    updating.setAttribute('role', 'status');
    root.appendChild(feedback);
    root.appendChild(updating);
    const wrap = el('div', 'feast-menu-page');
    const view = el('div');
    wrap.appendChild(view);
    root.appendChild(wrap);

    // 浏览位置可落盘；自由文字只留在共享会话对象里，回执也不写入 browse。
    function scrollOwner() {
      let node = root;
      while (node) {
        if (Number(node.scrollHeight) > Number(node.clientHeight) && Number(node.clientHeight) > 0) return node;
        node = node.parentNode ?? node.host;
      }
      return root;
    }
    function captureList() {
      if (state.detail) return;
      const owner = scrollOwner();
      listScrollOwner = owner;
      listScroll = { top: Number(owner.scrollTop) || viewScrollTop(root, wrap) };
      const cards = Array.from(view.querySelectorAll('.feast-card'));
      const top = owner.getBoundingClientRect?.().top ?? 0;
      const visible = cards.find((card) => (card.getBoundingClientRect?.().bottom ?? -1) > top);
      if (visible) {
        anchorDishId = visible.getAttribute('data-dish-id');
        listScroll.anchorOffset = (visible.getBoundingClientRect?.().top ?? top) - top;
      }
    }
    function persist() {
      const next = { filter: { ...state.filter }, shownCount, detailId: state.detail, listScroll: { ...listScroll }, anchorDishId };
      try { memory.saveBrowse(next)?.catch?.(() => {}); } catch { /* 浏览状态存储不可阻断菜单操作。 */ }
    }
    function restoreList(focusCard = false) {
      const card = Array.from(view.querySelectorAll('.feast-card')).find((node) => node.getAttribute('data-dish-id') === anchorDishId);
      if (focusCard && card) card.focus({ preventScroll: true });
      const owner = listScrollOwner ?? scrollOwner();
      owner.scrollTop = Number(listScroll.top) || 0;
      if (card && typeof listScroll.anchorOffset === 'number' && card.getBoundingClientRect && owner.getBoundingClientRect) {
        owner.scrollTop = Math.max(0, (Number(owner.scrollTop) || 0) + card.getBoundingClientRect().top - owner.getBoundingClientRect().top - listScroll.anchorOffset);
      }
    }
    function report(text, bad = false, retry = null) {
      if (!alive()) return;
      feedback.replaceChildren(el('span', null, text));
      feedback.setAttribute('role', bad ? 'alert' : 'status');
      feedback.className = bad ? 'feast-note is-bad' : 'feast-note';
      if (retry) {
        const button = el('button', null, t.uiRetry);
        button.onclick = async () => {
          if (!alive()) return;
          button.disabled = true;
          try {
            const ok = await retry();
            if (alive() && ok === true) report(t.sayOk);
          } finally { if (alive()) button.disabled = false; }
        };
        feedback.appendChild(button);
      }
    }
    function busy(value) {
      if (!alive()) return;
      updating.textContent = value ? t.uiUpdating : '';
      view.setAttribute('aria-busy', String(value));
    }
    let focusSave = null;
    let searchNode = null;
    let noteNode = null;
    let inviteNode = null;
    const saveFocus = () => {
      focusSave = null;
      const a = document.activeElement;
      if (a && (a === searchNode || a === noteNode || a === inviteNode)) {
        focusSave = { kind: a === noteNode ? 'note' : a === inviteNode ? 'invite' : 'search', start: a.selectionStart, end: a.selectionEnd };
      } else if (a?.getAttribute?.('data-dish-id')) {
        focusSave = { kind: 'card', id: a.getAttribute('data-dish-id') };
      } else if (a?.getAttribute?.('data-menu-control')) {
        focusSave = { kind: 'control', key: a.getAttribute('data-menu-control') };
      }
    };
    const loadFocus = () => {
      const f = focusSave;
      focusSave = null;
      if (!f || !alive()) return;
      const node = f.kind === 'card' ? Array.from(view.querySelectorAll('.feast-card')).find((card) => card.getAttribute('data-dish-id') === f.id)
        : f.kind === 'control' ? Array.from(view.querySelectorAll('[data-menu-control]')).find((control) => control.getAttribute('data-menu-control') === f.key)
          ?? (f.key === 'more' ? Array.from(view.querySelectorAll('.feast-card')).at(-1) : null)
          : f.kind === 'note' ? noteNode : f.kind === 'invite' ? inviteNode : searchNode;
      if (!node) return;
      node.focus({ preventScroll: true });
      if (typeof f.start === 'number') {
        try { node.setSelectionRange(f.start, f.end); } catch { /* 非文字输入框无需恢复光标。 */ }
      }
    };

    /** 还剩几分钟（向上取整：不到一分钟也算"1 分钟"，别显示 0）。 */
    function remainMin(p) {
      const ttl = Number(p?.ttlMin) || 30;
      const at = Number(p?.at) || 0;
      const leftMs = at + ttl * 60_000 - Date.now();
      return leftMs <= 0 ? 0 : Math.ceil(leftMs / 60_000);
    }

    /** 详情里的两个动作（喂一口 / 我也吃这道）共用：成功就报一句，失败如实说。 */
    async function act(method, args = [], button = null) {
      if (!alive() || button?.disabled) return false;
      const snapshot = args.map((arg) => arg && typeof arg === 'object' ? { ...arg } : arg);
      if (button) button.disabled = true;
      let result;
      try {
        result = await ctx.invoke(method, snapshot);
        if (result?.ok !== true) {
          report(result?.message ?? t.sayNo, true);
          return false;
        }
      } catch (err) {
        report(t.failed(err?.message ?? err), true);
        return false;
      } finally {
        if (alive() && button) button.disabled = false;
      }
      if (!alive()) return true;
      report(result?.message ?? t.sayOk);
      return true;
    }

    function syncWishlistButtons() {
      if (!alive()) return;
      for (const button of view.querySelectorAll('[data-menu-wishlist]')) {
        const wanted = state.wishlist.includes(button.getAttribute('data-menu-wishlist'));
        button.textContent = wanted ? wishes.wanted : wishes.want;
        button.setAttribute('aria-pressed', String(wanted));
        button.setAttribute('aria-label', `${button.textContent}: ${button.getAttribute('data-wishlist-name')}`);
        button.disabled = wishlistWriting || wishlistReadPending;
      }
    }

    function wishlistButton(dish) {
      const wanted = state.wishlist.includes(dish.id);
      const button = el('button', 'feast-wishlist-button', wanted ? wishes.wanted : wishes.want);
      button.type = 'button';
      button.setAttribute('data-menu-wishlist', dish.id);
      button.setAttribute('data-wishlist-name', dish.name);
      button.setAttribute('data-menu-control', `wishlist-${dish.id}`);
      button.setAttribute('aria-pressed', String(wanted));
      button.setAttribute('aria-label', `${button.textContent}: ${dish.name}`);
      button.disabled = wishlistWriting || wishlistReadPending;
      button.onclick = () => void setWishlist(dish);
      return button;
    }

    async function refreshWishlist() {
      const refreshed = await load({ report: false });
      if (alive() && (!refreshed || wishlistReadPending)) {
        report(t.uiSavedRefreshFailed, true, refreshWishlist);
        return false;
      }
      return refreshed;
    }

    async function setWishlist(dish) {
      if (!alive() || wishlistWriting || wishlistReadPending) return;
      const wanted = !state.wishlist.includes(dish.id);
      wishlistWriting = true;
      ++wishlistVersion;
      ++listSeq;
      busy(false);
      syncWishlistButtons();
      let reread = false;
      let uncertain = false;
      try {
        const result = await ctx.invoke('wishlist', [{ dishId: dish.id, wanted }]);
        if (!alive()) return;
        if (result?.ok !== true) {
          report(result?.message ?? t.sayNo, true);
          return;
        }
        if (Array.isArray(result.wishlist)) state.wishlist = [...result.wishlist];
        reread = true;
      } catch {
        uncertain = true;
        reread = true;
      } finally {
        wishlistWriting = false;
        if (reread) wishlistReadPending = true;
        syncWishlistButtons();
      }
      if (!alive() || !reread) return;
      state.recommendations = null;
      const refreshed = await refreshWishlist();
      if (!alive()) return;
      if (!refreshed) report(uncertain ? t.uiActionUncertain : t.uiSavedRefreshFailed, true, refreshWishlist);
      else report(uncertain ? t.uiReadUpdated : wanted ? wishes.added : wishes.removed);
    }

    function changeFilter() {
      clearTimeout(searchTimer);
      searchTimer = null;
      ++detailSeq;
      ++recommendSeq;
      state.detail = null;
      state.recommendations = null;
      shownCount = MENU_PAGE;
      listScroll = {};
      anchorDishId = null;
      persist();
      void load({ reset: true });
    }
    async function load(opts = {}) {
      if (!alive()) return false;
      const seq = ++listSeq;
      const filterSnapshot = { ...state.filter };
      const filterKey = JSON.stringify(filterSnapshot);
      busy(true);
      if (!state.last && !state.detail) view.replaceChildren(el('div', 'feast-empty', t.loading));
      try {
        const data = await ctx.invoke('list', [filterSnapshot]);
        if (!alive() || seq !== listSeq || filterKey !== JSON.stringify(state.filter)) return false;
        if (data?.ok === false || !Array.isArray(data?.items)) throw new Error(data?.message ?? t.sayNo);
        if (wishlistReadPending && !Array.isArray(data.wishlist)) throw new Error(t.uiRefreshFailed);
        if (state.last && !state.detail && !opts.reset) captureList();
        state.cuisines = data.cuisines ?? [];
        state.categories = data.categories ?? [];
        state.categoryCuisines = data.categoryCuisines ?? {};
        state.pending = data.pending ?? null;
        if (Array.isArray(data.wishlist)) {
          state.wishlist = [...data.wishlist];
          wishlistReadPending = false;
        }
        state.last = data;
        if (state.recommendations === null) {
          const recommendationToken = ++recommendSeq;
          try {
            const result = await ctx.invoke('recommend', [filterSnapshot]);
            if (!alive() || seq !== listSeq || recommendationToken !== recommendSeq || filterKey !== JSON.stringify(state.filter)) return false;
            if (result?.ok === false) throw new Error(result.message || t.sayNo);
            state.recommendations = (result.items ?? []).slice(0, 3);
          } catch (err) {
            if (alive() && seq === listSeq) report(t.failed(err?.message ?? err), true);
          }
        }
        if (!alive() || seq !== listSeq || filterKey !== JSON.stringify(state.filter)) return false;
        if (!state.detail && !composing) render(data, { focusCard: opts.focusCard });
        syncWishlistButtons();
        persist();
        return true;
      } catch (err) {
        if (!alive() || seq !== listSeq || filterKey !== JSON.stringify(state.filter)) return false;
        if (!state.last && !state.detail) view.replaceChildren(el('div', 'feast-empty is-bad', t.failed(err?.message ?? err)));
        if (opts.report !== false) report(`${t.uiRefreshFailed} ${t.failed(err?.message ?? err)}`, true, () => load());
        return false;
      } finally {
        if (alive() && seq === listSeq) busy(false);
      }
    }

    function render(data, opts = {}) {
      if (!alive() || state.detail) return;
      saveFocus();
      view.replaceChildren();
      pendingBox = null;
      searchNode = null;

      const wrap = view;
      // 工具条
      const bar = el('div', 'feast-bar feast-menu-controls');
      const search = el('input', 'feast-search');
      search.type = 'search';
      search.placeholder = t.search;
      search.setAttribute('aria-label', t.search);
      search.value = state.filter.query ?? '';
      searchNode = search;
      const queueSearch = () => {
        if (!alive()) return;
        state.filter.query = String(search.value ?? '').trim();
        ++listSeq;
        ++recommendSeq;
        clearTimeout(searchTimer);
        persist();
        searchTimer = setTimeout(() => {
          searchTimer = null;
          if (alive() && !state.detail) changeFilter();
        }, 260);
      };
      search.oninput = (e) => {
        composing = !!e.isComposing;
        state.filter.query = String(search.value ?? '').trim();
        ++listSeq;
        ++recommendSeq;
        clearTimeout(searchTimer);
        persist();
        if (!composing) queueSearch();
      };
      search.addEventListener('compositionend', () => { composing = false; queueSearch(); });
      bar.appendChild(search);

      // 先形态，后菜系。菜系下拉跟着已选类别收窄——选了「汤羹」就不该再列「墨西哥菜」，
      // 那种选项按下去必然是空的。菜系轴上 0.3.0 起只有地域/传统，形态全在这边。
      const cat = el('select');
      cat.setAttribute('aria-label', t.allCats);
      cat.setAttribute('data-menu-control', 'category');
      cat.appendChild(option(t.allCats, ''));
      for (const c of state.categories) cat.appendChild(option(c, c));
      cat.value = state.filter.category ?? '';
      cat.onchange = () => {
        state.filter.category = cat.value;
        // 换类别后原来选的菜系可能已经不在这一类里了，直接清掉，别让她看到空结果。
        const allowed = state.filter.category
          ? (state.categoryCuisines[state.filter.category] ?? [])
          : state.cuisines;
        if (state.filter.cuisine && !allowed.includes(state.filter.cuisine)) state.filter.cuisine = '';
        cuisine.replaceChildren(option(t.allCuisines, ''), ...allowed.map((c) => option(c, c)));
        cuisine.value = state.filter.cuisine ?? '';
        changeFilter();
      };
      bar.appendChild(cat);

      const cuisine = el('select');
      cuisine.setAttribute('aria-label', t.allCuisines);
      cuisine.setAttribute('data-menu-control', 'cuisine');
      cuisine.appendChild(option(t.allCuisines, ''));
      const pool = state.filter.category
        ? (state.categoryCuisines[state.filter.category] ?? [])
        : state.cuisines;
      for (const c of pool) cuisine.appendChild(option(c, c));
      cuisine.value = state.filter.cuisine ?? '';
      cuisine.onchange = () => {
        state.filter.cuisine = cuisine.value;
        changeFilter();
      };
      bar.appendChild(cuisine);

      const dice = el('button', 'feast-btn-primary', t.random);
      dice.onclick = async () => {
        if (!alive()) return;
        const seq = ++detailSeq;
        const snapshot = { ...state.filter };
        dice.disabled = true;
        try {
          const r = await ctx.invoke('random', [snapshot]);
          if (!alive() || seq !== detailSeq || JSON.stringify(snapshot) !== JSON.stringify(state.filter)) return;
          if (r?.ok && r.dish) void openDetail(r.dish.id);
          else report(r?.message ?? t.empty, true);
        } catch (err) {
          if (alive() && seq === detailSeq) report(t.failed(err?.message ?? err), true);
        } finally {
          if (alive()) dice.disabled = false;
        }
      };
      bar.appendChild(dice);
      wrap.appendChild(bar);

      const shortcuts = el('div', 'feast-menu-shortcuts');
      shortcuts.setAttribute('aria-label', t.menuFilterGroup);
      for (const [quick, label] of [['all', t.quickAll], ['liked', t.quickLiked], ['untried', t.quickUntried], ['recent', t.quickRecent], ['wishlist', wishes.filter]]) {
        const button = el('button', (state.filter.quick || 'all') === quick ? 'is-on' : null, label);
        button.setAttribute('aria-pressed', String((state.filter.quick || 'all') === quick));
        button.setAttribute('data-menu-control', `quick-${quick}`);
        button.onclick = () => { state.filter.quick = quick; changeFilter(); };
        shortcuts.appendChild(button);
      }
      wrap.appendChild(shortcuts);
      if (state.filter.quick === 'wishlist') wrap.appendChild(el('h2', 'feast-block-t', wishes.title));

      const scenes = el('div', 'feast-scene-filters');
      scenes.setAttribute('role', 'group');
      scenes.setAttribute('aria-label', t === TABLE.zh ? '用餐场景' : 'Meal mood');
      for (const [value, label] of sceneFilters(ctx.language)) {
        const button = el('button', null, label);
        button.setAttribute('aria-pressed', String((state.filter.quickFilter ?? '') === value));
        button.setAttribute('data-menu-control', `scene-${value || 'all'}`);
        button.onclick = () => { state.filter.quickFilter = value; changeFilter(); };
        scenes.appendChild(button);
      }
      wrap.appendChild(scenes);

      const discovery = el('section', 'feast-menu-discover');
      discovery.setAttribute('aria-label', t.discover);
      const discoverHead = el('div', 'feast-menu-discover-head');
      discoverHead.appendChild(el('h2', 'feast-block-t', t.discover));
      discoverHead.appendChild(el('div', 'feast-note', t.discoverHint));
      const discover = el('button', 'feast-btn-primary', t.rerollMenu);
      discover.onclick = async () => {
        if (!alive()) return;
        const seq = ++recommendSeq;
        const snapshot = { ...state.filter };
        discover.disabled = true;
        busy(true);
        try {
          const result = await ctx.invoke('recommend', [snapshot]);
          if (!alive() || seq !== recommendSeq || state.detail || JSON.stringify(snapshot) !== JSON.stringify(state.filter)) return;
          if (result?.ok === false) throw new Error(result.message || t.sayNo);
          captureList();
          state.recommendations = (result.items ?? []).slice(0, 3);
          render(state.last);
        } catch (err) {
          if (alive() && seq === recommendSeq) report(t.failed(err?.message ?? err), true);
        } finally {
          if (alive() && seq === recommendSeq) { discover.disabled = false; busy(false); }
        }
      };
      discoverHead.appendChild(discover);
      discovery.appendChild(discoverHead);
      if (state.recommendations) {
        const picks = el('div', 'feast-menu-recommendations feast-discovery');
        if (!state.recommendations.length) {
          const summary = el('div', 'feast-note', t.discoverEmpty);
          summary.setAttribute('role', 'status');
          discovery.appendChild(summary);
        }
        for (const dish of state.recommendations) {
          const recommendation = flavorBand(el('div', 'feast-block'), dish);
          const choice = el('button', 'feast-chip', dish.name + ' · ' + dish.cuisine);
          choice.onclick = () => void openDetail(dish.id);
          recommendation.append(choice, tasteTags(dish, t), insightTags(dish, ctx.language), wishlistButton(dish), quickServe(dish));
          picks.appendChild(recommendation);
        }
        discovery.appendChild(picks);
      }
      wrap.appendChild(discovery);

      // 端过来还没吃的那道：右侧写着还剩多久，自己会走。端错了能就地收回来。
      if (state.pending) {
        const p = state.pending;
        const strip = el('div', 'feast-strip');
        strip.appendChild(el('b', null, `🍽 ${p.name ?? (p.isTable ? t.comboTable : '')}`));
        strip.appendChild(el('span', 'feast-dim', `${t.pending} · ${t.pendingHint}`));
        const left = el('span', 'feast-left', t.pendingLeft(remainMin(p)));
        const back = el('button', null, t.retract);
        back.onclick = async () => {
          if (!alive()) return;
          const name = p.name ?? '';
          back.disabled = true;
          try {
            const r = await ctx.invoke('retract', []);
            if (!alive()) return;
            if (!r?.ok) { report(r?.message ?? t.retractNone, true); return; }
            report(r.message ?? t.retracted(name));
          } catch (err) {
            report(t.failed(err?.message ?? err), true);
            return;
          } finally { if (alive()) back.disabled = false; }
          const refreshed = await load({ report: false });
          if (alive() && !refreshed) report(t.uiSavedRefreshFailed, true, () => load());
        };
        strip.appendChild(back);
        strip.appendChild(left);
        pendingBox = { el: left, p };
        wrap.appendChild(strip);
      }

      // 紧凑行首屏只画 MENU_PAGE 道：长库按需展开；详情仍保留食材、做法、标签与实吃描写。
      const total = data.items.length;
      const shown = Math.min(shownCount, total);
      wrap.appendChild(el('div', 'feast-count', data.matched < data.total
        ? t.matched(data.matched, data.total)
        : t.all(data.total)));

      if (!total) {
        wrap.appendChild(el('div', 'feast-empty', state.filter.quick === 'wishlist' ? wishes.empty : t.empty));
        loadFocus();
        restoreList(opts.focusCard);
        return;
      }

      const list = el('div', 'feast-grid feast-menu-list');
      for (const d of data.items.slice(0, shown)) {
        const entry = el('div', 'feast-menu-entry');
        const card = flavorBand(el('button', 'feast-card feast-menu-row'), d);
        card.setAttribute('data-dish-id', d.id);
        card.id = `feast-menu-dish-${d.id}`;
        card.setAttribute('aria-label', [d.name, d.cuisine, d.category, d.region, state.filter.quick === 'untried' && !d.eaten ? '' : t.eatenTimes(d.eaten)].filter(Boolean).join(' · '));
        const mark = el('span', 'feast-menu-mark');
        mark.setAttribute('aria-hidden', 'true');
        card.appendChild(mark);
        const main = el('span', 'feast-menu-main');
        main.appendChild(el('span', 'feast-card-n', d.name));
        main.appendChild(el('span', 'feast-menu-meta', `${d.cuisine} · ${d.category} · ${d.region}`));
        main.appendChild(tasteTags(d, t));
        main.appendChild(insightTags(d, ctx.language));
        card.appendChild(main);
        if (!(state.filter.quick === 'untried' && !d.eaten)) card.appendChild(el('span', 'feast-menu-eaten', t.eatenTimes(d.eaten)));
        card.onclick = () => openDetail(d.id);
        entry.append(card, wishlistButton(d), quickServe(d));
        list.appendChild(entry);
      }
      wrap.appendChild(list);

      if (shown < total) {
        const moreBox = el('div', 'feast-act');
        const more = el('button', null, t.more(Math.min(MENU_PAGE, total - shown)));
        more.setAttribute('data-menu-control', 'more');
        more.onclick = () => {
          captureList();
          shownCount = Math.min(total, shown + MENU_PAGE);
          persist();
          render(data);
        };
        moreBox.appendChild(more);
        moreBox.appendChild(el('span', 'feast-count', t.shownOf(shown, total)));
        wrap.appendChild(moreBox);
      }

      loadFocus();
      restoreList(opts.focusCard);
    }

    function quickServe(dish) {
      const button = el('button', 'feast-btn-primary feast-quick-serve', t.serve);
      button.setAttribute('aria-label', `${t.serve}: ${dish.name}`);
      button.onclick = async () => {
        if (!alive() || button.disabled) return;
        captureList();
        if (!await act('feed', [dish.id], button)) return;
        button.disabled = true;
        report(t.uiServeWaiting(dish.name));
        if (!await load({ report: false }) && alive()) report(t.uiSavedRefreshFailed, true, () => load());
        if (alive()) button.disabled = false;
      };
      return button;
    }

    async function backToList(focusCard = true) {
      if (!alive()) return;
      ++detailSeq;
      state.detail = null;
      persist();
      busy(false);
      if (state.last) render(state.last, { focusCard });
      else await load({ focusCard });
    }
    async function openDetail(id, opts = {}) {
      if (!alive()) return false;
      const previousDetail = state.detail;
      const hadVisibleContent = Boolean(view.querySelector('.feast-detail') || view.querySelector('.feast-bar'));
      if (!state.detail) {
        captureList();
        anchorDishId = id;
        const card = Array.from(view.querySelectorAll('.feast-card')).find((node) => node.getAttribute('data-dish-id') === id);
        const owner = scrollOwner();
        if (card?.getBoundingClientRect) listScroll.anchorOffset = card.getBoundingClientRect().top - (owner.getBoundingClientRect?.().top ?? 0);
      }
      const seq = ++detailSeq;
      const wishlistToken = wishlistVersion;
      ++recommendSeq;
      clearTimeout(searchTimer);
      searchTimer = null;
      state.detail = id;
      persist();
      busy(true);
      if (!view.childNodes.length) view.replaceChildren(el('div', 'feast-empty', t.loading));
      let data;
      try {
        data = await ctx.invoke('dish', [id]);
        if (!alive() || seq !== detailSeq || state.detail !== id) return false;
        if (!data?.ok || !data.dish) throw new Error(data?.message ?? t.uiDetailFailed);
      } catch (err) {
        if (!alive() || seq !== detailSeq || state.detail !== id) return false;
        if (hadVisibleContent) {
          state.detail = previousDetail;
          persist();
        } else if (state.last) {
          state.detail = null;
          persist();
          render(state.last);
        } else {
          const escape = el('button', 'feast-menu-back', t.back);
          escape.onclick = () => void backToList();
          view.replaceChildren(escape, el('div', 'feast-empty is-bad', t.uiDetailFailed));
        }
        report(`${t.uiDetailFailed} ${t.failed(err?.message ?? err)}`, true, () => openDetail(id, opts));
        return false;
      } finally {
        if (alive() && seq === detailSeq) busy(false);
      }
      state.pending = data.pending ?? null;
      if (wishlistToken === wishlistVersion && !wishlistWriting && !wishlistReadPending && Array.isArray(data.wishlist)) {
        state.wishlist = [...data.wishlist];
      }
      const d = data.dish;

      const box = el('div', 'feast-detail');
      const back = el('button', 'feast-menu-back', t.back);
      back.onclick = () => void backToList();
      box.appendChild(back);

      const head = el('div', 'feast-detail-h');
      const left = el('div');
      left.appendChild(el('h2', 'feast-detail-n', d.name));
      left.appendChild(el('div', 'feast-detail-m',
        [d.alias, `${d.cuisine} · ${d.category}`, d.region, t.eatenTimes(d.eaten)].filter(Boolean).join(' · ')));
      head.appendChild(left);
      const serve = el('button', 'feast-btn-primary', t.serve);
      serve.onclick = async () => {
        if (!alive()) return;
        const dishId = d.id;
        const dishName = d.name;
        const detailToken = detailSeq;
        serve.disabled = true;
        serve.textContent = t.serving;
        let result;
        try {
          result = await ctx.invoke('feed', [dishId]);
          if (!result?.ok) { report(result?.message ?? t.sayNo, true); return; }
        } catch (err) {
          report(t.failed(err?.message ?? err), true);
          return;
        } finally {
          if (alive()) { serve.disabled = false; serve.textContent = t.serve; }
        }
        if (!alive()) return;
        state.pending = result.pending ?? null;
        report(t.uiServeWaiting(result.dish?.name ?? dishName));
        if (detailToken === detailSeq && state.detail === dishId) await backToList();
        const refreshed = await load({ report: false });
        if (alive() && !refreshed) report(t.uiSavedRefreshFailed, true, () => load());
      };
      head.append(wishlistButton(d), serve);
      box.appendChild(head);

      if (d.serving) box.appendChild(block(t.servingLabel, d.serving));
      box.appendChild(block(t.taste, tasteRows(d.taste)));
      if (d.ingredients?.length) {
        const ing = el('div', 'feast-ing');
        for (const i of d.ingredients) ing.appendChild(el('span', null, i));
        box.appendChild(block(t.ingredients, ing));
      }
      if (d.method) box.appendChild(block(t.method, d.method));
      const senses = el('div');
      if (d.texture) senses.appendChild(line(t.texture, d.texture));
      if (d.aroma) senses.appendChild(line(t.aroma, d.aroma));
      if (d.finish) senses.appendChild(line(t.finish, d.finish));
      if (senses.childNodes.length) box.appendChild(block(`${t.texture} / ${t.aroma} / ${t.finish}`, senses));
      if (d.prose) box.appendChild(block(t.prose, d.prose));
      if (d.keywords?.length) {
        const tags = el('div', 'feast-tags');
        for (const k of d.keywords) tags.appendChild(el('span', 'feast-tag', k));
        box.appendChild(block(t.tags, tags));
      }
      if (!alive() || seq !== detailSeq || state.detail !== id) return false;
      pendingBox = null;
      searchNode = null;
      view.replaceChildren(box);
      return true;
    }

    const restoredDetail = state.detail;
    const restoreCardFocus = memory.drafts.menuVisited === true && !restoredDetail;
    memory.drafts.menuVisited = true;
    await load({ focusCard: restoreCardFocus });
    if (alive() && restoredDetail && state.detail === restoredDetail) await openDetail(restoredDetail, { restore: true });

    const ticker = alive() ? ctx.interval?.(() => {
      if (!alive()) return;
      if (pendingBox) {
        const left = remainMin(pendingBox.p);
        if (left > 0) pendingBox.el.textContent = t.pendingLeft(left);
        else {
          pendingBox.el.textContent = t.pendingGone;
          void load();
        }
      }
    }, 30_000) : null;

    return { dispose() {
      if (disposed) return;
      captureList();
      persist();
      disposed = true;
      ++listSeq;
      ++detailSeq;
      ++recommendSeq;
      clearTimeout(searchTimer);
      searchTimer = null;
      ticker?.dispose?.();
    } };
  },
};

// ---------------------------------------------------------------------------
// 历史面板
// ---------------------------------------------------------------------------


const togetherPanel = {
  async mount(ctx) {
    const t = tableFor(ctx.language);
    const wishlistText = ctx.language === 'en' ? {
      tab: (count) => `Wishlist (${count})`,
      empty: 'A little space for your next meal together. Save a dish in Menu, and it will be here when you feel like sharing.',
      unavailable: 'No longer on the menu', remove: 'Remove from wishlist',
      feed: 'Serve her', share: 'Eat together',
    } : {
      tab: (count) => `想端清单 (${count})`,
      empty: '把下次想一起尝的菜，先轻轻收在这里。去菜单收藏一道，想吃时就能在这里端给她。',
      unavailable: '已不在菜单里', remove: '移出清单', feed: '端给她', share: '一起吃',
    };
    const quickNotes = t === TABLE.zh ? ['趁热吃', '刚做好的', '尝一口这个'] : ['Warm & fresh', 'Just made', 'Try a bite'];
    const root = ctx.root;
    if (ctx.signal?.aborted) return { dispose() {} };
    let disposed = false;
    const alive = () => !disposed && !ctx.signal?.aborted;
    root.classList.add('feast');
    const style = el('style');
    style.textContent = INSIGHT_CSS + CSS + VISUAL_CSS;
    root.appendChild(style);
    const memory = await viewMemory(ctx, 'together');
    if (!alive()) return { dispose() {} };
    const status = el('div', 'feast-feedback feast-view-status');
    status.setAttribute('role', 'status');
    const wrap = el('div', 'feast-together-page');
    root.append(status, wrap);
    let data = null;
    let activeTab = 'recommend';
    let filter = { ...(memory.drafts.togetherFilter ?? {}) };
    let allItems = [];
    let recommendations = null;
    let allLoaded = false;
    let request = 0;
    let msg = '';
    let msgBad = false;
    const drafts = memory.drafts;
    const PAGE = 24;
    let writing = false, readPending = false, loading = false, retryRead = null, savedNotice = '';
    const lock = () => { for (const button of wrap.querySelectorAll('button')) button.disabled = true; };
    function captureFocus() { const a=document.activeElement;return root.contains(a)?(a.getAttribute('aria-label')||a.textContent):null; }
    function restoreFocus(name) { if(!name)return; const target=[...wrap.querySelectorAll('button,input,select')].find(n=>(n.getAttribute('aria-label')||n.textContent)===name);(target||wrap.querySelector('h2'))?.focus?.({preventScroll:true}); }

    function showStatus(message = '', bad = false) {
      if (!alive()) return;
      status.className = 'feast-feedback feast-view-status' + (bad ? ' is-bad' : '');
      status.setAttribute('role', bad ? 'alert' : 'status');status.setAttribute('aria-live', bad ? 'assertive' : 'polite');status.replaceChildren();
      if (message) status.appendChild(el('span', null, message));
      if(retryRead){const retry=el('button',null,t.uiRetry);retry.onclick=async()=>{if(loading||retry.disabled)return;retry.disabled=true;try{await retryRead();}finally{if(alive())retry.disabled=false;}};status.appendChild(retry);}
    }
    function say(message, bad = false) { msg = message || ''; msgBad = bad === true; showStatus(msg, msgBad); }

    function noteCapsules(input, draftKey) {
      const group = el('div', 'feast-note-capsules');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', t === TABLE.zh ? '快捷留言' : 'Quick notes');
      for (const text of quickNotes) {
        const button = el('button', null, text);
        button.type = 'button';
        button.setAttribute('aria-label', t === TABLE.zh ? `填入留言：${text}` : `Use note: ${text}`);
        button.onclick = () => {
          if (!alive() || writing || readPending || loading) return;
          input.value = text;
          drafts[draftKey] = text;
          input.focus();
        };
        group.appendChild(button);
      }
      return group;
    }

    async function load(keepMessage = false, opts = {}) {
      if (!alive()) return false;
      if (activeTab === 'recommend' && recommendations && !opts.force) { render(); return; }
      if (activeTab === 'all' && allLoaded && !opts.force && !opts.append) { render(); return; }
      const focusName = captureFocus();
      loading = true;
      const tab = activeTab;
      const current = ++request;
      // Keep the old page until its replacement has loaded successfully.
      if (!data) wrap.replaceChildren(el('div', 'feast-empty', t.loading));
      const args = tab === 'recommend'
        ? [{ count: 6, exclude: opts.exclude ?? [] }]
        : tab === 'wishlist' ? [{ limit: 1 }]
          : [{ ...filter, limit: PAGE, offset: opts.append ? allItems.length : 0 }];
      try {
        const next = await ctx.invoke(tab === 'recommend' ? 'suggest' : 'list', args);
        if (!alive() || current !== request || tab !== activeTab) return;
        if (next?.ok === false) throw new Error(next.message || t.uiRefreshFailed);
        data = next;
        if (tab === 'recommend') recommendations = Array.isArray(next.items) ? next.items : [];
        else if (tab === 'all') {
          const page = Array.isArray(next.items) ? next.items : [];
          allItems = opts.append ? [...allItems, ...page] : page;
          allLoaded = true;
        }
        if (retryRead) { msg = readPending ? savedNotice || t.uiReadUpdated : t.sayOk; msgBad = false; }
        readPending = false; retryRead = null;
        if (!keepMessage) { msg = ''; msgBad = false; }
        render();restoreFocus(focusName);return true;
      } catch {
        if (!alive() || current !== request || tab !== activeTab) return;
        if (!data) wrap.replaceChildren();
        if(opts.saved)readPending=true;
        retryRead=()=>load(true,{...opts,force:true,saved:false});
        say(!data?t.uiInitialFailed:readPending?t.uiSavedRefreshFailed:t.uiRefreshFailed,true);
        if(readPending)lock();return false;
      } finally { if(alive()&&current===request)loading=false; }
    }
    async function act(method, args = []) {
      if (!alive() || writing || readPending || loading) return;
      const focusName=captureFocus();writing=true;retryRead=null;savedNotice='';lock();
      try {
        const r = await ctx.invoke(method, args);
        if (!alive()) return;
        if(r?.ok===false){say(r.message||t.uiActionFailed,true);return;}
        if(method==='invite')drafts.inviteDraft='';
        if(method==='take')drafts.noteDraft='';
        savedNotice=method==='invite'?t.uiInviteSent:t.uiActionDone;say(savedNotice);
        // A successful write is never repeated by the read retry.
        const exclude = recommendations?.map((item) => item.id) ?? [];
        recommendations=null;allLoaded=false;
        await load(true,{force:true,exclude,reset:activeTab==='all',saved:true});
      } catch (err) {
        if (alive()) { readPending=true;retryRead=()=>load(true,{force:true});say(t.uiActionUncertain,true); }
      } finally {
        writing=false;
        if(alive()){render();if(readPending)lock();restoreFocus(focusName);}
      }
    }

    function render() {
      if (!alive() || !data) return;
      const tg = data.together ?? { active: false, invite: null, lastEnd: null };
      wrap.replaceChildren();
      if(ctx.language==='en')wrap.appendChild(el('p','feast-note',t.uiContentLanguage));
      const strip = el('div', 'feast-together');
      const head = el('div', 'feast-together-h');
      if (tg.active) {
        const heading=el('h2', 'feast-daily-title', `🍽 ${t.togetherNow(tg.elapsedMin)}`);heading.tabIndex=-1;head.appendChild(heading);
        const end = el('button', null, t.togetherEnd);
        end.onclick = () => void act('end');
        head.appendChild(end);
      } else { const heading=el('h2','feast-daily-title',tg.invite?t.togetherHerAsk(tg.invite.leftMin):`🍽 ${t.togetherPageIdle}`);heading.tabIndex=-1;head.appendChild(heading); }
      if (tg.active) head.appendChild(el('span', 'feast-dim', tg.starter === 'her' ? t.togetherStartedByHer : t.togetherStartedByOwner));
      strip.appendChild(head);

      if (tg.active) {
        if (tg.empty) {
          const wait = el('div', 'feast-together-row');
          wait.appendChild(el('span', null, t.togetherPageEmpty(tg.emptyLeftMin)));
          strip.appendChild(wait);
        }
        const row = el('div', 'feast-together-row');
        if (data.pending) row.appendChild(el('span', null, t.togetherOnTable(data.pending.remaining)));
        if (data.pending?.left?.length) row.appendChild(el('span', 'feast-dim', data.pending.left.join('、')));
        if (tg.biteCount) row.appendChild(el('span', null, t.togetherBites(tg.biteCount)));
        strip.appendChild(row);
        const bar = el('div', 'feast-together-bar');
        if (tg.backPending) {
          const ask = el('span', null, t.togetherBack(tg.backPending.name));
          const yes = el('button', 'feast-btn-primary', t.togetherBackOk);
          yes.onclick = () => void act('reply', [{ ok: true }]);
          const no = el('button', null, t.togetherBackNo);
          no.onclick = () => void act('reply', [{ ok: false }]);
          bar.append(ask, yes, no);
        }
        const takePh = el('input', 'feast-search');
        takePh.placeholder = t.togetherTakePh;
        takePh.value = drafts.noteDraft ?? '';
        takePh.oninput = () => { drafts.noteDraft = String(takePh.value ?? ''); };
        takePh.setAttribute('aria-label', t.togetherOwnerAte);
        const take = el('button', null, t.togetherTake);
        take.onclick = () => {
          const v = takePh.value.trim();
          if (v) void act('take', [{ note: v }]);
        };
        bar.append(takePh, take);
        strip.appendChild(bar);
        strip.appendChild(noteCapsules(takePh, 'noteDraft'));
      } else if (tg.invite) {
        strip.appendChild(el('p','feast-note',t.togetherDeclineHint));
        const bar = el('div', 'feast-together-bar');
        const yes = el('button', 'feast-btn-primary', t.togetherAccept);
        yes.onclick = () => void act('accept');
        const no = el('button', null, t.togetherDecline);
        no.onclick = () => void act('decline');
        bar.append(yes, no);
        strip.appendChild(bar);
      } else {
        const bar = el('div', 'feast-together-bar');
        const note = el('input', 'feast-search feast-invite-note');
        note.placeholder = t.togetherInvitePh;note.setAttribute('aria-label',t.togetherInvitePh);
        note.value = drafts.inviteDraft ?? '';
        note.oninput = () => { drafts.inviteDraft = String(note.value ?? ''); };
        const inv = el('button', 'feast-btn-primary', t.togetherInvite);
        inv.onclick = () => {
          const said = String(note.value ?? '').trim();
          void act('invite', [said ? { note: said } : undefined]);
        };
        bar.append(note, inv);
        strip.appendChild(bar);
        strip.appendChild(noteCapsules(note, 'inviteDraft'));
      }
      strip.appendChild(el('p','feast-note',t.togetherIntro));
      wrap.appendChild(strip);
      renderTabs();
      if (activeTab === 'wishlist') {
        renderWishlist(tg);
        showStatus(msg, msgBad);if(writing||readPending)lock();
        return;
      }
      if (!tg.active && activeTab === 'recommend') {
        if (tg.lastEnd) wrap.appendChild(el('div', 'feast-count', t.togetherLastEnd(togetherWhy(tg.lastEnd.why))));
        const preview = block(t.togetherPreview);
        const picks = el('div', 'feast-together-picks feast-together-preview');
        for (const dish of (recommendations ?? []).slice(0, 3)) {
          const card = flavorBand(el('div', 'feast-block feast-together-dish'), dish);
          card.appendChild(el('div', 'feast-card-n', dish.name));
          card.appendChild(el('div', 'feast-card-m', `${dish.cuisine} · ${dish.category}`));
          card.appendChild(tasteTags(dish, t));
          card.appendChild(insightTags(dish, ctx.language));
          const reason = t.togetherFlavorReason[dominantTaste(dish)]
            || (typeof dish.cuisine === 'string' && dish.cuisine.trim() ? t.togetherCuisineReason(dish.cuisine) : t.togetherSimpleReason);
          card.appendChild(el('p', 'feast-invite-reason', reason));
          const invite = el('button', 'feast-btn-primary', t.togetherInvite);
          invite.setAttribute('aria-label', `${t.togetherInvite}: ${dish.name}`);
          invite.disabled = Boolean(tg.invite);
          invite.onclick = () => void act('invite', [{ note: [drafts.inviteDraft, t.inviteDish(dish.name)].filter(Boolean).join(' · ') }]);
          card.appendChild(invite);
          picks.appendChild(card);
        }
        preview.appendChild(picks);
        wrap.appendChild(preview);
        showStatus(msg, msgBad);if(writing||readPending)lock();
        return;
      }

      if (activeTab === 'recommend') renderRecommendations(tg);
      else renderMenu(data, tg);
      wrap.appendChild(el('div', 'feast-count', t.togetherHint));
      showStatus(msg, msgBad);if(writing||readPending)lock();
    }

    function renderTabs() {
      const tabs = el('div', 'feast-together-tabs');
      const entries = [
        ['recommend', t.togetherRecommendTab],
        ['all', t.togetherAllTab(data.total ?? 0)],
        ['wishlist', wishlistText.tab(data.wishlist?.length ?? 0)],
      ];
      entries.forEach(([tab, label], index) => {
        const button = el('button', null, label);
        button.type = 'button';
        button.setAttribute('data-together-tab', tab);
        button.setAttribute('aria-pressed', String(activeTab === tab));
        button.onclick = () => switchTab(tab);
        button.onkeydown = (event) => {
          const next = event.key === 'ArrowRight' ? (index + 1) % entries.length
            : event.key === 'ArrowLeft' ? (index + entries.length - 1) % entries.length
              : event.key === 'Home' ? 0 : event.key === 'End' ? entries.length - 1 : -1;
          if (next < 0) return;
          event.preventDefault();
          switchTab(entries[next][0]);
        };
        tabs.appendChild(button);
      });
      wrap.appendChild(tabs);
    }

    function switchTab(tab) {
      if (!alive() || writing || readPending || tab === activeTab) return;
      activeTab = tab;
      ++request;
      loading = false;
      const focusTab = () => {
        if (alive() && tab === activeTab) wrap.querySelector(`[data-together-tab="${tab}"]`)?.focus();
      };
      if (tab === 'wishlist' || (tab === 'recommend' && recommendations) || (tab === 'all' && allLoaded)) {
        render();focusTab();
      } else void load().then(focusTab);
    }

    function renderWishlist(tg) {
      const items = Array.isArray(data.wishlistItems) ? data.wishlistItems : [];
      const picks = el('div', 'feast-together-picks feast-together-wishlist');
      if (!items.length) picks.appendChild(el('div', 'feast-together-empty', wishlistText.empty));
      for (const dish of items) {
        const card = flavorBand(el('div', 'feast-block feast-together-dish'), dish);
        card.setAttribute('data-wishlist-id', dish.id);
        card.appendChild(el('div', 'feast-card-n', dish.name));
        if (dish.unavailable) card.appendChild(el('p', 'feast-note', wishlistText.unavailable));
        else card.appendChild(el('div', 'feast-card-m', `${dish.cuisine} · ${dish.category}`));
        const tags = tasteTags(dish, t);
        if (dish.eaten > 0) tags.appendChild(el('span', 'feast-tag', t.togetherEaten(dish.eaten)));
        card.append(tags, insightTags(dish, ctx.language));
        const actions = el('div', 'feast-together-actions');
        const feed = el('button', 'feast-btn-primary', wishlistText.feed);
        feed.setAttribute('aria-label', `${wishlistText.feed}: ${dish.name}`);
        feed.disabled = dish.unavailable === true;
        feed.onclick = () => { if (!dish.unavailable) void act('feed', [dish.id]); };
        const share = el('button', null, wishlistText.share);
        share.setAttribute('aria-label', `${wishlistText.share}: ${dish.name}`);
        share.disabled = dish.unavailable === true;
        share.onclick = () => {
          if (dish.unavailable) return;
          if (tg.active) void act('take', [{ id: dish.id }]);
          else if (tg.invite) void act('accept');
          else void act('invite', [{ note: [drafts.inviteDraft, t.inviteDish(dish.name)].filter(Boolean).join(' · ') }]);
        };
        const remove = el('button', null, wishlistText.remove);
        remove.setAttribute('aria-label', `${wishlistText.remove}: ${dish.name}`);
        remove.onclick = () => void act('wishlist', [{ dishId: dish.id, wanted: false }]);
        actions.append(feed, share, remove);
        card.appendChild(actions);
        picks.appendChild(card);
      }
      wrap.appendChild(picks);
    }

    function renderRecommendations(tg) {
      const head = el('div', 'feast-together-h');
      head.appendChild(el('h2', 'feast-block-t', tg.empty ? t.togetherAddTitle : t.togetherRecommendTitle));
      head.appendChild(el('span', 'feast-dim', t.togetherRecommendHint));
      const refresh = el('button', null, `↻ ${t.togetherReroll}`);
      refresh.onclick = () => {
        const exclude = recommendations?.map((item) => item.id) ?? [];
        recommendations = null;
        void load(false, { force: true, exclude });
      };
      head.appendChild(refresh);
      wrap.appendChild(head);
      const picks = el('div', 'feast-together-picks');
      const items = Array.isArray(recommendations) ? recommendations : [];
      if (!items.length) picks.appendChild(el('div', 'feast-together-empty', t.togetherRecommendEmpty));
      for (const d of items) {
        const card = el('div', 'feast-block feast-together-dish');
        card.appendChild(el('div', 'feast-card-n', d.name));
        card.appendChild(el('div', 'feast-card-m', `${d.cuisine} · ${d.category}`));
        const tags = tasteTags(d, t);
        if (d.eaten > 0) tags.appendChild(el('span', 'feast-tag', t.togetherEaten(d.eaten)));
        if (tags.children.length) card.appendChild(tags);
        card.appendChild(insightTags(d, ctx.language));
        const actions = el('div', 'feast-together-actions');
        const feed = el('button', 'feast-btn-primary', t.togetherFeedThis);feed.setAttribute('aria-label',`${t.togetherFeedThis}: ${d.name}`);
        feed.onclick = () => void act('feed', [d.id]);
        const bite = el('button', null, t.togetherBiteThis);bite.setAttribute('aria-label',`${t.togetherBiteThis}: ${d.name}`);
        bite.onclick = () => void act('bite', [d.id]);
        actions.append(feed, bite);
        card.appendChild(actions);
        picks.appendChild(card);
      }
      wrap.appendChild(picks);
      const all = el('button', null, `${t.togetherAllTab(data.total ?? 0)} →`);
      all.onclick = () => switchTab('all');
      wrap.appendChild(all);
    }

    function renderMenu(snapshot, tg) {
      const bar = el('div', 'feast-bar');
      const search = el('input', 'feast-search');
      search.type = 'search';
      search.placeholder = t.togetherSearchPh;search.setAttribute('aria-label',t.togetherSearchPh);
      search.value = filter.query ?? '';
      const searchBtn = el('button', 'feast-btn-primary', t.uiSearch);
      const apply = () => {
        filter.query = String(search.value ?? '').trim();
        drafts.togetherFilter = { ...filter };
        void load(false, { force: true, reset: true });
      };
      search.onkeydown = (e) => { if (e.key === 'Enter') apply(); };
      searchBtn.onclick = apply;
      bar.append(search);
      const cat = el('select');cat.setAttribute('aria-label',t.allCats);
      cat.appendChild(option(t.allCats, ''));
      for (const value of snapshot.categories ?? []) cat.appendChild(option(value, value));
      cat.value = filter.category ?? '';
      cat.onchange = () => {
        filter.category = cat.value;
        drafts.togetherFilter = { ...filter };
        void load(false, { force: true, reset: true });
      };
      bar.appendChild(cat);
      const cuisine = el('select');cuisine.setAttribute('aria-label',t.allCuisines);
      cuisine.appendChild(option(t.allCuisines, ''));
      for (const value of snapshot.cuisines ?? []) cuisine.appendChild(option(value, value));
      cuisine.value = filter.cuisine ?? '';
      cuisine.onchange = () => {
        filter.cuisine = cuisine.value;
        drafts.togetherFilter = { ...filter };
        void load(false, { force: true, reset: true });
      };
      bar.append(cuisine, searchBtn);
      wrap.appendChild(bar);
      wrap.appendChild(el('div', 'feast-count', t.togetherAllCount(snapshot.matched ?? 0)));
      if (!allItems.length) wrap.appendChild(el('div', 'feast-empty', t.togetherNoResult));
      const grid = el('div', 'feast-together-menu');
      for (const d of allItems) {
        const row = el('div', 'feast-together-menu-item');
        row.appendChild(el('b', null, d.name));
        row.appendChild(el('span', 'feast-card-m', `${d.cuisine} · ${d.category}`));
        const feed = el('button', 'feast-btn-primary', t.togetherFeedThis);feed.setAttribute('aria-label',`${t.togetherFeedThis}: ${d.name}`);
        feed.onclick = () => void act('feed', [d.id]);
        const biteLabel = tg.active ? t.togetherBiteThis : t.togetherInvite;
        const bite = el('button', null, biteLabel);bite.setAttribute('aria-label',`${biteLabel}: ${d.name}`);
        bite.onclick = () => tg.active ? void act('bite', [d.id])
          : tg.invite ? void act('accept') : void act('invite', [{ note: t.inviteDish(d.name) }]);
        row.append(feed, bite);
        grid.appendChild(row);
      }
      if (allItems.length) wrap.appendChild(grid);
      if (allItems.length < (snapshot.matched ?? 0)) {
        const more = el('button', null, t.togetherMore(Math.min(PAGE, snapshot.matched - allItems.length)));
        more.onclick = () => void load(true, { force: true, append: true });
        wrap.append(more, el('span', 'feast-count', t.togetherShown(allItems.length, snapshot.matched)));
      }
    }

    function togetherWhy(why) {
      return why === 'finished' ? t.togetherEndWhyFinished
        : why === 'ttl' ? t.togetherEndWhyTtl
          : why === 'her' ? t.togetherEndWhyHer : t.togetherEndWhyOwner;
    }

    await load();
    const ticker=ctx.interval?.(()=>{if(alive()&&!writing&&!loading&&!readPending)void load(true,{force:true});},60_000);
    return { dispose() { disposed = true;request++;ticker?.dispose?.();root.replaceChildren(); } };
  },
};


const comboPanel = {
  async mount(ctx) {
    const t = tableFor(ctx.language);
    const root = ctx.root;
    if (ctx.signal?.aborted) return { dispose() {} };
    const firstLoad = el('div', 'feast-empty', t.loading);
    root.appendChild(firstLoad);
    const memory = await viewMemory(ctx, 'combo');
    const browse = memory.browse ?? {};
    const draft = memory.drafts.combo ?? {};
    const PAGE = 8;
    const picked = new Map((Array.isArray(draft.picked) ? draft.picked : []).filter((id) => typeof id === 'string').map((id) => [id, true]));
    let editing = typeof draft.editing === 'string' ? draft.editing : null;
    let activeSubtab = editing || picked.size || draft.name ? 'build' : 'presets';
    const build = {
      filter: {
        category: typeof browse.filter?.category === 'string' ? browse.filter.category : undefined,
        cuisine: typeof browse.filter?.cuisine === 'string' ? browse.filter.cuisine : undefined,
      },
      q: typeof browse.q === 'string' ? browse.q : '',
    };
    // Start legacy browse state compactly; remember explicit expansion in this layout.
    let shown = browse.candidatePageSize === PAGE ? Math.max(PAGE, Math.floor(Number(browse.shown) || PAGE)) : PAGE;
    let outerScroll = Math.max(0, Number(browse.scrollTop) || 0);
    let pickScroll = Math.max(0, Number(browse.pickScrollTop) || 0);
    let data = null;
    const seeds = new Map();
    let pendingBox = null;
    let confirmId = null;
    let disposed = false;
    let request = 0;
    let loading = false;
    let writing = false;
    let refreshAfterWrite = false;
    let rendered = false;
    let ticker = null;
    let actionFocus = null;
    const alive = () => !disposed && !ctx.signal?.aborted;
    const busy = () => loading || writing;
    if (!alive()) return { dispose() {} };
    root.classList.add('feast');
    const style = el('style');
    style.textContent = INSIGHT_CSS + CSS + VISUAL_CSS;
    root.appendChild(style);
    const status = el('div', 'feast-line');
    status.setAttribute('role', 'status');
    status.setAttribute('data-combo-status', 'true');
    const wrap = el('div', 'feast-combo-page');
    root.appendChild(status);
    root.appendChild(wrap);
    firstLoad.remove();

    const nameInput = el('input');
    nameInput.className = 'feast-search';
    nameInput.placeholder = t.comboNamePh;
    nameInput.setAttribute('aria-label', t.comboNamePh);
    nameInput.value = typeof draft.name === 'string' ? draft.name : '';
    nameInput.oninput = () => syncDraft();
    const searchInput = el('input');
    searchInput.type = 'search';
    searchInput.setAttribute('type', 'search');
    searchInput.className = 'feast-search';
    searchInput.placeholder = t.comboSearchPh;
    searchInput.setAttribute('aria-label', t.comboSearchPh);
    searchInput.value = build.q;
    function searchChanged(e) {
      if (!alive() || writing || e?.isComposing) return;
      build.q = String(searchInput.value ?? '').trim();
      shown = PAGE;
      pickScroll = 0;
      render({ resetPick: true });
    }
    searchInput.oninput = searchChanged;
    searchInput.addEventListener('compositionend', searchChanged);

    function syncDraft() {
      const next = { name: String(nameInput.value ?? ''), picked: [...picked.keys()], editing };
      const previous = memory.drafts.combo;
      if (previous?.name === next.name && previous.editing === next.editing
        && Array.isArray(previous.picked) && previous.picked.length === next.picked.length
        && previous.picked.every((id, index) => id === next.picked[index])) return previous;
      memory.drafts.combo = next;
      return next;
    }
    function clearDraft(submitted = memory.drafts.combo) {
      // A result from an old mount must not erase a newer mount's edits.
      if (memory.drafts.combo !== submitted) return;
      delete memory.drafts.combo;
      if (!alive()) return;
      editing = null;
      picked.clear();
      nameInput.value = '';
      activeSubtab = 'custom';
    }
    function rememberBrowse(capture = true) {
      if (capture && rendered) {
        outerScroll = viewScrollTop(root, wrap);
        const pick = wrap.querySelector('.feast-pick');
        if (pick) pickScroll = pick.scrollTop;
      }
      memory.saveBrowse({ filter: { ...build.filter }, q: build.q, scrollTop: outerScroll, pickScrollTop: pickScroll, shown, candidatePageSize: PAGE });
    }
    function onScroll() { if (alive() && rendered) rememberBrowse(); }
    const scrollNodes = [wrap];
    for (let node = root; node && node !== document.body && node !== document.documentElement; node = node.parentElement ?? node.host) {
      if (typeof node.addEventListener === 'function') scrollNodes.push(node);
    }
    for (const node of scrollNodes) node.addEventListener('scroll', onScroll, { passive: true });
    function showStatus(message = '', bad = false) {
      if (!alive()) return;
      status.className = `feast-line${bad ? ' is-bad' : ''}`;
      status.replaceChildren();
      if (message) status.appendChild(el('span', null, message));
      if (bad) {
        const retry = el('button', null, t.uiRetry);
        retry.onclick = () => { if (!busy()) void refresh(); };
        status.appendChild(retry);
      }
    }
    function syncBusy() {
      if (!alive()) return;
      for (const button of wrap.querySelectorAll('button')) button.disabled = busy();
      for (const input of wrap.querySelectorAll('input, select')) input.disabled = writing;
    }
    function remainMin(p) {
      const ttl = Number(p?.ttlMin) || 30;
      const at = Number(p?.at) || 0;
      const leftMs = at + ttl * 60_000 - Date.now();
      return leftMs <= 0 ? 0 : Math.ceil(leftMs / 60_000);
    }
    function newSeed(id) { return `${id}|${Date.now().toString(36)}`; }

    function rememberActionFocus() {
      const active = root.activeElement ?? document.activeElement;
      actionFocus = active?.getAttribute?.('data-combo-action') ?? actionFocus;
    }
    function restoreActionFocus() {
      if (!actionFocus || !alive()) return;
      const active = root.activeElement ?? document.activeElement;
      if (active && root.contains(active) && !active.getAttribute?.('data-combo-action')) { actionFocus = null; return; }
      const node = Array.from(wrap.querySelectorAll('[data-combo-action]')).find((button) => button.getAttribute('data-combo-action') === actionFocus && !button.closest('[role="tabpanel"]')?.hidden) ?? wrap.querySelector('[aria-selected="true"]');
      if (!node) return;
      if (node.disabled) return;
      node.focus({ preventScroll: true });
      actionFocus = null;
    }
    async function refresh({ afterWrite = false, previewId = null } = {}) {
      if (!alive()) return false;
      const current = ++request;
      rememberActionFocus();
      loading = true;
      refreshAfterWrite = refreshAfterWrite || afterWrite;
      if (!data) wrap.replaceChildren(el('div', 'feast-empty', t.loading));
      showStatus(data ? t.uiUpdating : '');
      syncBusy();
      try {
        // Commit data and seeds together, so a failed preview cannot change the served table.
        const bare = await ctx.invoke('list', [{ resolve: false }]);
        if (!alive() || current !== request) return false;
        const cards = [...(bare.presets ?? []), ...(bare.custom ?? [])];
        const nextSeeds = new Map();
        for (const c of cards) nextSeeds.set(c.id, c.id === previewId ? newSeed(c.id) : (seeds.get(c.id) ?? newSeed(c.id)));
        const next = await ctx.invoke('list', [{ seeds: Object.fromEntries(nextSeeds) }]);
        if (!alive() || current !== request) return false;
        data = next;
        seeds.clear();
        for (const [id, seed] of nextSeeds) seeds.set(id, seed);
        const liveDishes = new Set((data.items ?? []).map((d) => d.id));
        for (const id of picked.keys()) if (!liveDishes.has(id)) picked.delete(id);
        if (editing && !(data.custom ?? []).some((c) => c.id === editing)) editing = null;
        if (build.filter.category && !(data.categories ?? []).includes(build.filter.category)) build.filter.category = undefined;
        const cuisines = build.filter.category ? (data.categoryCuisines?.[build.filter.category] ?? []) : (data.cuisines ?? []);
        if (build.filter.cuisine && !cuisines.includes(build.filter.cuisine)) build.filter.cuisine = undefined;
        if (picked.size || editing || nameInput.value) syncDraft();
        else delete memory.drafts.combo;
        loading = false;
        refreshAfterWrite = false;
        confirmId = null;
        showStatus();
        render();
        return true;
      } catch {
        if (!alive() || current !== request) return false;
        loading = false;
        if (!data) wrap.replaceChildren();
        showStatus(refreshAfterWrite ? t.uiSavedRefreshFailed : t.uiRefreshFailed, true);
        syncBusy();
        restoreActionFocus();
        return false;
      }
    }
    async function writeAction(method, args, { message, clearBuilder = false } = {}) {
      if (!alive() || busy()) return;
      const submitted = memory.drafts.combo;
      rememberActionFocus();
      writing = true;
      confirmId = null;
      showStatus(method === 'save' ? t.comboSaving : t.uiUpdating);
      syncBusy();
      let result;
      try {
        result = await ctx.invoke(method, args);
      } catch (err) {
        if (alive()) toast(root, ctx, t.failed(err?.message ?? err), true);
        writing = false;
        if (alive()) { showStatus(); render(); }
        return;
      }
      if (!result?.ok) {
        if (alive()) toast(root, ctx, result?.message ?? t.sayNo, true);
        writing = false;
        if (alive()) { showStatus(); render(); }
        return;
      }
      if (clearBuilder) clearDraft(submitted);
      if (!alive()) { writing = false; return; }
      const receipt = method === 'save' ? (args[0]?.id ? t.comboUpdated : t.comboSaved)(result.combo?.name ?? args[0]?.name ?? '')
        : method === 'remove' ? t.comboDeleted : (result.message ?? t.sayOk);
      toast(root, ctx, message ? message(result) : receipt);
      // The write has completed. Retry below is read-only even when this refresh fails.
      render();
      await refresh({ afterWrite: true });
      writing = false;
      syncBusy();
      restoreActionFocus();
    }

    function pendingStrip(p) {
      const strip = el('div', 'feast-strip');
      const isTable = p.isTable || (p.total ?? 1) > 1;
      const title = isTable ? `${t.comboTable}${p.tableName ? ` · ${p.tableName}` : ''}` : p.name;
      strip.appendChild(el('b', null, `🍽 ${title}`));
      if (isTable) {
        const n = Number(p.remaining ?? p.left?.length ?? 0);
        const total = Number(p.total ?? n);
        strip.appendChild(el('span', 'feast-dim', t.comboLeft(n, total)));
        if (p.left?.length) strip.appendChild(el('span', 'feast-dim', p.left.join('、')));
      } else {
        strip.appendChild(el('span', 'feast-dim', `${t.pending} · ${t.pendingHint}`));
      }
      const left = el('span', 'feast-left', t.pendingLeft(remainMin(p)));
      strip.appendChild(left);
      pendingBox = { el: left, p };
      return strip;
    }
    function setCard(c, isCustom) {
      const card = el('div', 'feast-set');
      const flavor = dominantTaste(c) || (c.dishes ?? []).map(dominantTaste).find(Boolean);
      if (flavor) flavorBand(card, { flavor });
      if (data?.pending?.comboId && data.pending.comboId === c.id) card.className += ' is-cur';
      const h = el('div', 'feast-set-h');
      h.appendChild(el('span', 'feast-set-n', c.name));
      h.appendChild(el('span', 'feast-set-m', [t.comboSize(c.size), c.line].filter(Boolean).join(' · ')));
      card.appendChild(h);
      if (c.desc) card.appendChild(el('div', 'feast-set-d', c.desc));
      if (c.dishes?.length) {
        const row = el('div', 'feast-set-dishes');
        for (const d of c.dishes) row.appendChild(el('span', null, d.name));
        card.appendChild(row);
      } else if (c.missing?.length) {
        card.appendChild(el('div', 'feast-miss', t.comboMissing(c.missing.join('；'))));
      }
      const acts = el('div', 'feast-set-acts');
      const preview = el('button', null, t.comboPick);
      preview.setAttribute('aria-label', `${t.comboPick}: ${c.name}`);
      preview.setAttribute('data-combo-action', `preview:${c.id}`);
      preview.onclick = () => { if (alive() && !busy()) void refresh({ previewId: c.id }); };
      acts.appendChild(preview);
      const serve = el('button', 'feast-btn-primary', t.comboServe);
      serve.setAttribute('aria-label', `${t.comboServe}: ${c.name}`);
      serve.setAttribute('data-combo-action', `serve:${c.id}`);
      serve.onclick = () => void writeAction('serve', [{ id: c.id, seed: seeds.get(c.id) }], {
        message: (r) => t.served(`${c.name}（${r.dishes?.length ?? c.size}）`),
      });
      acts.appendChild(serve);
      if (isCustom) {
        const edit = el('button', null, t.comboEdit);
        edit.setAttribute('aria-label', `${t.comboEdit}: ${c.name}`);
        edit.setAttribute('data-combo-action', `edit:${c.id}`);
        edit.onclick = () => {
          if (!alive() || busy()) return;
          editing = c.id;
          activeSubtab = 'build';
          picked.clear();
          const live = new Set((data.items ?? []).map((d) => d.id));
          for (const id of c.picked ?? (c.dishes ?? []).map((d) => d.id)) if (live.has(id)) picked.set(id, true);
          nameInput.value = c.name;
          syncDraft();
          render();
        };
        acts.appendChild(edit);
        const del = el('button', null, confirmId === c.id ? t.comboConfirmRemove : t.comboRemove);
        del.setAttribute('aria-label', `${confirmId === c.id ? t.comboConfirmRemove : t.comboRemove}: ${c.name}`);
        del.setAttribute('data-combo-action', `remove:${c.id}`);
        del.onclick = () => {
          if (!alive() || busy()) return;
          if (confirmId !== c.id) { confirmId = c.id; render(); return; }
          void writeAction('remove', [c.id]);
        };
        acts.appendChild(del);
      }
      card.appendChild(acts);
      return card;
    }
    function buildZone() {
      const box = el('div', 'feast-build');
      box.appendChild(el('h2', 'feast-block-t', editing ? `${t.comboEdit} · ${t.comboBuild}` : t.comboBuild));
      const bar = el('div', 'feast-build-bar');
      const catSel = el('select');
      catSel.setAttribute('aria-label', t.allCats);
      catSel.setAttribute('data-combo-filter', 'category');
      catSel.appendChild(option(t.allCats, ''));
      for (const c of data?.categories ?? []) catSel.appendChild(option(c, c));
      catSel.value = build.filter.category ?? '';
      catSel.onchange = () => {
        if (!alive() || writing) return;
        build.filter.category = catSel.value || undefined;
        const ok = build.filter.category ? (data?.categoryCuisines?.[catSel.value] ?? []) : (data?.cuisines ?? []);
        if (build.filter.cuisine && !ok.includes(build.filter.cuisine)) build.filter.cuisine = undefined;
        shown = PAGE;
        render({ resetPick: true });
      };
      bar.appendChild(catSel);
      const cuiSel = el('select');
      cuiSel.setAttribute('aria-label', t.allCuisines);
      cuiSel.setAttribute('data-combo-filter', 'cuisine');
      cuiSel.appendChild(option(t.allCuisines, ''));
      const cuisines = build.filter.category ? (data?.categoryCuisines?.[build.filter.category] ?? []) : (data?.cuisines ?? []);
      for (const c of cuisines) cuiSel.appendChild(option(c, c));
      cuiSel.value = build.filter.cuisine ?? '';
      cuiSel.onchange = () => {
        if (!alive() || writing) return;
        build.filter.cuisine = cuiSel.value || undefined;
        shown = PAGE;
        render({ resetPick: true });
      };
      bar.appendChild(cuiSel);
      bar.appendChild(searchInput);
      box.appendChild(bar);
      const list = (data?.items ?? []).filter((d) => {
        if (build.filter.category && d.category !== build.filter.category) return false;
        if (build.filter.cuisine && d.cuisine !== build.filter.cuisine) return false;
        if (build.q) {
          const query = build.q.toLocaleLowerCase();
          const fields = [d.name, d.cuisine, d.category, d.region, ...(d.keywords ?? [])];
          if (!fields.some((value) => String(value ?? '').toLocaleLowerCase().includes(query))) return false;
        }
        return true;
      });
      box.appendChild(el('h3', 'feast-block-t', t.comboCandidates));
      const grid = el('div', 'feast-pick');
      grid.addEventListener('scroll', onScroll, { passive: true });
      for (const d of list.slice(0, shown)) {
        const on = picked.has(d.id);
        const chip = el('button', `feast-chip${on ? ' is-on' : ''}`);
        chip.setAttribute('data-combo-candidate-id', d.id);
        chip.setAttribute('aria-pressed', String(on));
        chip.appendChild(el('span', 'feast-chip-n', `${on ? '✓ ' : ''}${d.name}`));
        chip.appendChild(el('span', 'feast-chip-m', `${d.cuisine} · ${d.category}`));
        chip.onclick = () => {
          if (!alive() || busy()) return;
          if (picked.has(d.id)) picked.delete(d.id);
          else if (picked.size >= (data?.max ?? 12)) {
            toast(root, ctx, t.comboLimit(data?.max ?? 12), true);
            return;
          } else picked.set(d.id, true);
          syncDraft();
          render({ focusCandidateId: d.id });
        };
        grid.appendChild(chip);
      }
      if (!list.length) grid.appendChild(el('div', 'feast-empty', t.comboNoCandidates));
      box.appendChild(grid);
      box.appendChild(el('div', 'feast-count', t.comboCandidateCount(Math.min(shown, list.length), list.length)));
      if (shown < list.length) {
        const more = el('button', null, t.more(Math.min(PAGE, list.length - shown)));
        more.setAttribute('data-combo-more', 'true');
        more.onclick = () => {
          if (!alive() || busy()) return;
          shown = Math.min(list.length, shown + PAGE);
          render({ focusMore: true });
        };
        box.appendChild(more);
      }

      const selectedBox = el('div', 'feast-block');
      selectedBox.appendChild(el('h3', 'feast-block-t', t.comboSelected));
      const selectedList = el('div', 'feast-combo-selected');
      const selectedDishes = [...picked.keys()].map((id) => data?.items?.find((dish) => dish.id === id)).filter(Boolean);
      if (!selectedDishes.length) selectedList.appendChild(el('div', 'feast-count', t.comboNoSelected));
      for (const dish of selectedDishes) {
        const row = el('div', 'feast-combo-selected-item');
        row.appendChild(el('span', null, `${dish.name} · ${dish.cuisine} · ${dish.category}`));
        const remove = el('button', null, t.comboRemoveOne);
        remove.setAttribute('data-combo-remove-id', dish.id);
        remove.setAttribute('aria-label', t.comboRemoveDish(dish.name));
        remove.onclick = () => {
          if (!alive() || busy()) return;
          const ids = [...picked.keys()];
          const index = ids.indexOf(dish.id);
          picked.delete(dish.id);
          syncDraft();
          render({ focusSelectedId: ids[index + 1] ?? ids[index - 1] ?? null, focusSearch: !ids[index + 1] && !ids[index - 1] });
        };
        row.appendChild(remove);
        selectedList.appendChild(row);
      }
      selectedBox.appendChild(selectedList);
      box.appendChild(selectedBox);
      box.appendChild(el('div', 'feast-count', t.comboPicked(picked.size, data?.max ?? 12)));
      box.appendChild(nameInput);
      const acts = el('div', 'feast-set-acts');
      const save = el('button', 'feast-btn-primary', editing ? t.comboEdit : t.comboBuild);
      save.setAttribute('data-combo-action', 'save');
      save.onclick = () => {
        const payload = { name: String(nameInput.value ?? '').trim(), dishes: [...picked.keys()] };
        if (editing) payload.id = editing;
        void writeAction('save', [payload], { clearBuilder: true });
      };
      acts.appendChild(save);
      const serveNow = el('button', null, t.comboServe);
      serveNow.setAttribute('data-combo-action', 'serve-selected');
      serveNow.setAttribute('aria-label', `${t.comboServe}: ${t.comboSelected}`);
      serveNow.onclick = () => {
        if (!alive() || busy()) return;
        if (!picked.size) { toast(root, ctx, t.comboNoDish, true); return; }
        const count = picked.size;
        void writeAction('serve', [{ dishes: [...picked.keys()], name: String(nameInput.value ?? '').trim() || undefined }], {
          clearBuilder: true,
          message: (r) => t.served(`${r.combo?.name ?? t.comboTable}（${r.dishes?.length ?? count}）`),
        });
      };
      acts.appendChild(serveNow);
      if (editing) {
        const cancel = el('button', null, t.sayCancel);
        cancel.setAttribute('data-combo-action', 'cancel-edit');
        cancel.onclick = () => {
          if (!alive() || busy()) return;
          clearDraft();
          render();
        };
        acts.appendChild(cancel);
      }
      box.appendChild(acts);
      box.appendChild(el('div', 'feast-set-d', t.comboHint));
      return box;
    }
    function render({ resetPick = false, focusCandidateId = null, focusSelectedId = null, focusSearch = false, focusMore = false } = {}) {
      if (!alive() || !data) return;
      if (rendered) rememberBrowse();
      if (resetPick) pickScroll = 0;
      const a = root.activeElement ?? document.activeElement;
      const focusNode = (a === searchInput || a === nameInput) ? a : null;
      const focusFilter = a?.getAttribute?.('data-combo-filter') ?? null;
      rememberActionFocus();
      const focusSel = focusNode ? { start: focusNode.selectionStart, end: focusNode.selectionEnd } : null;
      wrap.replaceChildren();
      pendingBox = null;
      if (data.pending) wrap.appendChild(pendingStrip(data.pending));
      const tabs = el('div', 'feast-combo-tabs');
      tabs.setAttribute('role', 'tablist');
      tabs.setAttribute('aria-label', t.comboTable);
      const panels = new Map();
      const tabButtons = [];
      const selectTab = (key, focus = false) => {
        activeSubtab = key;
        for (const button of tabButtons) {
          const selected = button.getAttribute('data-combo-tab') === key;
          button.setAttribute('aria-selected', String(selected));
          button.tabIndex = selected ? 0 : -1;
          if (selected && focus) button.focus({ preventScroll: true });
        }
        for (const [panelKey, panel] of panels) panel.hidden = panelKey !== key;
      };
      for (const [key, label] of [['presets', `${t.comboPresetTab} (${data.presets?.length ?? 0})`], ['custom', `${t.comboCustomTab} (${data.custom?.length ?? 0})`], ['build', t.comboBuild]]) {
        const tab = el('button', null, label);
        tab.id = `feast-combo-tab-${key}`;
        tab.setAttribute('role', 'tab');
        tab.setAttribute('data-combo-tab', key);
        tab.setAttribute('aria-controls', `feast-combo-panel-${key}`);
        tab.onclick = () => { if (!busy()) selectTab(key); };
        tab.onkeydown = (event) => {
          if (busy() || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
          event.preventDefault();
          const index = tabButtons.indexOf(tab);
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? 2 : (index + (event.key === 'ArrowRight' ? 1 : 2)) % 3;
          selectTab(tabButtons[next].getAttribute('data-combo-tab'), true);
        };
        tabButtons.push(tab);
        tabs.appendChild(tab);
        const panel = el('section');
        panel.id = `feast-combo-panel-${key}`;
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tab.id);
        panels.set(key, panel);
      }
      wrap.appendChild(tabs);
      for (const [key, cards, custom] of [['presets', data.presets, false], ['custom', data.custom, true]]) {
        const grid = el('div', 'feast-combo-grid');
        if (cards?.length) for (const card of cards) grid.appendChild(setCard(card, custom));
        else grid.appendChild(el('div', 'feast-empty', custom ? t.comboNone : t.comboEmpty));
        panels.get(key).appendChild(grid);
      }
      panels.get('build').appendChild(buildZone());
      for (const panel of panels.values()) wrap.appendChild(panel);
      selectTab(activeSubtab);
      syncBusy();
      setViewScrollTop(root, wrap, outerScroll);
      const candidates = Array.from(wrap.querySelectorAll('.feast-chip'));
      const selectedButtons = Array.from(wrap.querySelectorAll('[data-combo-remove-id]'));
      const focusTarget = focusCandidateId
        ? candidates.find((node) => node.getAttribute('data-combo-candidate-id') === focusCandidateId)
        : focusSelectedId
          ? selectedButtons.find((node) => node.getAttribute('data-combo-remove-id') === focusSelectedId)
          : focusSearch || (focusMore && !wrap.querySelector('[data-combo-more="true"]'))
            ? searchInput
            : focusMore
              ? wrap.querySelector('[data-combo-more="true"]')
              : focusFilter
                ? Array.from(wrap.querySelectorAll('select')).find((node) => node.getAttribute('data-combo-filter') === focusFilter)
                : focusNode;
      if (focusTarget) {
        try { focusTarget.focus({ preventScroll: true }); } catch { /* Older hosts may not retain focus. */ }
        if (focusTarget === focusNode && typeof focusSel?.start === 'number') {
          try { focusTarget.setSelectionRange(focusSel.start, focusSel.end); } catch { /* Ignore a stale cursor range. */ }
        }
      }
      restoreActionFocus();
      const pick = wrap.querySelector('.feast-pick');
      if (pick) pick.scrollTop = pickScroll;
      rendered = true;
      rememberBrowse(false);
    }
    function dispose() {
      if (disposed) return;
      if (rendered) rememberBrowse();
      disposed = true;
      request++;
      ticker?.dispose?.();
      for (const node of scrollNodes) node.removeEventListener('scroll', onScroll);
      ctx.signal?.removeEventListener?.('abort', dispose);
    }
    ctx.signal?.addEventListener?.('abort', dispose, { once: true });
    await refresh();
    if (alive()) {
      // Retain the pre-existing waiting-strip ticker; no new polling timer is added.
      ticker = ctx.interval?.(() => {
        if (!alive() || !pendingBox) return;
        const left = remainMin(pendingBox.p);
        if (left <= 0) {
          pendingBox.el.textContent = t.pendingGone;
          pendingBox = null;
          return;
        }
        pendingBox.el.textContent = t.pendingLeft(left);
      }, 20_000);
    }
    return { dispose };
  },
};


const historyPanel = {
  async mount(ctx) {
    const t = tableFor(ctx.language);
    const memories = t === TABLE.zh
      ? { title: '她念念不忘的几道', count: (count) => `吃过 ${count} 次` }
      : { title: 'Dishes she remembers fondly', count: (count) => `Eaten ${count} ${count === 1 ? 'time' : 'times'}` };
    const root = ctx.root;
    if (ctx.signal?.aborted) return { dispose() {} };
    const firstLoad = el('div', 'feast-empty', t.loading);
    root.appendChild(firstLoad);
    const memory = await viewMemory(ctx, 'history');
    let disposed = false;
    let request = 0;
    let loading = false;
    let data = null;
    let recentExpanded = false;
    let profileExpanded = false;
    let selectedHeatDate = null;
    let savedScroll = Math.max(0, Number(memory.browse?.scrollTop) || 0);
    const alive = () => !disposed && !ctx.signal?.aborted;
    if (!alive()) { firstLoad.remove(); return { dispose() {} }; }
    root.classList.add('feast');
    const style = el('style');
    style.textContent = INSIGHT_CSS + CSS + VISUAL_CSS;
    root.appendChild(style);
    const tools = el('div', 'feast-history-tools');
    const refresh = el('button', null, t.historyRefresh);
    refresh.type = 'button';
    refresh.onclick = () => void load();
    tools.appendChild(refresh);
    const status = el('div', 'feast-feedback feast-history-status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');
    const wrap = el('div', 'feast-history');
    root.appendChild(tools);
    root.appendChild(status);
    root.appendChild(wrap);
    firstLoad.remove();
    const scrollNodes = [wrap];
    for (let node = root; node && node !== document.body && node !== document.documentElement; node = node.parentElement ?? node.host) {
      if (typeof node.addEventListener === 'function') scrollNodes.push(node);
    }
    function keepScroll() {
      if (!data) return;
      savedScroll = viewScrollTop(root, wrap);
      memory.saveBrowse({ scrollTop: savedScroll });
    }
    function onScroll() { if (alive()) keepScroll(); }
    for (const node of scrollNodes) node.addEventListener('scroll', onScroll, { passive: true });
    function showStatus(message = '', bad = false) {
      if (!alive()) return;
      status.className = `feast-feedback feast-history-status${bad ? ' is-bad' : ''}`;
      status.replaceChildren();
      if (message) status.appendChild(el('span', null, message));
      // The initial load and every failed refresh share this one retry action.
      refresh.hidden = bad;
      if (bad) {
        const retry = el('button', null, t.uiRetry);
        retry.type = 'button';
        retry.onclick = () => void load();
        status.appendChild(retry);
      }
    }
    async function load() {
      if (!alive() || loading) return;
      loading = true;
      const current = ++request;
      const hadData = data !== null;
      const restoreActionFocus = tools.contains(document.activeElement) || status.contains(document.activeElement);
      refresh.disabled = true;
      wrap.setAttribute('aria-busy', 'true');
      if (!hadData) wrap.replaceChildren(el('div', 'feast-empty', t.loading));
      showStatus(hadData ? t.uiUpdating : t.loading);
      try {
        const next = await ctx.invoke('list', []);
        if (!alive() || current !== request) return;
        if (!next || typeof next !== 'object' || Array.isArray(next) || next.ok === false || !Array.isArray(next.recent) || !Number.isFinite(next.total)) {
          throw new Error('Invalid history response');
        }
        if (hadData) keepScroll();
        data = next;
        render();
        showStatus(hadData ? t.historyUpdated : '');
        setViewScrollTop(root, wrap, savedScroll);
        refresh.disabled = false;
        if (restoreActionFocus) refresh.focus({ preventScroll: true });
      } catch {
        if (!alive() || current !== request) return;
        if (!hadData) wrap.replaceChildren();
        showStatus(hadData ? t.uiRefreshFailed : t.historyLoadFailed, true);
        if (restoreActionFocus) status.querySelector('button')?.focus({ preventScroll: true });
      } finally {
        if (alive() && current === request) {
          loading = false;
          refresh.disabled = false;
          wrap.setAttribute('aria-busy', 'false');
        }
      }
    }
    function recentWhen(at) {
      const when = new Date(at);
      if (!Number.isFinite(when.getTime())) return { key: 'unknown', label: t.historyUnknownDate, time: t.historyUnknownTime, iso: '' };
      let key;
      try {
        if (data.heatmapTimezone) {
          const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
            timeZone: data.heatmapTimezone, year: 'numeric', month: '2-digit', day: '2-digit',
          }).formatToParts(when).map((part) => [part.type, part.value]));
          key = `${parts.year}-${parts.month}-${parts.day}`;
        }
      } catch {}
      key ??= `${when.getFullYear()}-${String(when.getMonth() + 1).padStart(2, '0')}-${String(when.getDate()).padStart(2, '0')}`;
      const labelDate = new Date(`${key}T12:00:00Z`);
      const label = labelDate.toLocaleDateString(ctx.language === 'zh' || ctx.language === 'zh-Hant' ? 'zh-CN' : 'en', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
      const time = `${String(when.getHours()).padStart(2, '0')}:${String(when.getMinutes()).padStart(2, '0')}`;
      return { key, label, time, iso: when.toISOString() };
    }
    function renderRecent() {
      const content = el('div');
      content.appendChild(el('p', 'feast-note feast-history-note', t.historyRecentHint));
      const count = el('p', 'feast-count');
      content.appendChild(count);
      const groups = el('div', 'feast-history-groups');
      content.appendChild(groups);
      const entries = groupMealEntries(data.recent, (at) => recentWhen(at).key);
      let initialCount = 0, initialEnd = 0;
      while (initialEnd < entries.length && initialCount < 10) initialCount += entries[initialEnd++].length;
      const toggle = initialEnd < entries.length ? el('button', 'feast-history-toggle') : null;
      function paint() {
        groups.replaceChildren();
        const visible = recentExpanded ? entries : entries.slice(0, initialEnd);
        count.textContent = t.historyRecentCount.replace('{shown}', String(visible.reduce((sum, group) => sum + group.length, 0))).replace('{total}', String(data.recent.length));
        // Keep the server's reverse append order, including records with equal timestamps.
        // Consecutive records share a date heading; rows show only their local time.
        let previousDate = null;
        let list = null;
        for (const meals of visible) {
          const entry = meals[0];
          const when = recentWhen(entry.at);
          if (when.key !== previousDate) {
            const group = el('div', 'feast-history-date-group');
            const heading = el('h3', 'feast-history-date');
            const date = el('time', null, when.label);
            if (when.iso) date.setAttribute('datetime', when.key);
            heading.appendChild(date);
            group.appendChild(heading);
            list = el('ul', 'feast-list feast-history-list');
            group.appendChild(list);
            groups.appendChild(group);
            previousDate = when.key;
          }
          const row = el('li', 'feast-item feast-history-entry');
          const time = el('time', 'feast-item-t', when.time);
          if (when.iso) time.setAttribute('datetime', when.iso);
          row.appendChild(time);
          if (meals.length > 1) row.appendChild(mealGroupContent(meals, t));
          else {
            row.appendChild(el('span', 'feast-item-n', entry.name || entry.id));
            if (entry.bite) row.appendChild(el('span', 'feast-flag is-owner', t.ownerBite));
            else if (entry.by === 'owner') row.appendChild(el('span', 'feast-flag is-owner', t.owner));
            if (entry.miss) row.appendChild(el('span', 'feast-flag', t.miss));
          }
          list.appendChild(row);
        }
        if (toggle) {
          toggle.textContent = recentExpanded ? t.historyCollapseRecent : t.historyExpandRecent;
          toggle.setAttribute('aria-expanded', String(recentExpanded));
        }
      }
      if (toggle) {
        toggle.type = 'button';
        toggle.onclick = () => {
          if (!alive()) return;
          recentExpanded = !recentExpanded;
          paint();
          toggle.focus({ preventScroll: true });
          keepScroll();
        };
        content.appendChild(toggle);
      }
      paint();
      return content;
    }
    function render() {
      if (!alive()) return;
      const focusedHeatDate = wrap.contains(document.activeElement) && document.activeElement?.classList.contains('feast-heat-cell')
        ? document.activeElement.getAttribute('data-date') : null;
      const sections = [weeklySummaryCard(data, ctx.language)];
      const stats = el('dl', 'feast-stats feast-history-stats');
      // known is the server's full distinct count; top is capped to twelve rows.
      for (const [label, value] of [[t.statTotal, data.total], [t.statToday, data.today], [t.statKnown, data.known ?? 0]]) {
        const stat = el('div', 'feast-stat');
        stat.appendChild(el('dt', 'feast-stat-k', label));
        stat.appendChild(el('dd', 'feast-stat-v', value));
        stats.appendChild(stat);
      }
      sections.push(block(t.historyOverview, stats));
      const { heatmap, recentTaste, days } = historyVisuals(data.recent, t, Date.now(), data.heatmapDays, data.heatmapTimezone);
      const heat = el('div');
      heat.appendChild(heatmap);
      const detail = el('section', 'feast-heatmap-detail');
      detail.setAttribute('aria-label', t.historyDayTitle);
      detail.setAttribute('aria-live', 'polite');
      heat.appendChild(detail);
      if (!days.some((day) => day.date === selectedHeatDate)) selectedHeatDate = null;
      const cells = [...heatmap.querySelectorAll('.feast-heat-cell')];
      function detailTime(at) {
        const when = recentWhen(at);
        if (!when.iso || !data.heatmapTimezone) return when;
        return { ...when, time: new Date(at).toLocaleTimeString('en-GB', {
          timeZone: data.heatmapTimezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
        }) };
      }
      function paintDay() {
        detail.replaceChildren();
        const day = days.find((entry) => entry.date === selectedHeatDate);
        detail.hidden = !day;
        for (const cell of cells) cell.setAttribute('aria-pressed', String(cell.getAttribute('data-date') === selectedHeatDate));
        if (!day) return;
        detail.appendChild(el('h3', 'feast-history-subtitle', `${day.date} · ${t.historyDayTitle}`));
        const meals = Array.isArray(day.meals) ? day.meals : [];
        const notes = Array.isArray(day.notes) ? day.notes : [];
        if (!meals.length && !notes.length) {
          detail.appendChild(el('p', 'feast-note', t.historyDayEmpty));
          return;
        }
        if (data.heatmapTimezone) detail.appendChild(el('p', 'feast-note', `${t.historyDayTimeHint} · ${data.heatmapTimezone}`));
        if (meals.length) {
          detail.appendChild(el('h4', 'feast-history-subtitle', t.historyDayMeals));
          const list = el('ul', 'feast-list feast-history-list');
          for (const entries of groupMealEntries(meals, (at) => recentWhen(at).key)) {
            const meal = entries[0];
            const row = el('li', 'feast-item');
            const when = detailTime(meal.at);
            const time = el('time', 'feast-item-t', when.time);
            if (when.iso) time.setAttribute('datetime', when.iso);
            row.appendChild(time);
            if (entries.length > 1) row.appendChild(mealGroupContent(entries, t, true));
            else {
              row.appendChild(el('span', 'feast-item-n', meal.name || meal.id));
              if (meal.by === 'owner' || meal.by === 'self') row.appendChild(el('span', 'feast-flag', meal.by === 'owner' ? t.historyDayOwner : t.historyDaySelf));
              if (meal.bite) row.appendChild(el('span', 'feast-flag is-owner', t.historyDayBite));
              if (meal.miss) row.appendChild(el('span', 'feast-flag', t.miss));
            }
            list.appendChild(row);
          }
          detail.appendChild(list);
        }
        detail.appendChild(el('h4', 'feast-history-subtitle', t.historyDayNotes));
        if (!notes.length) detail.appendChild(el('p', 'feast-note', t.historyDayNoNotes));
        for (const note of notes) {
          const memory = el('div', 'feast-heatmap-note');
          const when = detailTime(note.at);
          memory.appendChild(el('p', 'feast-note', `${when.time} · ${note.name || note.id}`));
          memory.appendChild(el('blockquote', 'feast-memory-note', note.note));
          detail.appendChild(memory);
        }
      }
      for (const cell of cells) {
        cell.onclick = () => {
          if (!alive()) return;
          const date = cell.getAttribute('data-date');
          selectedHeatDate = selectedHeatDate === date ? null : date;
          paintDay();
          keepScroll();
        };
        cell.onkeydown = (event) => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          if (!event.repeat) cell.click();
        };
      }
      paintDay();
      const heatLegend = el('div', 'feast-chart-legend');
      t.historyHeatLevels.forEach((label, index) => {
        const entry = el('span');
        const key = el('i', 'feast-heat-key');
        key.setAttribute('data-level', index);
        key.setAttribute('aria-hidden', 'true');
        entry.append(key, document.createTextNode(label));
        heatLegend.appendChild(entry);
      });
      heat.appendChild(heatLegend);
      heat.appendChild(el('p', 'feast-note feast-history-note', days === data.heatmapDays ? t.historyHeatmapHint : t.historyHeatmapFallbackHint));
      sections.push(block(t.historyHeatmap, heat));
      if(ctx.language==='en')sections.push(el('p','feast-history-note',t.uiContentLanguage));
      if (data.total === 0 && !data.recent.length) {
        const empty = el('div');
        empty.appendChild(el('p', 'feast-history-note', t.historyEmpty));
        const steps = el('ol', 'feast-history-steps');
        steps.appendChild(el('li', null, t.historyEmptyMenu));
        steps.appendChild(el('li', null, t.historyEmptyReturn));
        empty.appendChild(steps);
        sections.push(block(t.historyStart, empty));
      }
      const profile = el('div');
      if (data.profile?.avg) {
        profile.appendChild(el('h3', 'feast-history-subtitle', t.historyEatenChart));
        profile.appendChild(tasteRadar(data.profile.avg, t, recentTaste));
        if (recentTaste) {
          const legend = el('div', 'feast-chart-legend feast-radar-legend');
          for (const [label, className] of [[t.historyTasteAll, 'feast-radar-key'], [t.historyTasteRecent, 'feast-radar-key is-recent']]) {
            const entry = el('span');
            const key = el('i', className);
            key.setAttribute('aria-hidden', 'true');
            entry.append(key, document.createTextNode(label));
            legend.appendChild(entry);
          }
          profile.appendChild(legend);
        }
        const graph = tasteRows(data.profile.avg);
        graph.classList.add('feast-history-chart');
        graph.setAttribute('role', 'group');
        graph.setAttribute('aria-label', t.historyEatenChart);
        for (let index = 0; index < graph.children.length; index += 1) {
          const row = graph.children[index];
          row.querySelector('.feast-taste-k').textContent = t.historyTasteLabels[TASTE_ORDER[index]];
          row.querySelector('.feast-taste-bar').setAttribute('aria-hidden', 'true');
        }
        profile.appendChild(graph);
        profile.appendChild(el('p', 'feast-note feast-history-note', t.historyExperienceSummary));
      } else {
        profile.appendChild(el('p', 'feast-line feast-history-note', t.historyNoGraph));
      }
      profile.appendChild(historyInsights(data, ctx.language));
      const likeCount = Number.isFinite(data.profile?.preferenceCount) ? data.profile.preferenceCount : null;
      if (likeCount !== null) {
        profile.appendChild(el('p', 'feast-line feast-history-note', t.historyExplicitLikes.replace('{count}', String(likeCount))));
      }
      const profileLines = Array.isArray(data.profile?.lines) ? data.profile.lines : [];
      if (profileLines.length) {
        const details = el('details', 'feast-history-profile-details');
        details.open = profileExpanded;
        details.appendChild(el('summary', null, t.historyProfileDetails));
        const exact = el('ul', 'feast-history-profile-lines');
        // Keep every backend line exactly as supplied, even in the English UI.
        for (const value of profileLines) exact.appendChild(el('li', 'feast-line', value));
        details.appendChild(exact);
        details.addEventListener('toggle', () => { if (alive()) profileExpanded = details.open; });
        profile.appendChild(details);
      }
      sections.push(block(t.profile, profile));
      if (data.favorites?.length) {
        const cards = el('div', 'feast-memory-cards');
        for (const memory of data.favorites.slice(0, 6)) {
          const card = el('article', 'feast-liked-memory');
          card.setAttribute('data-memory-id', memory.id);
          card.appendChild(el('h3', 'feast-history-subtitle', memory.name));
          card.appendChild(el('p', 'feast-note', [memory.cuisine, memories.count(memory.count)].filter(Boolean).join(' · ')));
          if (memory.note) card.appendChild(el('blockquote', 'feast-memory-note', memory.note));
          cards.appendChild(card);
        }
        sections.push(block(memories.title, cards));
      }
      if (data.top?.length) {
        const list = el('ul', 'feast-list feast-history-list');
        for (const item of data.top) {
          const row = el('li', 'feast-item');
          row.appendChild(el('span', 'feast-item-n', item.name));
          row.appendChild(el('span', 'feast-item-t', `×${item.n}`));
          list.appendChild(row);
        }
        const content = el('div');
        content.appendChild(el('p', 'feast-note feast-history-note', t.historyMostEatenHint));
        content.appendChild(list);
        if (Math.max(...data.top.map((item) => item.n)) <= 1 && data.top.length > 4) {
          let expanded = false;
          const toggle = el('button', 'feast-history-top-toggle', t.historyExpandTop);
          const update = () => {
            [...list.children].forEach((row, index) => { row.hidden = !expanded && index >= 4; });
            toggle.setAttribute('aria-expanded', String(expanded));
            toggle.textContent = expanded ? t.historyCollapseTop : t.historyExpandTop;
          };
          toggle.onclick = () => { expanded = !expanded; update(); };
          update();
          content.appendChild(toggle);
        }
        sections.push(block(t.top, content));
      }
      if (data.recent.length) sections.push(block(t.recent, renderRecent()));
      if (data.reactions?.length) {
        const content = el('div');
        content.appendChild(el('p', 'feast-note feast-history-note', t.historyReactionsHint));
        const list = el('ul', 'feast-list feast-history-list');
        for (const reaction of data.reactions) {
          const row = el('li', 'feast-item');
          const word = reaction.liked === true ? t.like : reaction.liked === false ? t.dislike : t.ok;
          row.appendChild(el('span', 'feast-item-t', word));
          row.appendChild(el('span', 'feast-item-n', `${reaction.name || reaction.id}${reaction.note ? `——${reaction.note}` : ''}`));
          list.appendChild(row);
        }
        content.appendChild(list);
        sections.push(block(t.reactions, content));
      }
      wrap.replaceChildren(...sections);
      if (focusedHeatDate) cells.find((cell) => cell.getAttribute('data-date') === focusedHeatDate)?.focus({ preventScroll: true });
    }
    function dispose() {
      if (disposed) return;
      keepScroll();
      disposed = true;
      request += 1;
      for (const node of scrollNodes) node.removeEventListener('scroll', onScroll);
      ctx.signal?.removeEventListener?.('abort', dispose);
    }
    ctx.signal?.addEventListener?.('abort', dispose, { once: true });
    await load();
    return { dispose };
  },
};

// ---------------------------------------------------------------------------
// 今天面板（她的一天）
// ---------------------------------------------------------------------------

/**
 * 她自己写下的这一天。
 *
 * 与别的面板不同，这一页是**读**为主：今天/明天的时间线、此刻落在哪一段、
 * 有几天往期。能动手的只有两处——请她写明天、临时改一段。
 *
 * 「此刻」不调 momentLine：那是给模型看的，末尾带着「不用特意跟主人汇报」。
 * 服务端 list 给的是 nowItem（当前那一段）和 nowMinute，这里自己拼句子。
 */

const COTTAGE_CSS = `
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

/** Pure 2.5D seaside cottage geometry, layout constraints, and walk-path helpers. */
const COTTAGE_CANVAS_SPEC = Object.freeze({
  width: 1344, height: 756, viewX: 177, viewY: 82, viewWidth: 990, viewHeight: 663,
  roomBounds: Object.freeze({ minX: 207, maxX: 1137, minY: 101, maxY: 728 }),
});
const COTTAGE_SCALE_RANGE = Object.freeze({ min: 0.5, max: 1.7 });
const COTTAGE_ROOM_POLY = Object.freeze([[672, 101], [1136, 245], [1136, 495], [672, 726], [208, 495], [208, 245]]);

const COTTAGE_DEFAULT_ITEMS = Object.freeze([
  { id: 'wall-fairy-lights', name: '灯串', en: 'Fairy lights', layer: 'wall', parent: null, x: 466, y: 121, width: 412, height: 91, zIndex: 1, action: null },
  { id: 'wall-whale-art', name: '鲸鱼画', en: 'Whale art', layer: 'wall', parent: null, x: 496, y: 203, width: 78, height: 92, zIndex: 2, action: 'painting' },
  { id: 'wall-clock', name: '挂钟', en: 'Wall clock', layer: 'wall', parent: null, x: 852, y: 225, width: 56, height: 63, zIndex: 3, action: null },
  { id: 'kitchen-wall-shelf', name: '厨房挂架', en: 'Kitchen rack', layer: 'wall', parent: null, x: 983, y: 282, width: 122, height: 107, zIndex: 4, action: 'cooking' },
  { id: 'rug', name: '编织地毯', en: 'Woven rug', layer: 'rug', parent: null, x: 625, y: 424, width: 257, height: 122, zIndex: 5, action: 'gaming' },
  { id: 'nightstand', name: '贝壳床头柜', en: 'Shell nightstand', layer: 'floor', parent: null, x: 588, y: 285, width: 75, height: 94, zIndex: 6, action: 'sleeping' },
  { id: 'bookshelf', name: '书柜', en: 'Bookshelf', layer: 'floor', parent: null, x: 685, y: 201, width: 115, height: 184, zIndex: 7, action: 'reading' },
  { id: 'floor-lamp', name: '落地灯', en: 'Floor lamp', layer: 'floor', parent: null, x: 916, y: 300, width: 58, height: 158, zIndex: 8, action: 'reading' },
  { id: 'bed', name: '小床', en: 'Bed', layer: 'floor', parent: null, x: 482, y: 295, width: 226, height: 166, zIndex: 9, action: 'sleeping' },
  { id: 'sofa', name: '双人沙发', en: 'Sofa', layer: 'floor', parent: null, x: 761, y: 316, width: 181, height: 139, zIndex: 10, action: 'watching' },
  { id: 'kitchenette', name: '料理台', en: 'Kitchenette', layer: 'floor', parent: null, x: 946, y: 366, width: 175, height: 153, zIndex: 11, action: 'cooking' },
  { id: 'coffee-table', name: '圆茶几', en: 'Coffee table', layer: 'floor', parent: null, x: 777, y: 459, width: 96, height: 67, zIndex: 12, action: 'cards' },
  { id: 'controller', name: '手柄', en: 'Gamepad', layer: 'prop', parent: 'coffee-table', x: 808, y: 462, width: 35, height: 27, zIndex: 13, action: 'gaming' },
  { id: 'tv-cabinet', name: '电视柜', en: 'TV cabinet', layer: 'floor', parent: null, x: 542, y: 520, width: 184, height: 143, zIndex: 14, action: 'watching' },
  { id: 'television', name: '电视', en: 'Television', layer: 'prop', parent: 'tv-cabinet', x: 570, y: 448, width: 102, height: 119, zIndex: 15, action: 'watching' },
  { id: 'game-console', name: '游戏主机', en: 'Game console', layer: 'prop', parent: 'tv-cabinet', x: 653, y: 557, width: 40, height: 28, zIndex: 16, action: 'gaming' },
].map((item) => Object.freeze(item)));

const COTTAGE_DEFAULT_MAP = Object.freeze(Object.fromEntries(COTTAGE_DEFAULT_ITEMS.map((item) => [item.id, item])));

const COTTAGE_ACTIVITY_SPOTS = Object.freeze({
  idle: Object.freeze({ anchor: null, dx: 445, dy: 543, h: 146, depth: 'foot' }),
  looking_outside: Object.freeze({ anchor: null, dx: 364, dy: 499, h: 134, depth: 'foot' }),
  reading: Object.freeze({ anchor: 'bookshelf', dx: -0.15, dy: 62, h: 123, depth: 'after:bookshelf' }),
  gaming: Object.freeze({ anchor: 'rug', dx: -0.097, dy: -33, h: 99, depth: 'foot' }),
  watching: Object.freeze({ anchor: 'sofa', dx: -0.03, dy: -38, h: 100, depth: 'after:sofa' }),
  cooking: Object.freeze({ anchor: 'kitchenette', dx: -0.21, dy: 17, h: 138, depth: 'after:kitchenette' }),
  sleeping: Object.freeze({ anchor: 'bed', dx: -0.08, dy: -55, h: 92, depth: 'after:bed' }),
  cards: Object.freeze({ anchor: 'coffee-table', dx: -0.58, dy: 14, h: 98, depth: 'foot' }),
  painting: Object.freeze({ anchor: null, dx: 468, dy: 536, h: 132, depth: 'foot' }),
  chatting: Object.freeze({ anchor: 'rug', dx: 0.02, dy: 24, h: 118, depth: 'foot' }),
});

const COTTAGE_WALK_HUBS = Object.freeze([[445, 540], [590, 505], [730, 485], [845, 445]]);

function cottageSizeRange(base) {
  return {
    minW: Math.max(16, Math.round(base.width * COTTAGE_SCALE_RANGE.min)), maxW: Math.round(base.width * COTTAGE_SCALE_RANGE.max),
    minH: Math.max(12, Math.round(base.height * COTTAGE_SCALE_RANGE.min)), maxH: Math.round(base.height * COTTAGE_SCALE_RANGE.max),
  };
}

function cottagePointInPoly(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (((yi > py) !== (yj > py)) && px < ((xj - xi) * (py - yi)) / ((yj - yi) || 1e-9) + xi) inside = !inside;
  }
  return inside;
}

function cottageItemInBounds(item) {
  const base = item && COTTAGE_DEFAULT_MAP[item.id];
  if (!base) return false;
  const { x, y, width, height } = item;
  if (![x, y, width, height].every(Number.isFinite)) return false;
  const { minX, maxX, minY, maxY } = COTTAGE_CANVAS_SPEC.roomBounds;
  if (x < minX || y < minY || x + width > maxX || y + height > maxY) return false;
  const { minW, maxW, minH, maxH } = cottageSizeRange(base);
  if (width < minW || width > maxW || height < minH || height > maxH) return false;
  return cottagePointInPoly(x + width * 0.5, (item.layer ?? base.layer) === 'wall' ? y + height * 0.5 : y + height * 0.82, COTTAGE_ROOM_POLY);
}

function cottageCloneLayout(items) {
  const byId = new Map();
  if (Array.isArray(items)) for (const raw of items) if (raw && typeof raw === 'object' && COTTAGE_DEFAULT_MAP[raw.id] && !byId.has(raw.id)) byId.set(raw.id, raw);
  const merged = COTTAGE_DEFAULT_ITEMS.map((base, idx) => {
    const src = byId.get(base.id);
    if (!src) return { ...base };
    const cand = {
      ...base, x: Math.round(Number(src.x)), y: Math.round(Number(src.y)), width: Math.round(Number(src.width)), height: Math.round(Number(src.height)),
      zIndex: src.zIndex != null && Number.isFinite(Number(src.zIndex)) ? Math.round(Number(src.zIndex)) : idx + 1,
    };
    return cottageItemInBounds(cand) ? cand : { ...base };
  });
  merged.sort((a, b) => a.zIndex - b.zIndex || COTTAGE_DEFAULT_MAP[a.id].zIndex - COTTAGE_DEFAULT_MAP[b.id].zIndex);
  return merged.map((item, i) => ({ ...item, zIndex: i + 1 }));
}

function cottageStripLayout(items) {
  return (Array.isArray(items) ? items : []).map(({ id, x, y, width, height }, i) => ({
    id, x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height), zIndex: i + 1,
  }));
}

function cottageLinkedChildren(items, parentId) {
  return Array.isArray(items) ? items.filter((item) => item.parent === parentId) : [];
}

function cottageMoveGroup(items, id, dx, dy) {
  const mx = Math.round(dx), my = Math.round(dy);
  if (!items.some((it) => it.id === id)) return { ok: false, items };
  const next = items.map((it) => (it.id === id || it.parent === id ? { ...it, x: Math.round(it.x + mx), y: Math.round(it.y + my) } : { ...it }));
  return next.every((it) => (it.id !== id && it.parent !== id) || cottageItemInBounds(it)) ? { ok: true, items: next } : { ok: false, items };
}

function cottageScaleGroup(items, id, direction) {
  const dir = direction > 0 ? 1 : direction < 0 ? -1 : 0;
  const p = dir ? items.find((it) => it.id === id) : null;
  const base = p ? COTTAGE_DEFAULT_MAP[id] : null;
  if (!p || !base) return { ok: false, items };
  const { minW, maxW, minH, maxH } = cottageSizeRange(base);
  const newW = Math.max(minW, Math.min(maxW, Math.round(p.width + dir * base.width * 0.05)));
  const newH = Math.max(minH, Math.min(maxH, Math.round((newW * base.height) / base.width)));
  if (newW === p.width && newH === p.height) return { ok: false, items };
  const newX = Math.round(p.x + (p.width - newW) / 2), newY = Math.round(p.y + p.height - newH);
  const ratio = newW / p.width, anchorX = p.x + p.width / 2, anchorY = p.y + p.height;
  const next = items.map((it) => {
    if (it.id === id) return { ...it, x: newX, y: newY, width: newW, height: newH };
    if (it.parent !== id) return { ...it };
    const cb = COTTAGE_DEFAULT_MAP[it.id], r = cottageSizeRange(cb);
    const cw = Math.max(r.minW, Math.min(r.maxW, Math.round(it.width * ratio)));
    const ch = Math.max(r.minH, Math.min(r.maxH, Math.round((cw * cb.height) / cb.width)));
    const cx = anchorX + (it.x + it.width / 2 - anchorX) * ratio, cy = anchorY + (it.y + it.height - anchorY) * ratio;
    return { ...it, x: Math.round(cx - cw / 2), y: Math.round(cy - ch), width: cw, height: ch };
  });
  return next.every((it) => (it.id !== id && it.parent !== id) || cottageItemInBounds(it)) ? { ok: true, items: next } : { ok: false, items };
}

function cottageReorderLayer(items, id, direction) {
  if (!direction) return { ok: false, items };
  const idx = items.findIndex((it) => it.id === id), swap = idx + (direction > 0 ? 1 : -1);
  if (idx < 0 || swap < 0 || swap >= items.length) return { ok: false, items };
  const next = items.map((it) => ({ ...it }));
  [next[idx], next[swap]] = [next[swap], next[idx]];
  return { ok: true, items: next.map((it, i) => ({ ...it, zIndex: i + 1 })) };
}

function cottageResolveFishTarget(activity, items) {
  const spot = COTTAGE_ACTIVITY_SPOTS[activity] ?? COTTAGE_ACTIVITY_SPOTS.idle;
  const a = spot.anchor ? ((Array.isArray(items) ? items.find((it) => it.id === spot.anchor) : null) ?? COTTAGE_DEFAULT_MAP[spot.anchor]) : null;
  if (a) {
    const base = COTTAGE_DEFAULT_MAP[spot.anchor];
    const scale = base ? Math.max(0.75, Math.min(1.25, a.height / base.height)) : 1;
    return { x: Math.round(a.x + a.width * (0.5 + spot.dx)), y: Math.round(a.y + a.height + spot.dy), h: Math.round(spot.h * scale), depth: spot.depth, anchorId: spot.anchor };
  }
  return { x: spot.dx, y: spot.dy, h: spot.h, depth: spot.depth, anchorId: spot.anchor };
}

function cottageBuildWalkPath(fromPt, toPt) {
  const toXY = (p) => (Array.isArray(p) ? { x: p[0], y: p[1] } : { x: p.x, y: p.y });
  const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  const start = toXY(fromPt), end = toXY(toPt);
  if (dist(start, end) < 110) return [start, end];
  const nearest = (pt) => COTTAGE_WALK_HUBS.reduce((best, [hx, hy], i) => {
    const d = Math.hypot(hx - pt.x, hy - pt.y);
    return d < best.d ? { i, d } : best;
  }, { i: 0, d: Infinity }).i;
  const i0 = nearest(start), i1 = nearest(end), step = i0 <= i1 ? 1 : -1, out = [start];
  for (let i = i0; ; i += step) {
    const hub = { x: COTTAGE_WALK_HUBS[i][0], y: COTTAGE_WALK_HUBS[i][1] };
    if (dist(out[out.length - 1], hub) >= 18) out.push(hub);
    if (i === i1) break;
  }
  if (out.length > 1 && dist(out[out.length - 1], end) < 18) out[out.length - 1] = end;
  else out.push(end);
  return out;
}

const COTTAGE_W = 1344, COTTAGE_H = 756, COTTAGE_WIN = { x: 276, y: 242, w: 162, h: 166 };
const COTTAGE_STARS = [[298, 268, 1.8, 0], [316, 256, 1.3, 1.4], [368, 264, 1.9, 2.6], [404, 275, 1.4, 3.9], [388, 300, 1.3, 5.1], [308, 308, 1.5, 2]];
const COTTAGE_SKY = {
  morning: [[0, '#89a5dc'], [0.5, '#f6b89e'], [0.72, '#ffdfa0'], [0.82, '#ffe8b8'], [1, '#98bfd4']],
  day: [[0, '#4ca6e8'], [0.62, '#9ddaf7'], [0.78, '#cef0fc'], [1, '#5aa5ce']],
  dusk: [[0, '#5a498a'], [0.46, '#af6c9c'], [0.74, '#f59854'], [1, '#6d4d73']],
  night: [[0, '#0c1738'], [0.66, '#1a2e5e'], [1, '#122144']],
};
const COTTAGE_GLAZE = { morning: 'rgba(255,198,166,0.24)', dusk: 'rgba(245,134,66,0.38)', night: 'rgba(18,28,78,0.62)' };

function cottageImgReady(img) { return Boolean(img && img.complete && img.naturalWidth > 0); }

function cottageGlow(ctx, cx, cy, r, c0, c1, fx = cx, fy = cy) {
  const g = ctx.createRadialGradient(fx, fy, 2, cx, cy, r);
  g.addColorStop(0, c0); g.addColorStop(0.55, c1); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
}

function cottageStar4(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, rad = i % 2 ? r * 0.34 : r;
    ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
  }
  ctx.closePath(); ctx.fill();
}

function cottageNormalizeWeather(value) {
  const v = String(value || '').toLowerCase().trim();
  if (v === 'rain' || v === 'rainy') return 'rain';
  if (v === 'snow' || v === 'snowy') return 'snow';
  return v === 'cloudy' ? 'cloudy' : 'sun';
}

function cottageDrawWindowLayer(wctx, { timeOfDay = 'day', windowWeather = 'sun', sunnyImg = null, maskImg = null, nowSec = 0 } = {}) {
  const weather = cottageNormalizeWeather(windowWeather), { x, y, w, h } = COTTAGE_WIN, maskReady = cottageImgReady(maskImg);
  wctx.clearRect(0, 0, COTTAGE_W, COTTAGE_H);
  wctx.save();
  const sky = wctx.createLinearGradient(0, y, 0, y + h);
  for (const [t, c] of (COTTAGE_SKY[timeOfDay] || COTTAGE_SKY.day)) sky.addColorStop(t, c);
  wctx.fillStyle = sky; wctx.fillRect(x, y, w, h);

  if (weather === 'sun' && cottageImgReady(sunnyImg)) {
    wctx.drawImage(sunnyImg, 0, 0, COTTAGE_W, COTTAGE_H);
    if (COTTAGE_GLAZE[timeOfDay]) {
      wctx.fillStyle = COTTAGE_GLAZE[timeOfDay];
      wctx.fillRect(maskReady ? 0 : x, maskReady ? 0 : y, maskReady ? COTTAGE_W : w, maskReady ? COTTAGE_H : h);
    }
  }

  wctx.save(); wctx.beginPath(); wctx.rect(x, y, w, h); wctx.clip();
  if (timeOfDay === 'night') {
    wctx.save(); wctx.translate(332, 286); wctx.rotate(-0.28);
    cottageGlow(wctx, 0, 0, 22, 'rgba(255,246,210,0.26)', 'rgba(255,240,190,0.08)');
    wctx.fillStyle = '#fff5d6'; wctx.beginPath();
    wctx.arc(0, 0, 11, 0.72, Math.PI * 2 - 0.72, false);
    wctx.quadraticCurveTo(-14, 0, Math.cos(0.72) * 11, Math.sin(0.72) * 11);
    wctx.closePath(); wctx.fill(); wctx.restore();
    for (const [sx, sy, sr, ph] of COTTAGE_STARS) {
      wctx.fillStyle = `rgba(255,248,224,${(0.45 + 0.45 * Math.sin(nowSec * 1.9 + ph)).toFixed(3)})`;
      wctx.beginPath(); wctx.arc(sx, sy, sr, 0, Math.PI * 2); wctx.fill();
    }
  }
  if (weather === 'cloudy') {
    wctx.fillStyle = timeOfDay === 'night' ? 'rgba(52,64,98,0.42)' : 'rgba(206,214,226,0.44)'; wctx.fillRect(x, y, w, h);
    wctx.fillStyle = timeOfDay === 'night' ? 'rgba(134,150,188,0.58)' : 'rgba(248,250,255,0.88)';
    for (const [ox, cy, sc, spd] of [[10, 278, 1.0, 4.6], [76, 308, 0.84, 3.3], [136, 290, 0.74, 4.1]]) {
      const cx = x - 34 + ((ox + nowSec * spd) % (w + 68));
      wctx.beginPath(); wctx.arc(cx - 12 * sc, cy + 3 * sc, 10 * sc, 0, Math.PI * 2);
      wctx.arc(cx, cy - 3 * sc, 13 * sc, 0, Math.PI * 2); wctx.arc(cx + 13 * sc, cy + 2 * sc, 10 * sc, 0, Math.PI * 2); wctx.fill();
    }
  } else if (weather === 'rain') {
    wctx.fillStyle = timeOfDay === 'night' ? 'rgba(34,48,88,0.48)' : 'rgba(114,136,174,0.46)'; wctx.fillRect(x, y, w, h);
    wctx.strokeStyle = 'rgba(214,232,255,0.62)'; wctx.lineWidth = 1.4; wctx.lineCap = 'round'; wctx.beginPath();
    for (let i = 0; i < 18; i++) {
      const rx = x + ((((i * 37 - nowSec * 28) % w) + w) % w), ry = y - 12 + ((i * 29 + nowSec * (148 + (i % 3) * 24)) % (h + 24));
      wctx.moveTo(rx, ry); wctx.lineTo(rx - 4.5, ry + 14);
    }
    wctx.stroke(); wctx.fillStyle = 'rgba(226,240,255,0.34)';
    for (let i = 0; i < 7; i++) {
      wctx.beginPath(); wctx.ellipse(x + 16 + ((i * 23) % (w - 32)), y + 18 + ((i * 31 + nowSec * 2.4) % (h - 32)), 1.8, 3, 0, 0, Math.PI * 2); wctx.fill();
    }
  } else if (weather === 'snow') {
    wctx.fillStyle = timeOfDay === 'night' ? 'rgba(54,74,116,0.42)' : 'rgba(182,212,240,0.36)'; wctx.fillRect(x, y, w, h);
    wctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 22; i++) {
      const fx = x + ((i * 23.7) % w) + Math.sin(nowSec * (1.1 + (i % 4) * 0.25) + i) * 7;
      const fy = y - 5 + ((i * 19.3 + nowSec * (18 + (i % 5) * 4.5)) % (h + 10));
      wctx.beginPath(); wctx.arc(fx, fy, 1.6 + (i % 3) * 0.8, 0, Math.PI * 2); wctx.fill();
    }
    const sill = wctx.createLinearGradient(0, 382, 0, 404);
    sill.addColorStop(0, 'rgba(255,255,255,0.94)'); sill.addColorStop(1, 'rgba(222,238,252,0.88)');
    wctx.fillStyle = sill; wctx.beginPath(); wctx.moveTo(x, y + h); wctx.lineTo(x, 389);
    wctx.quadraticCurveTo(x + w * 0.25, 382, x + w * 0.5, 388); wctx.quadraticCurveTo(x + w * 0.78, 383, x + w, 390);
    wctx.lineTo(x + w, y + h); wctx.closePath(); wctx.fill();
  }
  wctx.restore();
  if (maskReady) {
    wctx.globalCompositeOperation = 'destination-in';
    wctx.drawImage(maskImg, 0, 0, COTTAGE_W, COTTAGE_H);
    wctx.globalCompositeOperation = 'source-over';
  }
  wctx.restore();
}

function cottageDrawInteriorLighting(sctx, { timeOfDay = 'day', lampsOn = false, tvOn = false, consoleOn = false, items = [], nowSec = 0 } = {}) {
  sctx.save();
  if (timeOfDay === 'morning' || timeOfDay === 'dusk' || timeOfDay === 'night') {
    sctx.globalCompositeOperation = 'source-atop';
    if (timeOfDay === 'dusk') {
      const dg = sctx.createLinearGradient(260, 220, 1100, 680);
      dg.addColorStop(0, 'rgba(240,148,92,0.22)'); dg.addColorStop(1, 'rgba(98,66,128,0.16)'); sctx.fillStyle = dg;
    } else sctx.fillStyle = timeOfDay === 'morning' ? 'rgba(255,222,186,0.10)' : 'rgba(26,38,86,0.42)';
    sctx.fillRect(0, 0, COTTAGE_W, COTTAGE_H);
    sctx.globalCompositeOperation = 'source-over';
  }
  if (lampsOn || tvOn || consoleOn) {
    const find = (id) => (Array.isArray(items) ? items.find((it) => it && it.id === id) : null);
    const box = (it) => [it.x || 0, it.y || 0, it.w ?? it.width ?? 0, it.h ?? it.height ?? 0];
    sctx.globalCompositeOperation = 'screen';
    if (lampsOn) {
      const fairy = find('wall-fairy-lights'), lamp = find('floor-lamp'), stand = find('nightstand');
      if (fairy) {
        const [x, y, w, h] = box(fairy);
        for (let i = 0; i < 6; i++) {
          const t = i / 5, fl = 0.84 + 0.16 * Math.sin(nowSec * 3.1 + i * 1.4);
          cottageGlow(sctx, x + w * (0.1 + t * 0.8), y + h * (0.42 + Math.sin(t * Math.PI) * 0.22), 16, `rgba(255,224,132,${(0.56 * fl).toFixed(3)})`, `rgba(255,196,96,${(0.18 * fl).toFixed(3)})`);
        }
      }
      if (lamp) { const [x, y, w, h] = box(lamp); cottageGlow(sctx, x + w * 0.5, y + h * 0.24, 135, 'rgba(255,206,126,0.46)', 'rgba(255,182,92,0.15)'); }
      if (stand) { const [x, y, w, h] = box(stand); cottageGlow(sctx, x + w * 0.5, y + h * 0.35, 75, 'rgba(255,212,142,0.40)', 'rgba(255,186,108,0.14)'); }
    }
    if (tvOn) {
      const tv = find('television');
      if (tv) {
        const [x, y, w, h] = box(tv), cx = x + w * 0.62, cy = y + h * 0.36, fl = 0.88 + 0.12 * Math.sin(nowSec * 6.4) * Math.cos(nowSec * 2.7);
        cottageGlow(sctx, cx + 8, cy - 8, 120, `rgba(145,232,255,${(0.44 * fl).toFixed(3)})`, `rgba(92,196,245,${(0.15 * fl).toFixed(3)})`, cx - 10, cy + 8);
      }
    }
    if (consoleOn) {
      const con = find('game-console');
      if (con) {
        const [x, y, w, h] = box(con), cx = x + w * 0.32, cy = y + h * 0.58;
        cottageGlow(sctx, cx, cy, 11, 'rgba(112,255,222,0.44)', 'rgba(84,235,204,0.14)');
        sctx.fillStyle = 'rgba(164,255,234,0.96)'; sctx.beginPath(); sctx.arc(cx, cy, 4.5, 0, Math.PI * 2); sctx.fill();
      }
    }
    sctx.globalCompositeOperation = 'source-over';
  }
  sctx.restore();
}

function cottageDrawMicroCue(sctx, { cue = 'none', fishX = 672, fishTopY = 380, nowSec = 0 } = {}) {
  if (!cue || cue === 'none') return;
  sctx.save();
  if (cue === 'sleepy') {
    sctx.textAlign = 'center'; sctx.lineWidth = 2.6; sctx.lineJoin = 'round';
    for (let i = 0; i < 2; i++) {
      const p = (nowSec * 0.45 + i * 0.5) % 1, a = Math.sin(p * Math.PI) * 0.92;
      const lx = fishX + 20 + i * 11 + Math.sin(p * Math.PI * 2) * 4, ly = fishTopY - 8 - p * 28;
      sctx.font = `bold ${i ? 17 : 13}px "Trebuchet MS", sans-serif`;
      sctx.strokeStyle = `rgba(74,78,136,${(a * 0.85).toFixed(3)})`; sctx.fillStyle = `rgba(246,242,255,${a.toFixed(3)})`;
      sctx.strokeText(i ? 'Z' : 'z', lx, ly); sctx.fillText(i ? 'Z' : 'z', lx, ly);
    }
  } else if (cue === 'steam') {
    sctx.lineWidth = 2.4; sctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const p = (nowSec * 0.55 + i * 0.33) % 1, bx = fishX - 14 + i * 14, by = fishTopY - 6 - p * 22, sw = Math.sin(nowSec * 2.8 + i * 1.3) * 3.5;
      sctx.strokeStyle = `rgba(255,246,232,${(Math.sin(p * Math.PI) * 0.68).toFixed(3)})`;
      sctx.beginPath(); sctx.moveTo(bx, by); sctx.bezierCurveTo(bx - 5 + sw, by - 6, bx + 5 - sw, by - 12, bx + sw * 0.6, by - 18); sctx.stroke();
    }
  } else if (cue === 'sparkle') {
    for (const [dx, dy, r, col, ph] of [[-24, -14, 7.2, '#ffe27a', 0], [22, -20, 6.2, '#ffb8d4', 1.8], [4, -30, 5.2, '#fff0a8', 3.4]]) {
      const s = 0.65 + 0.35 * Math.sin(nowSec * 3.4 + ph);
      sctx.globalAlpha = s; sctx.fillStyle = col; cottageStar4(sctx, fishX + dx, fishTopY + dy, r * s);
    }
  } else if (cue === 'tired') {
    const cx = fishX + 26, cy = fishTopY - 14 + Math.sin(nowSec * 2.2) * 3.5;
    sctx.fillStyle = 'rgba(232,236,248,0.88)'; sctx.strokeStyle = 'rgba(138,150,180,0.68)'; sctx.lineWidth = 1.6;
    sctx.beginPath(); sctx.arc(cx - 8, cy + 2, 7.5, Math.PI * 0.5, Math.PI * 1.5);
    sctx.arc(cx, cy - 3, 9, Math.PI * 1.05, Math.PI * 1.95); sctx.arc(cx + 9, cy + 2, 7, Math.PI * 1.5, Math.PI * 0.5);
    sctx.closePath(); sctx.fill(); sctx.stroke();
  }
  sctx.restore();
}

const cottageReadyImg = (img) => Boolean(img && img.complete && img.naturalWidth > 0);
const cottageMakeCanvas = (w, h) => {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
};
function cottageBuildAlphaMask(img) {
  if (!cottageReadyImg(img)) return null;
  const w = Math.max(1, Math.round(img.naturalWidth / 2)), h = Math.max(1, Math.round(img.naturalHeight / 2));
  const c = cottageMakeCanvas(w, h), g = typeof c?.getContext === 'function' ? c.getContext('2d', { willReadFrequently: true }) : null;
  if (!g) return null;
  try {
    g.clearRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data, bits = new Uint8Array(w * h);
    for (let i = 0; i < bits.length; i++) bits[i] = d[i * 4 + 3] > 20 ? 1 : 0;
    return { w, h, bits };
  } catch { return null; }
}

function createCottageRenderer(canvas, callbacks = {}) {
  const { width: W, height: H, viewX, viewY, viewWidth, viewHeight } = COTTAGE_CANVAS_SPEC;
  const ctx = typeof canvas?.getContext === 'function' ? canvas.getContext('2d') : null;
  const sceneCanvas = ctx ? cottageMakeCanvas(W, H) : null, winCanvas = ctx ? cottageMakeCanvas(W, H) : null;
  const sceneCtx = typeof sceneCanvas?.getContext === 'function' ? sceneCanvas.getContext('2d') : null;
  const winCtx = typeof winCanvas?.getContext === 'function' ? winCanvas.getContext('2d') : null;
  const supported = Boolean(ctx && sceneCtx && winCtx);
  const images = new Map(), sources = new Map(), masks = new Map();
  let items = cottageCloneLayout(), selectedId = 'tv-cabinet', visible = true, disposed = false;
  let fishPos = null, hasInitialPos = false, walk = null, drag = null, lastFishBox = null, rafId = 0, lastTickTs = 0, lastDrawTs = 0, lastHover = '';
  const state = { activity: 'idle', away: false, env: {}, expression: {}, customArt: null, motion: true, editing: false, language: 'zh' };

  const syncImage = (key, url) => {
    if (typeof url !== 'string' || !url) { images.delete(key); sources.delete(key); masks.delete(key); return; }
    if (sources.get(key) === url) return;
    sources.set(key, url);
    if (typeof Image !== 'function') return;
    const img = new Image(); let doneFlag = false;
    const done = () => {
      if (doneFlag || disposed || sources.get(key) !== url) return;
      doneFlag = true;
      if (key === 'window-mask' || key.startsWith('furniture:')) { const m = cottageBuildAlphaMask(img); if (m) masks.set(key, m); }
      redraw();
    };
    img.onload = done; img.onerror = () => { if (sources.get(key) === url) images.delete(key); };
    images.set(key, img); img.src = url;
    if (cottageReadyImg(img)) done();
  };
  const syncCustom = (map) => {
    if (!map || typeof map !== 'object') return;
    for (const [k, v] of Object.entries(map)) {
      if (typeof v === 'string' && v.startsWith('data:')) syncImage(`customref:${k}`, v);
    }
  };
  const getCustom = (slot) => {
    const ref = state.customArt?.[slot];
    if (typeof ref !== 'string' || !ref) return null;
    const img = images.get(`customref:${ref}`) || images.get(`custom:${slot}`);
    return cottageReadyImg(img) ? img : null;
  };
  const getCharImg = (act) => {
    const ref = state.customArt?.characters?.[act];
    const c = (typeof ref === 'string' && ref) ? (images.get(`customref:${ref}`) || null) : null;
    return cottageReadyImg(c) ? c : (images.get(`chibi:${act}`) || null);
  };
  const effectiveMotion = () => state.motion !== false && state.motion !== 'off' && state.motion !== 'reduced' && !(typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)')?.matches);
  const itemLabel = (it) => (state.language === 'en' ? (it.en || it.name || it.id) : (it.name || it.en || it.id));
  const setClass = (node, cls, on) => { if (!node?.classList) return; if (on) node.classList.add(cls); else node.classList.remove(cls); };
  const setHover = (text, clickable = false) => { setClass(canvas, 'is-clickable', !state.editing && clickable); if (text !== lastHover) { lastHover = text; callbacks.onHoverChange?.(text); } };
  const needsLoop = () => {
    if (!supported || disposed || !visible || !effectiveMotion() || (typeof document !== 'undefined' && document.hidden) || typeof requestAnimationFrame !== 'function') return false;
    const w = cottageNormalizeWeather(state.env.windowWeather ?? state.env.weather), cue = state.expression?.cue || 'none';
    return Boolean(walk || drag || w === 'rain' || w === 'snow' || state.env.lampsOn || state.env.tvOn || cue !== 'none');
  };
  const stepWalk = (dt) => {
    if (!walk || !fishPos) return;
    let move = walk.speed * Math.min(0.1, Math.max(0, dt));
    while (move > 0 && walk.seg < walk.pts.length - 1) {
      const nxt = walk.pts[walk.seg + 1], dx = nxt.x - fishPos.x, dy = nxt.y - fishPos.y, d = Math.hypot(dx, dy);
      if (d <= move) { fishPos.x = nxt.x; fishPos.y = nxt.y; walk.dist += d; move -= d; walk.seg += 1; }
      else { fishPos.x += (dx / d) * move; fishPos.y += (dy / d) * move; walk.dist += move; move = 0; }
    }
    fishPos.h = walk.fromH + (walk.target.h - walk.fromH) * Math.min(1, walk.dist / Math.max(1, walk.total));
    if (walk.seg >= walk.pts.length - 1) { fishPos = { x: walk.target.x, y: walk.target.y, h: walk.target.h }; walk = null; }
  };
  const tick = (ts) => {
    rafId = 0; if (!needsLoop()) return;
    if (!walk && !drag && ts - lastDrawTs < 80) { rafId = requestAnimationFrame(tick); return; }
    const dt = lastTickTs ? (ts - lastTickTs) / 1000 : 0.016; lastTickTs = ts; lastDrawTs = ts;
    if (walk) stepWalk(dt); redraw();
    if (needsLoop()) rafId = requestAnimationFrame(tick);
  };
  const syncLoop = () => {
    if (needsLoop()) { if (!rafId) { lastTickTs = 0; rafId = requestAnimationFrame(tick); } }
    else if (rafId) { if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId); rafId = 0; }
  };
  const drawItem = (it) => {
    const img = images.get(`furniture:${it.id}`);
    if (cottageReadyImg(img)) sceneCtx.drawImage(img, it.x, it.y, it.width, it.height);
    if (it.id === 'wall-whale-art') {
      const p = getCustom('painting');
      if (p) {
        const ix = it.x + it.width * 0.14, iy = it.y + it.height * 0.16, iw = it.width * 0.72, ih = it.height * 0.68;
        const sc = Math.max(iw / p.naturalWidth, ih / p.naturalHeight), dw = p.naturalWidth * sc, dh = p.naturalHeight * sc;
        sceneCtx.save(); sceneCtx.beginPath(); sceneCtx.rect(ix, iy, iw, ih); sceneCtx.clip();
        sceneCtx.drawImage(p, ix + (iw - dw) / 2, iy + (ih - dh) / 2, dw, dh); sceneCtx.restore();
      }
    }
  };
  function redraw() {
    if (!supported || disposed) return;
    const nowSec = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    const timeOfDay = state.env.timeOfDay || 'day', windowWeather = cottageNormalizeWeather(state.env.windowWeather ?? state.env.weather);
    const hideCtrl = !state.editing && state.env.hideTableController === true, sorted = [...items].sort((a, b) => a.zIndex - b.zIndex);
    sceneCtx.clearRect(0, 0, W, H);
    cottageDrawWindowLayer(winCtx, { timeOfDay, windowWeather, sunnyImg: images.get('weather-sunny') || images.get('window-sunny') || null, maskImg: images.get('window-mask') || null, nowSec });
    sceneCtx.drawImage(winCanvas, 0, 0);
    const bg = getCustom('background') || images.get('room-cutout'); if (cottageReadyImg(bg)) sceneCtx.drawImage(bg, 0, 0, W, H);
    for (const it of sorted) if (it.layer === 'wall') drawItem(it);
    for (const it of sorted) if (it.layer === 'rug') drawItem(it);
    const target = cottageResolveFishTarget(state.activity, items), pos = fishPos || { x: target.x, y: target.y, h: target.h };
    const showFish = !state.editing && !state.away, afterId = !walk && typeof target.depth === 'string' && target.depth.startsWith('after:') ? target.depth.slice(6) : null;
    let fishDrawn = !showFish; if (!showFish) lastFishBox = null;
    const drawFish = () => {
      const fImg = walk ? getCharImg('idle') : (getCharImg(state.activity) || getCharImg('idle'));
      const fh = pos.h || target.h || 120, fw = fh * (cottageReadyImg(fImg) ? fImg.naturalWidth / fImg.naturalHeight : 0.72);
      const bob = walk ? Math.abs(Math.sin(walk.dist * 0.08)) * 5 : 0, fx = pos.x - fw / 2, fy = pos.y - fh - bob;
      lastFishBox = { x: fx, y: fy, w: fw, h: fh, topY: fy };
      sceneCtx.save(); sceneCtx.fillStyle = 'rgba(42,32,24,0.22)'; sceneCtx.beginPath();
      sceneCtx.ellipse(pos.x, pos.y - 2, fw * 0.34, Math.max(5, fh * 0.08), 0, 0, Math.PI * 2); sceneCtx.fill(); sceneCtx.restore();
      if (cottageReadyImg(fImg)) sceneCtx.drawImage(fImg, fx, fy, fw, fh);
    };
    for (const it of sorted) {
      if (it.layer !== 'floor') continue;
      if (!fishDrawn && !afterId && it.y + it.height * 0.86 > pos.y) { drawFish(); fishDrawn = true; }
      for (const g of [it, ...cottageLinkedChildren(items, it.id)].sort((a, b) => a.zIndex - b.zIndex)) if (!(hideCtrl && g.id === 'controller')) drawItem(g);
      if (!fishDrawn && afterId === it.id) { drawFish(); fishDrawn = true; }
    }
    if (!fishDrawn) drawFish();
    const fg = getCustom('foreground'); if (cottageReadyImg(fg)) sceneCtx.drawImage(fg, 0, 0, W, H);
    cottageDrawInteriorLighting(sceneCtx, { timeOfDay, lampsOn: Boolean(state.env.lampsOn), tvOn: Boolean(state.env.tvOn), consoleOn: Boolean(state.env.consoleOn), items, nowSec });
    if (showFish) cottageDrawMicroCue(sceneCtx, { cue: state.expression?.cue || 'none', fishX: pos.x, fishTopY: lastFishBox ? lastFishBox.topY : pos.y - pos.h, nowSec });
    if (state.editing) {
      const sel = items.find((it) => it.id === selectedId);
      if (sel) {
        sceneCtx.save(); sceneCtx.strokeStyle = '#0f9d8a'; sceneCtx.lineWidth = 3; sceneCtx.setLineDash([7, 5]); sceneCtx.strokeRect(sel.x - 2, sel.y - 2, sel.width + 4, sel.height + 4);
        sceneCtx.strokeStyle = 'rgba(15,157,138,0.55)'; sceneCtx.lineWidth = 2; sceneCtx.setLineDash([4, 4]);
        for (const c of cottageLinkedChildren(items, selectedId)) sceneCtx.strokeRect(c.x - 1, c.y - 1, c.width + 2, c.height + 2);
        sceneCtx.restore();
      }
    }
    const dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2), tw = Math.round(viewWidth * dpr), th = Math.round(viewHeight * dpr);
    if (canvas.width !== tw || canvas.height !== th) { canvas.width = tw; canvas.height = th; }
    ctx.clearRect(0, 0, tw, th); ctx.drawImage(sceneCanvas, viewX, viewY, viewWidth, viewHeight, 0, 0, tw, th);
  }
  const maskHit = (m, u, v) => !m || Boolean(m.bits[Math.min(m.h - 1, Math.max(0, Math.floor(v * m.h))) * m.w + Math.min(m.w - 1, Math.max(0, Math.floor(u * m.w)))]);
  const toLogical = (e) => { const r = typeof canvas?.getBoundingClientRect === 'function' ? canvas.getBoundingClientRect() : null; return r?.width && r?.height ? { x: viewX + ((e.clientX - r.left) / r.width) * viewWidth, y: viewY + ((e.clientY - r.top) / r.height) * viewHeight } : null; };
  const hitItem = (pt) => {
    const hideCtrl = !state.editing && state.env.hideTableController === true;
    for (const it of [...items].sort((a, b) => b.zIndex - a.zIndex)) {
      if ((hideCtrl && it.id === 'controller') || pt.x < it.x || pt.x > it.x + it.width || pt.y < it.y || pt.y > it.y + it.height) continue;
      if (maskHit(masks.get(`furniture:${it.id}`), (pt.x - it.x) / Math.max(1, it.width), (pt.y - it.y) / Math.max(1, it.height))) return it;
    }
    return null;
  };
  const hitFish = (pt) => Boolean(!state.editing && !state.away && lastFishBox && pt.x >= lastFishBox.x && pt.x <= lastFishBox.x + lastFishBox.w && pt.y >= lastFishBox.y && pt.y <= lastFishBox.y + lastFishBox.h);
  const hitWindow = (pt) => pt.x >= 280 && pt.x <= 432 && pt.y >= 245 && pt.y <= 405 && maskHit(masks.get('window-mask'), pt.x / W, pt.y / H);
  const evs = [
    ['pointerdown', (e) => { if (!state.editing) return; const pt = toLogical(e), hit = pt ? hitItem(pt) : null; if (!hit) return; selectedId = hit.id; callbacks.onSelectItem?.(hit.id); drag = { id: hit.id, pointerId: e.pointerId, startX: pt.x, startY: pt.y, baseItems: items.map((it) => ({ ...it })) }; try { canvas.setPointerCapture?.(e.pointerId); } catch {} e.preventDefault?.(); syncLoop(); redraw(); }],
    ['pointermove', (e) => { const pt = toLogical(e); if (!pt) return; if (drag) { const res = cottageMoveGroup(drag.baseItems, drag.id, pt.x - drag.startX, pt.y - drag.startY); if (res.ok) { items = res.items; callbacks.onLayoutDraftChange?.(items, drag.id); redraw(); } return; } if (state.editing) { const hit = hitItem(pt); setHover(hit ? itemLabel(hit) : '', false); return; } if (hitFish(pt)) setHover(state.language === 'en' ? 'Little Fish' : '小鱼', true); else { const hit = hitItem(pt); if (hit) setHover(itemLabel(hit), true); else if (hitWindow(pt)) setHover(state.language === 'en' ? 'Sea window' : '海景窗', true); else setHover('', false); } }],
    ['pointerup', () => { if (!drag) return; try { canvas.releasePointerCapture?.(drag.pointerId); } catch {} drag = null; syncLoop(); redraw(); }],
    ['pointerleave', () => { if (!drag) setHover('', false); }],
    ['click', (e) => { if (state.editing) return; const pt = toLogical(e); if (!pt) return; if (hitFish(pt)) callbacks.onClickFish?.(state.activity); else { const hit = hitItem(pt); if (hit) callbacks.onClickFurniture?.(hit); else if (hitWindow(pt)) callbacks.onClickWindow?.(); } }],
  ];
  const onVis = () => { syncLoop(); if (visible && !(typeof document !== 'undefined' && document.hidden)) redraw(); };
  if (typeof canvas?.addEventListener === 'function') { for (const [t, fn] of evs) canvas.addEventListener(t, fn); canvas.addEventListener('pointercancel', evs[2][1]); }
  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') document.addEventListener('visibilitychange', onVis);
  const applyEdit = (res) => { if (res.ok) { items = res.items; callbacks.onLayoutDraftChange?.(items, selectedId); redraw(); } return res; };
  return {
    supported,
    setAssets(assetMap = {}, customMap) {
      if (assetMap && typeof assetMap === 'object') for (const [k, u] of Object.entries(assetMap)) syncImage(k, u);
      if (customMap && typeof customMap === 'object') syncCustom(customMap);
      redraw();
    },
    update(snapshot = {}) {
      const prevAct = state.activity;
      if (snapshot.editing !== undefined && Boolean(snapshot.editing) !== state.editing) { state.editing = Boolean(snapshot.editing); drag = null; setClass(canvas, 'is-editing', state.editing); }
      if (snapshot.selectedId) selectedId = snapshot.selectedId;
      if (snapshot.away !== undefined) state.away = Boolean(snapshot.away);
      if (snapshot.motion !== undefined) state.motion = snapshot.motion;
      if (snapshot.language) state.language = snapshot.language;
      if (snapshot.environment && typeof snapshot.environment === 'object') state.env = { ...state.env, ...snapshot.environment };
      if (snapshot.expression !== undefined) state.expression = snapshot.expression || {};
      if (snapshot.customArt !== undefined) state.customArt = snapshot.customArt;
      const rawLayout = Array.isArray(snapshot.layout) ? snapshot.layout : snapshot.layout?.items;
      if (!state.editing && rawLayout) items = cottageCloneLayout(rawLayout);
      if (snapshot.activity) state.activity = snapshot.activity;
      const target = cottageResolveFishTarget(state.activity, items), tempo = Number(state.expression?.tempo) || 1;
      if (state.activity !== prevAct && !state.away && !state.editing && effectiveMotion() && hasInitialPos && fishPos && Math.hypot(target.x - fishPos.x, target.y - fishPos.y) >= 2) {
        const pts = cottageBuildWalkPath([fishPos.x, fishPos.y], [target.x, target.y]).map((p) => (Array.isArray(p) ? { x: p[0], y: p[1] } : { x: p.x, y: p.y }));
        let total = 0; for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        walk = { pts, seg: 0, dist: 0, total, fromH: fishPos.h || target.h, target, speed: 185 * tempo };
      } else if (!walk || state.away || state.editing || !effectiveMotion() || !hasInitialPos) { fishPos = { x: target.x, y: target.y, h: target.h }; walk = null; hasInitialPos = true; }
      else { walk.target = target; walk.speed = 185 * tempo; }
      syncLoop(); redraw();
    },
    setEditing(nextEditing, nextSelectedId) {
      state.editing = Boolean(nextEditing); drag = null; if (state.editing) walk = null;
      selectedId = nextSelectedId || selectedId || 'tv-cabinet';
      setClass(canvas, 'is-editing', state.editing); if (state.editing) setHover('', false);
      syncLoop(); redraw(); return cottageStripLayout(items);
    },
    selectItem(id) { selectedId = id || 'tv-cabinet'; redraw(); },
    getDraftLayout() { return cottageStripLayout(items); },
    nudgeSelected(dx, dy) { return applyEdit(cottageMoveGroup(items, selectedId, dx, dy)); },
    scaleSelected(direction) { return applyEdit(cottageScaleGroup(items, selectedId, direction)); },
    moveLayerSelected(direction) { return applyEdit(cottageReorderLayer(items, selectedId, direction)); },
    setVisible(nextVisible) { visible = Boolean(nextVisible); syncLoop(); if (visible) redraw(); },
    redraw,
    dispose() {
      disposed = true; drag = null; walk = null;
      if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId); rafId = 0;
      if (typeof canvas?.removeEventListener === 'function') { for (const [t, fn] of evs) canvas.removeEventListener(t, fn); canvas.removeEventListener('pointercancel', evs[2][1]); }
      if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') document.removeEventListener('visibilitychange', onVis);
      images.clear(); sources.clear(); masks.clear();
    },
  };
}

/**
 * 鱼的家陪伴互动回合脚本（独立迁移并适配「鱼的每一天」中英双语与节律表现）。
 *
 * 严格边界：
 *   · 陪伴回合只存在于当前面板会话中，不自动写入实际生活记录（play.done），不调用模型工具，不创建大冒险行程。
 *   · 100% 独立运行，不引用任何其他 World 的文件或接口。
 */

const COTTAGE_COMPANION_SCRIPTS = {
  zh: {
    sleeping: {
      spot: '海边小床', join: '陪她入睡', line: '她抱着鲸鱼抱枕，毯子滑到了脚边。',
      prompt: '她翻了个身，手还攥着毯子的一角。',
      choices: [
        ['盖好毯子', '她往暖和的地方缩了缩，呼吸慢慢均匀下来。'],
        ['轻声说晚安', '“晚安……明天也来小屋坐坐哦。”她没睁眼。'],
      ],
    },
    looking_outside: {
      spot: '拱窗边', join: '一起看海', line: '她趴在拱窗边，正追着一朵云和海浪看。',
      prompt: '“快看，海面上那朵云像什么？”',
      choices: [
        ['像一条鲸鱼', '“尾巴翘起来了！它要游去哪儿？”', [
          ['去更远的海面', '“那就让它替我们去听一听远方的潮声。”'],
          ['游来我们小屋', '她把窗推开了一条缝，给小鲸鱼留了海风。'],
        ]],
        ['像一块面包', '“刚出炉的那种？你要抹点什么？”', [
          ['草莓酱', '“那就等晚霞来涂，记得给我留一半。”'],
          ['黄油', '“海上的太阳已经在帮我们化黄油啦。”'],
        ]],
      ],
    },
    cooking: {
      spot: '料理台前', join: '一起做饭', line: '她摆了两只小碗，等你来尝一口汤。',
      prompt: '“锅里咕嘟咕嘟的，帮我挑个配菜吧。”',
      choices: [
        ['切个番茄', '“汤变红了！再加点什么？”', [
          ['打个蛋', '她把蛋花最多的那碗推到你面前。“吹一吹再喝。”'],
          ['下一把面', '“番茄汤面，两碗！”她把筷子递给你。'],
        ]],
        ['放几朵香菇', '“好香。你来收尾？”', [
          ['撒点葱花', '“像一片绿油油的小森林。”她舀起一朵香菇给你。'],
          ['加块豆腐', '她把豆腐切成小方块，排成了一支小船队。'],
        ]],
      ],
    },
    reading: {
      spot: '书柜旁', join: '一起读书', line: '她把书摊在膝上，留了一半给你看。',
      prompt: '“书里有只小鱼捡到一把钥匙。你猜它能打开什么？”',
      choices: [
        ['海底的门', '“门后有座沉船，船舱里还亮着暖暖的灯。”', [
          ['敲敲门', '“一只章鱼伸出八只手，一起招呼我们喝茶。”'],
          ['从舷窗偷看', '“原来是萤火虫在开舞会！”她把书又挪近了一点。'],
        ]],
        ['月亮的抽屉', '“咔哒。里面满满的都是梦。”', [
          ['挑一个蓝色的', '“今晚就做这个梦吧，我们一起在星河里游泳。”'],
          ['把梦放出去', '“怪不得有流星，原来是梦在找自己的小主人。”'],
        ]],
      ],
    },
    gaming: {
      spot: '奶油地毯', join: '主机对战猜拳', line: '她按下暂停，朝你伸出藏在背后的手。',
      prompt: '“手柄先借你一半，我们先石头剪刀布定谁先手！三局两胜。”',
    },
    watching: {
      spot: '双人沙发', join: '一起看剧', line: '她往沙发里挪出一点位置，把遥控器递给你。',
      prompt: '“今晚在电视上放哪一条？”',
      choices: [
        ['小猫踩琴键', '小猫弹了三个音就趴下了，她笑得抱着抱枕直抖。', [
          ['再放一遍', '“等一下，这次我给它伴奏。”她跟着敲了三下沙发扶手。'],
          ['给它鼓掌', '“演出结束，报酬是两条小鱼干！”'],
        ]],
        ['深海直播', '“嘘，水母要游过来了。”她把电视声音调轻了些。', [
          ['一起数水母', '“七只……不对，第八只藏在你指尖下面。”'],
          ['等下一群', '屏幕微蓝的光亮着，一头鲸慢慢游过，你们都安静下来。'],
        ]],
      ],
    },
    cards: {
      spot: '圆茶几旁', join: '抽一张牌', line: '她洗好牌，把牌堆推到圆茶几正中。',
    },
    idle: {
      spot: '客厅地板', join: '一起发呆', line: '她在看窗边那一小块阳光慢慢挪动。',
      prompt: '“我们来比一比，谁先笑？”',
      choices: [
        ['做个鬼脸', '“噗……这局你赢啦。”'],
        ['忍住不笑', '她鼓起脸颊，结果自己先笑出了声。'],
      ],
    },
    painting: {
      spot: '窗边画画角', join: '一起画画', line: '她给画纸留了一角，等你添一笔颜色。',
      prompt: '“这里还缺点颜色，帮我挑一个？”',
      choices: [
        ['海水蓝', '她顺着你的笔画了一道浪，又添了两条并肩游的小鱼。'],
        ['杏子黄', '“是黄昏！”她在你画的太阳下添了两道长长的影子。'],
      ],
    },
    chatting: {
      spot: '客厅中央', join: '聊一会儿', line: '她转过身朝你挥挥手，拍了拍身旁的空位。',
      prompt: '“今天过得怎么样？”',
      choices: [
        ['有件开心事', '“讲给我听吧，我想跟你一起开心。”'],
        ['有点累了', '“那就先靠一会儿吧。今天辛苦啦。”'],
      ],
    },
  },
  en: {
    sleeping: {
      spot: 'Bed', join: 'Keep her company', line: 'She is hugging the whale cushion while the blanket slipped.',
      prompt: 'She turns over, still holding the corner of the blanket.',
      choices: [
        ['Tuck the blanket in', 'She curls into the warmth and her breathing slows down.'],
        ['Whisper goodnight', '“Goodnight… come visit the cottage tomorrow too.”'],
      ],
    },
    looking_outside: {
      spot: 'Window', join: 'Watch the sea', line: 'She leans by the arched window following a drifting cloud.',
      prompt: '“Look! What does that cloud over the sea look like?”',
      choices: [
        ['A little whale', '“Its tail is curling up! Where is it swimming?”', [
          ['Out to deep sea', '“Then let it listen to the faraway tide for us.”'],
          ['Toward our cottage', 'She cracks the window open to let the sea breeze in.'],
        ]],
        ['Warm bread', '“Fresh out of the oven? What should we spread on it?”', [
          ['Strawberry jam', '“Wait for sunset to paint it pink — save me half!”'],
          ['Melted butter', '“The sun over the water is already melting it for us.”'],
        ]],
      ],
    },
    cooking: {
      spot: 'Kitchenette', join: 'Cook together', line: 'She set out two little bowls waiting for a taste test.',
      prompt: '“The pot is simmering nicely — pick an ingredient?”',
      choices: [
        ['Slice a tomato', '“The broth turned bright red! What next?”', [
          ['Swirl in an egg', 'She slides the fluffiest bowl over. “Blow on it first.”'],
          ['Drop in noodles', '“Two bowls of tomato noodle soup!” She hands you chopsticks.'],
        ]],
        ['Add mushrooms', '“Smells so cozy. How should we finish it?”', [
          ['Green onions', '“Like a tiny forest.” She spoons a mushroom into your bowl.'],
          ['Soft tofu cubes', 'She lines the tofu cubes up like a fleet of little boats.'],
        ]],
      ],
    },
    reading: {
      spot: 'Bookshelf', join: 'Read together', line: 'She spreads the book across her lap and shares half.',
      prompt: '“A little fish found a key in this story. What does it open?”',
      choices: [
        ['An underwater door', '“Behind it is a sunken ship with warm cabin lights.”', [
          ['Knock gently', '“An octopus opens up and invites us for tea.”'],
          ['Peek through a porthole', '“Fireflies are throwing a tiny dance!”'],
        ]],
        ['The moon’s drawer', '“Click. It is full of folded dreams.”', [
          ['Pick a blue one', '“Let’s swim through the starlight tonight.”'],
          ['Let them drift out', '“So shooting stars are dreams looking for their owners.”'],
        ]],
      ],
    },
    gaming: {
      spot: 'Rug', join: 'Play RPS for first turn', line: 'She pauses the console and hides one hand behind her back.',
      prompt: '“Rock, paper, scissors to decide who goes first! Best of three.”',
    },
    watching: {
      spot: 'Sofa', join: 'Watch together', line: 'She makes room on the blue sofa and passes you the remote.',
      prompt: '“What should we put on the TV tonight?”',
      choices: [
        ['Kitten on a piano', 'The kitten plays three notes and naps. She giggles into the cushion.', [
          ['Replay it', '“Hold on, I’ll tap the rhythm on the armrest this time.”'],
          ['Clap for the encore', '“Show’s over — two dried fish as applause!”'],
        ]],
        ['Deep-sea livestream', '“Shh, jellyfish are drifting past.” She lowers the volume.', [
          ['Count the jellyfish', '“Seven… wait, the eighth is hiding right by your fingertip.”'],
          ['Wait for the next pod', 'A soft blue glow fills the room as a whale glides silently by.'],
        ]],
      ],
    },
    cards: {
      spot: 'Coffee table', join: 'Draw a card', line: 'She shuffles the deck and sets it on the coffee table.',
    },
    idle: {
      spot: 'Living floor', join: 'Daydream together', line: 'She watches a patch of warm sunlight creep across the floorboards.',
      prompt: '“Bet you I can keep a straight face longer than you.”',
      choices: [
        ['Make a silly face', '“Pfft… okay, you win this round.”'],
        ['Hold back a laugh', 'She puffs her cheeks and ends up laughing first anyway.'],
      ],
    },
    painting: {
      spot: 'Art corner', join: 'Paint together', line: 'She leaves a corner of the canvas for your brushstroke.',
      prompt: '“It needs one more color here — which one?”',
      choices: [
        ['Ocean blue', 'She sweeps a gentle wave from your stroke and adds two tiny fish.'],
        ['Apricot gold', '“Sunset!” She paints two long warm shadows under your sun.'],
      ],
    },
    chatting: {
      spot: 'Living area', join: 'Chat a while', line: 'She waves happily and pats the spot beside her.',
      prompt: '“How has your day been going?”',
      choices: [
        ['Something fun happened', '“Tell me all about it! I want to share the smile.”'],
        ['A bit tired today', '“Then lean back and rest a minute. You worked hard.”'],
      ],
    },
  },
};

function cottageStartRound(id, language = 'zh', random = Math.random) {
  const lang = language === 'en' ? 'en' : 'zh';
  const scripts = COTTAGE_COMPANION_SCRIPTS[lang];
  const act = scripts[id] ?? scripts.idle;
  if (id === 'gaming') {
    const hands = lang === 'en' ? ['Rock', 'Scissors', 'Paper'] : ['石头', '剪刀', '布'];
    return { prompt: act.prompt, choices: hands.map((h) => [h]), you: 0, fish: 0 };
  }
  if (id === 'cards') {
    const card = 2 + Math.floor(random() * 8);
    return {
      card,
      prompt: lang === 'en'
        ? `She flips a ${card}. Will the next card be higher or lower?`
        : `她翻出一张 ${card}。下一张会更大还是更小？`,
      choices: lang === 'en' ? [['Higher'], ['Lower']] : [['更大'], ['更小']],
    };
  }
  return { prompt: act.prompt, choices: act.choices };
}

function cottageChooseRound(id, round, index, language = 'zh', random = Math.random) {
  const lang = language === 'en' ? 'en' : 'zh';
  if (id === 'gaming') {
    const hands = lang === 'en' ? ['Rock', 'Scissors', 'Paper'] : ['石头', '剪刀', '布'];
    const other = Math.floor(random() * 3);
    const result = (other - index + 3) % 3;
    const you = (round.you ?? 0) + Number(result === 1);
    const fish = (round.fish ?? 0) + Number(result === 2);
    const done = Math.max(you, fish) === 2;
    if (lang === 'en') {
      const reply = done
        ? (you === 2 ? '“You win! Rematch?”' : '“I got this round!”')
        : ['A tie — go again!', 'Point for you!', 'Point for her!'][result];
      return {
        you, fish,
        prompt: `You played ${hands[index]}, she played ${hands[other]}. ${reply} (You ${you} : ${fish} Fish)`,
        choices: done ? null : round.choices,
      };
    }
    const reply = done
      ? (you === 2 ? '“你赢啦，再来一局？”' : '“这次是我赢啦！”')
      : ['平手，再来！', '你赢一分！', '她赢一分！'][result];
    return {
      you, fish,
      prompt: `你出${hands[index]}，她出${hands[other]}。${reply}（你 ${you} ∶ ${fish} 鱼）`,
      choices: done ? null : round.choices,
    };
  }
  if (id === 'cards') {
    const pick = 1 + Math.floor(random() * 9);
    const next = pick >= round.card ? pick + 1 : pick;
    const win = (next > round.card) === (index === 0);
    return {
      prompt: lang === 'en'
        ? `Drew ${next} (${next > round.card ? 'higher' : 'lower'} than ${round.card}). ${win ? '“Nice guess!”' : '“So close — draw again?”'}`
        : `翻开了 ${next}，比 ${round.card} ${next > round.card ? '大' : '小'}。${win ? '“猜对啦！”' : '“差一点，再抽一张？”'}`,
    };
  }
  const choice = Array.isArray(round.choices) ? round.choices[index] : null;
  if (!choice) return { prompt: '' };
  return { prompt: choice[1], choices: choice[2] };
}

/**
 * 构建小屋内陪伴互动区（支持 10 种居家活动，回合切换仅局部更新 DOM，不刷新画布）。
 * 主动陪伴开启时通过 onInteractionChange 通知小屋进入最高优先级「陪伴中」，结束时自动交回。
 */
function createCottageCompanion(opts = {}) {
  const lang = opts.language === 'en' ? 'en' : 'zh';
  const scripts = COTTAGE_COMPANION_SCRIPTS[lang];
  const box = el('section', 'feast-cottage-companion');
  box.setAttribute('aria-label', lang === 'en' ? 'Spend time with Fish' : '陪鱼一起活动');

  const head = el('div', 'feast-cottage-companion-head');
  const titleEl = el('strong');
  const modeEl = el('span', 'feast-dim');
  head.append(titleEl, modeEl);

  const lineEl = el('p', 'feast-cottage-companion-line');
  lineEl.setAttribute('role', 'status');
  lineEl.setAttribute('aria-live', 'polite');

  const actionsEl = el('div', 'feast-cottage-companion-choices');
  box.append(head, lineEl, actionsEl);

  let currentActivity = 'idle';
  let currentAway = false;
  let currentRhythmEnergy = '平稳';
  let currentRound = null;
  let followBtnCb = opts.onFollowSchedule ?? null;
  let showFollowBtn = false;
  let busy = false;

  function emitInteraction() {
    opts.onInteractionChange?.(currentRound ? { active: true, activity: currentActivity } : null);
  }

  function rhythmPrefix() {
    if (currentRhythmEnergy === '犯困') {
      return lang === 'en' ? '(A bit sleepy) ' : '（带着一点困意）';
    }
    if (currentRhythmEnergy === '有点累') {
      return lang === 'en' ? '(Taking it easy) ' : '（慢悠悠歇着）';
    }
    return '';
  }

  function renderButtons(focusFirst = false) {
    actionsEl.replaceChildren();
    if (currentAway) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    const script = scripts[currentActivity] ?? scripts.idle;
    titleEl.textContent = `${script.spot} · ${opts.activityLabel?.(currentActivity) ?? currentActivity}`;
    if (currentRound) {
      modeEl.textContent = lang === 'en' ? 'Playing together' : '陪伴中（按 Esc 结束）';
    } else if (showFollowBtn) {
      modeEl.textContent = lang === 'en' ? 'Temporary activity' : '临时活动';
    } else {
      modeEl.textContent = lang === 'en' ? 'Following schedule' : '跟随日程';
    }
    lineEl.textContent = currentRound
      ? currentRound.prompt
      : `${rhythmPrefix()}${script.line}`;

    const btns = [];
    if (currentRound?.choices) {
      currentRound.choices.forEach(([label], idx) => {
        const b = el('button', 'feast-btn-primary', label);
        b.type = 'button';
        b.onclick = () => {
          currentRound = cottageChooseRound(currentActivity, currentRound, idx, lang);
          renderButtons(true);
        };
        btns.push(b);
      });
    } else {
      const joinLabel = currentRound
        ? (lang === 'en' ? 'Play again' : '再来一次')
        : script.join;
      const b = el('button', currentRound ? 'feast-btn-primary' : null, joinLabel);
      b.type = 'button';
      b.disabled = busy;
      b.onclick = () => {
        currentRound = cottageStartRound(currentActivity, lang);
        emitInteraction();
        renderButtons(true);
      };
      btns.push(b);
    }

    if (currentRound) {
      const leave = el('button', null, lang === 'en' ? 'End interaction' : '结束陪伴');
      leave.type = 'button';
      leave.onclick = () => {
        currentRound = null;
        emitInteraction();
        renderButtons(true);
      };
      btns.push(leave);
    }

    if (showFollowBtn && !currentRound && typeof followBtnCb === 'function') {
      const follow = el('button', null, lang === 'en' ? 'Return to schedule' : '恢复跟随日程');
      follow.type = 'button';
      follow.disabled = busy;
      follow.onclick = () => followBtnCb();
      btns.push(follow);
    }

    for (const b of btns) actionsEl.appendChild(b);
    if (focusFirst && btns[0]) btns[0].focus?.();
  }

  box.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && currentRound) {
      event.preventDefault();
      currentRound = null;
      emitInteraction();
      renderButtons(true);
    }
  });

  return {
    element: box,
    isActive: () => Boolean(currentRound),
    activeActivity: () => (currentRound ? currentActivity : null),
    join(activityId) {
      if (currentAway) return;
      if (activityId && activityId !== currentActivity) {
        currentActivity = activityId;
        currentRound = null;
      }
      if (!currentRound) {
        currentRound = cottageStartRound(currentActivity, lang);
        emitInteraction();
      }
      renderButtons(true);
    },
    end() {
      if (!currentRound) return;
      currentRound = null;
      emitInteraction();
      renderButtons(false);
    },
    sync({ activity, away, source, energy, isBusy }) {
      busy = Boolean(isBusy);
      currentRhythmEnergy = energy || '平稳';
      showFollowBtn = source === 'temp';
      if (away) {
        currentAway = true;
        if (currentRound) {
          currentRound = null;
          emitInteraction();
        }
        renderButtons(false);
        return;
      }
      currentAway = false;
      // 陪伴进行中时锁定当前互动活动，不因后台 60s 刷新打断当前回合。
      if (!currentRound && activity && activity !== currentActivity) {
        currentActivity = activity;
      }
      renderButtons(false);
    },
  };
}

/** 鱼的家布置编辑器工具条：家具选择、缩放、层级调节、默认重置、保存/取消及方向键微调。 */

const COTTAGE_EDITOR_LINK_HINTS = {
  'tv-cabinet': { zh: '（联动电视/主机）', en: ' (moves TV + console)' },
  'coffee-table': { zh: '（联动手柄）', en: ' (moves gamepad)' },
};

const COTTAGE_EDITOR_ARROWS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
const COTTAGE_EDITOR_IGNORED_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

const COTTAGE_EDITOR_TEXT = {
  zh: {
    region: '布置小屋编辑器', selectAria: '选择家具',
    scaleUp: '放大', scaleDown: '缩小', layerUp: '上移一层', layerDown: '下移一层',
    reset: '恢复默认', save: '保存布置', cancel: '退出布置',
    hint: '方向键微调 1px，Shift+方向键 8px',
    empty: '选择一件家具后可拖动、缩放或微调',
  },
  en: {
    region: 'Cottage layout editor', selectAria: 'Select furniture',
    scaleUp: 'Larger', scaleDown: 'Smaller', layerUp: 'Forward', layerDown: 'Back',
    reset: 'Reset default', save: 'Save layout', cancel: 'Exit arrange',
    hint: 'Arrow keys nudge 1px, Shift+Arrow 8px',
    empty: 'Select a furniture item to move, resize, or nudge',
  },
};

function cottageEditorItemLabel(item, lang = 'zh') {
  if (!item) return '';
  const key = lang === 'en' ? 'en' : 'zh';
  const base = key === 'en'
    ? (item.en || item.label || item.name || item.id || '')
    : (item.name || item.label || item.id || '');
  return `${base}${COTTAGE_EDITOR_LINK_HINTS[item.id]?.[key] ?? ''}`;
}

function cottageEditorMetaText(item, lang) {
  const t = COTTAGE_EDITOR_TEXT[lang];
  if (!item) return `${t.empty} · ${t.hint}`;
  const [x, y, w, h, z] = [item.x, item.y, item.width, item.height, item.zIndex].map((n) => Math.round(Number(n ?? 0)));
  const layer = lang === 'en' ? `z ${z}` : `层级 ${z}`;
  return `${cottageEditorItemLabel(item, lang)} · (${x}, ${y}) · ${w}×${h} · ${layer} · ${t.hint}`;
}

function createCottageEditor(opts = {}) {
  const lang = opts.language === 'en' ? 'en' : 'zh';
  const t = COTTAGE_EDITOR_TEXT[lang];
  let isEditing = false;
  let isBusy = false;
  let lastOptionKey = '';

  const root = el('div', 'feast-cottage-editor');
  root.hidden = true;
  root.setAttribute('aria-label', t.region);

  const select = el('select');
  select.setAttribute('aria-label', t.selectAria);
  select.addEventListener('change', () => {
    if (!isBusy && select.value) opts.onSelect?.(select.value);
  });

  const controls = [select];
  const makeBtn = (label, cls, onClick) => {
    const btn = el('button', cls, label);
    btn.type = 'button';
    btn.onclick = () => { if (!isBusy) onClick?.(); };
    controls.push(btn);
    return btn;
  };

  const row1 = el('div', 'feast-cottage-editor-row');
  row1.append(
    select,
    makeBtn(t.scaleUp, null, () => opts.onScale?.(1)),
    makeBtn(t.scaleDown, null, () => opts.onScale?.(-1)),
    makeBtn(t.layerUp, null, () => opts.onLayer?.(1)),
    makeBtn(t.layerDown, null, () => opts.onLayer?.(-1)),
  );

  const row2 = el('div', 'feast-cottage-editor-row');
  row2.append(
    makeBtn(t.reset, null, () => opts.onReset?.()),
    makeBtn(t.save, 'feast-btn-primary', () => opts.onSave?.()),
    makeBtn(t.cancel, null, () => opts.onCancel?.()),
  );

  const meta = el('div', 'feast-cottage-editor-meta', cottageEditorMetaText(null, lang));
  root.append(row1, row2, meta);

  const onKeyDown = (event) => {
    if (!isEditing || isBusy || event.metaKey || event.ctrlKey || event.altKey) return;
    if (COTTAGE_EDITOR_IGNORED_TAGS.has(String(event.target?.tagName ?? '').toUpperCase())) return;
    const dir = COTTAGE_EDITOR_ARROWS[event.key];
    if (!dir) return;
    event.preventDefault?.();
    const step = event.shiftKey ? 8 : 1;
    opts.onNudge?.(dir[0] * step, dir[1] * step);
  };

  let windowBound = false;
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('keydown', onKeyDown);
    windowBound = true;
  }

  return {
    element: root,
    sync({ editing = false, items, selectedId, busy = false } = {}) {
      isEditing = Boolean(editing);
      isBusy = Boolean(busy);
      root.hidden = !isEditing;

      const list = Array.isArray(items) ? items : [];
      const optionKey = list.map((it) => `${it.id}:${cottageEditorItemLabel(it, lang)}`).join('|');
      if (optionKey !== lastOptionKey) {
        lastOptionKey = optionKey;
        select.replaceChildren(...list.map((it) => option(cottageEditorItemLabel(it, lang), it.id)));
      }

      const selected = list.find((it) => it.id === selectedId) ?? null;
      select.value = selected ? selected.id : (typeof selectedId === 'string' ? selectedId : '');

      for (const control of controls) control.disabled = isBusy;
      meta.textContent = cottageEditorMetaText(selected, lang);
    },
    dispose() {
      isEditing = false;
      if (windowBound && typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('keydown', onKeyDown);
        windowBound = false;
      }
    },
  };
}

const COTTAGE_ART_SLOTS = [
  { value: 'background', zh: '房间背景', en: 'Room background' },
  { value: 'foreground', zh: '前景覆盖', en: 'Foreground overlay' },
  { value: 'painting', zh: '墙面鲸鱼画', en: 'Wall whale art' },
  { value: 'character', zh: '当前活动立绘', en: 'Current pose sprite' },
];

const cottageIsFocused = (node) => typeof document !== 'undefined' && document.activeElement === node;

function cottageDrawerBtn(label, onClick) {
  const btn = el('button', null, label);
  btn.type = 'button';
  btn.setAttribute('type', 'button');
  btn.addEventListener('click', onClick);
  return btn;
}

function cottageDrawerControl(tag, attrs = {}) {
  const node = el(tag);
  for (const [k, v] of Object.entries(attrs)) { node[k] = v; node.setAttribute(k.toLowerCase(), String(v)); }
  return node;
}

const cottageDrawerRow = (...nodes) => { const r = el('div', 'feast-cottage-drawer-row'); r.append(...nodes); return r; };
const cottageDrawerSec = (title, ...nodes) => { const s = el('div', 'feast-cottage-drawer-section'); s.append(el('p', 'feast-cottage-drawer-title', title), ...nodes); return s; };
const cottageDrawerField = (label, ctrl) => { const f = el('label', 'feast-cottage-field'); if (label) f.appendChild(el('span', null, label)); f.appendChild(ctrl); return f; };

function cottageReadFile(file, mode) {
  if (!file) return Promise.resolve('');
  if (mode === 'text' && typeof file.text === 'function') return file.text();
  if (typeof FileReader !== 'function') return Promise.resolve('');
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(reader.error || new Error('read_failed'));
    if (mode === 'dataUrl') reader.readAsDataURL(file);
    else reader.readAsText(file);
  });
}

const cottageReadFileAsDataUrl = (file) => cottageReadFile(file, 'dataUrl');
const cottageReadFileAsText = (file) => cottageReadFile(file, 'text');

function cottageCountCustomArt(customArt) {
  if (!customArt || typeof customArt !== 'object') return 0;
  let count = 0;
  for (const val of Object.values(customArt)) {
    if ((typeof val === 'string' && val.trim()) || val === true) count += 1;
    else if (val && typeof val === 'object') count += Object.values(val).filter((v) => typeof v === 'string' && v.trim()).length;
  }
  return count;
}

function createCottageDrawer(opts = {}) {
  const en = opts.language === 'en';
  const lang = en ? 'en' : 'zh';
  const t = (zh, enText) => (en ? enText : zh);
  let disposed = false, noteDirty = false, wishDirty = false, lastNote = null, lastWish = null, artCount = 0, activityText = '';

  const root = el('details', 'feast-cottage-drawer');
  root.appendChild(el('summary', null, t('小屋备注、自定义素材与迁移', 'Notes, custom art & migration')));
  const body = el('div', 'feast-cottage-drawer-body');

  const noteInput = cottageDrawerControl('input', { type: 'text', maxLength: 120 });
  const wishInput = cottageDrawerControl('input', { type: 'text', maxLength: 40 });
  noteInput.addEventListener('input', () => { noteDirty = noteInput.value !== (lastNote ?? ''); });
  wishInput.addEventListener('input', () => { wishDirty = wishInput.value !== (lastWish ?? ''); });
  const metaGrid = el('div', 'feast-cottage-meta-grid');
  metaGrid.append(cottageDrawerField(t('房间备注', 'Room note'), noteInput), cottageDrawerField(t('小心愿', 'Little wish'), wishInput));
  const saveMetaBtn = cottageDrawerBtn(t('保存备注与心愿', 'Save note & wish'), () => {
    noteDirty = false;
    wishDirty = false;
    opts.onSaveMeta?.({ note: noteInput.value, wish: wishInput.value });
  });
  const metaSec = cottageDrawerSec(t('备注与小心愿', 'Notes & wishes'), metaGrid, cottageDrawerRow(saveMetaBtn));

  const slotSel = el('select');
  for (const s of COTTAGE_ART_SLOTS) slotSel.appendChild(option(s[lang], s.value));
  slotSel.value = COTTAGE_ART_SLOTS[0].value;
  const artFile = cottageDrawerControl('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif' });
  const clearArtBtn = cottageDrawerBtn(t('恢复默认素材', 'Reset slot to default'), () => opts.onClearArt?.({ slot: slotSel.value }));
  const artHint = el('p', 'feast-cottage-status');
  const renderArtHint = (err = '') => {
    if (err) { artHint.textContent = err; artHint.classList.add('is-bad'); return; }
    artHint.classList.remove('is-bad');
    const pose = slotSel.value === 'character' ? activityText : '';
    artHint.textContent = en
      ? `${artCount} custom art slot${artCount === 1 ? '' : 's'} set${pose ? ` · Current pose: ${pose}` : ''}`
      : `已自定义 ${artCount} 处素材${pose ? ` · 当前活动：${pose}` : ''}`;
  };
  slotSel.addEventListener('change', () => renderArtHint());
  artFile.addEventListener('change', async () => {
    const file = artFile.files?.[0];
    if (!file || artFile.disabled) return;
    const slot = slotSel.value;
    try {
      const dataUrl = await cottageReadFileAsDataUrl(file);
      if (!disposed && dataUrl) opts.onUploadArt?.({ slot, dataUrl });
      else if (!disposed) renderArtHint(t('素材读取失败，请重新选择图片。', 'Could not read that image file.'));
    } catch { if (!disposed) renderArtHint(t('素材读取失败，请重新选择图片。', 'Could not read that image file.')); }
    finally { artFile.value = ''; }
  });
  const artSec = cottageDrawerSec(t('自定义素材', 'Custom art'), cottageDrawerRow(slotSel, artFile, clearArtBtn), artHint);
  renderArtHint();

  const exportBtn = cottageDrawerBtn(t('导出小屋备份', 'Export backup'), () => opts.onExport?.());
  const importFile = cottageDrawerControl('input', { type: 'file', accept: 'application/json,.json' });
  const importArea = cottageDrawerControl('textarea', {
    rows: 3,
    placeholder: t('粘贴「鱼的家」备份 JSON 或旧版大冒险房间导出 JSON', 'Paste cottage backup or legacy fun-world room JSON'),
  });
  const replaceChk = cottageDrawerControl('input', { type: 'checkbox' });
  replaceChk.checked = false;
  const replaceLabel = el('label', 'feast-cottage-check');
  replaceLabel.append(replaceChk, el('span', null, t('覆盖当前未留空的备注与心愿', 'Overwrite existing note & wish')));
  const importStatus = el('p', 'feast-cottage-status');
  const setImportResult = (text, bad = false) => {
    importStatus.textContent = text ? String(text) : '';
    if (bad) importStatus.classList.add('is-bad');
    else importStatus.classList.remove('is-bad');
  };
  importFile.addEventListener('change', async () => {
    const file = importFile.files?.[0];
    if (!file || importFile.disabled) return;
    try {
      const text = await cottageReadFileAsText(file);
      if (!disposed) { importArea.value = text; setImportResult(t('已载入 JSON 文件，点击「导入 / 迁移」继续。', 'JSON file loaded. Click "Import / Migrate" to apply.'), false); }
    } catch { if (!disposed) setImportResult(t('备份文件读取失败，请重试。', 'Could not read that JSON file.'), true); }
    finally { importFile.value = ''; }
  });
  const importBtn = cottageDrawerBtn(t('导入 / 迁移', 'Import / Migrate'), () => {
    const raw = importArea.value.trim();
    if (!raw) { setImportResult(t('请先粘贴或选择备份 JSON 内容。', 'Paste or choose a backup JSON file first.'), true); return; }
    let parsed;
    try {
      parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw 0;
    } catch { setImportResult(t('JSON 格式无效，请检查内容是否完整。', 'Invalid JSON format. Please check the pasted content.'), true); return; }
    setImportResult('', false);
    opts.onImport?.({ data: parsed, replace: Boolean(replaceChk.checked) });
  });
  const migSec = cottageDrawerSec(
    t('备份与旧版迁移', 'Backup & legacy migration'),
    cottageDrawerRow(exportBtn, importFile),
    cottageDrawerField('', importArea),
    cottageDrawerRow(replaceLabel, importBtn),
    importStatus,
  );

  body.append(metaSec, artSec, migSec);
  root.appendChild(body);
  const writeControls = [saveMetaBtn, clearArtBtn, importBtn, artFile, importFile];

  const sync = ({ note, wish, customArt, activityLabel, busy, damaged } = {}) => {
    const nextNote = typeof note === 'string' ? note : '';
    const nextWish = typeof wish === 'string' ? wish : '';
    if (!cottageIsFocused(noteInput) && (!noteDirty || nextNote !== lastNote)) { noteInput.value = nextNote; noteDirty = false; }
    if (!cottageIsFocused(wishInput) && (!wishDirty || nextWish !== lastWish)) { wishInput.value = nextWish; wishDirty = false; }
    lastNote = nextNote;
    lastWish = nextWish;
    artCount = cottageCountCustomArt(customArt);
    activityText = typeof activityLabel === 'string' ? activityLabel : '';
    renderArtHint();
    const writeDisabled = Boolean(busy || damaged);
    for (const ctrl of writeControls) ctrl.disabled = writeDisabled;
    exportBtn.disabled = Boolean(busy);
  };

  return { element: root, sync, setImportResult, dispose: () => { disposed = true; } };
}

const COTTAGE_DEFAULT_BY_ID = Object.freeze(Object.fromEntries(COTTAGE_DEFAULT_ITEMS.map((item) => [item.id, item])));
const COTTAGE_BASE_ASSETS = Object.freeze([
  'room-cutout', 'weather-sunny', 'window-mask',
  ...COTTAGE_DEFAULT_ITEMS.map((item) => `furniture:${item.id}`), 'chibi:idle',
]);
const COTTAGE_QUICK_NAV = Object.freeze([
  ['current', '此刻安排', 'Right now'], ['actual-list', '今日手账', "Today's log"],
  ['timeline', '日程时间线', 'Timeline'], ['controls', '计划与设置', 'Plans & settings'],
]);
const COTTAGE_WIDGET_TEXT = Object.freeze({
  zh: {
    title: '鱼的家', arrange: '布置家具', dark: '深色底板', collapse: '收起', expand: '展开小屋', tapHint: '点点鱼可以陪伴互动，点家具或窗户切换活动',
    tod: { morning: '清晨', day: '白天', dusk: '黄昏', night: '夜晚' },
    src: { interaction: '陪伴中', temp: '临时活动', away: '外出中', schedule: '跟随日程', default: '柔和默认' },
    energy: { 饱满: '精力饱满', 平稳: '状态平稳', 有点累: '有点累', 犯困: '有点犯困' },
    stale: '小屋状态已更新，正在刷新…', savedLayout: '已保存家具布置。', resetLayout: '已恢复默认布置。',
    savedMeta: '已保存备注与小心愿。', savedArt: '已更新自定义素材。', clearedArt: '已恢复该位置默认素材。',
    exported: '已导出小屋备份 JSON。', imported: '已导入小屋数据。', failed: '操作未能完成，请稍后重试。',
    returned: '已恢复跟随日程。', switched: (label) => `已切换为「${label}」。`,
  },
  en: {
    title: "Fish's Cottage", arrange: 'Arrange', dark: 'Dark backdrop', collapse: 'Collapse', expand: 'Expand cottage', tapHint: 'Tap Fish to hang out, or furniture/window to switch',
    tod: { morning: 'Morning', day: 'Day', dusk: 'Dusk', night: 'Night' },
    src: { interaction: 'Together', temp: 'Temporary', away: 'Out', schedule: 'Schedule', default: 'Gentle default' },
    energy: { 饱满: 'Energized', 平稳: 'Steady', 有点累: 'A bit tired', 犯困: 'Sleepy' },
    stale: 'Cottage updated elsewhere, refreshing…', savedLayout: 'Layout saved.', resetLayout: 'Layout reset to default.',
    savedMeta: 'Note & wish saved.', savedArt: 'Custom art updated.', clearedArt: 'Art slot reset to default.',
    exported: 'Cottage backup exported.', imported: 'Cottage backup imported.', failed: 'Action failed, please try again.',
    returned: 'Returned to schedule.', switched: (label) => `Switched to ${label}.`,
  },
});

function cottageSetClass(node, cls, on) { if (on) node.classList.add(cls); else node.classList.remove(cls); }
function cottageEnrichItems(items) {
  return (Array.isArray(items) && items.length ? items : COTTAGE_DEFAULT_ITEMS).map((it) => ({ ...(COTTAGE_DEFAULT_BY_ID[it.id] || {}), ...it }));
}
function cottageBuildCustomArt(art, cache) {
  const src = art && typeof art === 'object' ? art : {};
  const resolve = (ref) => { const s = typeof ref === 'string' ? ref.trim() : ''; return s ? (s.startsWith('data:') ? s : (cache.get(s) || '')) : ''; };
  const out = { background: resolve(src.background), foreground: resolve(src.foreground), painting: resolve(src.painting), characters: {} };
  if (src.characters && typeof src.characters === 'object') {
    for (const [act, ref] of Object.entries(src.characters)) out.characters[act] = resolve(ref);
  }
  for (const [k, v] of cache.entries()) {
    if ((k === 'background' || k === 'foreground' || k === 'painting') && typeof v === 'string' && v.startsWith('data:') && !out[k]) out[k] = v;
  }
  return out;
}
function cottageDownloadJson(data, trackedUrls) {
  if (typeof Blob !== 'function' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function' || typeof document === 'undefined') return false;
  const url = URL.createObjectURL(new Blob([JSON.stringify(data ?? {}, null, 2)], { type: 'application/json' }));
  trackedUrls.add(url);
  const a = document.createElement('a');
  a.href = url; a.download = `fish-cottage-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click?.();
  return true;
}
function cottageDeriveState(cottage, activeInteraction) {
  const raw = cottage?.state || {}, rawEnv = raw.environment || {}, away = Boolean(raw.away);
  const interacting = Boolean(!away && activeInteraction?.active && activeInteraction.activity);
  const activity = interacting ? activeInteraction.activity : (raw.activity || 'idle');
  const match = (cottage?.activities || []).find((a) => a.id === activity);
  const label = away ? (raw.awayActivity || raw.label || activity) : (interacting ? (match?.label || raw.label || activity) : (raw.label || match?.label || activity));
  const spot = away ? (raw.awayPlace || raw.spot || '') : (interacting ? (match?.spot || raw.spot || '') : (raw.spot || match?.spot || ''));
  const source = away ? 'away' : (interacting ? 'interaction' : (raw.source || 'schedule'));
  const environment = interacting ? { ...rawEnv, tvOn: activity === 'watching' || activity === 'gaming', consoleOn: activity === 'gaming', hideTableController: activity === 'gaming' } : rawEnv;
  return { ...raw, activity, label, spot, source, away, environment, expression: raw.expression || {} };
}

function createCottageWidget({ ctx, language = 'zh', collapsed: initialCollapsed = false, onToggleCollapsed, onRefresh, onQuickNav } = {}) {
  const lang = language === 'en' ? 'en' : 'zh', t = COTTAGE_WIDGET_TEXT[lang];
  let disposed = false, busy = false, editing = false, darkBackdrop = false, lastVisible = true;
  let collapsed = Boolean(initialCollapsed);
  let currentCottage = null, effectiveState = cottageDeriveState(null, null), activeInteraction = null;
  let draftItems = [], selectedId = null, hoverText = '', actKey = '', actButtons = [];
  const loadedAssets = new Set(), loadedCustom = new Set(), inFlight = new Set(), customCache = new Map(), objectUrls = new Set();

  const activityLabel = (id) => (currentCottage?.activities || []).find((a) => a.id === id)?.label || id || '';
  const setStatus = (text, bad = false) => { statusEl.textContent = text ? String(text) : ''; cottageSetClass(statusEl, 'is-bad', Boolean(bad && text)); };

  const root = el('section', 'feast-cottage'); root.setAttribute('aria-label', t.title);
  const head = el('div', 'feast-cottage-head'), titleRow = el('div', 'feast-cottage-title-row');
  const actPill = el('span', 'feast-cottage-pill'), srcPill = el('span', 'feast-cottage-pill'), envPill = el('span', 'feast-cottage-pill'), energyPill = el('span', 'feast-cottage-pill');
  titleRow.append(el('h2', 'feast-cottage-title', t.title), actPill, srcPill, envPill, energyPill);
  const actions = el('div', 'feast-cottage-actions'), editBtn = el('button', null, t.arrange), darkBtn = el('button', null, t.dark);
  const collapseBtn = el('button', 'feast-cottage-collapse', collapsed ? t.expand : t.collapse);
  editBtn.type = 'button'; editBtn.setAttribute('aria-pressed', 'false');
  darkBtn.type = 'button'; darkBtn.setAttribute('aria-pressed', 'false');
  collapseBtn.type = 'button'; collapseBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
  actions.append(editBtn, darkBtn, collapseBtn); head.append(titleRow, actions);
  const body = el('div', 'feast-cottage-body');

  const warnEl = el('div', 'feast-cottage-warning'); warnEl.hidden = true;
  const stage = el('div', 'feast-cottage-stage'), canvas = el('canvas', 'feast-cottage-canvas'), fallback = el('div', 'feast-cottage-fallback');
  const bubble = el('div', 'feast-cottage-bubble'), bubbleText = el('p', 'feast-cottage-bubble-text'), bubbleHint = el('p', 'feast-cottage-bubble-hint');
  bubble.append(bubbleText, bubbleHint); stage.append(canvas, fallback, bubble);
  const statusEl = el('p', 'feast-cottage-status'); statusEl.setAttribute('role', 'status'); statusEl.setAttribute('aria-live', 'polite');
  const activityStrip = el('div', 'feast-cottage-activity-strip'), quickbar = el('div', 'feast-cottage-quickbar');
  for (const [key, zhLabel, enLabel] of COTTAGE_QUICK_NAV) {
    const btn = el('button', 'feast-cottage-pill', lang === 'en' ? enLabel : zhLabel);
    btn.type = 'button'; btn.onclick = () => onQuickNav?.(key); quickbar.appendChild(btn);
  }

  const syncEditor = () => editor.sync({ editing, items: cottageEnrichItems(draftItems.length ? draftItems : currentCottage?.layout?.items), selectedId, busy });
  const renderBubble = () => {
    bubbleText.textContent = effectiveState.expression?.bubble || '';
    const sched = [effectiveState.scheduleRange, effectiveState.scheduleActivity].filter(Boolean).join(' · ');
    bubbleHint.textContent = hoverText || sched || t.tapHint;
  };
  const renderControls = () => {
    editBtn.setAttribute('aria-pressed', editing ? 'true' : 'false');
    editBtn.disabled = Boolean(busy || (!editing && currentCottage?.damaged));
    darkBtn.setAttribute('aria-pressed', darkBackdrop ? 'true' : 'false');
    cottageSetClass(stage, 'is-dark-backdrop', darkBackdrop);
    cottageSetClass(canvas, 'is-clickable', !editing); cottageSetClass(canvas, 'is-editing', editing);
    for (const { id, btn } of actButtons) {
      const pressed = !effectiveState.away && effectiveState.activity === id;
      btn.setAttribute('aria-pressed', pressed ? 'true' : 'false'); cottageSetClass(btn, 'is-active', pressed);
      btn.disabled = Boolean(effectiveState.away || busy || editing);
    }
    syncEditor();
    if (currentCottage) {
      if (!companion.isActive()) companion.sync({ activity: effectiveState.activity, away: effectiveState.away, source: currentCottage.state?.source, energy: effectiveState.expression?.energy, isBusy: busy });
      drawer.sync({ note: currentCottage.note, wish: currentCottage.wish, customArt: currentCottage.customArt, activityLabel: effectiveState.label, busy, damaged: currentCottage.damaged });
    }
  };

  async function runAction(method, payload, onSuccess, onFail) {
    if (disposed || busy || typeof ctx?.invoke !== 'function') return;
    busy = true; renderControls();
    try {
      const res = await ctx.invoke(method, payload === undefined ? [] : [payload]);
      if (disposed) return;
      if (res?.code === 'STALE_COTTAGE') { setStatus(res.message || t.stale, true); onFail?.(res, res.message || t.stale); onRefresh?.(); return; }
      if (!res?.ok) { const msg = res?.message || res?.error || t.failed; setStatus(msg, true); onFail?.(res, msg); return; }
      onSuccess?.(res);
    } catch (err) {
      if (!disposed) { const msg = err?.message || t.failed; setStatus(msg, true); onFail?.(null, msg); }
    } finally { busy = false; if (!disposed) renderControls(); }
  }
  const switchTempActivity = (activity) => runAction('cottageTempActivity', { activity, revision: currentCottage?.revision }, () => {
    if (companion.isActive()) companion.end();
    setStatus(t.switched(activityLabel(activity))); onRefresh?.();
  });

  const renderer = createCottageRenderer(canvas, {
    onClickFish: () => { if (!editing && currentCottage && !effectiveState.away) companion.join(effectiveState.activity); },
    onClickFurniture: (item) => { if (!editing && !busy && item?.action && currentCottage && !effectiveState.away) switchTempActivity(item.action); },
    onClickWindow: () => { if (!editing && !busy && currentCottage && !effectiveState.away) switchTempActivity('looking_outside'); },
    onSelectItem: (id) => { selectedId = id || null; syncEditor(); },
    onLayoutDraftChange: (items) => { if (Array.isArray(items)) draftItems = items; syncEditor(); },
    onHoverChange: (info) => { hoverText = typeof info === 'string' ? info : (info?.hint || info?.text || ''); renderBubble(); },
  });
  canvas.hidden = !renderer.supported; fallback.hidden = Boolean(renderer.supported);

  const editStep = (fn) => { fn?.(); const next = renderer.getDraftLayout?.(); if (Array.isArray(next)) draftItems = next; syncEditor(); };
  const exitEdit = (msg) => { editing = false; selectedId = null; renderer.setEditing(false); if (msg) setStatus(msg); onRefresh?.(); };
  const editor = createCottageEditor({
    language: lang,
    onSelect: (id) => { selectedId = id; renderer.selectItem?.(id); syncEditor(); },
    onNudge: (dx, dy) => editStep(() => renderer.nudgeSelected?.(dx, dy)),
    onScale: (dir) => editStep(() => renderer.scaleSelected?.(dir)),
    onLayer: (dir) => editStep(() => renderer.moveLayerSelected?.(dir)),
    onReset: () => runAction('cottageSaveLayout', { reset: true, revision: currentCottage?.revision }, () => exitEdit(t.resetLayout)),
    onSave: () => runAction('cottageSaveLayout', { items: renderer.getDraftLayout?.() || draftItems, revision: currentCottage?.revision }, () => exitEdit(t.savedLayout)),
    onCancel: () => { editing = false; selectedId = null; renderer.setEditing(false); renderControls(); },
  });
  const companion = createCottageCompanion({
    language: lang, activityLabel,
    onInteractionChange: (info) => { activeInteraction = info?.active ? info : null; if (currentCottage && !disposed) { renderAll(false); loadAssets(lastVisible); } },
    onFollowSchedule: () => runAction('cottageTempActivity', { followSchedule: true, revision: currentCottage?.revision }, () => { setStatus(t.returned); onRefresh?.(); }),
  });
  const drawer = createCottageDrawer({
    language: lang,
    onSaveMeta: ({ note, wish }) => runAction('cottageUpdateMeta', { note, wish, revision: currentCottage?.revision }, () => { setStatus(t.savedMeta); onRefresh?.(); }),
    onUploadArt: ({ slot, dataUrl }) => runAction('cottageCustomArt', { slot, ...(slot === 'character' ? { activity: effectiveState.activity || 'idle' } : {}), dataUrl, revision: currentCottage?.revision }, () => { loadedCustom.clear(); customCache.clear(); setStatus(t.savedArt); onRefresh?.(); }),
    onClearArt: ({ slot }) => runAction('cottageCustomArt', { slot, ...(slot === 'character' ? { activity: effectiveState.activity || 'idle' } : {}), clear: true, revision: currentCottage?.revision }, () => { loadedCustom.clear(); customCache.clear(); setStatus(t.clearedArt); onRefresh?.(); }),
    onExport: () => runAction('cottageExport', undefined, (res) => { cottageDownloadJson(res.bundle, objectUrls); setStatus(t.exported); drawer.setImportResult(t.exported, false); }),
    onImport: ({ data, replace }) => runAction('cottageImport', { data, replace, revision: currentCottage?.revision }, (res) => {
      loadedCustom.clear(); customCache.clear();
      const extra = res.unbundledArtRefs?.length ? (lang === 'en' ? ` (${res.unbundledArtRefs.length} unbundled art refs skipped)` : `（已略过 ${res.unbundledArtRefs.length} 项未打包素材引用）`) : '';
      const msg = `${res.message || t.imported}${extra}`; setStatus(msg); drawer.setImportResult(msg, false); onRefresh?.();
    }, (_res, msg) => drawer.setImportResult(msg || t.failed, true)),
  });

  editBtn.onclick = () => {
    if (busy || (!editing && currentCottage?.damaged)) return;
    editing = !editing;
    if (editing) { draftItems = renderer.setEditing(true) || currentCottage?.layout?.items || COTTAGE_DEFAULT_ITEMS; selectedId = draftItems[0]?.id ?? 'tv-cabinet'; renderer.selectItem?.(selectedId); }
    else { selectedId = null; renderer.setEditing(false); }
    renderControls();
  };
  const applyCollapsed = (next, notify = false) => {
    collapsed = Boolean(next);
    if (collapsed && editing) {
      editing = false; selectedId = null; draftItems = [];
      renderer.setEditing(false);
    }
    body.hidden = collapsed;
    cottageSetClass(root, 'is-collapsed', collapsed);
    collapseBtn.textContent = collapsed ? t.expand : t.collapse;
    collapseBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    editBtn.hidden = collapsed;
    darkBtn.hidden = collapsed;
    const activeVisible = Boolean(lastVisible && !collapsed && currentCottage?.enabled === true);
    renderer.setVisible?.(activeVisible);
    if (activeVisible) { renderer.redraw?.(); loadAssets(true); }
    if (notify) onToggleCollapsed?.(collapsed);
  };
  collapseBtn.onclick = () => { applyCollapsed(!collapsed, true); renderControls(); };
  darkBtn.onclick = () => { darkBackdrop = !darkBackdrop; renderControls(); };
  body.append(warnEl, stage, statusEl, editor.element, companion.element, activityStrip, quickbar, drawer.element);
  root.append(head, body);
  applyCollapsed(collapsed, false);

  function loadAssets(visible) {
    if (disposed || !visible || collapsed || !currentCottage?.enabled || typeof ctx?.invoke !== 'function') return;
    const desiredIds = effectiveState.away || !effectiveState.activity ? COTTAGE_BASE_ASSETS : [...COTTAGE_BASE_ASSETS, `chibi:${effectiveState.activity}`];
    const needIds = [...new Set(desiredIds)].filter((id) => !loadedAssets.has(id) && !inFlight.has(`a:${id}`));
    const art = currentCottage.customArt || {};
    const rawRefs = [art.background, art.foreground, art.painting, art.characters?.[effectiveState.activity], art.characters?.idle];
    const needRefs = [...new Set(rawRefs.filter((r) => typeof r === 'string' && r.trim() && !r.trim().startsWith('data:')).map((r) => r.trim()))].filter((r) => !loadedCustom.has(r) && !inFlight.has(`c:${r}`));
    if (!needIds.length && !needRefs.length) return;
    for (const id of needIds) inFlight.add(`a:${id}`);
    for (const ref of needRefs) inFlight.add(`c:${ref}`);
    ctx.invoke('cottageAssets', [{ ids: needIds, customRefs: needRefs }]).then((res) => {
      for (const id of needIds) inFlight.delete(`a:${id}`);
      for (const ref of needRefs) inFlight.delete(`c:${ref}`);
      if (disposed || !res?.ok) return;
      for (const id of needIds) loadedAssets.add(id);
      for (const ref of needRefs) loadedCustom.add(ref);
      if (res.custom && typeof res.custom === 'object') for (const [k, v] of Object.entries(res.custom)) customCache.set(k, v);
      renderer.setAssets(res.assets || {}, cottageBuildCustomArt(currentCottage?.customArt, customCache));
    }).catch(() => { for (const id of needIds) inFlight.delete(`a:${id}`); for (const ref of needRefs) inFlight.delete(`c:${ref}`); });
  }

  function renderAll(syncCompanion = true) {
    effectiveState = cottageDeriveState(currentCottage, activeInteraction);
    const env = effectiveState.environment || {}, expr = effectiveState.expression || {};
    actPill.textContent = [effectiveState.label, effectiveState.spot].filter(Boolean).join(' · '); actPill.hidden = !actPill.textContent;
    const rem = effectiveState.source === 'temp' && Number(effectiveState.tempRemainingMin) > 0 ? ` · ${Math.round(effectiveState.tempRemainingMin)}m` : '';
    srcPill.textContent = `${t.src[effectiveState.source] || effectiveState.source || ''}${rem}`; srcPill.hidden = !srcPill.textContent;
    envPill.textContent = [t.tod[env.timeOfDay] || env.timeOfDay, env.weatherText].filter(Boolean).join(' · '); envPill.hidden = !envPill.textContent;
    energyPill.textContent = t.energy[expr.energy] || expr.energy || t.energy['平稳'];
    warnEl.hidden = !currentCottage.damaged; warnEl.textContent = currentCottage.warning || '';
    cottageSetClass(stage, 'is-night', env.timeOfDay === 'night'); cottageSetClass(stage, 'is-dusk', env.timeOfDay === 'dusk');
    fallback.textContent = [effectiveState.label, effectiveState.spot, expr.bubble].filter(Boolean).join(' · ');
    renderBubble();
    const acts = Array.isArray(currentCottage.activities) ? currentCottage.activities : [];
    const nextKey = acts.map((a) => `${a.id}:${a.label}`).join('|');
    if (nextKey !== actKey) {
      actKey = nextKey;
      actButtons = acts.map((a) => { const btn = el('button', null, a.label || a.id); btn.type = 'button'; btn.onclick = () => switchTempActivity(a.id); return { id: a.id, btn }; });
      activityStrip.replaceChildren(...actButtons.map((entry) => entry.btn));
    }
    if (syncCompanion) companion.sync({ activity: effectiveState.activity, away: effectiveState.away, source: currentCottage.state?.source, energy: expr.energy, isBusy: busy });
    renderer.update({ activity: effectiveState.activity, away: effectiveState.away, environment: env, expression: expr, layout: currentCottage.layout, motion: currentCottage.motion !== false, language: lang, customArt: cottageBuildCustomArt(currentCottage.customArt, customCache) });
    renderControls();
  }

  return {
    element: root,
    sync(todayData, { visible = true } = {}) {
      if (disposed) return;
      lastVisible = Boolean(visible); currentCottage = todayData?.cottage || null;
      if (!currentCottage || currentCottage.enabled === false) { root.hidden = true; renderer.setVisible?.(false); return; }
      root.hidden = false;
      if (currentCottage.damaged && editing) { editing = false; selectedId = null; renderer.setEditing(false); }
      renderAll(true); applyCollapsed(collapsed, false);
    },
    isEditing: () => editing,
    isCollapsed: () => collapsed,
    setCollapsed(next) { applyCollapsed(next, false); renderControls(); },
    dispose() {
      disposed = true; editing = false;
      renderer.dispose?.(); editor.dispose?.(); drawer.dispose?.();
      if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') for (const url of objectUrls) URL.revokeObjectURL(url);
      objectUrls.clear();
    },
  };
}

const todayPanel = {
  async mount(ctx) {
    const t = tableFor(ctx.language);
    const root = ctx.root;
    root.classList.add('feast');
    const style = el('style');
    style.textContent = INSIGHT_CSS + CSS + VISUAL_CSS + COTTAGE_CSS;
    root.appendChild(style);

    const navHost = el('div', 'feast-date-navigation'); root.appendChild(navHost);
    const viewStatus = el('div', 'feast-feedback feast-view-status'); viewStatus.tabIndex = -1; viewStatus.setAttribute('role','status'); viewStatus.setAttribute('aria-live','polite'); root.appendChild(viewStatus);
    const cottageHost = el('div', 'feast-cottage-host'); cottageHost.hidden = true; root.appendChild(cottageHost);
    let cottageWidget = null;
    let wrap = el('div', 'feast-today-content'); root.appendChild(wrap);
    wrap.appendChild(el('div','feast-empty',t.loading));
    const memory = await viewMemory(ctx, 'today');
    const browse = memory.browse || {};
    const session = memory.drafts;
    let disposed = false; const alive = () => !disposed && !ctx.signal?.aborted;
    let requestSequence = 0, reviewSequence = 0, calendarSequence = 0;
    let currentReview = null, latestDate = memory.context.date || '', pendingDayData = null;
    let calendarOpen = false, calendarData = null, calendarLoading = false, calendarError = '';
    let lastNavigationSignature='';
    let calendarMonth = validViewDate((browse.month || '') + '-01') ? browse.month : '';
    let staging = false;
    let viewPainted = false;
    const changeDrafts = session.changeDrafts instanceof Map ? session.changeDrafts : new Map(); session.changeDrafts = changeDrafts;
    const positions = browse.positions && typeof browse.positions === 'object' ? {...browse.positions} : {};
    let changeInputDate = '';
    let actionNotice = '', actionBad = false, actionReadPending = false, refreshing = false, actionUncertain = false;
    function notify(text, bad = false) {
      actionNotice = text || ''; actionBad = bad; actionUncertain = false;
      if (alive()) setViewStatus(actionNotice, bad);
    }
    function unconfirmed(err) {
      actionUncertain=true;actionReadPending=true;actionBad=true;actionNotice=t.uiActionUncertain+' '+t.failed(err?.message ?? err);
      setViewStatus(actionNotice,true,()=>refresh());lockActions();
    }
    function lockActions() {
      for (const button of wrap.querySelectorAll('button')) {
        if (!button.classList.contains('feast-timeline-toggle')) button.disabled = true;
      }
    }
    function mark(node, key) { node.setAttribute('data-ux-island',key); return node; }
    function island(container,key) { return [...container.querySelectorAll('[data-ux-island]')].find((node)=>node.getAttribute('data-ux-island')===key) || null; }
    function syncAtmosphere(node) {
      const phase = data?.rhythm?.phase;
      const weather = typeof data?.weather?.kind === 'string' ? data.weather.kind.trim() : '';
      if (['dawn', 'morning', 'noon', 'afternoon', 'evening', 'night', 'lateNight'].includes(phase)) node.setAttribute('data-phase', phase);
      else node.removeAttribute('data-phase');
      if (weather) node.setAttribute('data-weather', weather);
      else node.removeAttribute('data-weather');
    }

    /** 面板数据（list 的整份回执）。 */
    let data = null;
    /** 正在看哪一天；null = 就用服务端给的今天。 */
    let viewing = browse.mode === 'history' && validViewDate(browse.date) ? browse.date : null;
    /** 「请她写明天」正在等回执，按钮别连点。 */
    let asking = false;
    /** 改主意表单里有没有没提交的草稿：有就说明人正在打字，别重画。 */
    let draftNode = null;
    const hasDraft = () => {
      const changeDraft = changeInputs && [changeInputs.startIn, changeInputs.endIn, changeInputs.actIn, changeInputs.categoryIn]
        .some((node) => node.value || node === document.activeElement);
      const threadInput = wrap.querySelector('input.feast-activity');
      return Boolean(changeDraft || threadDraft || presetPreview || (threadInput && threadInput === document.activeElement) || cottageWidget?.isEditing?.());
    };

    /** 改主意表单的三个输入框，点时间线时往里填。 */
    let changeInputs = null;
    let threadDraft = typeof session.threadDraft === 'string' ? session.threadDraft : '';
    let operating = false;
    let todayTimelineOpen = browse.timelineOpen === true;
    let tomorrowTimelineOpen = browse.tomorrowOpen === true;
    let controlsOpen = browse.controlsOpen === true;
    let pastOpen = browse.pastOpen === true;
    let cottageCollapsed = browse.cottageCollapsed === true;
    let presetPreview = null;
    let presetMessage = '';
    let presetBad = false;
    let presetId = ['quiet','daily','lively'].includes(browse.presetId) ? browse.presetId : 'daily';
    const downloadUrls = new Set();
    const dateLabel = (v) => v?.sourceDate ?? v?.date ?? '';

    const sourceLabel = (s) => (s === 'coo' ? t.daySourceCoo
      : s === 'template' ? t.daySourceTemplate
        : s === 'pending' ? t.daySourcePending
          : s === 'manual' ? t.daySourceManual : '');
    // 睡觉判据跟服务端对齐：/睡/ 认不出「回笼觉」「打盹」。

    /** 'HH:MM' → 当天第几分钟；坏值给 null（时间线不该因为一行脏数据整页不画）。 */
    function minuteOf(hm) {
      const m = /^\s*(\d{1,2})\s*[:：]\s*(\d{2})\s*$/.exec(String(hm ?? ''));
      if (!m) return null;
      const h = Number(m[1]);
      const mi = Number(m[2]);
      if (mi > 59 || h > 24 || (h === 24 && mi !== 0)) return null;
      return h * 60 + mi;
    }
    /** 服务端给的 nowMinute 只对「今天」有意义；看往期时不能高亮。 */
    const isToday = () => (viewing ?? data?.date) === data?.date;

    function daylightRibbon(day, now) {
      const host = mark(el('div', 'feast-daylight-host'), 'daylight');
      const segments = [];
      for (const item of Array.isArray(day?.items) ? day.items : []) {
        const start = minuteOf(item?.start), end = minuteOf(item?.end);
        if (start === null || end === null || end <= start) continue;
        const segment = el('span', 'feast-daylight-segment');
        const category = [item.category, item.displayCategory].find((value) => ['sleep', 'work', 'commute', 'meal', 'personal'].includes(value));
        if (category) segment.setAttribute('data-category', category);
        segment.style.left = `${start / 1440 * 100}%`;
        segment.style.width = `${(end - start) / 1440 * 100}%`;
        segment.title = `${item.start}–${item.end} ${typeof item.activity === 'string' ? item.activity : ''}`.trim();
        segments.push(segment);
      }
      if (!segments.length) return host;
      const ribbon = el('div', 'feast-daylight');
      ribbon.setAttribute('role', 'group');
      ribbon.setAttribute('aria-label', t.daylightRibbon);
      const labels = el('div', 'feast-daylight-labels');
      labels.append(el('span', null, '00:00'), el('span', null, '12:00'), el('span', null, '24:00'));
      ribbon.appendChild(labels);
      const track = el('div', 'feast-daylight-track');
      track.append(...segments);
      if (isToday() && !viewing && Number.isFinite(now) && now >= 0 && now < 1440) {
        const cursor = el('span', 'feast-daylight-now');
        const time = `${String(Math.floor(now / 60)).padStart(2, '0')}:${String(Math.floor(now % 60)).padStart(2, '0')}`;
        cursor.style.left = `${now / 1440 * 100}%`;
        cursor.setAttribute('role', 'img');
        cursor.setAttribute('aria-label', `${t.dayNow} · ${time}`);
        cursor.title = `${t.dayNow} · ${time}`;
        track.appendChild(cursor);
      }
      ribbon.appendChild(track);
      host.appendChild(ribbon);
      return host;
    }

    function currentBadge(item, minute) {
      const category = item?.category || item?.displayCategory;
      const hasTime = Number.isFinite(minute) && minute >= 0 && minute < 1440;
      if (!hasTime && !['sleep', 'meal'].includes(category)) return null;
      const kind = category === 'sleep' ? 'moon' : category === 'meal' ? 'cup'
        : minute < 360 || minute >= 1080 ? 'moon' : minute < 660 ? 'sun' : 'cup';
      const badge = svgNode('svg', { class: 'feast-current-badge', viewBox: '0 0 24 24', role: 'img', 'aria-label': t.currentBadge[kind], 'data-kind': kind });
      const title = svgNode('title');
      title.textContent = t.currentBadge[kind];
      badge.appendChild(title);
      const paths = {
        moon: 'M19 15.5A8 8 0 0 1 8.5 5 8 8 0 1 0 19 15.5Z',
        sun: 'M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5',
        cup: 'M5 9h12v5a6 6 0 0 1-12 0ZM17 10h2a2.5 2.5 0 0 1 0 5h-2M4 21h14M9 3v3M13 2v3',
      };
      badge.appendChild(svgNode('path', { d: paths[kind] }));
      return badge;
    }

    /**
     * 一天的时间线。now 给了就高亮落在 now 上的那一段、并把过去的压暗。
     *
     * `meals` 给了就在对应的段上标出饭点（服务端手上本来就有档位，以前只在顶上写一句话）；
     * `clickable` 为真时点一行会把起止和活动名填进「临时改主意」——以前那儿得手抄时间。
     */
    function timeline(day, now = null, opts = {}) {
      const list = el('div', 'feast-tl');
      const meals = opts.meals ?? [];
      const eatenMin = new Set((opts.eatenAt ?? []).map((at) => {
        // 吃过的那一刻落在哪一档：取档位里最近的、且在她吃之后的。
        const d = new Date(at);
        return d.getHours() * 60 + d.getMinutes();
      }));
      for (const it of day?.items ?? []) {
        const row = el('div', 'feast-tl-row');row.setAttribute('data-start',it.start);row.setAttribute('data-end',it.end);
        const category = ['sleep', 'work', 'commute', 'meal', 'personal'].includes(it.displayCategory) ? it.displayCategory : '';
        if (category) row.setAttribute('data-category', category);
        const dot = el('span', 'feast-tl-dot');
        dot.setAttribute('aria-hidden', 'true');
        row.appendChild(dot);
        row.appendChild(el('span', 'feast-tl-t', `${it.start}–${it.end}`));
        const mid = el('div', 'feast-tl-n');
        const where = it.scene || it.location;
        const activity = el('div', 'feast-tl-a');
        activity.appendChild(document.createTextNode(withPlace(it.activity, where, ctx.language)));
        mid.appendChild(activity);
        // 精简：一行活动名 +（有的话）一行她写的细节；穿着只在她真写了时并进这一行。
        const bits = [];
        if (it.detail) bits.push(it.detail);
        if (it.outfit) bits.push(`${t.outfitLabel} ${it.outfit}`);
        if (bits.length) mid.appendChild(el('div', 'feast-tl-d', bits.join(ctx.language === 'en' ? '; ' : '；')));
        row.appendChild(mid);

        // 饭点标记：这一段时间里落进了哪一档，就在行尾挂一个小标。
        const s0 = minuteOf(it.start);
        const e0 = minuteOf(it.end);
        if (s0 !== null && e0 !== null) {
          for (const hm of meals) {
            const m = minuteOf(hm);
            if (m === null || m < s0 || m >= e0) continue;
            const did = eatenMin.has(m) || eatenMin.has(m + 1) || eatenMin.has(m - 1)
              || eatenMin.has(m + 2) || eatenMin.has(m - 2);
            row.appendChild(el('span', `feast-meal${did ? ' is-done' : ''}`,
              `${did ? '✓ ' : ''}${t.dayMeal} ${hm}`));
          }
        }

        if (now !== null) {
          const s = minuteOf(it.start);
          const e = minuteOf(it.end);
          if (s !== null && e !== null) {
            if (s <= now && now < e) row.classList.add('is-now');
            else if (e <= now) row.classList.add('is-past');
          }
        }
        if (opts.clickable && it.start && it.end) {
          row.classList.add('is-click');
          row.title = t.dayClickHint;
          row.tabIndex = 0;
          row.setAttribute('role', 'button');
          row.setAttribute('aria-label', `${t.dayChange}: ${it.start}–${it.end} ${it.activity ?? ''}`);
          row.onclick = () => fillChange(it);
          row.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); fillChange(it); }
          });
        }
        list.appendChild(row);
      }
      return list;
    }

    /** 点时间线某一段：把起止和活动名填进「临时改主意」，并滚过去。 */
    function fillChange(it) {
      if (!changeInputs) return;
      const { startIn, endIn, actIn } = changeInputs;
      startIn.value = String(it.start ?? '');
      endIn.value = String(it.end ?? '');
      actIn.value = String(it.activity ?? '');
      if (changeInputs.categoryIn) changeInputs.categoryIn.value = String(it.category ?? '');
      draftNode = actIn;
      draftNode.value = actIn.value; // 有草稿就别让走表重画把人打断
      notify(t.dayChangePicked(it.start, it.end, it.activity));
      controlsOpen = true; const controls = wrap.querySelector('.feast-management'); if (controls) controls.open = true;
      const box = changeInputs.box;
      if (box?.scrollIntoView) {
        try { box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch { /* 老宿主没有就算了 */ }
      }
      try { actIn.focus(); } catch { /* 同上 */ }
    }

    /** 一天的头：日期、日型、她写的标题与心情、来源。 */
    function dayHead(day, label) {
      const head = el('div', 'feast-day');
      if (label) head.appendChild(el('h3', 'feast-block-t', label));
      head.appendChild(el('span', 'feast-dim', day?.dayType?.name ?? ''));
      if (day?.title) head.appendChild(el('span', null, `——${day.title}`));
      if (day?.mood) head.appendChild(el('span', 'feast-dim', t.todayMood(day.mood)));
      const src = sourceLabel(day?.source);
      if (src) head.appendChild(el('span', 'feast-flag', src));
      if (day?.changes?.length) head.appendChild(el('span', 'feast-flag', t.dayChanges(day.changes.length)));
      return head;
    }

    /** Persistent work-policy switch plus the existing, date-scoped preview/undo controls. */
    let workPreview = null;
    let workPreviewDate = null;
    let workDailyOpen = browse.workDailyOpen === true;
    async function setWork(on, button, revision = null) {
      if(operating || actionReadPending)return;
      button.disabled = true; operating = true;lockActions();
      try {
        const r = await ctx.invoke('work', [{ date: data.date, work: on, ...(revision ? { revision } : {}) }]);
        if (r?.ok === false) { notify(r.message ?? t.sayNo, true); workPreview = null; workPreviewDate = null; }
        else { workPreview = null; workPreviewDate = null; notify(r?.message ?? t.sayOk); await refresh({saved:true}); }
      } catch (err) { workPreview = null; workPreviewDate = null; unconfirmed(err); }
      finally { operating = false; render(); }
    }
    async function previewWork(button) {
      if (workPreview) return;
      button.disabled = true; operating = true;
      try {
        const r = await ctx.invoke('work', [{ date: data.date, work: false, action: 'preview' }]);
        if (r?.ok === false) throw new Error(r.message ?? t.sayNo);
        workPreview = r; workPreviewDate = data.date;
      } catch (err) { notify(t.failed(err?.message ?? err), true); }
      finally { operating = false; render(); }
    }
    async function setWorkScheduling(enabled, button) {
      if (operating || actionReadPending || data.workSchedulingError || typeof data.workSchedulingEnabled !== 'boolean') return;
      button.disabled = true; operating = true;
      try {
        const r = await ctx.invoke('workPolicy', [{ enabled }]);
        if (r?.ok === false) notify(r.message ?? t.sayNo, true);
        else notify(r?.message ?? t.sayOk);
        await refresh({saved:!actionBad});
      } catch (err) {
        unconfirmed(err);
        await refresh({saved:false});
      } finally { operating = false; render(); }
    }

    function workSection() {
      if (!data?.enabled) return el('div');
      const box = mark(el('div', 'feast-block'),'work');
      box.appendChild(el('h2', 'feast-block-t', t.workTitle));

      const scheduleError = Boolean(data.workSchedulingError) || typeof data.workSchedulingEnabled !== 'boolean';
      const policyRow = el('div', 'feast-act');
      const onBtn = el('button', data.workSchedulingEnabled === true ? 'feast-btn-primary' : null, t.workOn);
      const offBtn = el('button', data.workSchedulingEnabled === false ? 'feast-btn-primary' : null, t.workOff);
      onBtn.disabled = operating || scheduleError || data.workSchedulingEnabled === true;
      offBtn.disabled = operating || scheduleError || data.workSchedulingEnabled === false;
      onBtn.onclick = () => void setWorkScheduling(true, onBtn);
      offBtn.onclick = () => void setWorkScheduling(false, offBtn);
      policyRow.appendChild(onBtn); policyRow.appendChild(offBtn);
      box.appendChild(policyRow);
      const statusText = scheduleError ? t.workPolicyError
        : data.workSchedulingEnabled ? t.workPolicyEnabled : t.workPolicyDisabled;
      box.appendChild(el('div', scheduleError ? 'feast-note is-bad' : 'feast-note', statusText));
      box.appendChild(el('div', 'feast-note', t.workPolicyHint));

      const daily = el('details', 'feast-work-daily');
      daily.open = Boolean(workDailyOpen || workPreview);
      daily.addEventListener('toggle', () => { if(staging||!root.contains(daily))return;workDailyOpen=daily.open;rememberView(); });
      const dailySummary = el('summary', null, t.workDailyTitle);
      daily.appendChild(dailySummary);
      if (!scheduleError && data.workSchedulingEnabled === false && data.retainedWork?.today) {
        const notice = el('div', 'feast-act feast-work-retained');
        notice.appendChild(el('span', null, t.todayWorkRetained));
        const adjust = el('button', null, t.todayWorkAdjust);
        adjust.onclick = () => {
          daily.open = workDailyOpen = true;
          dailySummary.focus();
        };
        notice.appendChild(adjust);
        box.appendChild(notice);
      }
      const day = data.today;
      const ready = Boolean(day?.items?.length) && day.source !== 'pending';
      if (!ready) {
        daily.appendChild(el('div', 'feast-empty', t.workNone));
      } else {
        const row = el('div', 'feast-act');
        const todayOn = el('button', data.work ? 'feast-btn-primary' : null, t.workTodayOn);
        const todayOff = el('button', !data.work ? 'feast-btn-primary' : null, t.workTodayOff);
        todayOn.disabled = operating || scheduleError || data.workSchedulingEnabled === false || data.work === true;
        todayOff.disabled = operating || scheduleError || (data.work === false && !data.workConflicts?.length);
        todayOn.onclick = () => void setWork(true, todayOn);
        todayOff.onclick = () => void previewWork(todayOff);
        row.appendChild(todayOn); row.appendChild(todayOff);
        daily.appendChild(row);
        daily.appendChild(el('div', 'feast-note', t.workHint));
        if (data.workConflicts?.length) daily.appendChild(el('div', 'feast-note', t.workConflictNote(data.workConflicts.length)));
        if (data.workUndoAvailable) {
          const undo = el('button', 'feast-btn', t.workUndo);
          undo.disabled = operating || data.workSchedulingEnabled === false || scheduleError;
          undo.onclick = async () => {
            undo.disabled = true;
            try {
              const r = await ctx.invoke('work', [{ date: data.date, action: 'undo' }]);
              notify(r?.message ?? t.sayOk, r?.ok === false);
              await refresh({saved:!actionBad});
            } catch (err) { notify(t.failed(err?.message ?? err), true); undo.disabled = false; }
          };
          daily.appendChild(undo);
        }
      }

      if (workPreview) {
        const panel = el('div', 'feast-work-preview');
        panel.appendChild(el('b', null, t.workPreviewTitle));
        const compare = el('div', 'feast-work-compare');
        const affected = workPreview.affected ?? [];
        const personalAfter = affected.map((item) => ({ ...item, activity: t.personalActivity, location: t.homeLabel, scene: '' }));
        for (const [label, items, showLocation] of [[t.workBefore, affected, true], [t.workAfter, personalAfter, false]]) {
          const side = el('div', 'feast-work-side'); side.appendChild(el('b', null, label));
          const ul = el('ul');
          if (!items.length) ul.appendChild(el('li', null, t.workNoChanges));
          for (const item of items) ul.appendChild(el('li', null, `${item.start}–${item.end} ${item.activity ?? ''}${showLocation && item.location ? `（${item.location}）` : ''}${!showLocation ? `（${t.homeLabel}）` : ''}`));
          side.appendChild(ul); compare.appendChild(side);
        }
        panel.appendChild(compare);
        const actions = el('div', 'feast-work-actions');
        const cancel = el('button', null, t.workPreviewCancel); cancel.onclick = () => { workPreview = null; workPreviewDate = null; render(); };
        const confirm = el('button', 'feast-btn-primary', t.workPreviewConfirm);
        confirm.disabled = operating;
        confirm.onclick = () => {
          if (!workPreview?.revision) { workPreview = null; notify(t.workPreviewStale, true); render(); return; }
          void setWork(false, confirm, workPreview.revision);
        };
        actions.appendChild(cancel); actions.appendChild(confirm); panel.appendChild(actions); daily.appendChild(panel);
      }
      box.appendChild(daily);

      // Meal times are informational and remain visible outside the collapsed day-only editor.
      const slots = data.mealSlots ?? [];
      if (slots.length) {
        const line = el('div', 'feast-day');
        line.appendChild(el('span', 'feast-flag', data.mealSlotsByHer ? t.mealByHer : t.mealByConfig));
        line.appendChild(el('span', 'feast-dim',
          data.mealSlotsByHer ? t.mealHerSlots(slots.join('、')) : t.mealDefaultSlots(slots.join('、'))));
        box.appendChild(line);
      }
      return box;
    }

    function nowStrip() {
      const box = el('div', 'feast-strip');
      box.appendChild(el('b', null, t.dayNow));
      const it = data?.nowItem;
      if (!data?.enabled) {
        box.appendChild(el('span', 'feast-dim', t.dayOff));
        return box;
      }
      if (!it) {
        box.appendChild(el('span', 'feast-dim', t.dayNothingNow));
      } else if (data?.nowKind === 'asleep') {
        box.appendChild(el('span', null, t.daySleeping));
        box.appendChild(el('span', 'feast-dim', `${it.start}–${it.end}`));
      } else {
        const where = it.scene || it.location;
        box.appendChild(el('span', null, `${it.activity}${where ? `（${where}）` : ''}`));
        box.appendChild(el('span', 'feast-dim', `${it.start}–${it.end}`));
      }
      if (data?.nowHm) box.appendChild(el('span', 'feast-left', t.dayNowAt(data.nowHm)));
      return box;
    }

    /** 一句话的空日程说明，别让面板只剩一片白。 */
    function emptyDay(text) {
      const list = el('div', 'feast-list');
      list.appendChild(el('div', 'feast-empty', text));
      return list;
    }

    function daySection(label, day, now, opts = {}) {
      const box = el('div');
      box.appendChild(dayHead(day, label));
      box.appendChild(day?.items?.length ? timeline(day, now, opts) : emptyDay(t.dayNoDay));
      return box;
    }

    /** 临时改主意的表单：起止时间 + 做什么。点时间线会自动填进来。 */
    function changeForm(date) {
      const box = el('div', 'feast-block');
      box.appendChild(el('h2', 'feast-block-t', t.dayChange));
      const form = el('div', 'feast-form');
      const startIn = el('input', 'feast-time');
      startIn.placeholder = '20:00'; startIn.setAttribute('aria-label', t.todayStartLabel);
      startIn.value = '';
      const endIn = el('input', 'feast-time');
      endIn.placeholder = '21:30'; endIn.setAttribute('aria-label', t.todayEndLabel);
      endIn.value = '';
      const actIn = el('input', 'feast-activity');
      actIn.placeholder = t.dayChangePh; actIn.setAttribute('aria-label', t.todayActivityLabel);
      actIn.value = '';
      const categoryIn = el('select');
      categoryIn.setAttribute('aria-label', t.todayCategoryLabel);
      categoryIn.addEventListener('change', () => { draftNode = categoryIn; });
      categoryIn.appendChild(option(t.todayCategoryAuto, ''));
      for (const key of ['sleep', 'work', 'commute', 'meal', 'personal']) categoryIn.appendChild(option(t.todayCategory[key], key));
      categoryIn.value = '';
      actIn.addEventListener('input', () => { draftNode = actIn; });
      startIn.addEventListener('input', () => { draftNode = startIn; });
      endIn.addEventListener('input', () => { draftNode = endIn; });
      draftNode = actIn;
      changeInputs = { box, startIn, endIn, actIn, categoryIn }; changeInputDate = date;
      const go = el('button', 'feast-btn-primary', t.dayChangeGo);
      form.appendChild(startIn);
      form.appendChild(el('span', 'feast-dim', '–'));
      form.appendChild(endIn);
      form.appendChild(actIn);
      form.appendChild(categoryIn);
      form.appendChild(go);
      box.appendChild(form);
      box.appendChild(el('div', 'feast-note', t.dayChangeHint));

      go.onclick = async () => {
        const start = String(startIn.value ?? '').trim();
        const end = String(endIn.value ?? '').trim();
        const activity = String(actIn.value ?? '').trim();
        if (operating || actionReadPending) return;
        operating = true; go.disabled = true;
        try {
          const r = await ctx.invoke('adjust', [{ date, start, end, activity, category: categoryIn.value }]);
          if (r?.ok) {
            notify(r.message ?? t.sayOk);
            await refresh({saved:!actionBad});
          } else {
            notify(r?.message ?? t.sayNo, true);
            go.disabled = false;
          }
        } catch (err) {
          unconfirmed(err);
          go.disabled = false;
        } finally { operating = false; if (alive()) { render(); } }
      };
      return box;
    }

    /** 她自己的时间：今天记了几件、下一档几点、她刚做了什么。 */
    function freeSection() {
      const f = data?.free;
      if (!f) return null;
      const manualAvailable = f.manualAvailable ?? f.enabled;
      const box = el('div', 'feast-block');
      box.appendChild(el('h2', 'feast-block-t', t.freeTitle));

      const head = el('div', 'feast-day');
      if (!f.enabled) {
        head.appendChild(el('span', 'feast-dim', t.freeOff));
      } else if (f.skipped) {
        head.appendChild(el('span', 'feast-dim', t.freeSkipped));
      } else {
        head.appendChild(el('b', null, t.freeDone(f.done.length)));
        if (f.next) head.appendChild(el('span', 'feast-left', f.next === '没排档' || !f.slots.length ? t.freeNone : t.freeNext(f.next)));
      }
      box.appendChild(head);

      if (f.done.length) {
        const list = el('div', 'feast-list');
        for (const d of f.done) {
          const row = el('div', 'feast-item');
          // 时刻只写本地 HH:MM：服务端给的是毫秒，面板自己截。
          const when = new Date(d.at);
          const hh = String(when.getHours()).padStart(2, '0');
          const mm = String(when.getMinutes()).padStart(2, '0');
          row.appendChild(el('span', 'feast-item-t', `${hh}:${mm}`));
          row.appendChild(el('span', 'feast-item-n', `${d.activity}${d.note ? `——${d.note}` : ''}`));
          list.appendChild(row);
        }
        box.appendChild(list);
      } else if (f.enabled && !f.skipped) {
        box.appendChild(el('div', 'feast-empty', t.freeNotYet));
      }

      // 到点了、但日程说她被占着所以没叫的那几档。不写出来，面板上就只剩「今天没有了」，
      // 用户以为功能坏了（0.7.1 就是这样，实测她一天 13 段里 11 段都被判成"不算"）。
      // 0.8.0：忙时叫不叫由「忙着的时候也叫」决定，所以这栏现在是唯一会出现的沉默。
      if (f.skippedSlots?.length) {
        const list = el('div', 'feast-list');
        for (const s of f.skippedSlots) {
          const row = el('div', 'feast-item');
          row.appendChild(el('span', 'feast-item-t', s.slot));
          row.appendChild(el('span', 'feast-item-n', t.freeSkippedSlot(s.doing)));
          list.appendChild(row);
        }
        box.appendChild(list);
        if (!f.busyCall) box.appendChild(el('div', 'feast-note', t.freeSkippedHint));
      }
      // 面板上替她开口：0.7.1 只有一个「今天不叫了」是工具，主人点不到。
      if (manualAvailable || (f.enabled && !f.skipped)) {
        const acts = el('div', 'feast-act');
        if (manualAvailable) {
          const start = el('button', null, t.freeStart);
          start.onclick = async () => {
            if(operating || actionReadPending)return;operating=true;lockActions();
            start.disabled = true;
            try {
              const r = await ctx.invoke('freeStart', []);
              if (r?.ok) notify(r.message ?? t.freeStartDone);
              else notify(r?.message ?? t.sayNo, true);
            } catch (err) {
              unconfirmed(err);
            } finally {
              operating=false;start.disabled = false;
              await refresh({saved:!actionBad});
            }
          };
          acts.appendChild(start);
        }
        if (f.enabled && !f.skipped) {
          const skip = el('button', null, t.freeSkipToday);
          skip.onclick = async () => {
            if(operating || actionReadPending)return;operating=true;lockActions();
            skip.disabled = true;
            try {
              const r = await ctx.invoke('freeSkip', []);
              if (r?.ok) notify(r.message ?? t.freeSkipDone);
              else notify(r?.message ?? t.sayNo, true);
            } catch (err) {
              unconfirmed(err);
            } finally {
              operating=false;await refresh({saved:!actionBad});
            }
          };
          acts.appendChild(skip);
        }
        box.appendChild(acts);
      }

      box.appendChild(el('div', 'feast-note', t.freeHint));
      return box;
    }

    function storageSection() {
      const issues = data?.storageIssues ?? [];
      if (!issues.length) return null;
      const box = el('div', 'feast-block');
      box.appendChild(el('h2', 'feast-block-t', t.todayStorage));
      for (const issue of issues) {
        const row = el('div', 'feast-item');
        row.appendChild(el('span', 'feast-item-n', `${issue.label}: ${issue.message}`));
        const reload = el('button', null, t.todayReload);
        reload.disabled = operating;
        reload.onclick = () => void recovery(issue, 'reload');
        row.appendChild(reload);
        if (issue.backupAvailable) {
          const restore = el('button', null, t.todayRestore);
          restore.disabled = operating;
          restore.onclick = () => { if (window.confirm(t.todayRestoreConfirm(issue.label))) void recovery(issue, 'restore'); };
          row.appendChild(restore);
        }
        box.appendChild(row);
      }
      return box;
    }

    async function recovery(issue, action) {
      if (operating || actionReadPending) return;
      operating = true;
      try {
        const r = await ctx.invoke('recovery', [{ key: issue.key, action }]);
        operating = false;
        if (r?.ok === false) notify(r.message ?? t.sayNo, true);
        else {notify(r?.message ?? t.uiActionDone);await refresh({saved:true});}
      } catch (err) { unconfirmed(err); }
      finally { operating = false;if(alive())render(); }
    }

    function threadsSection() {
      const items = data?.threads?.items ?? [];
      const box = mark(el('div', 'feast-block'), 'threads');
      box.appendChild(el('h2', 'feast-block-t', t.todayThreadTitle));
      const list = mark(el('div', 'feast-list'), 'thread-list');
      let previousDate = '';
      for (const thread of items) {
        if (thread.status !== 'active' && thread.status !== 'done' && thread.status !== 'dropped') continue;
        const row = el('div', 'feast-item');
        const date = dateLabel(thread);
        if (date && date !== previousDate) { list.appendChild(el('h3', 'feast-thread-day', date)); previousDate = date; }
        row.appendChild(el('span', 'feast-item-n', thread.text));
        const context = `${dateLabel(thread)} · ${thread.source === 'coo' ? t.todayThreadCoo : t.todayThreadOwner} · ${thread.text}${thread.sourceActivity ? ` · ${thread.sourceActivity}` : ''}`;
        row.setAttribute('aria-label', context);row.title = context;
        if (thread.status === 'active') {
          const done = el('button', null, t.todayThreadDone);
          done.setAttribute('aria-label', `${t.todayThreadDone}: ${thread.text}`);
          done.disabled = operating || actionReadPending;
          done.onclick = () => void threadAction({ id: thread.id, status: 'done' });
          const drop = el('button', null, t.todayThreadDrop);
          drop.setAttribute('aria-label', `${t.todayThreadDrop}: ${thread.text}`);
          drop.disabled = operating || actionReadPending;
          drop.onclick = () => void threadAction({ id: thread.id, status: 'dropped' });
          row.appendChild(done); row.appendChild(drop);
        } else row.appendChild(el('span', 'feast-flag', thread.status === 'done' ? t.todayThreadDoneLabel : t.todayThreadDropLabel));
        list.appendChild(row);
      }
      box.appendChild(list);
      const form = el('div', 'feast-form feast-thread-form');
      const input = el('input', 'feast-activity');
      input.placeholder = t.todayThreadPh; input.setAttribute('aria-label', t.todayThreadPh);
      input.maxLength = 120;
      input.value = threadDraft;
      input.oninput = () => { threadDraft = String(input.value ?? ''); draftNode = input; };
      draftNode = input;
      const add = el('button', 'feast-btn-primary', t.todayThreadAdd);
      add.disabled = operating;
      add.onclick = () => { const text = threadDraft.trim(); if (text) void threadAction({ text }); };
      form.appendChild(input); form.appendChild(add); box.appendChild(form);
      return box;
    }

    async function threadAction(payload) {
      if (operating || actionReadPending) return;
      operating = true; lockActions();
      try {
        const r = await ctx.invoke('thread', [payload]);
        operating = false;
        if (r?.ok === false) notify(r.message ?? t.sayNo, true);
        else { notify(r?.message ?? t.uiActionDone); if (Object.hasOwn(payload, 'text')) threadDraft = ''; await refresh({saved:true}); }
      } catch (err) { unconfirmed(err); }
      finally { operating = false; if (alive()) render(); }
    }

    function pastSection() {
      const box = el('div');
      box.appendChild(el('h2', 'feast-combo-h', t.dayPast));
      const days = (data?.recent ?? []).filter((d) => d.date < data?.date);
      if (!days.length) {
        box.appendChild(el('div', 'feast-empty', t.dayNoPast));
        return box;
      }
      const list = el('div', 'feast-list');
      for (const d of days) {
        const row = el('div', 'feast-item is-click');
        const [, mo, dd] = String(d.date ?? '').split('-');
        row.appendChild(el('span', 'feast-item-t', mo && dd ? `${Number(mo)}/${Number(dd)}` : d.date));
        row.appendChild(el('span', 'feast-item-n',
          `${d.dayType || ''}${d.title ? ` · ${d.title}` : ''}`));
        const src = sourceLabel(d.source);
        if (src) row.appendChild(el('span', 'feast-flag', src));
        row.appendChild(el('span', 'feast-item-t', t.dayCount(d.count ?? 0)));
        row.tabIndex = 0; row.setAttribute('role', 'button');
        row.onclick = async () => { await openDay(d.date); };
        row.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); void openDay(d.date); } });
        list.appendChild(row);
      }
      box.appendChild(list);
      return box;
    }

    function validViewDate(value) {
      if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||value.startsWith('0000-'))return false;
      const time=Date.parse(value+'T12:00:00Z');return Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===value;
    }
    function shiftDate(value, amount) { const date=new Date(value+'T12:00:00Z'); date.setUTCDate(date.getUTCDate()+amount); return date.toISOString().slice(0,10); }
    function shiftMonth(value, amount) { const date=new Date(value+'-01T12:00:00Z'); date.setUTCMonth(date.getUTCMonth()+amount); return date.toISOString().slice(0,7); }
    function viewKey(){return viewing||'today';}
    function stashCurrent() {
      if(staging||!viewPainted)return;
      if(data)positions[viewKey()]=viewScrollTop(root,wrap);
      if(changeInputs&&changeInputDate)changeDrafts.set(changeInputDate,{start:changeInputs.startIn.value,end:changeInputs.endIn.value,activity:changeInputs.actIn.value,category:changeInputs.categoryIn.value});
      session.threadDraft=threadDraft;
    }
    function rememberView() {
      if(staging||!alive()||!viewPainted)return;
      stashCurrent();
      const safePositions={};for(const [key,value]of Object.entries(positions).slice(-14))if((key==='today'||validViewDate(key))&&Number.isFinite(Number(value)))safePositions[key]=Math.max(0,Math.min(1e7,Number(value)));
      memory.saveBrowse({mode:viewing?'history':'today',date:viewing||'today',month:calendarMonth,positions:safePositions,timelineOpen:todayTimelineOpen,tomorrowOpen:tomorrowTimelineOpen,controlsOpen,pastOpen,workDailyOpen,presetId,cottageCollapsed});
    }
    function setViewStatus(message='',bad=false,retry=null) {
      if(!alive())return;
      viewStatus.className='feast-feedback feast-view-status'+(bad?' is-bad':'');
      viewStatus.setAttribute('role',bad?'alert':'status');viewStatus.setAttribute('aria-live',bad?'assertive':'polite');viewStatus.replaceChildren();
      if(message)viewStatus.appendChild(document.createTextNode(message));
      if(retry){const button=el('button',null,t.uiRetry);button.onclick=async()=>{if(button.disabled||refreshing)return;button.disabled=true;try{await retry();}finally{if(alive())button.disabled=false;}};viewStatus.appendChild(button);}
    }
    function renderDateNavigation() {
      if(!alive()||staging)return;
      const selected=viewing||data?.date||latestDate;if(!validViewDate(selected))return;
      const signature=JSON.stringify([selected,latestDate,Boolean(pendingDayData),calendarOpen,calendarMonth,calendarLoading,calendarError,calendarData]);
      if(signature===lastNavigationSignature)return;lastNavigationSignature=signature;
      const active=document.activeElement;const focused=navHost.contains(active)?{date:active.getAttribute?.('data-date'),label:active.getAttribute?.('aria-label')}:null;
      const restoreFocus=()=>{if(!focused)return;const buttons=[...navHost.querySelectorAll('button')];const target=buttons.find(button=>!button.disabled&&(focused.date?button.getAttribute('data-date')===focused.date:button.getAttribute('aria-label')===focused.label))||buttons.find(button=>button.getAttribute('aria-label')===t.uiOpenCalendar);target?.focus();};
      navHost.replaceChildren();
      const bar=el('div','feast-datebar');
      const prev=el('button',null,'‹');prev.setAttribute('aria-label',t.uiPreviousDay);prev.disabled=selected==='0001-01-01';prev.onclick=()=>void openDay(shiftDate(selected,-1));
      const label=el('button','feast-date-current',new Intl.DateTimeFormat(ctx.language==='en'?'en':'zh-CN',{month:'long',day:'numeric',weekday:'short',timeZone:'UTC'}).format(new Date(selected+'T12:00:00Z')));
      label.setAttribute('aria-label',t.uiOpenCalendar);label.setAttribute('aria-expanded',String(calendarOpen));label.title=selected;
      label.onclick=()=>{calendarOpen=!calendarOpen;if(calendarOpen){if(!calendarMonth)calendarMonth=selected.slice(0,7);void loadMonth(calendarMonth);}else{calendarSequence++;calendarLoading=false;renderDateNavigation();}rememberView();};
      const next=el('button',null,'›');next.setAttribute('aria-label',t.uiNextDay);next.disabled=selected>=latestDate;next.onclick=()=>void openDay(shiftDate(selected,1));
      const today=el('button',null,t.uiReturnToday);today.disabled=!viewing&&selected===latestDate&&!pendingDayData;today.onclick=()=>void openDay(latestDate);
      bar.appendChild(prev);bar.appendChild(label);bar.appendChild(next);bar.appendChild(today);navHost.appendChild(bar);
      if(!calendarOpen){restoreFocus();return;}
      const calendar=el('div','feast-calendar');
      const head=el('div','feast-calendar-head');
      const pm=el('button',null,'‹');pm.setAttribute('aria-label',t.uiPreviousMonth);pm.disabled=calendarMonth==='0001-01';pm.onclick=()=>void loadMonth(shiftMonth(calendarMonth,-1));
      const nm=el('button',null,'›');nm.setAttribute('aria-label',t.uiNextMonth);nm.disabled=calendarMonth>=latestDate.slice(0,7);nm.onclick=()=>void loadMonth(shiftMonth(calendarMonth,1));
      head.appendChild(pm);head.appendChild(el('b',null,calendarMonth));head.appendChild(nm);calendar.appendChild(head);
      if(calendarLoading)calendar.appendChild(el('div','feast-note',t.uiCalendarLoading));
      const grid=el('div','feast-calendar-grid');grid.setAttribute('role','group');grid.setAttribute('aria-label',calendarMonth);
      for(let i=0;i<7;i++){const date=new Date('2026-11-'+String(16+i)+'T12:00:00Z');grid.appendChild(el('span',null,new Intl.DateTimeFormat(ctx.language==='en'?'en':'zh-CN',{weekday:'short',timeZone:'UTC'}).format(date)));}
      const first=new Date(calendarMonth+'-01T12:00:00Z');for(let i=0;i<(first.getUTCDay()+6)%7;i++){const gap=el('span');gap.setAttribute('aria-hidden','true');grid.appendChild(gap);}
      const end=new Date(first);end.setUTCMonth(end.getUTCMonth()+1);end.setUTCDate(0);
      const markers=new Map(calendarData?.month===calendarMonth?(calendarData.days||[]).map(day=>[day.date,day]):[]);
      for(let i=1;i<=end.getUTCDate();i++){
        const date=calendarMonth+'-'+String(i).padStart(2,'0');const marker=markers.get(date);const future=date>latestDate;
        const day=el('button');day.setAttribute('data-date',date);day.setAttribute('aria-pressed',String(date===selected));day.disabled=future;
        const labels=[date];if(marker?.hasActual===true)labels.push(t.uiHasActual);
        const unknown=!future&&marker?.hasActual===null;if(unknown)labels.push(t.uiUnknownRecords);else if(marker&&marker.hasActual===false)labels.push(t.uiNoAvailableRecords);
        day.setAttribute('aria-label',labels.join(' · '));day.title=labels.join(' · ');day.appendChild(el('span',null,String(i)));
        day.appendChild(el('span','feast-calendar-marks',(marker?.hasActual===true?'● ':'')+(unknown?'?':'')));
        day.onclick=()=>{calendarOpen=false;calendarSequence++;void openDay(date);};
        day.addEventListener('keydown',(event)=>{const amount={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[event.key];if(!amount)return;event.preventDefault();const destination=shiftDate(date,amount);const button=[...grid.querySelectorAll('button')].find(item=>item.getAttribute('data-date')===destination&&!item.disabled);button?.focus();});
        grid.appendChild(day);
      }
      calendar.appendChild(grid);calendar.appendChild(el('div','feast-note',t.uiCalendarLegend));
      if(calendarError){const issue=el('div','feast-note is-bad',calendarError);issue.setAttribute('role','alert');const retry=el('button',null,t.uiRetry);retry.onclick=()=>void loadMonth(calendarMonth);issue.appendChild(retry);calendar.appendChild(issue);}
      navHost.appendChild(calendar);restoreFocus();
    }
    async function loadMonth(month) {
      if(!alive()||!/^\d{4}-\d{2}$/.test(month))return false;
      const sequence=++calendarSequence;calendarMonth=month;calendarLoading=true;calendarError='';renderDateNavigation();rememberView();
      try{const result=await ctx.invoke('calendar',[month]);if(!alive()||sequence!==calendarSequence||!calendarOpen)return false;if(!result?.ok||result.month!==month)throw Error(result?.message||t.uiCalendarFailed);calendarData=result;latestDate=result.today||latestDate;return true;}
      catch(err){if(alive()&&sequence===calendarSequence)calendarError=t.uiCalendarFailed;return false;}
      finally{if(alive()&&sequence===calendarSequence){calendarLoading=false;renderDateNavigation();}}
    }
    async function openDay(date,{saved=false}={}) {
      if(!alive()||!validViewDate(date)||date>latestDate)return false;
      stashCurrent();rememberView();const targetPosition=Number(positions[date===latestDate?'today':date])||0;const sequence=++reviewSequence;requestSequence++;calendarSequence++;calendarOpen=false;
      setViewStatus(t.uiReviewLoading(date));
      try{
        if(date===latestDate){
          const next=await ctx.invoke('list',[]);if(!alive()||sequence!==reviewSequence)return false;
          data=next;latestDate=next.date;pendingDayData=null;viewing=null;currentReview=null;
        }else{
          const review=await ctx.invoke('review',[date]);if(!alive()||sequence!==reviewSequence)return false;
          if(!review?.ok||review.date!==date)throw Error(review?.message||t.uiRefreshFailed);
          currentReview=review;viewing=date;
        }
        calendarMonth=date.slice(0,7);workPreview=null;workPreviewDate=null;presetPreview=null;
        render();setViewScrollTop(root,wrap,targetPosition);setViewStatus();rememberView();return true;
      }catch(err){if(alive()&&sequence===reviewSequence){setViewStatus(saved?t.uiSavedRefreshFailed:t.uiRefreshFailed,true,()=>openDay(date));renderDateNavigation();}return false;}
    }
    function paintHistory() {
      root.insertBefore(navHost, viewStatus);
      wrap.replaceChildren();changeInputs=null;changeInputDate='';
      const seen=el('div','feast-seen');seen.appendChild(el('h2','feast-today-title',t.uiReviewTitle(viewing)));
      if(!currentReview){seen.appendChild(el('div','feast-empty',t.uiNothingSelected));wrap.appendChild(seen);return;}
      const plan=el('details');plan.open=browse.historyPlanOpen===true;plan.appendChild(el('summary',null,t.uiHistoryPlan));plan.appendChild(daySection(viewing,currentReview.day,null));seen.appendChild(plan);
      for(const issue of currentReview.issues||[])seen.appendChild(el('div','feast-note is-bad',issue.message));
      const actual=el('div','feast-today-actual');actual.appendChild(el('h2','feast-block-t',t.uiHistoryActual));actual.appendChild(actualSection(viewing,currentReview.actual||[]));seen.appendChild(actual);wrap.appendChild(seen);
    }

    function feedback(text = '', bad = false) {
      const node = el('div', 'feast-feedback' + (bad ? ' is-bad' : ''), text);
      node.setAttribute('role', 'status'); node.setAttribute('aria-live', 'polite');
      return node;
    }

    /** 实际记录：只列已经发生的事，不提供勾选、标题或纪念卡。 */
    function actualSection(date, actual) {
      const box = mark(el('div', 'feast-journal'), 'actual-list');
      const list = Array.isArray(actual) ? actual : [];
      if (!list.length) { box.appendChild(el('div', 'feast-empty', t.actualEmpty)); return box; }
      const stream = el('div', 'feast-actual-stream');
      for (const entries of groupMealEntries(list)) {
        const entry = entries[0];
        const row = el('div', 'feast-actual-row');
        row.appendChild(el('span', 'feast-item-t', entry.hm || ''));
        row.appendChild(el('span', 'feast-category', entry.kind === 'meal' ? t.todayActualMeal : t.todayActualActivity));
        row.appendChild(entries.length > 1 ? mealGroupContent(entries, t)
          : el('span', 'feast-item-n', (entry.text || '') + (entry.note ? ' · ' + entry.note : '')));
        stream.appendChild(row);
      }
      box.appendChild(stream);
      box.appendChild(el('div', 'feast-note', t.actualCoverage));
      return box;
    }

    function presetSection() {
      const box = mark(el('div', 'feast-block'),'preset');
      box.appendChild(el('h2', 'feast-block-t', t.presetTitle));
      box.appendChild(el('div', 'feast-note', t.presetHint));
      const choose = el('select'); choose.setAttribute('aria-label', t.presetTitle);
      for (const [id, label] of [['quiet', t.presetQuiet], ['daily', t.presetDaily], ['lively', t.presetLively]]) choose.appendChild(option(label, id));
      choose.value = presetId;
      choose.onchange = () => { presetId = choose.value; presetPreview = null; presetMessage = ''; render(); };
      const row = el('div', 'feast-form'); row.appendChild(choose);
      const preview = el('button', null, t.presetPreview); preview.disabled = operating;
      preview.onclick = async () => {
        if (operating || actionReadPending) return;
        operating = true; preview.disabled = true; preview.textContent = t.previewing;
        try {
          const result = await ctx.invoke('style', [{ action: 'preview', preset: presetId }]);
          if (result?.ok === false) throw new Error(result.message || t.sayNo);
          presetPreview = result; presetMessage = ''; presetBad = false;
        } catch (err) { presetMessage = t.failed(err?.message ?? err); presetBad = true; }
        finally { operating = false; render(); }
      };
      row.appendChild(preview); box.appendChild(row);
      const description = data.lifePresets?.find((item) => item.id === presetId)?.labels?.[ctx.language === 'en' ? 'en' : 'zh']?.description;
      if (description) box.appendChild(el('div', 'feast-note', description));
      if (data.canApplyLifePreset === false) box.appendChild(el('div', 'feast-note', t.presetUnavailable));
      if (presetPreview) {
        const panel = el('div', 'feast-preset-preview');
        const valueText = (value) => value === true ? t.presetOn : value === false ? t.presetOff : value === '' || value == null ? t.presetEmpty : String(value);
        for (const change of presetPreview.changes ?? []) panel.appendChild(el('div', 'feast-note', (t.presetFields[change.key] || change.key) + ': ' + t.presetCurrent + ' ' + valueText(change.from) + ' → ' + t.presetAfter + ' ' + valueText(change.to)));
        if (!presetPreview.changes?.length) panel.appendChild(el('div', 'feast-note', t.presetNoChanges));
        const apply = el('button', 'feast-btn-primary feast-preset-apply', t.presetApply);
        apply.disabled = operating || !presetPreview.canApply || !presetPreview.changes?.length;
        const message = feedback(presetMessage, presetBad);
        apply.onclick = async () => {
          if (operating || actionReadPending || apply.disabled) return;
          operating = true; let applied=false; apply.disabled = true; apply.textContent = t.saving; message.textContent = t.saving;
          try {
            const result = await ctx.invoke('style', [{ action: 'apply', preset: presetPreview.id, revision: presetPreview.revision }]);
            if (result?.ok === false) { if (result.stale) presetPreview = null; throw new Error(result.message || t.sayNo); }
            applied=true;const names={quiet:t.presetQuiet,daily:t.presetDaily,lively:t.presetLively};presetMessage=t.uiPresetSaved(names[presetPreview.id]||presetPreview.id);presetPreview=null;presetBad=false;
          } catch (err) { presetMessage = t.failed(err?.message ?? err); presetBad = true; }
          finally { operating=false;if(alive()){message.textContent=presetMessage;apply.disabled=false;apply.textContent=t.presetApply;await refresh({saved:applied});} }
        };
        const cancel = el('button', null, t.presetCancel); cancel.disabled = operating;
        cancel.onclick = () => { presetPreview = null; presetMessage = ''; render(); };
        panel.appendChild(apply); panel.appendChild(cancel); panel.appendChild(message); box.appendChild(panel);
      } else box.appendChild(feedback(presetMessage, presetBad));
      return box;
    }

    function reminderSection() {
      const block = el('div', 'feast-reminders');
      const { meal, free } = data.reminders ?? {};
      const states = {
        off: t.reminderOff, unavailable: t.reminderUnavailable, unconfigured: t.reminderUnconfigured,
        finished: t.reminderFinished, busy: t.reminderBusy, asleep: t.reminderAsleep, checkIn: t.reminderCheckIn,
        due: t.reminderDue, catchUp: t.reminderCatchUp, retry: t.reminderRetry, waiting: t.reminderWaiting,
      };
      for (const [label, reminder, paused] of [[t.reminderMeal, meal, t.reminderMealPaused], [t.reminderFree, free, t.reminderFreePaused]]) {
        if (!reminder) continue;
        let detail = states[reminder.status];
        if (reminder.status === 'paused') detail = paused;
        if (reminder === meal && ['scheduled', 'due', 'catchUp', 'retry', 'waiting'].includes(reminder.status)) {
          const source = meal.source === 'her' ? t.reminderHer : t.reminderConfig;
          detail = detail ? `${detail} · ${source}` : source;
        }
        const row = el('div', 'feast-note');
        const slot = reminder.slot === '补' ? t.reminderCatchUpSlot : reminder.slot;
        row.appendChild(el('b', null, slot ? `${label} ${slot}` : label));
        if (detail) row.appendChild(document.createTextNode(` · ${detail}`));
        block.appendChild(row);
      }
      if (free?.lastSkipped) {
        const { slot, doing } = free.lastSkipped;
        block.appendChild(el('div', 'feast-note', t.reminderFreeSkipped(slot, doing)));
      }
      return block;
    }

    function paintFull() {
      const scrollTop = viewScrollTop(root,wrap);
      if (!staging) root.insertBefore(navHost, viewStatus);
      if (workPreview && workPreviewDate !== data?.date) workPreview = null;
      const savedChange = changeInputs && changeInputDate===data?.date ? {
        start: changeInputs.startIn.value, end: changeInputs.endIn.value, activity: changeInputs.actIn.value, category: changeInputs.categoryIn.value,
      } : changeDrafts.get(data?.date) || null;
      draftNode = null;
      changeInputs = null;
      wrap.replaceChildren();

      if (!data) return;

      const storageHost=mark(el('div'),'storage');const storage=storageSection();if(storage)storageHost.appendChild(storage);wrap.appendChild(storageHost);
      if (!data.enabled) {
        wrap.appendChild(el('div', 'feast-empty', t.dayOff));
        wrap.appendChild(actualSection(data.date, data.actual ?? []));
        wrap.appendChild(pastSection());
        return;
      }

      // 首页先呈现生活摘要。计划与实际记录明确分开，绝不把安排写成已发生。
      const home = el('div', 'feast-stats feast-today-home');
      const todayTop = mark(el('div', 'feast-today-top'),'header');
      const topDay = data.today ?? {};
      todayTop.setAttribute('aria-label', data.date ?? '');
      if (topDay.dayType?.name) todayTop.appendChild(el('span', 'feast-flag', topDay.dayType.name));
      if (topDay.mood) todayTop.appendChild(el('span', 'feast-today-mood', t.todayMood(topDay.mood)));
      if (topDay.title) todayTop.appendChild(el('h2', 'feast-today-title', topDay.title));
      const todayReady = topDay.source !== 'pending' && Boolean(topDay.items?.length);
      const workLabel = data.storageIssues?.some((issue) => issue.key === 'today') ? t.todayWorkReadError
        : !todayReady ? t.todayWorkUnknown
        : data.work ? t.todayWorking : t.todayNotWorking;
      todayTop.appendChild(el('span', `feast-work-pill${todayReady && data.work ? ' is-on' : ''}`, workLabel));
      const weatherText = typeof data.weather?.text === 'string' ? data.weather.text.trim() : '';
      if (weatherText) todayTop.appendChild(el('span', 'feast-weather-pill', weatherText));
      if (!data.workSchedulingError && data.workSchedulingEnabled === false && data.retainedWork?.today) {
        todayTop.appendChild(el('span', 'feast-note', t.todayWorkRetained));
      }
      if(ctx.language==='en')todayTop.appendChild(el('p','feast-note',t.uiContentLanguage));
      const identity = el('div', 'feast-today-identity');
      syncAtmosphere(identity);
      if (!staging) identity.appendChild(navHost);
      identity.appendChild(todayTop);
      identity.appendChild(mark(rhythmStrip(data.rhythm, ctx.language), 'rhythm'));
      if (!data.workSchedulingError && typeof data.workSchedulingEnabled === 'boolean') {
        const workSwitch = el('button', null, data.workSchedulingEnabled ? t.workOff : t.workOn);
        workSwitch.setAttribute('aria-pressed', String(data.workSchedulingEnabled));
        workSwitch.onclick = () => void setWorkScheduling(!data.workSchedulingEnabled, workSwitch);
        todayTop.appendChild(workSwitch);
      }
      home.appendChild(identity);
      const work = workSection();
      work.classList.add('feast-today-status');
      // 工作规则和编辑器放在下方的管理折叠区，先展示她的一天。
      const planCard = mark(el('div', 'feast-stat feast-current-plan'),'current');
      syncAtmosphere(planCard);
      const currentHeading = el('div', 'feast-current-heading');
      currentHeading.appendChild(el('h2', 'feast-block-t', t.todayPlanTitle));
      planCard.appendChild(currentHeading);
      planCard.appendChild(el('div', 'feast-note', t.todayPlanDisclaimer));
      const nowMinute = Number.isFinite(data.nowMinute) ? data.nowMinute : minuteOf(data.nowHm);
      const now = data.nowItem ?? (data.today?.items ?? []).find((item) => {
        const start = minuteOf(item.start); const end = minuteOf(item.end);
        return start !== null && end !== null && nowMinute !== null && start <= nowMinute && nowMinute < end;
      });
      const badge = currentBadge(now, nowMinute);
      if (badge) currentHeading.appendChild(badge);
      const current = el('div', 'feast-stat-v');
      current.appendChild(document.createTextNode(now ? `${now.start}–${now.end} ${now.activity ?? ''}` : t.dayNothingNow));
      if (data.nowHm) current.appendChild(document.createTextNode(` · ${t.dayNowAt(data.nowHm)}`));
      planCard.appendChild(current);
      if (now?.location || now?.scene) current.appendChild(document.createTextNode(withPlace('', now.scene || now.location, ctx.language)));
      const labels = el('div', 'feast-current-labels');
      for (const [key, label, value] of [
        ['outfit', t.outfitLabel, now?.outfit],
        ['category', t.todayCategoryLabel, typeof now?.category === 'string' ? t.todayCategory[now.category] || now.category : ''],
      ]) {
        if (typeof value !== 'string' || !value.trim()) continue;
        const tag = el('span', 'feast-current-label', `${label} · ${value.trim()}`);
        tag.setAttribute('data-current-label', key);
        labels.appendChild(tag);
      }
      if (labels.children.length) planCard.appendChild(labels);
      const timelineCard = el('section', 'feast-timeline-card');
      timelineCard.setAttribute('data-today-island', 'timeline');
      timelineCard.appendChild(daylightRibbon(data.today, nowMinute));
      timelineCard.appendChild(planCard);
      home.appendChild(timelineCard);
      const tomorrow = mark(el('div', 'feast-stat feast-tomorrow-preview'),'tomorrow');
      tomorrow.appendChild(el('h2', 'feast-combo-h', t.dayTomorrow));
      const tomorrowMeta = el('div', 'feast-tomorrow-state');
      const tomorrowSource = sourceLabel(data.tomorrow?.source);
      tomorrowMeta.appendChild(el('span', 'feast-flag', tomorrowSource || t.todaySourceMissing));
      if (data.tomorrow?.generatedAt && ['pending', 'coo', 'template', 'manual'].includes(data.tomorrow.source)) {
        const at = Number(data.tomorrow.generatedAt);
        const formatted = Number.isFinite(at) ? new Intl.DateTimeFormat(ctx.language === 'en' ? 'en' : 'zh-CN', {
          timeZone: data.timezone || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
        }).format(new Date(at)) : String(data.tomorrow.generatedAt);
        tomorrowMeta.appendChild(el('span', 'feast-dim', data.tomorrow.source === 'pending'
          ? t.todayTomorrowRequestAt(formatted) : t.todayTomorrowUpdatedAt(formatted)));
      }
      // 没请求、也没有安排时，只显示邀请按钮，不单独挂一条空状态。
      if (data.tomorrow?.source === 'pending' || data.tomorrow?.items?.length) tomorrow.appendChild(tomorrowMeta);
      if (data.tomorrow?.title || data.tomorrow?.dayType?.name || data.tomorrow?.items?.length) {
        const summary = el('div', 'feast-tomorrow-state');
        summary.appendChild(el('b', null, t.todayTomorrowSummary));
        if (data.tomorrow?.dayType?.name) summary.appendChild(el('span', 'feast-flag', data.tomorrow.dayType.name));
        if (data.tomorrow?.title) summary.appendChild(el('span', null, data.tomorrow.title));
        const major = (data.tomorrow?.items ?? []).filter((item) => item.displayCategory !== 'sleep').slice(0, 3);
        if (major.length) summary.appendChild(el('span', 'feast-dim', major.map((item) => `${item.start} ${item.activity}`).join(' · ')));
        else summary.appendChild(el('span', 'feast-dim', t.todayTomorrowNoActivities));
        tomorrow.appendChild(summary);
      }
      if (!data.workSchedulingError && data.workSchedulingEnabled === false && data.retainedWork?.tomorrow) {
        tomorrow.appendChild(el('div', 'feast-note feast-work-retained', t.tomorrowWorkRetained));
      }

      // 按钮跟着明天的状态走：没写 = 请她写；等她写 = 灰掉；已经写好 = 重写（要确认）。
      // 0.7.1 无脑渲染「请她写明天」，而服务端会无条件覆盖——点一下就抹掉她写好的明天。
      const tomorrowState = data.tomorrow?.source === 'pending'
        ? 'pending'
        : (data.tomorrow?.items?.length ?? 0) > 0 ? 'written' : 'empty';

      const acts = el('div', 'feast-act');
      if (tomorrowState === 'pending') {
        const ask = el('button', null, t.dayAsking);
        ask.disabled = true;
        acts.appendChild(ask);
        acts.appendChild(el('span', 'feast-dim', t.dayWaiting));
        if (data.planRetryAvailable) {
          const retry = el('button', null, t.todayPlanRetry);
          retry.onclick = async () => {
            if(operating || actionReadPending)return;
            if (!window.confirm(t.todayPlanRetryConfirm)) return;
            retry.disabled = true;
            operating = true;
            try {
              const result = await ctx.invoke('plan', [{ retry: true }]);
              if (result?.ok === false) notify(result.message ?? t.sayNo, true);
              else if (result?.message) notify(result.message);
            } catch (err) {
              unconfirmed(err);
            } finally {
              operating = false;
              await refresh({saved:!actionBad});
            }
          };
          acts.appendChild(retry);
        }
      } else {
        const rewrite = tomorrowState === 'written';
        const ask = el('button', rewrite ? null : 'feast-btn-primary',
          asking ? t.dayAsking : (rewrite ? t.dayAskAgain : t.dayAsk));
        ask.disabled = asking;
        ask.onclick = async () => {
          if (rewrite && !window.confirm(t.dayRewriteConfirm)) return;
          if (asking || operating || actionReadPending) return;
          asking = true; operating = true;
          render();
          try {
            const r = await ctx.invoke('plan', []);
            if (r?.ok) notify(r.message ?? t.dayAsking);
            else notify(r?.message ?? t.sayNo, true);
          } catch (err) {
            unconfirmed(err);
          } finally {
            asking = false; operating = false;
            await refresh({saved:!actionBad});
          }
        };
        acts.appendChild(ask);
        if (rewrite) acts.appendChild(el('span', 'feast-dim', t.dayAskAgainHint));
      }
      if (tomorrowState === 'written') {
        tomorrowMeta.prepend(el('b', null, t.todayTomorrowReady));
        const edit = el('details'); edit.appendChild(el('summary', null, t.todayTomorrowEdit)); edit.appendChild(acts); tomorrow.appendChild(edit);
      } else tomorrow.appendChild(acts);
      const tomorrowToggle = el('button', 'feast-timeline-toggle', t.todayTomorrowOpen);
      const tomorrowBody = daySection('', data.tomorrow, null);
      tomorrowBody.hidden = !tomorrowTimelineOpen;
      tomorrowToggle.textContent = tomorrowTimelineOpen ? t.todayTomorrowClose : t.todayTomorrowOpen;
      tomorrowToggle.onclick = () => { tomorrowTimelineOpen = !tomorrowTimelineOpen; tomorrowBody.hidden = !tomorrowTimelineOpen; tomorrowToggle.setAttribute('aria-expanded', String(tomorrowTimelineOpen)); tomorrowToggle.textContent = tomorrowTimelineOpen ? t.todayTomorrowClose : t.todayTomorrowOpen; rememberView(); };
      tomorrowToggle.setAttribute('aria-expanded', String(tomorrowTimelineOpen));

      tomorrow.appendChild(tomorrowToggle);
      tomorrow.appendChild(tomorrowBody);
      home.appendChild(tomorrow);
      const nextCard = mark(el('div', 'feast-stat'),'next');
      nextCard.appendChild(el('h2', 'feast-block-t', t.todayNextTitle));
      for (const item of (data.upcoming ?? []).slice(0, 3)) nextCard.appendChild(el('div', 'feast-item', withPlace(`${item.start ?? item.hm ?? ''} ${item.activity ?? item.text ?? ''}`, item.scene || item.location, ctx.language)));
      nextCard.appendChild(reminderSection());
      if (data.pending) nextCard.appendChild(el('div', 'feast-note', t.todayPendingMeal));
      const togetherActive = Boolean(data.together?.active ?? data.together?.isTogether);
      if (data.together?.invite || togetherActive) {
        const invitation = el('div', 'feast-invitation');
        invitation.appendChild(el('b', null, togetherActive ? t.todayTogetherActive : t.togetherHerAsk(data.together.invite.leftMin)));
        invitation.appendChild(el('div', 'feast-note', t.todayInviteHint)); nextCard.appendChild(invitation);
      }
      timelineCard.appendChild(nextCard);
      const actualCard = el('div', 'feast-stat feast-today-actual');
      actualCard.appendChild(el('h2', 'feast-block-t', t.todayActualTitle));
      actualCard.appendChild(actualSection(data.date, data.actual ?? []));
      home.appendChild(actualCard);
      wrap.appendChild(home);

      // 今天：只有看今天时才给 nowMinute 高亮。点任意一段能填进下面的改主意表单。
      const canChangeToday = Boolean(data.today?.items?.length) && data.today.source !== 'pending';
      const oldTimeline = mark(el('div'),'timeline');
      oldTimeline.appendChild(el('h2', 'feast-combo-h', t.dayToday));
      const todayTimeline = daySection('', data.today, isToday() && !viewing ? data.nowMinute : null, {
        meals: data.mealSlots ?? [], eatenAt: (data.eatenToday ?? []).map((e) => e.at),
        clickable: canChangeToday && !viewing,
      });
      todayTimeline.hidden = !todayTimelineOpen;
      const todayToggle = el('button', 'feast-timeline-toggle', todayTimelineOpen ? t.todayTodayClose : t.todayTodayOpen);
      todayToggle.onclick = () => { todayTimelineOpen = !todayTimelineOpen; todayTimeline.hidden = !todayTimelineOpen; todayToggle.setAttribute('aria-expanded', String(todayTimelineOpen)); todayToggle.textContent = todayTimelineOpen ? t.todayTodayClose : t.todayTodayOpen; rememberView(); };
      todayToggle.setAttribute('aria-expanded', String(todayTimelineOpen));

      oldTimeline.appendChild(todayToggle); oldTimeline.appendChild(todayTimeline);
      timelineCard.appendChild(oldTimeline);


      const controls = mark(el('details', 'feast-today-controls feast-management'),'controls');
      controls.open = Boolean(controlsOpen || workPreview);
      controls.addEventListener('toggle', () => { if(staging||!root.contains(controls))return;controlsOpen=controls.open;rememberView(); });
      controls.appendChild(el('summary', null, t.controlsTitle));
      controls.appendChild(work);
      controls.appendChild(presetSection());
      const changeHost=mark(el('div'),'change');if(canChangeToday)changeHost.appendChild(changeForm(data.date));controls.appendChild(changeHost);
      wrap.appendChild(controls);

      const threads = threadsSection();
      wrap.appendChild(threads);

      if (savedChange && changeInputs) {
        changeInputs.startIn.value = savedChange.start;
        changeInputs.endIn.value = savedChange.end;
        changeInputs.actIn.value = savedChange.activity;
        changeInputs.categoryIn.value = savedChange.category;
      }
      const freePlanHost=mark(el('div'),'free-plan');wrap.appendChild(freePlanHost);
      const freePlanSlots = data.freePlanSlots ?? [];
      if (freePlanSlots.length) {
        const freePlan = el('div', 'feast-free-plan');
        freePlan.appendChild(el('span', null, `${t.todayFreePlan}: ${freePlanSlots.map((s) => `${s.start}–${s.end}`).join('、')}`));
        const fill = el('button', null, data.fillFreePending ? t.todayFreePending : t.todayFreePlan);
        fill.disabled = !data.fillFreeAvailable || data.fillFreePending;
        fill.onclick = async () => {
          if (operating || !data.fillFreeAvailable || !freePlanSlots.length) return;
          operating = true; fill.disabled = true;
          try {
            const result = await ctx.invoke('fillFree', []);
            if (result?.ok === false) notify(result.message ?? t.sayNo, true);
            else notify(result?.message ?? t.todayFreePending);
          } catch (err) { unconfirmed(err); }
          finally { operating = false; await refresh({saved:!actionBad}); }
        };
        freePlan.appendChild(fill); freePlanHost.appendChild(freePlan);
      }
      const freeHost=mark(el('div'),'free');const free=freeSection();if(free)freeHost.appendChild(free);wrap.appendChild(freeHost);

      const past = mark(el('details', 'feast-today-controls'),'past');
      past.open = pastOpen; past.addEventListener('toggle', () => { if(staging||!root.contains(past))return;pastOpen=past.open;rememberView(); });
      past.appendChild(el('summary', null, t.pastTitle)); past.appendChild(pastSection());
      wrap.appendChild(past);
      setViewScrollTop(root,wrap,scrollTop);
    }

    function navigateFromCottage(key) {
      const target = island(wrap, key);
      if (key === 'controls' && target) { target.open = true; controlsOpen = true; rememberView(); }
      if (key === 'timeline' && !todayTimelineOpen) target?.querySelector?.('.feast-timeline-toggle')?.click?.();
      target?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    }
    function syncCottage(nextData = data) {
      if (nextData?.cottage?.enabled === false) {
        if (cottageWidget) {
          cottageWidget.dispose?.();
          cottageWidget = null;
          cottageHost.replaceChildren();
        }
        cottageHost.hidden = true;
        return;
      }
      const show = Boolean(!viewing && nextData?.cottage?.enabled === true);
      if (show) {
        if (!cottageWidget) {
          cottageWidget = createCottageWidget({
            ctx,
            language: ctx.language,
            collapsed: cottageCollapsed,
            onToggleCollapsed: (next) => { cottageCollapsed = Boolean(next); rememberView(); },
            onRefresh: () => refresh({ saved: true }),
            onQuickNav: navigateFromCottage,
          });
          cottageHost.appendChild(cottageWidget.element);
        }
        cottageHost.hidden = false;
        cottageWidget.sync(nextData, { visible: true });
      } else {
        cottageHost.hidden = true;
        cottageWidget?.sync?.(nextData, { visible: false });
      }
    }

    function render() {
      if(!alive()||staging)return;
      const scroll=viewPainted?viewScrollTop(root,wrap):(Number(positions[viewKey()])||0);
      const active = root.contains(document.activeElement) ? document.activeElement : null;
      const focusName = active?.getAttribute?.('aria-label') || active?.textContent;
      if(viewing)paintHistory();else paintFull();
      syncCottage(data);
      if (active && !root.contains(active)) {
        const target = [...wrap.querySelectorAll('button,input,select,summary,[role="button"]')].find(node => (node.getAttribute('aria-label') || node.textContent) === focusName);
        (target || viewStatus).focus?.({preventScroll:true});
      }
      if(actionReadPending || operating)lockActions();
      viewPainted=true;setViewScrollTop(root,wrap,scroll);renderDateNavigation();rememberView();
    }
    function passiveSnapshot(next) {
      latestDate=next.date||latestDate;
      if(viewing){data=next;syncCottage(next);renderDateNavigation();return;}
      if(data&&next.date!==data.date&&(hasDraft()||operating)){pendingDayData=next;setViewStatus(t.uiNewDay,false,()=>openDay(latestDate));renderDateNavigation();return;}
      if(!data||next.date!==data.date||next.enabled!==data.enabled){pendingDayData=null;data=next;render();return;}
      const previous=data;const live=wrap;const oldChange=changeInputs,oldDate=changeInputDate,oldDraft=draftNode;
      const detached=el('div');const scroll=viewScrollTop(root,live);
      data=next;staging=true;wrap=detached;
      try{paintFull();}finally{wrap=live;staging=false;changeInputs=oldChange;changeInputDate=oldDate;draftNode=oldDraft;}
      const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
      const replace=(key,changed,protect=false)=>{if(!changed||protect)return;const old=island(live,key),fresh=island(detached,key);if(old&&fresh)replaceViewIsland(old,fresh);};
      replace('header',!equal([previous.today?.title,previous.today?.mood,previous.today?.dayType,previous.work,previous.workSchedulingEnabled,previous.retainedWork,previous.storageIssues,previous.weather?.text],[next.today?.title,next.today?.mood,next.today?.dayType,next.work,next.workSchedulingEnabled,next.retainedWork,next.storageIssues,next.weather?.text]));
      replace('current',!equal([previous.nowItem,previous.nowHm,previous.nowMinute,previous.today?.items],[next.nowItem,next.nowHm,next.nowMinute,next.today?.items]));
      for (const node of live.querySelectorAll('.feast-today-identity,.feast-current-plan')) syncAtmosphere(node);
      replace('daylight',!equal([previous.today?.items,previous.nowMinute,previous.nowHm],[next.today?.items,next.nowMinute,next.nowHm]));
      replace('rhythm',!equal(previous.rhythm,next.rhythm));
      replace('next',!equal([previous.upcoming,previous.reminders,previous.pending,previous.together],[next.upcoming,next.reminders,next.pending,next.together]));
      replace('storage',!equal(previous.storageIssues,next.storageIssues));
      replace('actual-list',!equal(previous.actual,next.actual));
      const timelineChanged=!equal([previous.today?.items,previous.mealSlots,previous.eatenToday],[next.today?.items,next.mealSlots,next.eatenToday]);
      if(timelineChanged){
        const expanded=new Set([...island(live,'timeline')?.querySelectorAll('.feast-tl-row')||[]].filter(row=>row.querySelector('details')?.open).map(row=>row.getAttribute('data-start')+'|'+row.getAttribute('data-end')));
        replace('timeline',true);
        for(const row of island(live,'timeline')?.querySelectorAll('.feast-tl-row')||[])if(expanded.has(row.getAttribute('data-start')+'|'+row.getAttribute('data-end'))){const details=row.querySelector('details');if(details)details.open=true;}
      }else for(const row of island(live,'timeline')?.querySelectorAll('.feast-tl-row')||[]){const start=minuteOf(row.getAttribute('data-start')),end=minuteOf(row.getAttribute('data-end'));row.classList.remove('is-now','is-past');if(start<=next.nowMinute&&next.nowMinute<end)row.classList.add('is-now');else if(end<=next.nowMinute)row.classList.add('is-past');}
      replace('tomorrow',!equal([previous.tomorrow,previous.planRetryAvailable],[next.tomorrow,next.planRetryAvailable]),asking||operating);
      replace('work',!equal([previous.work,previous.workConflicts,previous.workUndoAvailable,previous.workSchedulingEnabled,previous.workSchedulingError,previous.mealSlots],[next.work,next.workConflicts,next.workUndoAvailable,next.workSchedulingEnabled,next.workSchedulingError,next.mealSlots]),operating||Boolean(workPreview));
      replace('thread-list',!equal(previous.threads,next.threads),operating);
      replace('free-plan',!equal([previous.freePlanSlots,previous.fillFreePending,previous.fillFreeAvailable],[next.freePlanSlots,next.fillFreePending,next.fillFreeAvailable]),operating);
      replace('free',!equal(previous.free,next.free),operating);
      syncCottage(next);
      setViewScrollTop(root,live,scroll);renderDateNavigation();rememberView();
    }
    async function refresh({saved=false,passive=false}={}) {
      if(!alive())return false;
      const sequence=++requestSequence;const navigation=reviewSequence;refreshing=true;
      try{
        const next=await ctx.invoke('list',[]);if(!alive()||sequence!==requestSequence||navigation!==reviewSequence)return false;
        const wasPending=actionReadPending;actionReadPending=false;
        if(actionUncertain){actionUncertain=false;actionNotice=t.uiReadUpdated;actionBad=false;}
        if(passive&&!wasPending)passiveSnapshot(next);else{data=next;latestDate=next.date;if(viewing){renderDateNavigation();}else render();}
        if(calendarOpen&&(!passive||!equalCalendarSource(next)))void loadMonth(calendarMonth);
        navHost.hidden=false;
        if(!pendingDayData)setViewStatus(actionNotice,actionBad);return true;
      }catch(err){if(alive()&&sequence===requestSequence){
        actionReadPending=actionReadPending||saved;
        if(!data){wrap.replaceChildren();navHost.hidden=true;cottageHost.hidden=true;}
        const message=!data?t.uiInitialFailed:actionUncertain?t.uiActionUncertain:actionReadPending?t.uiSavedRefreshFailed:t.uiRefreshFailed;
        setViewStatus((actionBad&&actionNotice?actionNotice+' ':'')+message,true,()=>refresh());
        if(actionReadPending)lockActions();
      }return false;}finally{if(sequence===requestSequence)refreshing=false;}
    }
    let lastCalendarSource='';
    function equalCalendarSource(next){const value=JSON.stringify(next.actual);const same=value===lastCalendarSource;lastCalendarSource=value;return same;}
    try{
      data=await ctx.invoke('list',[]);if(!alive())return{dispose(){disposed=true;}};latestDate=data.date;
      if(viewing&&viewing<latestDate){const target=viewing;viewing=null;await openDay(target);}else{viewing=null;render();}
    }catch(err){if(alive()){wrap.replaceChildren();navHost.hidden=true;cottageHost.hidden=true;setViewStatus(t.uiInitialFailed,true,()=>refresh());}}
    const ticker=ctx.interval?.(()=>{if(alive())void refresh({passive:true});},60_000);
    const scroller=viewScrollOwner(root,wrap);
    let scrollSaveHandle=null;
    const onScroll=()=>{scrollSaveHandle?.dispose?.();if(ctx.timeout)scrollSaveHandle=ctx.timeout(()=>{scrollSaveHandle=null;rememberView();},160);else rememberView();};scroller?.addEventListener?.('scroll',onScroll,{passive:true});
    return{dispose(){if(disposed)return;stashCurrent();rememberView();disposed=true;requestSequence++;reviewSequence++;calendarSequence++;ticker?.dispose?.();scrollSaveHandle?.dispose?.();scroller?.removeEventListener?.('scroll',onScroll);cottageWidget?.dispose?.();for(const url of downloadUrls)URL.revokeObjectURL(url);downloadUrls.clear();}};
  },
};

// ---------------------------------------------------------------------------
// 套餐面板
// ---------------------------------------------------------------------------

/**
 * 一桌一桌地端。
 *
 * 分两半：上面是现成的套餐（预设 + 你攒的），下面是攒新的一桌。
 * 预设是「槽位现配」，每次配出来可能不一样，所以每张卡都带「换一桌」——
 * 端之前得看得到具体是哪几道。
 */
/* -------------------------------------------------------------------------
 * 一起吃饭（0.16.0）：独立面板。
 * 菜单面板顶部还留着一条快捷会话条；把邀请、喂一口、加菜、散桌都放这里。
 * ------------------------------------------------------------------------- */

export default { panels: { menu: menuPanel, together: togetherPanel, combo: comboPanel, history: historyPanel, today: todayPanel } };
