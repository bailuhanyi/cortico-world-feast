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
    historyMealCount: (date, count) => `${date} · ${count} 条记录`,
    historyHeatLevels: ['0 条', '1–2 条', '3+ 条'],
    historyTasteAll: '累计口味',
    historyTasteRecent: '近 7 天口味',
    historyTasteCompare: '累计口味与近 7 天口味对比',
    togetherSuggestDish: '邀她尝这道',
    closeFeedback: '关闭反馈',
    rerollMenu: '换一批',
    togetherPreview: '想约她尝哪道？',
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
    togetherIntro: '饭点错开了，也能坐一会儿。',
    togetherQuickNotes: '快捷留言',
    togetherCompany: { owner: '我吃过了，陪你吃', pet: '我在吃，陪陪我' },
    togetherCompanyTitle: { owner: '你来陪她吃', pet: '你请她陪你吃' },
    togetherCompanyHint: '可以回聊天里边吃边聊，想记下这顿再写。',
    togetherOwnerMore: '我也想吃一点',
    togetherStale: '餐桌有变化，已刷新。',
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
  actualCoverage: "日程只是打算。这里收着还保留的记录，没记下来的时光就留白。",
  momentNow: '这一刻', momentStarted: '开始', momentResumed: '续上', momentTable: '餐桌还开着',
  momentSince: hm => `${hm} 开始`, momentFrom: date => `接着${date}的小事`,
  momentLast: date => `${date} 记下`, momentYesterday: '昨天', momentToday: '今天',
  momentEarlier: count => `再往前看 ${count} 条`, momentTemp: '小屋临时动作',
  journalFavsCount: n => (n ? `收藏 · ${n}` : '收藏'),
  journalFavsEmpty: '还没有收藏的片段。',
  journalFav: '收藏', journalUnfav: '取消收藏',
  journalDiaryLabel: '今日小记', journalDiaryHistoryLabel: '当日小记',
  journalSharedLabel: '同桌', journalMetLabel: '赴约', journalDoneLabel: '完成',
  journalSharedOn: date => `同桌归属 ${date}`,
  journalNotesTitle: '当日纸条',
  journalThreadsFold: '小事与约定',
  journalYou: '我', journalHer: '她',
    uiNothingSelected: "请选择日期查看回顾。",
    quickAll: "全部",
    quickLiked: "她喜欢的",
    quickUntried: "还没尝过",
    quickRecent: "最近吃过",
    menuFilterGroup: "筛选菜单",
    discoverTitle: "给你几道推荐",
    discover: "今天换换口味",
    discoverEmpty: "当前筛选下没有可推荐的菜。",
    discoverHint: "点菜名看做法，喜欢的可以加到这桌。",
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
    pendingHint: '等她慢慢尝',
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
    statTotal: '留存记录',
    statToday: '今天的记录',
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
    togetherNow: (min, title = '这一桌') => `${title}${min ? ` · ${min} 分钟` : ''}`,
    togetherMoreFood: '再添点什么',
    togetherSharedBite: (name, count) => count > 1 ? `喂了她 ${count} 口，刚才是${name}` : `喂了她一口${name}`,
    togetherYourPlate: (name) => `你这边 · ${name}`,
    togetherInvite: '🍽 一起吃',
    togetherInvitePh: '捎句话给她（可留空）',
    togetherHerAsk: (m) => `🍽 她说想和你一起吃饭（还剩约 ${m} 分钟）`,
    togetherAccept: '好，一起吃',
    togetherDecline: '今天不了',
    togetherEnd: '散桌',
    togetherOwnerAte: '我在吃什么',
    togetherNoDish: '只按你说的这句记',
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
    togetherPageIdle: '要一起坐坐吗？',
    togetherPageEmpty: (m) => `桌上空了，还能再加一道（约 ${m} 分钟）`,
    togetherAddTitle: '再来一道',
    togetherSearchPh: '搜菜名 / 食材 / 口味',
    togetherFeedThis: '端进这桌',
    togetherNoResult: '没搜到菜',
    togetherOnTable: (n) => `桌上还有 ${n} 道`,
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
    todayUpcoming: '接下来', todayPendingMeal: '有一份餐点还在等她', todayTogetherInvite: '她邀请你一起吃饭',
    todayDate: '日期', todayMood: (m) => `心情：${m}`, todayWorking: '今天上班', todayNotWorking: '今天不上班', todayWorkUnknown: '还没安排',
    todayWorkReadError: '今天的安排读取失败', todayWorkRetained: '新日程不再安排工作。今天原定的工作仍保留。',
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
    workTitle: '长期工作排程', workPolicyEnabled: '已开启', workPolicyDisabled: '已关闭',
    workPolicyHint: '关闭后，新日程不再安排工作。已有日程保持不变。',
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
    historyHeatmap: 'Food records over the last 14 days',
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
    historyMealCount: (date, count) => `${date} · ${count} ${count === 1 ? 'record' : 'records'}`,
    historyHeatLevels: ['0 records', '1–2 records', '3+ records'],
    historyTasteAll: 'Overall taste',
    historyTasteRecent: 'Last 7 days',
    historyTasteCompare: 'Overall taste compared with the last 7 days',
    togetherSuggestDish: 'Invite her to try it',
    closeFeedback: 'Dismiss feedback',
    rerollMenu: 'Shuffle',
    togetherPreview: 'What would you like to try together?',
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
    togetherIntro: 'Only one of you eating? Stay for a chat.',
    togetherQuickNotes: 'Quick notes',
    togetherCompany: { owner: 'I’ve eaten. I’ll sit with you', pet: 'Sit with me while I eat?' },
    togetherCompanyTitle: { owner: 'You’re keeping her company', pet: 'You asked her to join you' },
    togetherCompanyHint: 'Chat as usual. You can jot down your meal if you like.',
    togetherOwnerMore: 'I’d like a little too',
    togetherStale: 'The table has changed. View refreshed.',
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
  actualCoverage: "Only saved moments appear here. Quiet stretches can stay blank.",
  momentNow: 'Right now', momentStarted: 'Started', momentResumed: 'Resumed', momentTable: 'The table is still open',
  momentSince: hm => `Since ${hm}`, momentFrom: date => `Picking up from ${date}`,
  momentLast: date => `Noted ${date}`, momentYesterday: 'yesterday', momentToday: 'today',
  momentEarlier: count => `Show ${count} earlier`, momentTemp: 'Temporary cottage pose',
  journalFavsCount: n => (n ? `Favorites · ${n}` : 'Favorites'),
  journalFavsEmpty: 'No saved favorites yet.',
  journalFav: 'Star', journalUnfav: 'Unstar',
  journalDiaryLabel: 'Day note', journalDiaryHistoryLabel: 'Day note',
  journalSharedLabel: 'Shared table', journalMetLabel: 'Meetup', journalDoneLabel: 'Done',
  journalSharedOn: date => `Shared table ${date}`,
  journalNotesTitle: 'Notes from that day',
  journalThreadsFold: 'Small plans & meetups',
  journalYou: 'You', journalHer: 'Her',
    uiHistoryActual: "Actual records for this day",
    uiNothingSelected: "Choose a date to review.",
    quickAll: "All",
    quickLiked: "She likes",
    quickUntried: "Not tried",
    quickRecent: "Recently eaten",
    menuFilterGroup: "Filter menu",
    discoverTitle: "A few picks for you",
    discover: "A dish to try",
    discoverEmpty: "No recommendations match these filters.",
    discoverHint: "Tap a name for details or add a dish to your table.",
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
    pendingHint: 'ready for her to try',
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
    statTotal: 'Saved records',
    statToday: 'Records today',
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
    togetherNow: (min, title = 'At the table') => `${title}${min ? ` · ${min} min` : ''}`,
    togetherMoreFood: 'Add something to the table',
    togetherSharedBite: (name, count) => count > 1 ? `You shared ${count} bites with her, most recently ${name}` : `You shared a bite of ${name} with her`,
    togetherYourPlate: (name) => `Your side · ${name}`,
    togetherInvite: '🍽 Eat together',
    togetherInvitePh: 'Optional note',
    togetherHerAsk: (m) => `🍽 She asked you to eat together (about ${m} min left)`,
    togetherAccept: 'Okay, let’s eat',
    togetherDecline: 'Not today',
    togetherEnd: 'Clear the table',
    togetherOwnerAte: 'What I’m eating',
    togetherNoDish: 'from your words',
    togetherBack: (n) => `She offered you a bite of ${n}`,
    togetherBackOk: 'Take it',
    togetherBackNo: 'Next time',
    togetherBackYes: 'You took the bite.',
    togetherBackNoDone: 'You passed this time.',
    togetherTakePh: 'I am eating…',
    togetherTake: 'Note it',
    togetherTakeThis: 'I’m having this too',
    togetherBiteThis: 'Feed her a bite',
    togetherLastEnd: (why) => `Last meal: ${why}`,
    togetherEndWhyFinished: 'her share was finished',
    togetherEndWhyOwner: 'you called it',
    togetherEndWhyTtl: 'it sat too long',
    togetherEndWhyHer: 'she closed it',
    /* --- eating-together page (own panel, 0.16.0) --- */
    togetherPageIdle: 'Sit together for a while?',
    togetherPageEmpty: (m) => `The table is clear. You can still add a dish (about ${m} min left).`,
    togetherAddTitle: 'Add one more dish',
    togetherSearchPh: 'Search dish, ingredient or taste',
    togetherFeedThis: 'Put it on this table',
    togetherNoResult: 'No dish found',
    togetherOnTable: (n) => `${n} left on the table`,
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
    todayUpcoming: 'Coming up', todayPendingMeal: 'A meal is still waiting for her', todayTogetherInvite: 'She invited you to eat together',
    todayDate: 'Date', todayMood: (m) => `Mood: ${m}`, todayWorking: 'Working today', todayNotWorking: 'Off today', todayWorkUnknown: 'Not scheduled yet',
    todayWorkReadError: 'Could not load today’s plans', todayWorkRetained: 'New schedules skip work. Today’s work plans still stand.',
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
    workTitle: 'Ongoing work schedule', workPolicyEnabled: 'On', workPolicyDisabled: 'Off',
    workPolicyHint: 'When off, new schedules skip work. Existing plans stay as they are.',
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
      if (entry.mealId || other.mealId) return entry.mealId === other.mealId;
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
  const title = table && table !== '自选一桌' ? `${table} · ${t.mealTableCount(entries.length)}` : t.mealTableCount(entries.length);
  content.appendChild(el('div', 'feast-meal-group-title', title));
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

function mealTotals(records, shared, dateOf, firstDay, lastDay, now) {
  const tables = new Map();
  const seen = new Set();
  const unlinked = new Map();
  let bites = 0;
  let together = 0;
  for (const table of Array.isArray(shared) ? shared : []) {
    if (!table?.id || !table.owner?.length || !table.pet?.length || !Number.isSafeInteger(table.at)
      || table.at > now || Math.abs(table.at) > 8_640_000_000_000_000) continue;
    tables.set(table.id, dateOf(table.at));
  }
  const ordered = [];
  for (const entry of Array.isArray(records) ? records : []) {
    const raw = entry?.at;
    const at = typeof raw === 'string' ? Date.parse(raw) : raw;
    if (!Number.isSafeInteger(at) || at > now || Math.abs(at) > 8_640_000_000_000_000) continue;
    ordered.push({ entry, at });
  }
  ordered.sort((left, right) => left.at - right.at);
  let meals = 0;
  for (const { entry, at } of ordered) {
    const id = typeof entry.mealId === 'string' ? entry.mealId.trim() : '';
    const full = entry.bite !== true;
    if (full && id && seen.has(id)) continue;
    if (full && id) seen.add(id);
    const day = (full && id && tables.get(id)) || dateOf(at);
    if (day < firstDay || day > lastDay) continue;
    if (!full) {
      bites++;
    } else if (id) {
      meals++;
      if (tables.has(id)) together++;
    } else if (at - (unlinked.get(day) ?? -Infinity) >= 90 * 60_000) {
      unlinked.set(day, at);
      meals++;
    }
  }
  return { meals, bites, together };
}

const INSIGHT_EN = {
  '应季': 'Seasonal', '解腻': 'Refreshing', '暖胃': 'Warming', '她偏爱': 'Her favourites',
  '清晨': 'Early morning', '上午': 'Morning', '午间': 'Midday', '下午': 'Afternoon', '傍晚': 'Evening', '夜间': 'Night', '深夜': 'Late night',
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
  if (phase) strip.appendChild(el('span', 'feast-rhythm-context', phase));
  const counts = [];
  if (Number.isFinite(rhythm?.mealCount) && rhythm.mealCount > 0) counts.push(chinese ? `已记 ${rhythm.mealCount} 餐` : `Meals recorded: ${rhythm.mealCount}`);
  if (Number.isFinite(rhythm?.actualCount) && rhythm.actualCount > 0) counts.push(chinese ? `${rhythm.actualCount} 件日常` : `Activities recorded: ${rhythm.actualCount}`);
  if (counts.length) strip.appendChild(el('span', 'feast-rhythm-counts', counts.join(' · ')));
  return strip;
}

function weeklyCompanionSummary(data, language, now = Date.now()) {
  const chinese = isInsightChinese(language);
  const traditional = language === 'zh-Hant';
  const empty = chinese
    ? (traditional ? '近 7 天還沒有飲食記錄。' : '近 7 天还没有饮食记录。')
    : 'No food recorded in the last 7 days.';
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
  const { meals, bites, together } = mealTotals(records, data?.shared, at => dayKey(new Date(at)), firstDay, lastDay, current.getTime());
  if (!meals && !bites) return empty;
  const name = data?.favorites?.[0]?.name;
  const favorite = typeof name === 'string' ? name.trim() : '';
  const parts = [];
  if (chinese) {
    if (meals) parts.push(`${traditional ? '記下' : '记下'}了 ${meals} 餐`);
    if (together) parts.push(`其中 ${together} 餐同桌`);
    if (bites) parts.push(`${meals ? '另' : ''}${traditional ? '嘗' : '尝'}了 ${bites} 口`);
    return `近 7 天${parts.join('，')}。` + (favorite ? `她${traditional ? '喜歡過' : '喜欢过'}「${favorite}」。` : '');
  }
  if (meals) parts.push(`${meals} ${meals === 1 ? 'meal' : 'meals'}${together ? ` (${together} together)` : ''}`);
  if (bites) parts.push(`${bites} ${bites === 1 ? 'bite' : 'bites'}`);
  return `Recorded in the last 7 days: ${parts.join(' and ')}.` + (favorite ? ` She liked ${favorite}.` : '');
}

function weeklySummaryCard(data, language, now = Date.now()) {
  const card = el('section', 'feast-weekly-summary');
  const title = isInsightChinese(language)
    ? (language === 'zh-Hant' ? '這幾天的餐桌' : '这几天的餐桌') : 'At the table';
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

function dayFlowText(language) {
  return language === 'en' ? {
    left: (minutes) => `${minutes} min left`, later: (minutes) => `In ${minutes} min`,
    edit: 'Edit this plan', empty: 'No more plans today.', affected: 'Plans in this time slot',
    arrived: 'Back home', home: 'At home',
    activities: [['Take a break', 15, 'personal'], ['Go for a walk', 20, 'personal'], ['Have a meal', 30, 'meal']],
    draft: 'Start a draft', clear: 'Clear draft', invalid: 'Enter a start time and a later end time.',
    idea: 'A table for today', waiting: 'On the table', latest: 'Last recorded', reroll: 'New set',
    swap: 'Swap', serve: 'Serve these dishes', noMore: 'No other match for this dish.',
    until: (time) => `On the table until ${time}`, note: 'Serving leaves the dishes for her to try.',
    saved: 'Served, but she may not have received the message. No need to serve again.',
  } : {
    left: (minutes) => `还剩 ${minutes} 分钟`, later: (minutes) => `${minutes} 分钟后`,
    edit: '改这段安排', empty: '今天接下来没有安排了。', affected: '会调整的安排',
    arrived: '已到家', home: '在家',
    activities: [['歇一会儿', 15, 'personal'], ['出去散步', 20, 'personal'], ['好好吃饭', 30, 'meal']],
    draft: '先填入草稿', clear: '清空草稿', invalid: '请填好起止时间，结束要晚于开始。',
    idea: '今日小桌', waiting: '桌上等她尝的菜', latest: '最近一口', reroll: '换一桌',
    swap: '换一道', serve: '端上这桌', noMore: '暂时没有合适的替换，保留了原菜。',
    until: (time) => `${time} 收桌`, note: '先摆上桌，等她尝过再记入手账。',
    saved: '菜已上桌，但通知可能没送到。可以在聊天里告诉她，不用再端一次。',
  };
}

function dayFlowClock(minute) {
  return `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
}

function planActions(item, minute, minuteOf, fill, copy) {
  const start = minuteOf(item?.start), end = minuteOf(item?.end);
  const box = el('div', 'feast-plan-tools');
  if (start === null || end === null || !Number.isFinite(minute) || minute < start || minute >= end) return box;
  const time = el('div', 'feast-plan-time');
  const track = el('div', 'feast-plan-track');
  const elapsed = el('span');
  elapsed.style.width = `${(minute - start) / (end - start) * 100}%`;
  track.appendChild(elapsed);
  time.append(track, el('span', null, copy.left(end - minute)));
  box.appendChild(time);
  if (!fill) return box;
  const actions = el('div', 'feast-plan-actions');
  const edit = el('button', 'feast-plan-edit', copy.edit);
  edit.onclick = () => fill(item);
  actions.appendChild(edit);
  const choices = item.returnTrip ? [[copy.home, end - minute, 'personal', copy.arrived], ...copy.activities] : copy.activities;
  for (const [activity, duration, category, label = activity] of choices) {
    const finish = Math.min(minute + duration, end);
    const button = el('button', 'feast-plan-quick', label);
    const draft = { start: dayFlowClock(minute), end: dayFlowClock(finish), activity, category };
    button.title = `${copy.draft} · ${draft.start}–${draft.end} ${activity}`;
    button.setAttribute('aria-label', label === activity ? button.title : `${label} · ${button.title}`);
    button.onclick = () => fill(draft);
    actions.appendChild(button);
  }
  box.appendChild(actions);
  return box;
}

function plannedNext(items, minute, minuteOf, fill, language) {
  const copy = dayFlowText(language);
  const list = el('div', 'feast-planned-next');
  for (const item of (items ?? []).slice(0, 3)) {
    const start = minuteOf(item.start ?? item.hm);
    if (start === null || (Number.isFinite(minute) && start <= minute)) continue;
    const editable = fill && minuteOf(item.end) > start;
    const row = el(editable ? 'button' : 'div', 'feast-next-row');
    const text = withPlace(item.activity ?? item.text ?? '', item.scene || item.location, language);
    row.append(el('time', null, dayFlowClock(start)), el('span', null, text));
    if (!list.children.length && Number.isFinite(minute)) row.appendChild(el('small', null, copy.later(start - minute)));
    if (editable) {
      row.setAttribute('aria-label', `${copy.edit} · ${item.start}–${item.end} ${text}`);
      row.onclick = () => fill(item);
    }
    list.appendChild(row);
  }
  if (!list.children.length) list.appendChild(el('div', 'feast-note', copy.empty));
  return list;
}

function dailyMealCard(data, items, language, action) {
  const copy = dayFlowText(language);
  const text = tableFor(language);
  const card = el('section', 'feast-daily-meal');
  const pending = data.pending;
  const latest = (data.actual ?? []).filter((entry) => entry.kind === 'meal').at(-1);
  const heading = el('div', 'feast-meal-head');
  const bowl = svgNode('svg', { viewBox: '0 0 32 32', 'aria-hidden': 'true', width: '30', height: '30' });
  bowl.appendChild(svgNode('path', { d: 'M3 14h26c-.8 7-5.5 11-13 11S4 21 3 14Zm7 13h12M11 10c-3-3 3-4 0-7m5 7c-3-3 3-4 0-7m5 7c-3-3 3-4 0-7', fill: 'none', stroke: 'currentColor', 'stroke-linecap': 'round', 'stroke-width': '1.65' }));
  heading.append(bowl, el('h2', null, pending ? copy.waiting : copy.idea));
  card.appendChild(heading);
  if (pending) {
    if (Number.isFinite(pending.at) && Number.isFinite(pending.ttlMin)) {
      const until = new Intl.DateTimeFormat('en-GB', { timeZone: data.timezone || 'UTC', hour: '2-digit', minute: '2-digit' });
      heading.appendChild(el('small', null, copy.until(until.format(pending.at + pending.ttlMin * 60000))));
    }
    card.appendChild(el('div', 'feast-meal-waiting', pending.left?.join(' · ') || pending.name || text.todayPendingMeal));
  } else if (items?.length) {
    const reroll = el('button', 'feast-meal-reroll', copy.reroll);
    reroll.onclick = () => action('pair');
    heading.appendChild(reroll);
    if (data.mealIdea?.hint) card.appendChild(el('p', 'feast-meal-reason', insightText(data.mealIdea.hint, language)));
    for (const dish of items) {
      const row = flavorBand(el('div', 'feast-meal-choice'), dish);
      row.setAttribute('data-meal-id', dish.id);
      const main = el('div', 'feast-meal-name');
      main.append(el('strong', null, dish.name), el('small', null, `${dish.category} · ${dish.cuisine}`));
      const tags = el('div', 'feast-meal-tags');
      tags.append(tasteTags(dish, text), insightTags(dish, language));
      main.appendChild(tags);
      const swap = el('button', 'feast-meal-swap', copy.swap);
      swap.setAttribute('aria-label', `${copy.swap} · ${dish.name}`);
      swap.onclick = () => action('pair', dish.id);
      row.append(main, swap);
      card.appendChild(row);
    }
    const serve = el('button', 'feast-btn-primary feast-meal-serve', copy.serve);
    serve.onclick = () => action('serve');
    card.append(serve, el('div', 'feast-note', copy.note));
  } else {
    card.hidden = true;
  }
  if (latest) card.appendChild(el('div', 'feast-last-bite', [copy.latest, latest.hm, latest.text].filter(Boolean).join(' · ')));
  return card;
}

function createMealTray(ctx, { drafts, state, view, alive, load, report, onSaved, syncSets }) {
  const text = tableFor(ctx.language);
  const daily = dayFlowText(ctx.language);
  const copy = ctx.language === 'en' ? {
    title: 'Your table', add: 'Add', picked: 'Added', remove: 'Remove', clear: 'Clear picks',
    start: 'Suggest three', pair: 'Complete meal', serve: 'Serve', append: 'Add to table',
    count: (count) => `${count} picked`, full: 'This table is full.', waiting: 'Remove or swap the dishes already on the table.',
    left: (count) => `Room for ${count} more.`, empty: 'No more matches right now.',
    more: 'Show picks', less: 'Fold picks', save: 'Save meal', update: 'Save changes',
    name: 'Name your meal', edit: 'Editing', swap: 'Swap', missing: 'Give this meal a name first.',
    served: 'Served. She can try these when she’s ready.',
  } : {
    title: '一起挑一桌', add: '加到这桌', picked: '已选', remove: '移出这桌', clear: '清空已选',
    start: '帮我配三道', pair: '帮我配齐', serve: '端上这桌', append: '添到桌上',
    count: (count) => `已选 ${count} 道`, full: '这一桌已经选满了。', waiting: '有菜已经在桌上了，换一道或移除后就可以添菜。',
    left: (count) => `桌上还能添 ${count} 道，请先减少已选菜品。`, empty: '暂时没有合适的搭配。',
    more: '展开已选', less: '收起已选', save: '保存餐单', update: '保存修改',
    name: '给这份餐单起个名字', edit: '正在编辑', swap: '换一道', missing: '先给这份餐单起个名字吧。',
    served: '菜已上桌，等她慢慢尝。',
  };
  const tray = el('section', 'feast-tray');
  tray.setAttribute('aria-label', copy.title);
  tray.hidden = true;
  const emptyDraft = () => ({ items: [], name: '', editing: '', source: '', open: false });
  let draft = drafts.mealTray ??= emptyDraft();
  let busy = false, uncertain = false, notice = '', error = false;
  const locked = () => busy || uncertain;
  const limit = () => state.last?.maxTable ?? 12;
  const available = () => Math.max(0, limit() - (state.pending?.remaining || 0));
  const onTable = (id) => state.pending?.leftItems?.some((dish) => dish.id === id);
  const indexOf = (id) => draft.items.findIndex((item) => item.id === id);
  const conflict = (items) => items.some((item) => onTable(item.id)) ? copy.waiting
    : items.length > available() ? copy.left(available()) : '';
  const name = el('input', 'feast-search feast-tray-name');
  name.placeholder = copy.name;
  name.maxLength = 40;
  name.setAttribute('aria-label', copy.name);
  name.oninput = () => { if (!locked()) update({ name: name.value }); };
  name.onkeydown = (event) => {
    if (!event.isComposing && event.key === 'Enter') { event.preventDefault(); void save(); }
  };
  function update(patch) {
    draft = drafts.mealTray = { ...draft, ...patch };
  }
  function reset(submitted) {
    if (submitted === drafts.mealTray) update(emptyDraft());
  }
  function change(items) {
    update({ items, source: '', open: draft.open && Boolean(items.length || draft.editing || draft.name) });
    notice = '';
    error = false;
    render();
  }
  function updateButton(button) {
    const id = button.getAttribute('data-tray-id');
    const selected = indexOf(id) >= 0;
    button.setAttribute('aria-pressed', String(selected));
    button.textContent = selected ? copy.picked : copy.add;
    button.setAttribute('aria-label', `${selected ? copy.remove : copy.add} · ${button.getAttribute('data-tray-name')}`);
    button.disabled = locked() || (!selected && draft.items.length >= limit());
  }
  function toggleButton(dish) {
    const button = el('button', 'feast-tray-toggle');
    button.setAttribute('data-tray-id', dish.id);
    button.setAttribute('data-tray-name', dish.name);
    button.setAttribute('data-menu-control', `tray-${dish.id}`);
    button.onclick = () => {
      if (!alive() || locked()) return;
      if (indexOf(dish.id) >= 0) change(draft.items.filter((item) => item.id !== dish.id));
      else if (draft.items.length < limit()) change([...draft.items, { id: dish.id, name: dish.name, category: dish.category }]);
    };
    updateButton(button);
    return button;
  }
  function control(label, className, handler, disabled = false) {
    const button = el('button', className, label);
    button.disabled = locked() || disabled;
    button.onclick = () => { if (alive() && !locked() && !button.disabled) handler(); };
    return button;
  }
  function focusRow(index, selector) {
    const buttons = tray.querySelectorAll(selector);
    (buttons[index] || buttons[index - 1] || tray.querySelector('.feast-tray-fold,.feast-tray-pair'))?.focus({ preventScroll: true });
  }
  function render() {
    if (!alive() || !state.last) return;
    const items = draft.items;
    const active = Boolean(items.length || draft.editing || draft.name);
    const expanded = active && draft.open;
    const wasTyping = (ctx.root.activeElement ?? document.activeElement) === name;
    const scroll = tray.querySelector('.feast-tray-picks')?.scrollTop || 0;
    tray.hidden = false;
    tray.replaceChildren();
    tray.setAttribute('data-active', String(active));
    tray.setAttribute('aria-busy', String(busy));
    const head = el('div', 'feast-tray-head');
    if (active) {
      const fold = control(copy.count(items.length), 'feast-tray-fold', () => {
        update({ open: !draft.open });
        render();
        tray.querySelector('.feast-tray-fold')?.focus({ preventScroll: true });
      });
      fold.setAttribute('aria-controls', 'feast-tray-details');
      fold.setAttribute('aria-expanded', String(expanded));
      fold.setAttribute('aria-label', `${expanded ? copy.less : copy.more} · ${copy.count(items.length)}`);
      head.appendChild(fold);
      if (draft.name) head.appendChild(el('span', 'feast-tray-caption', draft.editing ? `${copy.edit} · ${draft.name}` : draft.name));
    } else head.appendChild(el('h2', null, copy.title));
    if (items.length < 3 && available() >= 3) {
      head.appendChild(control(items.length ? copy.pair : copy.start, 'feast-tray-pair', () => void pair()));
    }
    const problem = conflict(items);
    if (items.length) head.appendChild(control(state.pending ? copy.append : copy.serve, 'feast-btn-primary feast-tray-serve', () => void send(), Boolean(problem)));
    tray.appendChild(head);
    if (active) {
      const details = el('div', 'feast-tray-details');
      details.id = 'feast-tray-details';
      details.hidden = !expanded;
      const list = el('div', 'feast-tray-picks');
      for (const [index, dish] of items.entries()) {
        const row = el('div', `feast-tray-item${onTable(dish.id) ? ' is-duplicate' : ''}`);
        const label = el('span');
        label.appendChild(el('b', null, dish.name));
        if (dish.category) label.appendChild(el('small', null, dish.category));
        const swap = control(copy.swap, 'feast-tray-swap', () => void pair(index));
        swap.setAttribute('aria-label', `${copy.swap} · ${dish.name}`);
        const remove = control('×', 'feast-tray-remove', () => {
          change(items.filter((item) => item.id !== dish.id));
          focusRow(index, '.feast-tray-remove');
        });
        remove.setAttribute('data-combo-remove-id', dish.id);
        remove.setAttribute('aria-label', `${copy.remove} · ${dish.name}`);
        row.append(label, swap, remove);
        list.appendChild(row);
      }
      const footer = el('div', 'feast-tray-save');
      const clear = control(draft.editing ? text.sayCancel : copy.clear, 'feast-tray-clear', () => {
        reset(draft);
        notice = '';
        render();
        tray.querySelector('.feast-tray-pair')?.focus({ preventScroll: true });
      });
      if (name.value !== draft.name) name.value = draft.name;
      name.disabled = locked();
      const saveButton = control(draft.editing ? copy.update : copy.save, 'feast-tray-store', () => void save(), !items.length);
      saveButton.setAttribute('data-combo-action', 'save');
      footer.append(name, saveButton, clear);
      details.append(list, footer);
      tray.appendChild(details);
      list.scrollTop = scroll;
      if (wasTyping && expanded && !locked()) name.focus({ preventScroll: true });
    }
    const message = notice || problem || (items.length >= limit() ? copy.full : '');
    if (message) {
      const status = el('div', 'feast-tray-status');
      status.appendChild(el('span', null, message));
      status.setAttribute('role', notice && error ? 'alert' : 'status');
      if (uncertain) {
        const retry = el('button', null, text.uiRetry);
        retry.onclick = () => void reread();
        status.appendChild(retry);
      }
      tray.appendChild(status);
    }
    for (const button of view.querySelectorAll('[data-tray-id]')) updateButton(button);
    for (const button of view.querySelectorAll('.feast-quick-serve,.feast-detail-serve')) button.disabled = locked();
    syncSets();
  }
  async function pair(index = -1) {
    if (!alive() || locked() || (index < 0 && draft.items.length >= 3)) return;
    const items = draft.items.slice();
    const options = {
      dishes: items.filter((item, position) => position !== index).map((item) => item.id),
      exclude: state.pending?.leftItems?.map((dish) => dish.id) ?? [],
    };
    if (index >= 0) options.swap = items[index].id;
    busy = true;
    notice = '';
    render();
    try {
      const result = await ctx.invoke('pairMeal', [options]);
      if (!alive()) return;
      if (!result?.ok || !result.items?.length) {
        error = true;
        notice = result?.message || (index >= 0 ? daily.noMore : copy.empty);
      } else {
        if (index >= 0) items[index] = result.items[0];
        else items.push(...result.items);
        update({ items, open: true, source: '' });
      }
    } catch (failure) {
      error = true;
      notice = text.failed(failure?.message ?? failure);
    } finally {
      busy = false;
      render();
      if (alive()) focusRow(Math.max(index, 0), '.feast-tray-swap');
    }
  }
  async function save() {
    if (!alive() || locked() || !draft.items.length) return;
    if (!draft.name.trim()) {
      notice = copy.missing;
      error = true;
      render();
      name.focus();
      return;
    }
    const submitted = draft;
    const payload = { name: draft.name.trim(), dishes: draft.items.map((dish) => dish.id) };
    if (draft.editing) payload.id = draft.editing;
    busy = true;
    error = false;
    notice = text.comboSaving;
    render();
    try {
      const result = await ctx.invoke('saveSet', [payload]);
      if (!result?.ok || !result.combo) {
        notice = result?.message || text.sayNo;
        error = true;
        if (result?.stale && draft === submitted && alive()) update({ editing: '', source: '' });
        return;
      }
      reset(submitted);
      if (!alive()) return;
      notice = (payload.id ? text.comboUpdated : text.comboSaved)(result.combo.name);
      await onSaved(result.combo);
    } catch (failure) {
      error = true;
      notice = text.failed(failure?.message ?? failure);
    } finally {
      busy = false;
      render();
    }
  }
  async function reread() {
    if (!alive() || busy || !uncertain) return;
    busy = true;
    render();
    if (await load({ report: false })) {
      uncertain = false;
      error = false;
      notice = text.uiReadUpdated;
    }
    busy = false;
    render();
  }
  async function send(card = null) {
    const items = card?.dishes ?? draft.items;
    if (!alive() || locked() || !items.length) return;
    const problem = conflict(items);
    if (problem) {
      notice = `${card?.name ?? ''} ${problem}`.trim();
      error = true;
      render();
      return;
    }
    const submitted = draft;
    busy = true;
    notice = '';
    render();
    try {
      const selection = { dishes: items.map((dish) => dish.id) };
      const setId = card?.id || draft.source;
      if (setId) selection.setId = setId;
      if (state.pending) selection.appendTo = { at: state.pending.at, ids: state.pending.leftItems?.map((dish) => dish.id) ?? [] };
      const result = await ctx.invoke('serveSelection', [selection]);
      if (!card && (result?.ok || result?.saved)) reset(submitted);
      if (!alive()) return;
      error = !result?.ok;
      notice = result?.saved ? daily.saved : result?.ok ? copy.served : result?.message || text.sayNo;
      if (result?.pending) state.pending = result.pending;
      if (result?.ok || result?.saved || result?.stale) {
        if (!await load({ report: false })) report(text.uiSavedRefreshFailed, true, () => load());
      }
    } catch {
      uncertain = true;
      error = true;
      notice = text.uiActionUncertain;
    } finally {
      busy = false;
      render();
    }
  }
  return {
    tray, render, toggleButton, locked, sendSet: send,
    hasDraft: () => Boolean(draft.items.length || draft.name || draft.editing),
    useSet(card, custom) {
      update({ items: card.dishes.slice(), name: card.name, editing: custom ? card.id : '', source: card.id, open: true });
      notice = '';
      render();
    },
    forget(id) {
      if (draft.editing !== id) return;
      update({ editing: '', source: '' });
      render();
    },
  };
}

function createMenuSets(ctx, { view, state, drafts, tray, alive, changePage, updateTable }) {
  const text = tableFor(ctx.language);
  const copy = ctx.language === 'en' ? {
    tabs: 'Menu sections', browse: 'Browse', presets: 'Suggested sets', custom: 'My meals',
    adjust: 'Customize', edit: 'Edit meal', remove: 'Delete', replace: 'Replace my picks?',
    intro: 'Pick a set to customize or serve it just as shown.',
    saved: 'Your saved meals', empty: 'Pick dishes, then open the bottom bar to save a meal.',
    pick: 'Browse dishes', add: 'Add to table', savedCount: (count) => `${count} saved`,
  } : {
    tabs: '菜单分区', browse: '逛菜单', presets: '推荐套餐', custom: '我的餐单',
    adjust: '调整这桌', edit: '编辑餐单', remove: '删除', replace: '确认替换已选菜品',
    intro: '可以照着这桌端，也可以先换几道。', saved: '我的餐单',
    empty: '在菜单里挑几道喜欢的菜，展开底部选菜栏就能保存。', pick: '去挑菜',
    add: '添到桌上', savedCount: (count) => `已保存 ${count} 份`,
  };
  const tabs = el('div', 'feast-menu-tabs');
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', copy.tabs);
  const pageKeys = ['browse', 'presets', 'custom'];
  const pages = { browse: view, presets: el('section'), custom: el('section') };
  const buttons = [];
  const status = el('div', 'feast-sets-status');
  status.setAttribute('data-combo-status', 'true');
  let data = null;
  let loading = false;
  let writing = false;
  let confirm = '';
  let request = 0;
  let stale = false;
  const seeds = drafts.setSeeds ??= {};

  function lockActions() {
    for (const page of [pages.presets, pages.custom]) {
      page.setAttribute('aria-busy', String(loading || writing));
      for (const button of page.querySelectorAll('[data-combo-action]')) {
        button.disabled = loading || writing || tray.locked() || button.dataset.unavailable === 'true';
      }
    }
  }
  function showStatus(message = '', retry = false) {
    status.replaceChildren();
    status.setAttribute('role', retry ? 'alert' : 'status');
    if (message) status.appendChild(el('span', null, message));
    if (retry) {
      const button = el('button', null, text.uiRetry);
      button.onclick = () => void refresh();
      status.appendChild(button);
    }
  }
  function select(key, focus = false, loadIfEmpty = true) {
    if (!alive()) return;
    let restore;
    if (state.page !== key) {
      confirm = '';
      restore = changePage(key);
      drafts.menuPage = key;
      if (data) render();
    }
    for (const [index, button] of buttons.entries()) {
      const selected = pageKeys[index] === key;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
      pages[pageKeys[index]].hidden = !selected;
      if (selected && focus) button.focus({ preventScroll: true });
    }
    status.hidden = key === 'browse';
    restore?.();
    if (loadIfEmpty && key !== 'browse' && !data && !loading) void refresh();
  }
  for (const key of pageKeys) {
    const tab = el('button', null, copy[key]);
    tab.id = `feast-menu-tab-${key}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('data-menu-tab', key);
    tab.setAttribute('aria-controls', `feast-menu-panel-${key}`);
    tab.onclick = () => select(key);
    tab.onkeydown = (event) => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const index = pageKeys.indexOf(key);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? pageKeys.length - 1
        : (index + (event.key === 'ArrowRight' ? 1 : -1) + pageKeys.length) % pageKeys.length;
      select(pageKeys[next], true);
    };
    buttons.push(tab);
    tabs.appendChild(tab);
    pages[key].id = `feast-menu-panel-${key}`;
    pages[key].setAttribute('role', 'tabpanel');
    pages[key].setAttribute('aria-labelledby', tab.id);
  }

  function cardFor(card, custom) {
    const items = card.dishes ?? [];
    const box = el('article', 'feast-set');
    const flavor = dominantTaste(card) || card.dishes?.map(dominantTaste).find(Boolean);
    if (flavor) flavorBand(box, { flavor });
    box.setAttribute('data-set-id', card.id);
    if (state.pending?.comboId === card.id) box.classList.add('is-cur');
    const header = el('div', 'feast-set-h');
    header.append(el('h3', 'feast-set-n', card.name), el('span', 'feast-set-m', text.comboSize(items.length)));
    box.appendChild(header);
    if (card.line) box.appendChild(el('div', 'feast-set-d', card.line));
    if (card.desc) box.appendChild(el('div', 'feast-set-d', card.desc));
    const dishes = el('div', 'feast-set-dishes');
    for (const dish of items) dishes.appendChild(el('span', null, dish.name));
    box.appendChild(dishes);
    if (card.missing?.length) box.appendChild(el('div', 'feast-miss', text.comboMissing(card.missing.join('、'))));
    const actions = el('div', 'feast-set-acts');
    function action(kind, label, run, unavailable = false) {
      const key = `${kind}:${card.id}`;
      const button = el('button', kind === 'serve' ? 'feast-btn-primary' : null, label);
      button.setAttribute('aria-label', `${label} · ${card.name}`);
      button.setAttribute('data-combo-action', key);
      if (unavailable) button.setAttribute('data-unavailable', 'true');
      button.onclick = () => {
        if (!alive() || loading || writing || tray.locked() || button.disabled) return;
        const confirmed = confirm === key;
        confirm = '';
        if (!confirmed && (kind === 'remove' || (kind === 'edit' && tray.hasDraft()))) {
          confirm = key;
          render(key);
          return;
        }
        run(key);
      };
      actions.appendChild(button);
    }
    if (custom) {
      action('remove', confirm === `remove:${card.id}` ? text.comboConfirmRemove : copy.remove, () => void remove(card.id));
    } else {
      action('preview', text.comboPick, (key) => void refresh(card.id, key));
    }
    action('edit', confirm === `edit:${card.id}` ? copy.replace : custom ? copy.edit : copy.adjust, () => {
      tray.useSet(card, custom);
      select('browse', true);
    }, !items.length);
    action('serve', state.pending ? copy.add : text.comboServe, () => {
      render();
      void tray.sendSet(card);
    }, !items.length);
    box.appendChild(actions);
    return box;
  }
  function render(focusKey = '') {
    if (!data || !alive()) return;
    for (const key of ['presets', 'custom']) {
      const page = pages[key];
      const cards = data[key];
      const custom = key === 'custom';
      page.replaceChildren();
      if (!cards.length) {
        const empty = el('div', 'feast-sets-empty');
        const browse = el('button', null, copy.pick);
        browse.onclick = () => select('browse', true);
        empty.append(el('h2', null, custom ? copy.saved : copy.presets), el('p', null, custom ? copy.empty : text.comboEmpty), browse);
        page.appendChild(empty);
        continue;
      }
      const grid = el('div', 'feast-combo-grid');
      for (const card of cards) grid.appendChild(cardFor(card, custom));
      page.append(el('div', 'feast-sets-intro', custom ? copy.savedCount(cards.length) : copy.intro), grid);
    }
    lockActions();
    if (focusKey && state.page !== 'browse') {
      const target = Array.from(pages[state.page].querySelectorAll('[data-combo-action]'))
        .find((button) => button.dataset.comboAction === focusKey);
      target?.focus({ preventScroll: true });
    }
  }
  async function refresh(previewId = '', focusKey = '') {
    const token = ++request;
    const next = { ...seeds };
    if (previewId) next[previewId] = `${previewId}|${Date.now()}|${token}`;
    loading = true;
    lockActions();
    showStatus(data ? text.uiUpdating : text.loading);
    try {
      const result = await ctx.invoke('mealSets', [{ seeds: next }]);
      if (!alive() || token !== request) return;
      if (!Array.isArray(result?.custom) || !Array.isArray(result?.presets)) throw new Error(text.uiRefreshFailed);
      data = result;
      Object.assign(seeds, next);
      stale = false;
      confirm = '';
      showStatus();
      updateTable(result.pending ?? null);
    } catch {
      if (alive() && token === request) showStatus(stale ? text.uiSavedRefreshFailed : text.uiRefreshFailed, true);
    } finally {
      if (alive() && token === request) {
        loading = false;
        render(focusKey);
        lockActions();
      }
    }
  }
  async function remove(id) {
    writing = true;
    lockActions();
    try {
      const result = await ctx.invoke('removeSet', [id]);
      if (!alive()) return;
      if (!result?.ok) { showStatus(result?.message || text.sayNo, true); return; }
      tray.forget(id);
      data.custom = data.custom.filter((item) => item.id !== id);
      showStatus(text.comboDeleted);
    } catch {
      if (alive()) showStatus(text.uiActionUncertain, true);
    } finally {
      writing = false;
      render();
    }
  }
  async function saved(card) {
    if (!alive()) return;
    stale = true;
    if (data) data.custom = [card, ...data.custom.filter((item) => item.id !== card.id)];
    select('custom', true, false);
    await refresh();
  }
  return {
    tabs, status, pages, select, saved, render, lockActions,
    start: () => select(pageKeys.includes(drafts.menuPage) ? drafts.menuPage : 'browse'),
  };
}

const DAY_DINING_CSS = `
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

const mealScenesUI = {
  home: ['在家做饭', '已摆好碗筷', 'Cooking at home', 'I set the table'],
  delivery: ['点外卖', '已拆好包装', 'Takeout', 'I unpacked the food'],
  out: ['出门吃', '已选好座位', 'Eating out', 'I picked a seat'],
  lunch: ['工作午餐', '已打开饭盒', 'Work lunch', 'I opened my lunchbox'],
  tea: ['下午茶', '已泡好茶', 'Afternoon tea', 'I made tea'],
  feast: ['慢慢吃顿大餐', '已摆好小碟', 'A leisurely feast', 'I set out small plates'],
  night: ['夜宵', '已热好夜宵', 'Late-night snack', 'I warmed up a snack'],
};

function mealSceneLabel(scene, english) {
  return mealScenesUI[scene]?.[english ? 2 : 0] || '';
}

function homePlaceLabel(place, english) {
  return homePlace(place, english);
}

function homeButton(label, run, cls = '') {
  const button = el('button', cls, label);
  button.type = 'button';
  button.onclick = () => run(button);
  return button;
}

function homeSelect(label, entries, selected) {
  const select = el('select');
  select.setAttribute('aria-label', label);
  for (const [value, text] of entries) select.appendChild(option(text, value));
  select.value = selected;
  return select;
}

function homeFold(label, cls) {
  const box = el('details', `feast-home-fold ${cls}`);
  box.appendChild(el('summary', null, label));
  return box;
}

function homeTime(at, timezone, english) {
  return new Intl.DateTimeFormat(english ? 'en-GB' : 'zh-CN', {
    timeZone: timezone || 'UTC', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(at);
}

function portionText(food, english) {
  if (food.tasted) return english ? 'Remaining ' : '余下的';
  if (food.parts === 2) return english ? '½ ' : '半份';
  if (food.parts === 4) return english ? '¼ ' : '四分之一份';
  if (food.parts === 1) return english ? '1 × ' : '一份';
  return '';
}

function homePlace(place, english) {
  const places = english ? { table: 'Table', window: 'Window', fridge: 'Fridge', shelf: 'Snack shelf' }
    : { table: '餐桌', window: '窗边', fridge: '冰箱', shelf: '零食柜' };
  return places[place] || places.table;
}

function foodRow(food, english, submit) {
  const row = el('div', 'feast-home-row feast-food-row');
  row.setAttribute('data-food-id', food.id);
  const name = el('div', 'feast-food-name', portionText(food, english) + food.name);
  const place = homePlace(food.onTable ? 'table' : food.place, english);
  const from = food.by === 'pet' ? (english ? 'She saved it' : '她留下的') : (english ? 'You saved it' : '你留下的');
  const forWhom = food.recipient === 'pet' ? (english ? 'for her' : '给她')
    : food.recipient === 'owner' ? (english ? 'for you' : '给你') : (english ? 'to share' : '一起吃');
  name.appendChild(el('small', null, `${place} · ${from} · ${forWhom}`));
  row.appendChild(name);
  const run = action => button => submit({ action, id: food.id, revision: food.revision }, button);
  if (food.onTable) {
    row.appendChild(homeButton(english ? 'Put back' : '放回去', run('putBack'), 'feast-put-back'));
  } else {
    const bring = food.place === 'table' ? (english ? 'Serve now' : '加入这餐') : (english ? 'Bring out' : '拿上桌');
    row.appendChild(homeButton(bring, run('bring'), 'feast-bring'));
    if (food.parts < 4 && !food.tasted) {
      row.appendChild(homeButton(english ? 'Eat half, offer her half' : '我吃一半，另一半给她', run('share'), 'feast-share'));
    }
  }
  return row;
}

function pantryFold(foods, english, submit, memory) {
  const stored = (foods || []).filter(food => !food.onTable);
  const title = stored.some(food => food.place === 'table')
    ? (english ? 'Saved portions' : '留好的食物') : (english ? 'Fridge & snack shelf' : '冰箱与零食柜');
  const fold = homeFold(stored.length ? `${title} · ${stored.length}` : title, 'feast-pantry');
  fold.open = Boolean(memory?.pantryOpen);
  fold.addEventListener('toggle', () => { if (memory && fold.isConnected) memory.pantryOpen = fold.open; });
  if (!stored.length) fold.appendChild(el('p', 'feast-note', english ? 'Open a dish in Menu to save some for later.' : '在菜单里点开一道菜，就能留一份给她。'));
  for (const food of stored) {
    const row = foodRow(food, english, submit);
    if (memory?.focusedFoodId === food.id) row.classList.add('is-focused');
    fold.appendChild(row);
  }
  return fold;
}

function keepDishFold(dish, english, submit, table = null, mealId = '') {
  const split = table && mealId && dish.canSplit;
  const fold = homeFold(split ? (english ? 'Share or save' : '分着吃或留着') : table ? (english ? 'Save for later' : '留到下顿') : (english ? 'Save some for later' : '留一份'), 'feast-keep-dish');
  const row = el('div', 'feast-home-row');
  if (split) {
    const share = homeButton(english ? 'Eat half, offer her half' : '我吃一半，另一半给她', button => submit({
      action: 'splitPlate', dish: dish.id, at: table.at, mealId,
      ...(dish.food ? { id: dish.food.id, revision: dish.food.revision } : {}),
    }, button), 'feast-share');
    row.appendChild(share);
  }
  if (dish.food) {
    row.appendChild(homeButton(english ? 'Put back' : '放回去',
      button => submit({ action: 'putBack', id: dish.food.id, revision: dish.food.revision }, button), 'feast-put-back'));
    fold.appendChild(row);
    return fold;
  }
  const place = homeSelect(english ? 'Where' : '放在哪里', [
    ['fridge', homePlace('fridge', english)], ['shelf', homePlace('shelf', english)], ['table', homePlace('table', english)],
  ], 'fridge');
  const amount = homeSelect(english ? 'Portion' : '份量', [['whole', english ? 'Whole' : '一份'], ['half', english ? 'Half' : '半份']], 'whole');
  const recipient = homeSelect(english ? 'For whom' : '留给谁', [
    ['pet', english ? 'For her' : '给她'], ['both', english ? 'To share' : '一起吃'], ['owner', english ? 'For me' : '给自己'],
  ], table ? 'both' : 'pet');
  row.appendChild(place);
  if (!table) row.appendChild(amount);
  row.appendChild(recipient);
  row.appendChild(homeButton(english ? 'Set aside' : '放好了', button => submit({
    action: 'keep', dish: dish.id, place: place.value, half: !table && amount.value === 'half', recipient: recipient.value,
    ...(table ? { fromTable: true, at: table.at } : {}),
  }, button), 'feast-keep-confirm'));
  fold.appendChild(row);
  return fold;
}

function mealSceneView(table, english, setup) {
  const offset = english ? 2 : 0;
  if (table.active) {
    const scene = mealScenesUI[table.scene];
    return scene ? el('div', 'feast-scene-fact', [scene[offset], table.prepared ? scene[offset + 1] : ''].filter(Boolean).join(' · ')) : null;
  }
  const title = english ? 'How shall we eat?' : '这顿怎么吃';
  const fold = homeFold(title, 'feast-scene');
  const row = el('div', 'feast-home-row');
  const select = homeSelect(title, [['', english ? 'Decide later' : '随意就好'],
    ...Object.entries(mealScenesUI).map(([key, names]) => [key, names[offset]])], setup.scene || '');
  const prepare = el('div', 'feast-prep');
  const paint = () => {
    const scene = mealScenesUI[setup.scene];
    fold.firstChild.textContent = scene ? `${title} · ${scene[offset]}` : title;
    prepare.replaceChildren();
    if (!scene) return;
    const check = el('input');
    check.type = 'checkbox';
    check.checked = Boolean(setup.prepared);
    check.onchange = () => { setup.prepared = check.checked; };
    const label = el('label');
    label.append(check, el('span', null, scene[offset + 1]));
    prepare.appendChild(label);
  };
  select.onchange = () => { setup.scene = select.value; setup.prepared = false; paint(); };
  row.append(select, prepare);
  fold.appendChild(row);
  paint();
  return fold;
}

function mealAfterView(english, end) {
  const fold = homeFold(english ? 'After the meal' : '散桌以后', 'feast-after');
  const row = el('div', 'feast-home-row');
  row.append(homeButton(english ? 'End & stay for a chat' : '散桌，再坐一会儿', () => end('sit')),
    homeButton(english ? 'End & suggest a walk' : '散桌，问问要不要走走', () => end('walk')));
  fold.appendChild(row);
  return fold;
}

function notesView(data, english, submit, review, memory) {
  const box = el('div', 'feast-notes');
  const notes = data.home?.notes || [];
  box.hidden = !notes.length;
  const archive = homeFold(english ? 'Tucked away' : '收好的纸条', 'feast-notes-away');
  const open = memory.notesOpen ??= new Set();
  const shownFoods = new Set();
  const watch = (fold, id) => {
    fold.open = open.has(id);
    fold.addEventListener('toggle', () => {
      if (fold.isConnected) { if (fold.open) open.add(id); else open.delete(id); }
    });
  };
  watch(archive, 'archive');
  for (const note of notes) {
    const place = homePlace(note.place, english);
    const title = english ? `A note by the ${place.toLowerCase()}` : `${place}的纸条`;
    const fold = homeFold(`${note.favorite ? '★ ' : ''}${title} · ${homeTime(note.at, data.timezone, english)}`, 'feast-paper');
    fold.setAttribute('data-note-id', note.id);
    if (memory?.focusedNoteId === note.id) fold.classList.add('is-focused');
    watch(fold, note.id);
    fold.appendChild(el('p', 'feast-note-text', note.text));
    const food = (data.home?.foods || []).find(item => item.id === note.food);
    if (!note.folded && food && !shownFoods.has(food.id)) {
      const row = foodRow(food, english, submit);
      if (memory?.focusedFoodId === food.id) row.classList.add('is-focused');
      fold.appendChild(row);
      shownFoods.add(food.id);
    }
    if (note.takenAt) fold.appendChild(el('div', 'feast-note', `${english ? 'You ate this portion' : '你吃了这一份'} · ${homeTime(note.takenAt, data.timezone, english)}`));
    if (note.meal) {
      const prefix = note.meal.shared ? (english ? 'Our meal' : '那天同桌') : (english ? 'She ate' : '她吃过了');
      fold.appendChild(homeButton(`${prefix} · ${note.meal.name} · ${homeTime(note.meal.at, data.timezone, english)}`, () => review(note.meal.at), 'feast-note-memory'));
    }
    const actions = el('div', 'feast-home-row feast-note-actions');
    actions.append(homeButton(note.favorite ? (english ? 'Unstar' : '取消收藏') : (english ? 'Star' : '收藏'),
      button => submit({ action: 'favorite', id: note.id, value: !note.favorite }, button), 'feast-star-note'),
    homeButton(note.folded ? (english ? 'Put back out' : '重新放好') : (english ? 'Tuck away' : '收起来'),
      button => submit({ action: 'fold', id: note.id, value: !note.folded }, button), 'feast-fold-note'));
    fold.appendChild(actions);
    (note.folded ? archive : box).appendChild(fold);
  }
  if (notes.some(item => item.folded)) box.appendChild(archive);
  return box;
}

function sharedMealsView(records, timezone, english, expanded = false) {
  const fold = homeFold(english ? 'Meals we shared' : '同桌的片段', 'feast-shared-history');
  fold.open = expanded;
  const plate = items => items.map(item => portionText(item, english) + item.text).join(english ? ', ' : '、');
  for (const item of records) {
    const scene = mealScenesUI[item.scene]?.[english ? 2 : 0];
    const entry = el('div', 'feast-shared-entry');
    entry.append(el('strong', null, [homeTime(item.at, timezone, english), scene].filter(Boolean).join(' · ')),
      el('div', null, `${english ? 'You' : '我'} · ${plate(item.owner)}`), el('div', null, `${english ? 'Her' : '她'} · ${plate(item.pet)}`));
    fold.appendChild(entry);
  }
  return fold;
}

function mealWishView(wish, english, pending, submit) {
  const box = el('div', 'feast-meal-wish');
  box.append(el('small', null, english ? 'On her mind' : '她现在想吃'), el('div', null, wish.text));
  const row = el('div', 'feast-home-row');
  const run = action => () => submit({ action, id: wish.id });
  if (!pending && wish.canPair !== false) row.appendChild(homeButton(english ? 'Preview a meal' : '照着配一桌', run('pairWish'), 'feast-wish-pair'));
  row.append(homeButton(english ? 'Choose in Menu' : '一起挑挑', run('browseWish'), 'feast-wish-browse'),
    homeButton(english ? 'Keep for later' : '先记着', run('rememberWish')),
    homeButton(english ? 'Let it go' : '先放下', run('dismissWish')));
  box.appendChild(row);
  return box;
}

function meetingForm(english, submit, meeting, draft) {
  const title = meeting ? (english ? 'Reschedule' : '改期') : (english ? 'Invite her' : '约她一起');
  const fold = homeFold(title, 'feast-meeting-form');
  const row = el('div', 'feast-home-row');
  const when = homeSelect(english ? 'When' : '什么时候', [
    ['later', english ? 'Someday' : '改天'], ['rain', english ? 'When it rains' : '下次下雨时'], ['time', english ? 'Pick a time' : '选个时间'],
  ], draft.mode || 'later');
  const time = el('input', 'feast-meeting-time');
  time.type = 'datetime-local';
  time.value = draft.time || '';
  time.setAttribute('aria-label', english ? 'Local date and time' : '约定的当地日期和时间');
  time.oninput = () => { draft.time = time.value; };
  const update = () => { draft.mode = when.value; time.hidden = when.value !== 'time'; };
  when.onchange = update;
  update();
  row.append(when, time, homeButton(meeting ? (english ? 'Suggest change' : '提议改期') : (english ? 'Propose' : '提出邀请'), () => {
    const value = when.value === 'time' ? time.value.replace('T', ' ') : when.value;
    submit(meeting ? { action: 'move', id: meeting.id, when: value } : { action: 'propose', when: value });
  }, 'feast-meeting-submit'));
  fold.appendChild(row);
  if (!meeting) fold.appendChild(el('small', 'feast-note', english ? 'Use the idea above. It stays an invitation until she agrees.' : '用上面写的小事邀请她，等她答应了才算约好。'));
  return fold;
}

function meetingRow(meeting, english, submit, draft) {
  const row = el('div', 'feast-meeting');
  const when = meeting.when === 'later' ? (english ? 'Someday' : '改天') : meeting.when === 'rain'
    ? (english ? 'When it rains' : '下次下雨时') : meeting.when;
  const status = meeting.ready ? (english ? 'A good time' : '现在正合适') : meeting.confirmed ? (english ? 'Agreed' : '约好了')
    : meeting.proposedBy === 'owner' ? (english ? 'Your invitation' : '等她答应') : (english ? 'Her invitation' : '她的邀请');
  row.append(el('small', null, `${status} · ${when}`), el('strong', null, meeting.text));
  if (meeting.conflict) row.appendChild(el('span', 'feast-note', english ? `Already planned · ${meeting.conflict}. Plans unchanged.` : `与「${meeting.conflict}」重叠，原安排保留。`));
  const actions = el('div', 'feast-home-row');
  if (meeting.confirmed) {
    actions.appendChild(homeButton(english ? 'We did this together' : '我们已一起做了', () => submit({ id: meeting.id, status: 'done' }), 'feast-met'));
  } else if (meeting.proposedBy === 'coo') {
    actions.appendChild(homeButton(english ? 'Count me in' : '好，约好了', () => submit({ action: 'agree', id: meeting.id }), 'feast-agree'));
  }
  actions.append(meetingForm(english, submit, meeting, draft),
    homeButton(english ? 'Let it go' : '取消', () => submit({ id: meeting.id, status: 'dropped' }), 'feast-cancel-meeting'));
  row.appendChild(actions);
  return row;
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
    style.textContent = INSIGHT_CSS + CSS + VISUAL_CSS + DAY_DINING_CSS;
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
    const english = ctx.language === 'en';
    if (typeof drafts.wishQuery === 'string') {
      state.filter = { query: drafts.wishQuery };
      drafts.menuPage = 'browse';
      state.detail = null;
      delete drafts.wishQuery;
    }
    let shownCount = Math.max(MENU_PAGE, Math.floor(Number(browse.shownCount) || MENU_PAGE));
    let listScroll = browse.listScroll && typeof browse.listScroll === 'object' ? { ...browse.listScroll } : {};
    let anchorDishId = typeof browse.anchorDishId === 'string' ? browse.anchorDishId : null;
    let listScrollOwner = null;
    let disposed = false;
    let listSeq = 0;
    let detailSeq = 0;
    let recommendSeq = 0;
    let filtersOpen = false;
    let morePicks = false;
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
    const view = el('section');
    const waiting = el('div', 'feast-menu-waiting');
    state.page = 'browse';
    const tray = createMealTray(ctx, {
      drafts, state, view, alive, load, report,
      onSaved: (card) => sets.saved(card),
      syncSets: () => sets.lockActions(),
    });
    const sets = createMenuSets(ctx, { view, state, drafts, tray, alive, changePage, updateTable });
    wrap.append(sets.tabs, waiting, sets.status, view, sets.pages.presets, sets.pages.custom, tray.tray);
    root.appendChild(wrap);
    const positions = drafts.menuPositions ??= {};
    function changePage(key) {
      const owner = scrollOwner();
      positions[state.page] = owner.scrollTop || 0;
      captureList();
      state.page = key;
      return () => {
        owner.scrollTop = positions[key] ?? 0;
        if (key === 'browse' && !state.detail) restoreList();
      };
    }
    sets.start();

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
      if (!state.last || state.detail || state.page !== 'browse') return;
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
      if (state.page !== 'browse') return;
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
      if (!f || !alive() || state.page !== 'browse') return;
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
        if (result?.saved) {
          state.pending = result.pending ?? null;
          report(result.message || t.uiSavedRefreshFailed, true);
          await load({ report: false });
          return false;
        }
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
      report(method === 'home' && english ? t.uiActionDone : result?.message ?? t.sayOk);
      return true;
    }

    let savingFood = false;
    async function saveFood(payload, button) {
      if (savingFood || tray.locked() || !alive()) return;
      savingFood = true;
      const detail = state.detail;
      try {
        await act('home', [payload], button);
        if (!alive()) return;
        if (!await load({ report: false })) { report(t.uiRefreshFailed, true, () => load()); return; }
        if (detail && state.detail === detail) await openDetail(detail, { restore: true });
      } finally { savingFood = false; }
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
      morePicks = false;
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
        if (Array.isArray(data.wishlist)) {
          state.wishlist = [...data.wishlist];
          wishlistReadPending = false;
        }
        state.last = data;
        updateTable(data.pending ?? null);
        sets.render();
        if (state.recommendations === null && !filterSnapshot.query) {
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
      filtersOpen = view.querySelector('.feast-menu-filters')?.open ?? filtersOpen;
      view.replaceChildren();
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
      wrap.appendChild(pantryFold(data.home?.foods, english, saveFood, drafts));

      const shortcuts = el('div', 'feast-menu-shortcuts');
      const activeLabels = [];
      shortcuts.setAttribute('aria-label', t.menuFilterGroup);
      for (const [quick, label] of [['all', t.quickAll], ['liked', t.quickLiked], ['untried', t.quickUntried], ['recent', t.quickRecent], ['wishlist', wishes.filter]]) {
        const button = el('button', (state.filter.quick || 'all') === quick ? 'is-on' : null, label);
        button.setAttribute('aria-pressed', String((state.filter.quick || 'all') === quick));
        button.setAttribute('data-menu-control', `quick-${quick}`);
        if (quick !== 'all' && state.filter.quick === quick) activeLabels.push(label);
        button.onclick = () => { state.filter.quick = quick; changeFilter(); };
        shortcuts.appendChild(button);
      }
      const filterSet = el('div', 'feast-filter-set');
      filterSet.append(el('span', null, ctx.language === 'en' ? 'History' : '按记录'), shortcuts);

      const scenes = el('div', 'feast-scene-filters');
      scenes.setAttribute('role', 'group');
      scenes.setAttribute('aria-label', t === TABLE.zh ? '用餐场景' : 'Meal mood');
      for (const [value, label] of sceneFilters(ctx.language)) {
        const button = el('button', null, label);
        button.setAttribute('aria-pressed', String((state.filter.quickFilter ?? '') === value));
        button.setAttribute('data-menu-control', `scene-${value || 'all'}`);
        if (value && state.filter.quickFilter === value) activeLabels.push(label);
        button.onclick = () => { state.filter.quickFilter = value; changeFilter(); };
        scenes.appendChild(button);
      }
      filterSet.append(el('span', null, ctx.language === 'en' ? 'Mood' : '按口味'), scenes);
      const filters = el('details', 'feast-menu-filters');
      filters.open = filtersOpen;
      const filterHeading = el('summary', null, [english ? 'Filters' : '筛选', ...activeLabels].join(' · '));
      filterHeading.setAttribute('data-menu-control', 'filters');
      filters.append(filterHeading, filterSet);
      const filterRow = el('div', 'feast-filter-row');
      filterRow.appendChild(filters);
      if (activeLabels.length || state.filter.category || state.filter.cuisine) {
        const reset = el('button', 'feast-reset-filters', english ? 'Clear filters' : '清除筛选');
        reset.type = 'button';
        reset.onclick = () => {
          state.filter = state.filter.query ? { query: state.filter.query } : {};
          filterHeading.focus({ preventScroll: true });
          changeFilter();
        };
        filterRow.appendChild(reset);
      }
      wrap.appendChild(filterRow);
      if (state.filter.quick === 'wishlist') wrap.appendChild(el('h2', 'feast-block-t', wishes.title));

      const discovery = el('section', 'feast-menu-discover');
      discovery.setAttribute('aria-label', t.discover);
      const discoverHead = el('div', 'feast-menu-discover-head');
      discoverHead.appendChild(el('h2', 'feast-block-t', t.discover));
      const discover = el('button', 'feast-reroll', t.rerollMenu);
      discover.setAttribute('data-menu-control', 'reroll');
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
          const actions = el('div', 'feast-pick-actions');
          actions.append(wishlistButton(dish), tray.toggleButton(dish), quickServe(dish));
          recommendation.append(choice, tasteTags(dish, t), insightTags(dish, ctx.language), actions);
          picks.appendChild(recommendation);
        }
        if (picks.children.length > 1) {
          const expand = el('button', 'feast-more-picks');
          expand.type = 'button';
          expand.setAttribute('data-menu-control', 'more-picks');
          const showPicks = () => {
            expand.textContent = morePicks ? (english ? 'Show one' : '收起') : (english ? 'Show more' : '多看几道');
            expand.setAttribute('aria-expanded', String(morePicks));
            if (morePicks) picks.classList.remove('is-single');
            else picks.classList.add('is-single');
            [...picks.children].forEach((card, index) => { card.hidden = !morePicks && index > 0; });
          };
          expand.onclick = () => { morePicks = !morePicks; showPicks(); };
          showPicks();
          discoverHead.appendChild(expand);
        }
        discovery.appendChild(picks);
      }
      if (!state.filter.query && state.filter.quick !== 'wishlist' && data.items.length) wrap.appendChild(discovery);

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
        const actions = el('div', 'feast-pick-actions');
        actions.append(wishlistButton(d), tray.toggleButton(d), quickServe(d));
        entry.append(card, actions);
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

    function updateTable(pending) {
      if (!alive()) return;
      state.pending = pending;
      tray.render();
      pendingBox = null;
      waiting.replaceChildren();
      if (!pending) return;
      const strip = el('div', 'feast-strip');
      strip.appendChild(el('b', null, `🍽 ${pending.tableName || pending.name || t.comboTable}`));
      if (pending.isTable && pending.left?.length) {
        strip.append(el('span', 'feast-dim', t.comboLeft(pending.remaining, pending.total)), el('span', null, pending.left.join(' · ')));
      } else strip.appendChild(el('span', 'feast-dim', `${t.pending} · ${t.pendingHint}`));
      const left = el('span', 'feast-left', t.pendingLeft(remainMin(pending)));
      const back = el('button', null, t.retract);
      back.onclick = async () => {
        if (!alive() || back.disabled || tray.locked()) return;
        back.disabled = true;
        try {
          const result = await ctx.invoke('retract', []);
          if (!alive()) return;
          if (!result?.ok) { report(result?.message ?? t.retractNone, true); return; }
          report(result.message ?? t.retracted(pending.name ?? ''));
          if (!await load({ report: false })) report(t.uiSavedRefreshFailed, true, () => load());
        } catch (err) {
          report(t.failed(err?.message ?? err), true);
        } finally { if (alive()) back.disabled = false; }
      };
      strip.append(back, left);
      pendingBox = { el: left, p: pending };
      waiting.appendChild(strip);
    }

    function quickServe(dish) {
      const button = el('button', 'feast-btn-primary feast-quick-serve', t.serve);
      button.disabled = tray.locked();
      button.setAttribute('aria-label', `${t.serve}: ${dish.name}`);
      button.onclick = async () => {
        if (!alive() || button.disabled || tray.locked()) return;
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
      updateTable(data.pending ?? null);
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
      const serve = el('button', 'feast-btn-primary feast-detail-serve', t.serve);
      serve.disabled = tray.locked();
      serve.onclick = async () => {
        if (!alive() || tray.locked()) return;
        const dishId = d.id;
        const dishName = d.name;
        const detailToken = detailSeq;
        serve.disabled = true;
        serve.textContent = t.serving;
        let result;
        try {
          result = await ctx.invoke('feed', [dishId]);
          if (!result?.ok && !result?.saved) { report(result?.message ?? t.sayNo, true); return; }
        } catch (err) {
          report(t.failed(err?.message ?? err), true);
          return;
        } finally {
          if (alive()) { serve.disabled = false; serve.textContent = t.serve; }
        }
        if (!alive()) return;
        state.pending = result.pending ?? null;
        if (result.saved) report(result.message || t.uiSavedRefreshFailed, true);
        else report(t.uiServeWaiting(result.dish?.name ?? dishName));
        if (detailToken === detailSeq && state.detail === dishId) await backToList();
        const refreshed = await load({ report: false });
        if (alive() && !refreshed) report(t.uiSavedRefreshFailed, true, () => load());
      };
      head.append(wishlistButton(d), tray.toggleButton(d), serve);
      box.appendChild(head);
      const saved = state.last?.home?.foods?.find(food => food.dish === d.id);
      const table = state.pending?.leftItems?.some(dish => dish.id === d.id) ? state.pending : null;
      box.appendChild(saved ? foodRow(saved, english, saveFood) : keepDishFold(d, english, saveFood, table));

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
      searchNode = null;
      view.replaceChildren(box);
      return true;
    }

    const restoredDetail = state.detail;
    const restoreCardFocus = memory.drafts.menuVisited === true && !restoredDetail;
    memory.drafts.menuVisited = true;
    await load({ focusCard: restoreCardFocus });
    if (alive() && restoredDetail && state.detail === restoredDetail) await openDetail(restoredDetail, { restore: true });

    let checkingTable = false;
    async function checkTable() {
      if (checkingTable || tray.locked() || !state.pending || composing || searchTimer) return;
      const previous = state.pending;
      checkingTable = true;
      try {
        const result = await ctx.invoke('pending', []);
        if (!alive() || state.pending !== previous || tray.locked() || !result || !('pending' in result)) return;
        if (JSON.stringify(result.pending) !== JSON.stringify(previous)) await load({ report: false });
      } catch {
        if (alive() && state.pending === previous) report(t.uiRefreshFailed, true, () => load());
      } finally {
        checkingTable = false;
      }
    }
    const ticker = alive() ? ctx.interval?.(() => {
      if (!alive()) return;
      if (pendingBox) {
        const left = remainMin(pendingBox.p);
        if (left > 0) {
          pendingBox.el.textContent = t.pendingLeft(left);
          void checkTable();
        }
        else {
          pendingBox.el.textContent = t.pendingGone;
          void load();
        }
      } else if (state.pending) void checkTable();
    }, 30_000) : null;

    return { dispose() {
      if (disposed) return;
      positions[state.page] = scrollOwner().scrollTop || 0;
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
    style.textContent = INSIGHT_CSS + CSS + VISUAL_CSS + DAY_DINING_CSS;
    root.appendChild(style);
    const memory = await viewMemory(ctx, 'together');
    if (!alive()) return { dispose() {} };
    const status = el('div', 'feast-feedback feast-view-status');
    status.setAttribute('role', 'status');
    const wrap = el('div', 'feast-together-page');
    root.append(status, wrap);
    let data = null;
    let activeTab = 'recommend';
    let diningOptions = null;
    let filter = { ...(memory.drafts.togetherFilter ?? {}) };
    let allItems = [];
    let recommendations = null;
    let allLoaded = false;
    let request = 0;
    let msg = '';
    let msgBad = false;
    const drafts = memory.drafts;
    const english = ctx.language === 'en';
    const setup = {};
    const saveFood = payload => act('home', [payload.action === 'share' && !data.together?.active ? { ...payload, ...setup } : payload]);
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
      group.setAttribute('aria-label', t.togetherQuickNotes);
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
      if (['invite', 'accept'].includes(method) && setup.scene) {
        args = [{ ...args[0], scene: setup.scene, prepared: Boolean(setup.prepared) }];
      }
      const focusName=captureFocus();writing=true;retryRead=null;savedNotice='';lock();
      try {
        const r = await ctx.invoke(method, args);
        if (!alive()) return;
        if (r?.ok === false && !r.saved && !r.stale) { say(r.message || t.uiActionFailed, true); return; }
        if (method === 'invite' && !r?.stale) drafts.inviteDraft = '';
        if ((['invite', 'accept', 'end'].includes(method) || args[0]?.action === 'share') && !r?.stale) { setup.scene = ''; setup.prepared = false; }
        if (method === 'take' && args[0]?.note && !r?.stale) drafts.noteDraft = '';
        savedNotice = r?.stale && ctx.language === 'en' ? t.togetherStale
          : r?.ok === false ? r.message : method === 'invite' ? t.uiInviteSent
            : method === 'reply' ? (args[0].ok ? t.togetherBackYes : t.togetherBackNoDone) : t.uiActionDone;
        say(savedNotice, r?.ok === false);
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

    function tableDishes(pending) {
      const list = el('div', 'feast-shared-dishes');
      list.setAttribute('role', 'group');
      list.setAttribute('aria-label', t.togetherOnTable(pending.remaining));
      for (const dish of pending.leftItems) {
        const row = el('div', 'feast-shared-dish');
        const title = el('strong', null, (dish.food ? portionText(dish.food, english) : '') + dish.name);
        title.appendChild(el('small', null, dish.category));
        const bite = el('button', 'feast-table-bite', t.togetherBiteThis);
        const take = el('button', 'feast-table-take', dish.food ? (english ? 'I ate this portion' : '这份我吃了') : t.togetherTakeThis);
        const source = { fromTable: true, at: pending.at, ...(dish.food ? { revision: dish.food.revision } : {}) };
        bite.setAttribute('aria-label', `${t.togetherBiteThis} · ${dish.name}`);
        bite.onclick = () => void act('bite', [dish.id, source]);
        take.setAttribute('aria-label', `${take.textContent} · ${dish.name}`);
        take.onclick = () => void act('take', [{ id: dish.id, ...(dish.food ? { portion: dish.food.revision } : {}) }, source]);
        row.append(title, bite, take);
        if (dish.food && !dish.canSplit) {
          const back = el('button', 'feast-put-back', english ? 'Put back' : '放回去');
          back.onclick = () => saveFood({ action: 'putBack', id: dish.food.id, revision: dish.food.revision });
          row.appendChild(back);
        } else if (dish.food || !data.home?.foods?.some(food => food.dish === dish.id)) {
          row.appendChild(keepDishFold(dish, english, saveFood, pending, data.together.mealId));
        }
        list.appendChild(row);
      }
      return list;
    }

    function mealNotes(together) {
      const notes = el('div', 'feast-meal-notes');
      const owner = together.ownerAte?.[0];
      const bite = together.bites?.[0];
      if (bite?.name) notes.appendChild(el('span', null, t.togetherSharedBite(bite.name, together.biteCount)));
      if (owner?.name || owner?.note) notes.appendChild(el('span', null, t.togetherYourPlate(portionText(owner, english) + (owner.name || owner.note))));
      if (notes.children.length) notes.setAttribute('aria-live', 'polite');
      return notes;
    }

    function companyButton(company, submit) {
      const button = el('button', 'feast-company-choice', t.togetherCompany[company]);
      button.type = 'button';
      button.setAttribute('data-company', company);
      button.onclick = () => submit(company);
      return button;
    }

    function render() {
      if (!alive() || !data) return;
      const tg = data.together ?? { active: false, invite: null, lastEnd: null };
      const waiting = !tg.active && data.pending?.left?.length > 0;
      const notesOpen = wrap.querySelector('.feast-quick-notes')?.open;
      const plateOpen = wrap.querySelector('.feast-own-plate')?.open;
      const sceneOpen = wrap.querySelector('.feast-scene')?.open;
      const afterOpen = wrap.querySelector('.feast-after')?.open;
      wrap.replaceChildren();
      if(ctx.language==='en')wrap.appendChild(el('p','feast-note',t.uiContentLanguage));
      const strip = el('div', 'feast-together');
      const head = el('div', 'feast-together-h');
      if (tg.active) {
        const heading = el('h2', 'feast-daily-title', `🍽 ${t.togetherNow(tg.elapsedMin, t.togetherCompanyTitle[tg.company])}`);
        heading.tabIndex = -1;
        head.appendChild(heading);
        const end = el('button', null, t.togetherEnd);
        end.onclick = () => void act('end');
        head.appendChild(end);
      } else {
        const title = tg.invite ? t.togetherHerAsk(tg.invite.leftMin)
          : waiting ? t.togetherOnTable(data.pending.remaining) : t.togetherPageIdle;
        const heading = el('h2', 'feast-daily-title', title);
        heading.tabIndex = -1;
        head.appendChild(heading);
      }
      strip.appendChild(head);
      if (waiting) {
        const dishes = el('div', 'feast-meal-waiting');
        for (const name of data.pending.left) dishes.appendChild(el('span', 'feast-card-n', name));
        strip.appendChild(dishes);
      }
      const scene = mealSceneView(tg, english, setup);
      if (scene && tg.active) strip.appendChild(scene);

      if (tg.active) {
        if (tg.empty) {
          const wait = el('div', 'feast-together-row');
          wait.appendChild(el('span', null, t.togetherPageEmpty(tg.emptyLeftMin)));
          strip.appendChild(wait);
        }
        const row = el('div', 'feast-together-row');
        if (data.pending) row.appendChild(el('span', null, t.togetherOnTable(data.pending.remaining)));
        if (data.pending?.left?.length && !data.pending.leftItems?.length) row.appendChild(el('span', 'feast-dim', data.pending.left.join('、')));
        if (row.children.length) strip.appendChild(row);
        if (data.pending?.leftItems?.length) strip.appendChild(tableDishes(data.pending));
        const notes = mealNotes(tg);
        if (notes.children.length) strip.appendChild(notes);
        if (tg.company === 'pet' && !tg.ownerAte?.length) strip.appendChild(el('p', 'feast-note', t.togetherCompanyHint));
        if (tg.backPending) {
          const reply = el('div', 'feast-together-bar feast-meal-reply');
          const ask = el('span', null, t.togetherBack(tg.backPending.name));
          const yes = el('button', 'feast-btn-primary', t.togetherBackOk);
          yes.onclick = () => void act('reply', [{ ok: true }]);
          const no = el('button', null, t.togetherBackNo);
          no.onclick = () => void act('reply', [{ ok: false }]);
          reply.append(ask, yes, no);
          strip.appendChild(reply);
        }
        const bar = el('div', 'feast-together-bar');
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
        if (tg.company === 'owner' && !tg.ownerAte?.length) {
          const plate = el('details', 'feast-own-plate');
          plate.open = plateOpen ?? Boolean(drafts.noteDraft);
          plate.append(el('summary', null, t.togetherOwnerMore), bar);
          strip.appendChild(plate);
        } else strip.appendChild(bar);
      } else if (tg.invite) {
        strip.appendChild(el('p','feast-note',t.togetherDeclineHint));
        const bar = el('div', 'feast-together-bar feast-company-answer');
        const yes = el('button', 'feast-btn-primary', t.togetherAccept);
        const accept = company => void act('accept', [{ at: tg.invite.at, company }]);
        yes.onclick = () => accept('');
        const no = el('button', null, t.togetherDecline);
        no.onclick = () => void act('decline');
        bar.append(yes, companyButton('owner', accept), no);
        strip.appendChild(bar);
      } else {
        const bar = el('div', 'feast-together-bar');
        const note = el('input', 'feast-search feast-invite-note');
        note.placeholder = t.togetherInvitePh;note.setAttribute('aria-label',t.togetherInvitePh);
        note.value = drafts.inviteDraft ?? '';
        note.oninput = () => { drafts.inviteDraft = String(note.value ?? ''); };
        const inv = el('button', 'feast-btn-primary', t.togetherInvite);
        const invite = company => {
          const said = String(note.value ?? '').trim();
          const options = said ? { note: said } : {};
          if (company) options.company = company;
          void act('invite', [said || company ? options : undefined]);
        };
        inv.onclick = () => invite('');
        bar.append(note, inv);
        strip.appendChild(bar);
        const extras = el('div', 'feast-company-options');
        const hint = el('div', 'feast-invite-hint');
        const quick = el('details', 'feast-quick-notes');
        quick.open = Boolean(notesOpen);
        quick.append(el('summary', null, t.togetherQuickNotes), noteCapsules(note, 'inviteDraft'));
        extras.append(companyButton('owner', invite), companyButton('pet', invite));
        hint.append(el('span', 'feast-note', t.togetherIntro), quick);
        strip.append(extras, hint);
      }
      if (!tg.active) {
        scene.open = Boolean(sceneOpen);
        strip.appendChild(scene);
      }
      if (data.home?.foods?.some(food => !food.onTable)) strip.appendChild(pantryFold(data.home.foods, english, saveFood, drafts));
      if (tg.active) {
        const after = mealAfterView(english, choice => act('end', [{ after: choice }]));
        after.open = Boolean(afterOpen);
        strip.appendChild(after);
      }
      wrap.appendChild(strip);
      const diningKey = tg.active ? tg.at : waiting ? `waiting-${data.pending.at}` : null;
      if (diningKey === null) diningOptions = null;
      let choices = wrap;
      if (waiting || (tg.active && (tg.company === 'pet' || data.pending?.remaining || tg.empty || tg.ownerAte?.length || tg.biteCount))) {
        const options = el('details', 'feast-meal-options');
        options.open = diningOptions?.at === diningKey ? diningOptions.open : tg.company !== 'pet' && activeTab !== 'recommend';
        options.appendChild(el('summary', null, t.togetherMoreFood));
        options.addEventListener('toggle', () => {
          if (alive() && wrap.contains(options)) diningOptions = { at: diningKey, open: options.open };
        });
        wrap.appendChild(options);
        choices = options;
      }
      renderTabs(choices);
      if (activeTab === 'wishlist') {
        renderWishlist(tg, choices);
      } else if (!tg.active && activeTab === 'recommend') {
        if (tg.lastEnd && !waiting) choices.appendChild(el('div', 'feast-count', t.togetherLastEnd(togetherWhy(tg.lastEnd.why))));
        const preview = block(t.togetherPreview);
        const picks = el('div', 'feast-together-picks feast-together-preview');
        for (const dish of (recommendations ?? []).slice(0, 3)) {
          const card = flavorBand(el('div', 'feast-block feast-together-dish'), dish);
          card.appendChild(el('div', 'feast-card-n', dish.name));
          const meta = [dish.cuisine, dish.category].filter(Boolean).join(' · ');
          if (meta) card.appendChild(el('div', 'feast-card-m', meta));
          const tags = el('div', 'feast-preview-tags');
          tags.append(tasteTags(dish, t), insightTags(dish, ctx.language));
          card.appendChild(tags);
          const invite = el('button', 'feast-invite-dish', t.togetherSuggestDish);
          invite.setAttribute('aria-label', `${t.togetherSuggestDish} · ${dish.name}`);
          invite.disabled = Boolean(tg.invite);
          invite.onclick = () => void act('invite', [{ note: [drafts.inviteDraft, t.inviteDish(dish.name)].filter(Boolean).join(' · ') }]);
          card.appendChild(invite);
          picks.appendChild(card);
        }
        preview.appendChild(picks);
        choices.appendChild(preview);
      } else if (activeTab === 'recommend') {
        renderRecommendations(tg, choices);
      } else {
        renderMenu(data, tg, choices);
      }
      showStatus(msg, msgBad);
      if (writing || readPending) lock();
    }

    function renderTabs(choices) {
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
      choices.appendChild(tabs);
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

    function renderWishlist(tg, choices) {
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
          else if (tg.invite) void act('accept', [{ at: tg.invite.at }]);
          else void act('invite', [{ note: [drafts.inviteDraft, t.inviteDish(dish.name)].filter(Boolean).join(' · ') }]);
        };
        const remove = el('button', null, wishlistText.remove);
        remove.setAttribute('aria-label', `${wishlistText.remove}: ${dish.name}`);
        remove.onclick = () => void act('wishlist', [{ dishId: dish.id, wanted: false }]);
        actions.append(feed, share, remove);
        card.appendChild(actions);
        picks.appendChild(card);
      }
      choices.appendChild(picks);
    }

    function renderRecommendations(tg, choices) {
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
      choices.appendChild(head);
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
      choices.appendChild(picks);
    }

    function renderMenu(snapshot, tg, choices) {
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
      choices.appendChild(bar);
      choices.appendChild(el('div', 'feast-count', t.togetherAllCount(snapshot.matched ?? 0)));
      if (!allItems.length) choices.appendChild(el('div', 'feast-empty', t.togetherNoResult));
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
          : tg.invite ? void act('accept', [{ at: tg.invite.at }]) : void act('invite', [{ note: t.inviteDish(d.name) }]);
        row.append(feed, bite);
        grid.appendChild(row);
      }
      if (allItems.length) choices.appendChild(grid);
      if (allItems.length < (snapshot.matched ?? 0)) {
        const more = el('button', null, t.togetherMore(Math.min(PAGE, snapshot.matched - allItems.length)));
        more.onclick = () => void load(true, { force: true, append: true });
        choices.append(more, el('span', 'feast-count', t.togetherShown(allItems.length, snapshot.matched)));
      }
    }

    function togetherWhy(why) {
      return why === 'finished' ? t.togetherEndWhyFinished
        : why === 'ttl' ? t.togetherEndWhyTtl
          : why === 'her' ? t.togetherEndWhyHer : t.togetherEndWhyOwner;
    }

    await load();
    const ticker=ctx.interval?.(()=>{if(alive()&&!writing&&!loading&&!readPending&&!wrap.querySelector('.feast-keep-dish[open]'))void load(true,{force:true});},60_000);
    return { dispose() { disposed = true;request++;ticker?.dispose?.();root.replaceChildren(); } };
  },
};


const historyPanel = {
  async mount(ctx) {
    const t = tableFor(ctx.language);
    const memories = t === TABLE.zh
      ? { title: '她喜欢过的菜', count: (count) => `吃过 ${count} 次` }
      : { title: 'Dishes she liked', count: (count) => `Eaten ${count} ${count === 1 ? 'time' : 'times'}` };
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
    style.textContent = INSIGHT_CSS + CSS + VISUAL_CSS + DAY_DINING_CSS;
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
      let time = `${String(when.getHours()).padStart(2, '0')}:${String(when.getMinutes()).padStart(2, '0')}`;
      if (data.heatmapTimezone) try {
        time = when.toLocaleTimeString('en-GB', { timeZone: data.heatmapTimezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
      } catch {}
      return { key, label, time, iso: when.toISOString() };
    }
    function renderRecent() {
      const content = el('div');
      const count = el('p', 'feast-count');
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
        content.appendChild(count);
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
      const sections = [];
      const front = [];
      const hasMeals = data.total > 0 || data.recent.length || data.heatmapDays?.some(day => day?.meals?.length);
      if (hasMeals) front.push(weeklySummaryCard(data, ctx.language));
      if (data.shared?.length) front.push(sharedMealsView(data.shared, data.heatmapTimezone, ctx.language === 'en',
        Boolean(wrap.querySelector('.feast-shared-history')?.open)));
      if (data.recent.length) front.push(block(t.recent, renderRecent()));
      const stats = el('span', 'feast-stats feast-history-stats');
      // known is the server's full distinct count; top is capped to twelve rows.
      for (const [label, value] of [[t.statTotal, data.total], [t.statToday, data.today], [t.statKnown, data.known ?? 0]]) {
        const stat = el('span', 'feast-stat');
        stat.appendChild(el('span', 'feast-stat-v', value));
        stat.appendChild(el('span', 'feast-stat-k', label));
        stats.appendChild(stat);
      }
      const overview = el('span', 'feast-block feast-history-overview');
      overview.append(el('span', 'feast-block-t', t.historyOverview), stats);
      const { heatmap, recentTaste, days } = historyVisuals(data.recent, t, Date.now(), data.heatmapDays, data.heatmapTimezone);
      const heat = el('div');
      heat.appendChild(heatmap);
      const detail = el('section', 'feast-heatmap-detail');
      detail.setAttribute('aria-label', t.historyDayTitle);
      detail.setAttribute('aria-live', 'polite');
      heat.appendChild(detail);
      if (!days.some((day) => day.date === selectedHeatDate)) selectedHeatDate = null;
      const cells = [...heatmap.querySelectorAll('.feast-heat-cell')];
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
            const when = recentWhen(meal.at);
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
          const when = recentWhen(note.at);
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
      if (!hasMeals) {
        const empty = el('div');
        empty.appendChild(el('p', 'feast-history-note', t.historyEmpty));
        const steps = el('ol', 'feast-history-steps');
        steps.appendChild(el('li', null, t.historyEmptyMenu));
        steps.appendChild(el('li', null, t.historyEmptyReturn));
        empty.appendChild(steps);
        front.push(block(t.historyStart, empty));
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
      if (data.reactions?.length) {
        const content = el('div');
        const list = el('ul', 'feast-list feast-history-list');
        for (const reaction of data.reactions) {
          const row = el('li', 'feast-item');
          const word = reaction.liked === true ? t.like : reaction.liked === false ? t.dislike : t.ok;
          row.appendChild(el('span', 'feast-item-t', word));
          row.appendChild(el('span', 'feast-item-n', `${reaction.name || reaction.id}${reaction.note ? `——${reaction.note}` : ''}`));
          list.appendChild(row);
        }
        content.appendChild(list);
        front.push(block(t.reactions, content));
      }
      const archive = el('details', 'feast-history-archive');
      archive.open = Boolean(wrap.querySelector('.feast-history-archive')?.open);
      const summary = el('summary', null, t === TABLE.zh ? '饮食日历、口味与统计' : 'Food calendar, tastes and stats');
      summary.appendChild(overview);
      archive.append(summary, ...sections);
      if (hasMeals || data.reactions?.length || data.heatmapDays?.some(day => day?.notes?.length) || data.profile?.lines?.length) front.unshift(archive);
      wrap.replaceChildren(...front);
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
  const seen = new Set();
  return (Array.isArray(items) ? items : []).filter((it) => {
    if (!COTTAGE_DEFAULT_MAP[it?.id] || seen.has(it.id)) return false;
    seen.add(it.id); return true;
  }).map(({ id, x, y, width, height }, i) => ({
    id, x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height), zIndex: i + 1,
  }));
}

/** Ephemeral scene geometry only; never part of the saved furniture layout. */
function cottageResolveTraceBoxes(traces, items, opts = {}) {
  const furniture = Array.isArray(items) ? items : [], boxes = [], counts = new Map();
  const overlap = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x))
    * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const ctrl = !opts.hideController && furniture.find(it => it.id === 'controller');
  const obstacle = ctrl ? { x: ctrl.x - 4, y: ctrl.y - 4, w: ctrl.width + 8, h: ctrl.height + 8 } : null;
  const bounds = COTTAGE_CANVAS_SPEC.roomBounds;
  for (const trace of Array.isArray(traces) ? traces : []) {
    if (!trace) continue;
    const anchorId = trace.furnitureId, kind = trace.kind;
    const it = furniture.find(item => item.id === anchorId);
    if (!it && anchorId !== 'window') continue;
    const tableDish = anchorId === 'coffee-table' && (kind === 'plate' || kind === 'food');
    const key = `${anchorId}:${tableDish ? 'plate' : kind}`, index = counts.get(key) || 0;
    counts.set(key, index + 1);
    let rx, ry, vw, vh, baseWidth;
    if (anchorId === 'kitchenette') {
      if (kind === 'note') [rx, ry, vw, vh] = [0.28, 0.40, 28, 26];
      else if (kind === 'food') [rx, ry, vw, vh] = [0.62, 0.34, 34, 30];
      baseWidth = 175;
    } else if (anchorId === 'kitchen-wall-shelf') {
      if (kind === 'note') [rx, ry, vw, vh] = [0.28, 0.56, 26, 24];
      else if (kind === 'food') [rx, ry, vw, vh] = [0.68, 0.50, 30, 26];
      baseWidth = 122;
    } else if (anchorId === 'coffee-table') {
      if (kind === 'note') [rx, ry, vw, vh] = [0.24, 0.54, 26, 24];
      else if (tableDish && index < 3) [rx, ry, vw, vh] = [...[[0.28, 0.28], [0.56, 0.56], [0.74, 0.36]][index], 30, 22];
      else if (kind === 'cup') [rx, ry, vw, vh] = [0.76, 0.54, 20, 22];
      baseWidth = 96;
    } else if (anchorId === 'bookshelf' && (kind === 'book' || kind === 'bookmark')) {
      [rx, ry, vw, vh, baseWidth] = [0.64, 0.78, 30, 22, 115];
    } else if (anchorId === 'window' && kind === 'sketch') {
      [vw, vh] = [38, 29];
    } else if (anchorId === 'window' && kind === 'note') [vw, vh] = [26, 24];
    if (!vw) continue;
    const scale = baseWidth ? Math.max(0.7, Math.min(1.5, it.width / baseWidth)) : 1;
    const w = vw * scale, h = vh * scale;
    let cx = anchorId === 'window' ? 358 : it.x + it.width * rx;
    let cy = anchorId === 'window' ? 390 : it.y + it.height * ry;
    if (kind === 'sketch') { cx = 407; cy = 374; }
    if (anchorId === 'kitchenette' && kind === 'food' && index) cx += Math.ceil(index / 2) * (index % 2 ? -24 : 24) * scale;
    if (anchorId === 'coffee-table') {
      const placed = boxes.filter(box => box.anchorId === anchorId);
      const candidates = [
        [rx, ry], [0.22, 0.52], [0.24, 0.26], [0.76, 0.56], [0.48, 0.60], [0.20, 0.38],
        [0.22, 0.74], [0.52, 0.74], [0.80, 0.74], [0.14, 0.44], [0.86, 0.44],
        [0.22, 0.82], [0.52, 0.82], [0.80, 0.82],
      ]
        .map(([sx, sy]) => ({ x: it.x + it.width * sx - w / 2, y: it.y + it.height * sy - h / 2, w, h }))
        .filter(box => !obstacle || overlap(box, obstacle) === 0);
      // No safe table space: retain the text entry instead of covering the controller.
      if (!candidates.length) continue;
      const score = box => placed.reduce((area, other) => area + overlap(box, other), 0);
      const best = candidates.reduce((a, b) => score(b) < score(a) ? b : a);
      cx = best.x + w / 2; cy = best.y + h / 2;
    }
    const hitW = Math.max(w + 10, 36), hitH = Math.max(h + 10, 36);
    const hitX = Math.max(bounds.minX, Math.min(bounds.maxX, cx - hitW / 2));
    const hitY = Math.max(bounds.minY, Math.min(bounds.maxY, cy - hitH / 2));
    boxes.push({ trace, anchorId, drawAfter: anchorId, x: cx - w / 2, y: cy - h / 2, w, h,
      hitX, hitY, hitW: Math.max(0, Math.min(bounds.maxX, cx + hitW / 2) - hitX),
      hitH: Math.max(0, Math.min(bounds.maxY, cy + hitH / 2) - hitY), zOrder: it?.zIndex ?? 0 });
  }
  return boxes;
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
const COTTAGE_LIGHT_REF = {
  'wall-fairy-lights': [412, 91],
  'floor-lamp': [58, 158],
  nightstand: [75, 94],
  television: [102, 119],
  'game-console': [40, 28],
};
const COTTAGE_BREATH_ACTS = new Set(['sleeping', 'idle', 'watching', 'looking_outside']);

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

function cottagePageTurnProgress(nowSec, motion = true) {
  if (!motion || !Number.isFinite(nowSec)) return 0;
  const period = 5.4, dur = 0.65;
  const phase = ((nowSec % period) + period) % period;
  if (phase < period - dur) return 0;
  return Math.max(0, Math.min(1, (phase - (period - dur)) / dur));
}

function cottageBreathOffset(activity, nowSec, tempo = 1, motion = true) {
  if (!motion || !COTTAGE_BREATH_ACTS.has(activity) || !Number.isFinite(nowSec)) return 0;
  const t = Number.isFinite(Number(tempo)) && Number(tempo) > 0 ? Math.max(0.5, Math.min(2, Number(tempo))) : 1;
  const speed = activity === 'sleeping' ? 1.15 : 1.55;
  return Math.sin(nowSec * speed * t) * 1.1;
}

function cottageSunPosition(minute) {
  const fraction = Math.max(0, Math.min(1, ((Number.isFinite(minute) ? minute : 720) - 360) / 720));
  return { shift: Math.round(126 * (fraction - 0.5)), reach: Math.round(54 * Math.abs(fraction * 2 - 1)),
    intensity: 0.38 + 0.62 * Math.sin(Math.PI * fraction) };
}

function cottageDrawDaylight(context, environment, seconds, motion) {
  const { timeOfDay, windowWeather, minute } = environment;
  if (timeOfDay === 'night') return;
  const sunny = cottageNormalizeWeather(windowWeather) === 'sun';
  const { shift, reach, intensity } = cottageSunPosition(minute);
  context.save();
  const light = context.createLinearGradient(355, 388, 555 + shift, 531 + reach);
  light.addColorStop(0, sunny ? 'rgba(255,245,201,.04)' : 'rgba(152,188,217,.13)');
  light.addColorStop(0.58, sunny ? `rgba(255,246,191,${0.27 * intensity})` : 'rgba(152,188,217,.06)');
  light.addColorStop(1, 'rgba(255,240,205,0)');
  context.fillStyle = light;
  context.beginPath();
  context.moveTo(292, 403); context.lineTo(424, 368);
  context.lineTo(660 + shift, 505 + reach); context.lineTo(470 + shift, 599 + reach);
  context.closePath(); context.fill();
  if (sunny && motion) {
    for (let index = 0; index < 12; index++) {
      const age = (index * 0.317 + seconds / (9 + index % 5)) % 1;
      const left = 328 + index * 13 + Math.sin(seconds * 0.59 + index * 2) * 8 + shift * 0.25;
      const top = 418 + (index * 41 % 95) - 64 * age;
      context.fillStyle = `rgba(255,255,225,${0.72 * Math.sin(age * Math.PI)})`;
      context.beginPath(); context.arc(left, top, 0.85 + index % 3 * 0.32, 0, Math.PI * 2); context.fill();
    }
  }
  context.restore();
}

function cottageDrawCurtain(context, seconds, weather) {
  const sway = Math.sin(seconds * 0.93) * 2.3 + Math.sin(seconds * 1.67) * 0.8;
  const wind = weather === 'rain' ? 0.55 : 1;
  context.save();
  for (const [left, top, length, side] of [[284, 371, 72, 1], [451, 317, 66, -1]]) {
    context.save(); context.translate(left, top);
    const hem = side * (4.8 + wind * sway);
    context.fillStyle = 'rgba(255,252,235,.40)';
    context.beginPath(); context.moveTo(0, 0);
    context.quadraticCurveTo(side * 10, length * 0.43, hem + 14 * side, length);
    context.quadraticCurveTo(hem + 7 * side, length + 5, hem - 5 * side, length);
    context.quadraticCurveTo(-side * 6, length * 0.6, 0, 0); context.fill();
    context.strokeStyle = 'rgba(255,255,249,.63)'; context.lineWidth = 1.5;
    context.beginPath(); context.moveTo(2 * side, 6);
    context.quadraticCurveTo(3 * side, length * 0.7, hem + 5 * side, length); context.stroke();
    context.restore();
  }
  context.restore();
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
    if (timeOfDay === 'night') {
      const ng = wctx.createLinearGradient(0, y, 0, y + h);
      ng.addColorStop(0, 'rgba(18,34,74,0.54)'); ng.addColorStop(1, 'rgba(32,58,108,0.44)');
      wctx.fillStyle = ng; wctx.fillRect(x, y, w, h);
      wctx.strokeStyle = 'rgba(148,198,255,0.26)'; wctx.lineWidth = 5; wctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
      wctx.strokeStyle = 'rgba(164,206,255,0.34)'; wctx.lineWidth = 0.9; wctx.lineCap = 'round'; wctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const rx = x + ((((i * 29 - nowSec * 22) % w) + w) % w), ry = y - 10 + ((i * 23 + nowSec * (116 + (i % 3) * 18)) % (h + 20));
        wctx.moveTo(rx, ry); wctx.lineTo(rx - 3.2, ry + 11);
      }
      wctx.stroke();
    } else {
      wctx.fillStyle = 'rgba(114,136,174,0.46)'; wctx.fillRect(x, y, w, h);
    }
    wctx.strokeStyle = timeOfDay === 'night' ? 'rgba(198,228,255,0.70)' : 'rgba(214,232,255,0.62)';
    wctx.lineWidth = timeOfDay === 'night' ? 1.35 : 1.4; wctx.lineCap = 'round'; wctx.beginPath();
    const streakCount = timeOfDay === 'night' ? 22 : 18;
    for (let i = 0; i < streakCount; i++) {
      const rx = x + ((((i * 37 - nowSec * 28) % w) + w) % w), ry = y - 12 + ((i * 29 + nowSec * (148 + (i % 3) * 24)) % (h + 24));
      wctx.moveTo(rx, ry); wctx.lineTo(rx - 4.5, ry + 14);
    }
    wctx.stroke();
    const dropCount = timeOfDay === 'night' ? 9 : 7;
    for (let i = 0; i < dropCount; i++) {
      const dx = x + 16 + ((i * 23) % (w - 32)), dy = y + 18 + ((i * 31 + nowSec * 2.4) % (h - 32));
      wctx.fillStyle = timeOfDay === 'night' ? 'rgba(212,236,255,0.44)' : 'rgba(226,240,255,0.34)';
      wctx.beginPath(); wctx.ellipse(dx, dy, 1.8, 3, 0, 0, Math.PI * 2); wctx.fill();
      if (timeOfDay === 'night') {
        wctx.fillStyle = 'rgba(242,250,255,0.58)';
        wctx.beginPath(); wctx.arc(dx - 0.5, dy - 1, 0.7, 0, Math.PI * 2); wctx.fill();
      }
    }
    for (let index = 0; index < 17; index++) {
      const age = (nowSec / (6.5 + index % 6) + index * 0.37) % 1;
      const left = x + 4 + index * 47 % 149 + Math.sin(age * 8 + index) * 1.35;
      const top = y + 8 + index * 31 % 63 + age * age * 110;
      const size = 1.1 + index % 4 * 0.38;
      wctx.fillStyle = `rgba(214,240,255,${Math.sin(age * Math.PI) * 0.62})`;
      wctx.beginPath(); wctx.ellipse(left, top, size, size * (1 + age), 0, 0, Math.PI * 2); wctx.fill();
      wctx.fillStyle = 'rgba(255,255,255,.68)';
      wctx.fillRect(left - 0.8, top - 0.8, 1, 1);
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

function cottageDrawInteriorLighting(sctx, { timeOfDay = 'day', windowWeather = 'sun', lampsOn = false, tvOn = false, consoleOn = false, items = [], nowSec = 0 } = {}) {
  const weather = cottageNormalizeWeather(windowWeather), rainyNight = timeOfDay === 'night' && weather === 'rain';
  sctx.save();
  if (timeOfDay === 'morning' || timeOfDay === 'dusk' || timeOfDay === 'night') {
    sctx.globalCompositeOperation = 'source-atop';
    if (timeOfDay === 'dusk') {
      const dg = sctx.createLinearGradient(260, 220, 1100, 680);
      dg.addColorStop(0, 'rgba(240,148,92,0.22)'); dg.addColorStop(1, 'rgba(98,66,128,0.16)'); sctx.fillStyle = dg;
    } else sctx.fillStyle = timeOfDay === 'morning' ? 'rgba(255,222,186,0.10)' : (rainyNight ? 'rgba(18,32,74,0.32)' : 'rgba(24,36,82,0.30)');
    sctx.fillRect(0, 0, COTTAGE_W, COTTAGE_H);
    if (rainyNight) {
      const wg = sctx.createLinearGradient(310, 320, 580, 540);
      wg.addColorStop(0, 'rgba(116,176,248,0.22)'); wg.addColorStop(0.55, 'rgba(88,148,228,0.10)'); wg.addColorStop(1, 'rgba(68,120,204,0)');
      sctx.fillStyle = wg; sctx.beginPath();
      sctx.moveTo(286, 388); sctx.lineTo(434, 342); sctx.lineTo(612, 496); sctx.lineTo(416, 564);
      sctx.closePath(); sctx.fill();
      cottageGlow(sctx, 360, 396, 128, 'rgba(122,182,255,0.16)', 'rgba(84,142,224,0.05)');
    }
    sctx.globalCompositeOperation = 'source-over';
  }
  if (lampsOn || tvOn || consoleOn) {
    const find = (id) => (Array.isArray(items) ? items.find((it) => it && it.id === id) : null);
    const box = (it) => [it.x || 0, it.y || 0, it.w ?? it.width ?? 0, it.h ?? it.height ?? 0];
    const scaleOf = (id, w, h) => {
      const ref = COTTAGE_LIGHT_REF[id];
      if (!ref || !w || !h) return 1;
      return Math.max(0.5, Math.min(1.8, ((w / ref[0]) + (h / ref[1])) * 0.5));
    };
    sctx.globalCompositeOperation = 'screen';
    if (lampsOn) {
      const fairy = find('wall-fairy-lights'), lamp = find('floor-lamp'), stand = find('nightstand');
      if (fairy) {
        const [x, y, w, h] = box(fairy), sc = scaleOf('wall-fairy-lights', w, h), warm = rainyNight ? 0.62 : 0.56;
        for (let i = 0; i < 6; i++) {
          const t = i / 5, fl = 0.84 + 0.16 * Math.sin(nowSec * 3.1 + i * 1.4);
          cottageGlow(sctx, x + w * (0.1 + t * 0.8), y + h * (0.42 + Math.sin(t * Math.PI) * 0.22), 16 * sc, `rgba(255,222,126,${(warm * fl).toFixed(3)})`, `rgba(255,192,92,${(0.20 * fl).toFixed(3)})`);
        }
      }
      if (lamp) {
        const [x, y, w, h] = box(lamp), sc = scaleOf('floor-lamp', w, h);
        cottageGlow(sctx, x + w * 0.5, y + h * 0.24, (rainyNight ? 155 : 138) * sc, rainyNight ? 'rgba(255,204,116,0.52)' : 'rgba(255,206,126,0.46)', rainyNight ? 'rgba(255,176,84,0.19)' : 'rgba(255,182,92,0.15)');
        cottageGlow(sctx, x + w * 0.5, y + h * 0.90, 74 * sc, rainyNight ? 'rgba(255,208,128,0.22)' : 'rgba(255,212,142,0.15)', 'rgba(255,184,102,0.04)');
      }
      if (stand) {
        const [x, y, w, h] = box(stand), sc = scaleOf('nightstand', w, h);
        cottageGlow(sctx, x + w * 0.5, y + h * 0.35, (rainyNight ? 86 : 76) * sc, rainyNight ? 'rgba(255,210,132,0.46)' : 'rgba(255,212,142,0.40)', rainyNight ? 'rgba(255,182,100,0.17)' : 'rgba(255,186,108,0.14)');
      }
    }
    if (tvOn) {
      const tv = find('television');
      if (tv) {
        const [x, y, w, h] = box(tv), sc = scaleOf('television', w, h), cx = x + w * 0.62, cy = y + h * 0.36, fl = 0.88 + 0.12 * Math.sin(nowSec * 6.4) * Math.cos(nowSec * 2.7);
        cottageGlow(sctx, cx + 8 * sc, cy - 8 * sc, 120 * sc, `rgba(145,232,255,${(0.44 * fl).toFixed(3)})`, `rgba(92,196,245,${(0.15 * fl).toFixed(3)})`, cx - 10 * sc, cy + 8 * sc);
      }
    }
    if (consoleOn) {
      const con = find('game-console');
      if (con) {
        const [x, y, w, h] = box(con), sc = scaleOf('game-console', w, h), cx = x + w * 0.32, cy = y + h * 0.58;
        cottageGlow(sctx, cx, cy, 11 * sc, 'rgba(112,255,222,0.44)', 'rgba(84,235,204,0.14)');
        sctx.fillStyle = 'rgba(164,255,234,0.96)'; sctx.beginPath(); sctx.arc(cx, cy, Math.max(2.5, 4.5 * sc), 0, Math.PI * 2); sctx.fill();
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

const cottageEase = value => {
  const fraction = Math.max(0, Math.min(1, value));
  return fraction * fraction * (3 - 2 * fraction);
};

function cottageBodyFrame(activity, seconds, walk, enabled) {
  const frame = { pose: activity, step: 0, lift: 0, reach: 0, blink: false, lean: 0 };
  if (!enabled) return frame;
  if (walk) {
    const rise = cottageEase(walk.elapsed / 0.27);
    const sit = cottageEase((walk.arrived || 0) / 0.34);
    const stride = Math.sin(walk.dist * 0.085);
    const weight = Math.min(1, walk.dist / 22, Math.max(0, (walk.total - walk.dist) / 26));
    frame.pose = rise < 0.55 ? walk.previous : sit > 0.32 ? activity : 'idle';
    frame.step = stride * weight;
    frame.lean = -0.045 * Math.sin(rise * Math.PI) + 0.04 * Math.sin(sit * Math.PI) + 0.026 * frame.step;
    frame.lift = Math.abs(frame.step) * 3.4 + Math.sin(rise * Math.PI) * 4 - Math.sin(sit * Math.PI) * 3;
  } else if (activity === 'idle') {
    const phase = seconds % 29;
    frame.reach = cottageEase((phase - 7) / 0.85) * (1 - cottageEase((phase - 8.8) / 1.1));
    frame.lean = -frame.reach * 0.055;
    frame.lift = frame.reach * 2.2;
    frame.blink = frame.reach > 0.86 || seconds % 5.7 < 0.16;
  } else if (activity === 'watching') {
    frame.blink = seconds % 6.8 < 0.17;
    frame.lean = Math.sin(seconds * 0.55) * 0.021;
  }
  return frame;
}

function cottageIdleArms(context, image, reach) {
  for (const side of [-1, 1]) {
    const shoulder = side < 0 ? 91 : 163;
    const elbow = side < 0 ? 48 : 204;
    const shape = () => {
      context.beginPath();
      context.moveTo(shoulder, 194);
      context.lineTo(shoulder + side * 19, 205);
      context.lineTo(elbow + side * 9, 245);
      context.lineTo(elbow + side * 5, 262);
      context.lineTo(elbow - side * 14, 268);
      context.lineTo(shoulder - side * 5, 239);
      context.closePath();
    };
    context.save();
    shape();
    const shade = context.createLinearGradient(shoulder, 196, elbow, 263);
    shade.addColorStop(0, '#344982'); shade.addColorStop(1, '#24325c');
    context.fillStyle = shade;
    context.fill();
    context.translate(shoulder, 201);
    context.rotate(-side * reach * 1.58);
    context.translate(-shoulder, -201);
    shape(); context.clip();
    context.drawImage(image, 0, 0, 266, 380);
    context.restore();
  }
}

function cottageDrawFigure(context, image, frame, left, top, width, height, isCustom) {
  context.save();
  context.translate(left + width / 2, top + height);
  context.rotate(frame.lean);
  context.translate(-width / 2, -height);
  const idle = frame.pose === 'idle' && !isCustom;
  if (idle && frame.step) {
    const split = image.naturalHeight * 0.864;
    const middle = image.naturalWidth * 0.48;
    const factor = width / image.naturalWidth;
    for (const side of [-1, 1]) {
      const start = side < 0 ? 0 : middle;
      const segment = side < 0 ? middle : image.naturalWidth - middle;
      const foot = side * frame.step;
      const pivot = (middle + side * 17) * factor;
      context.save();
      context.translate(pivot, height * 0.86 - Math.max(0, foot) * height * 0.027);
      context.rotate(foot * 0.19);
      context.drawImage(image, start, split - 6, segment, image.naturalHeight - split + 6,
        start * factor - pivot, -5 * factor, segment * factor, height * 0.14 + 5 * factor);
      context.restore();
    }
    context.drawImage(image, 0, 0, image.naturalWidth, split, 0, 0, width, height * 0.864);
  } else context.drawImage(image, 0, 0, width, height);
  if (idle && frame.reach) {
    context.save();
    context.scale(width / 266, height / 380);
    cottageIdleArms(context, image, frame.reach);
    context.restore();
  }
  if (frame.blink && !isCustom) {
    const eyes = idle ? [[94, 143], [161, 143]] : [[109, 166], [188, 166]];
    context.scale(width / (idle ? 266 : 336), height / 380);
    for (const [center, baseline] of eyes) {
      context.fillStyle = '#fff3ef';
      context.beginPath(); context.ellipse(center, baseline, idle ? 22 : 25, 17, 0, 0, Math.PI * 2); context.fill();
      context.strokeStyle = '#2c1c32'; context.lineWidth = 4; context.lineCap = 'round';
      context.beginPath(); context.moveTo(center - 15, baseline + 4);
      context.quadraticCurveTo(center, baseline + 12, center + 15, baseline + 4); context.stroke();
    }
  }
  context.restore();
}

const COTTAGE_RESTING_ACTS = new Set(['reading', 'sleeping', 'idle', 'watching', 'looking_outside']);
const COTTAGE_SEATED_ACTS = new Set(['sleeping', 'watching']);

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

function cottageDrawTrace(g, box, highlighted, opts = {}) {
  const { trace, x, y, w, h } = box, meta = trace.meta || {};
  const pageTurn = Number(opts.pageTurn) || 0;
  g.save();
  g.translate(x + w / 2, y + h / 2); g.scale(w / 32, h / 28);
  if (trace.kind === 'cup') g.globalAlpha = Number.isFinite(meta.opacity) ? Math.max(0, Math.min(1, meta.opacity)) : 1;
  const oval = (cx, cy, rx, ry, color) => { g.fillStyle = color; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  const line = (points, color, width = 1) => {
    g.strokeStyle = color; g.lineWidth = width; g.beginPath();
    points.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.stroke();
  };
  oval(0, 9, 14, 4, 'rgba(104,70,41,0.20)');
  if (trace.kind === 'note') {
    g.rotate(-0.08);
    g.fillStyle = '#fff2ce'; g.fillRect(-13, -11, 26, 23);
    g.strokeStyle = highlighted ? '#459e96' : '#ceac79'; g.lineWidth = highlighted ? 2 : 0.7; g.strokeRect(-13, -11, 26, 23);
    g.fillStyle = '#e6c79b'; g.fillRect(-6, -13, 12, 5);
    line([[-8, -2], [7, -2]], '#ac9274'); line([[-8, 4], [3, 4]], '#ac9274');
    if (meta.favorite) {
      g.fillStyle = '#dba64b'; g.beginPath();
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 1.8 : 4; const px = 8 + Math.cos(a) * r, py = -6 + Math.sin(a) * r; if (i) g.lineTo(px, py); else g.moveTo(px, py); }
      g.closePath(); g.fill();
    }
  } else if (trace.kind === 'food') {
    const half = meta.parts === 2, left = half ? -10 : -14, width = half ? 20 : 28;
    g.fillStyle = '#e7c49e'; g.fillRect(left, -3, width, 14);
    g.fillStyle = '#fff0d4'; g.fillRect(left - 1, -8, width + 2, 10);
    g.fillStyle = '#d78569'; g.fillRect(-2, -8, 4, 19);
    line([[-1, -6], [-7, -12], [-9, -7], [0, -5], [7, -12], [9, -7], [1, -5]], '#c47764', 1.8);
    if (/蛋糕|甜|草莓|樱桃|cake|dessert/i.test(meta.name || meta.dish || '')) { oval(8, -5, 3, 3.5, '#b95851'); line([[8, -8], [10, -11]], '#779278'); }
  } else if (trace.kind === 'plate') {
    oval(0, 1, 15, 11, '#e3c9a7'); oval(0, -1, 15, 10, '#fff6e4'); oval(0, -1, 11, 7, '#f0dfc5');
    g.fillStyle = '#bd805e'; g.beginPath();
    if (meta.parts === 4) { g.moveTo(-6, 5); g.lineTo(-5, -7); g.lineTo(9, 4); }
    else if (meta.parts === 2) { g.moveTo(-9, 3); g.lineTo(-9, -4); g.lineTo(8, -4); g.lineTo(8, 3); }
    else { g.ellipse(0, -1, 9, 6, 0, 0, Math.PI * 2); }
    g.closePath(); g.fill(); line([[-5, 1], [5, 1]], '#ffe2b6', 2); oval(0, -4, 2.2, 2.2, '#b75c51');
  } else if (trace.kind === 'bookmark') {
    g.rotate(-0.19);
    g.fillStyle = '#487d80'; g.fillRect(-12, -10, 24, 20);
    g.fillStyle = '#fff1d4'; g.fillRect(-10, 4, 22, 4);
    line([[-8, -10], [-8, 5]], '#a4c1aa', 1.6);
    line([[5, 5], [5, 13]], '#dc7955', 3);
  } else if (trace.kind === 'sketch') {
    oval(0, 2, 15, 9, '#b68452'); oval(0, 0, 15, 9, '#ffe0a7');
    oval(-9, -1, 2.8, 2.2, '#6cabb5'); oval(-4, -5, 2.5, 2, '#e7905c');
    oval(3, -5, 2.4, 2, '#c35652'); oval(8, 1, 2.5, 2, '#7da782');
    line([[-8, 11], [9, -10]], '#834739', 2.6);
    line([[8, -9], [12, -13]], '#455978', 3);
  } else if (trace.kind === 'book') {
    g.fillStyle = '#d8ba96'; g.fillRect(-15, -9, 30, 20);
    g.strokeStyle = '#a88766'; g.lineWidth = 0.7; g.strokeRect(-15, -9, 30, 20);
    g.fillStyle = '#fff5df'; g.fillRect(-14, -10, 13, 18); g.fillRect(1, -10, 13, 18);
    line([[0, -10], [0, 10]], '#b09070', 1.1);
    line([[6, -10], [6, meta.resumed ? 13 : 8]], '#c46458', meta.resumed ? 3 : 2);
    line([[-11, -4], [-4, -4]], '#c3ad8d'); line([[-11, 1], [-4, 1]], '#c3ad8d'); line([[-11, 5], [-6, 5]], '#cfb99a');
    line([[3, -4], [11, -4]], '#cdb796'); line([[3, 1], [10, 1]], '#cdb796');
    if (pageTurn > 0) {
      const p = Math.max(0, Math.min(1, pageTurn)), arch = Math.sin(p * Math.PI);
      const tipX = 13 * Math.cos(p * Math.PI), liftY = -arch * 5.2;
      g.fillStyle = `rgba(128,96,68,${(0.18 * arch).toFixed(3)})`;
      g.beginPath(); g.moveTo(0, -10); g.quadraticCurveTo(tipX * 0.5, -10 + liftY * 0.35, tipX, -10); g.lineTo(tipX, 8); g.lineTo(0, 8); g.closePath(); g.fill();
      g.fillStyle = '#fff9ec'; g.strokeStyle = '#d4bc96'; g.lineWidth = 0.85;
      g.beginPath();
      g.moveTo(0, -10); g.quadraticCurveTo(tipX * 0.5, -10 + liftY, tipX, -9 + liftY * 0.35);
      g.lineTo(tipX, 8 + liftY * 0.35); g.quadraticCurveTo(tipX * 0.5, 8 + liftY, 0, 8);
      g.closePath(); g.fill(); g.stroke();
    }
  } else if (trace.kind === 'cup') {
    oval(0, 9, 15, 4.2, '#ded0b8'); oval(0, 8.5, 11.5, 2.8, '#f6ecd8');
    g.strokeStyle = '#8ab0ae'; g.lineWidth = 3; g.beginPath(); g.ellipse(10, 0, 5, 6, 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#dff0ea'; g.fillRect(-11, -8, 20, 16); oval(-1, 7, 10, 4, '#dff0ea');
    g.fillStyle = 'rgba(110,148,144,0.22)'; g.fillRect(3, -7, 6, 15);
    g.fillStyle = 'rgba(255,255,255,0.62)'; g.fillRect(-9, -6, 2.6, 12);
    g.strokeStyle = 'rgba(94,128,126,0.46)'; g.lineWidth = 0.85; g.strokeRect(-11, -8, 20, 16);
    oval(-1, -8, 10, 4, '#fff9ec'); oval(-1, -8, 7.2, 2.3, '#c6976c');
    line([[-5, -8.3], [-1, -9.1], [2, -8.5]], 'rgba(255,246,228,0.52)', 0.9);
  }
  if (highlighted && trace.kind !== 'note') { g.strokeStyle = '#59a69c'; g.lineWidth = 1.4; g.strokeRect(-15, -13, 30, 26); }
  g.restore();
}

function cottageDrawReadingPageHint(g, x, y, pageTurn) {
  if (!(pageTurn > 0)) return;
  const p = Math.max(0, Math.min(1, pageTurn)), arch = Math.sin(p * Math.PI), tipX = 9 * Math.cos(p * Math.PI);
  g.save();
  g.translate(x, y);
  g.globalAlpha = 0.72 * arch;
  g.fillStyle = '#fff8e6'; g.strokeStyle = '#d9be93'; g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(0, -6); g.quadraticCurveTo(tipX * 0.5, -6 - arch * 5, tipX, -5 - arch * 2);
  g.lineTo(tipX, 5 - arch * 2); g.quadraticCurveTo(tipX * 0.5, 5 - arch * 5, 0, 5);
  g.closePath(); g.fill(); g.stroke();
  g.restore();
}

function cottageDrawNightTraceLift(g, box) {
  const { trace, x, y, w, h } = box, meta = trace.meta || {};
  const alpha = trace.kind === 'cup' && Number.isFinite(meta.opacity) ? Math.max(0, Math.min(1, meta.opacity)) : 1;
  if (alpha <= 0.02) return;
  const cx = x + w / 2, cy = y + h / 2, rad = Math.max(w, h) * 0.75;
  g.save();
  g.globalAlpha = alpha;
  const rg = g.createRadialGradient(cx, cy, 2, cx, cy, rad);
  rg.addColorStop(0, 'rgba(255,242,210,0.20)'); rg.addColorStop(1, 'rgba(255,232,188,0)');
  g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(255,245,222,0.24)'; g.lineWidth = 1; g.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1);
  g.restore();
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
  let lastTraceBoxes = [], lastDrawItems = [], drawSeq = 0, hoverTraceId = '';
  const state = { activity: 'idle', away: false, env: {}, expression: {}, customArt: null, motion: true, editing: false, language: 'zh', traces: [], activeTraceId: '' };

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
      if (typeof v === 'string' && v.startsWith('data:')) {
        syncImage(`customref:${k}`, v);
        if (k === 'background' || k === 'foreground' || k === 'painting') syncImage(`custom:${k}`, v);
      } else if (k === 'characters' && v && typeof v === 'object') {
        for (const [act, url] of Object.entries(v)) {
          if (typeof url === 'string' && url.startsWith('data:')) syncImage(`customchar:${act}`, url);
        }
      }
    }
  };
  const getCustom = (slot) => {
    const ref = state.customArt?.[slot];
    if (typeof ref !== 'string' || !ref) return null;
    const img = images.get(`customref:${ref}`) || images.get(`custom:${slot}`) || images.get(`customref:${slot}`);
    return cottageReadyImg(img) ? img : null;
  };
  const getCharImg = (act) => {
    const ref = state.customArt?.characters?.[act];
    const c = (typeof ref === 'string' && ref) ? (images.get(`customref:${ref}`) || images.get(`customchar:${act}`) || null) : null;
    if (cottageReadyImg(c)) return { img: c, isCustom: true };
    return { img: images.get(`chibi:${act}`) || null, isCustom: false };
  };
  const effectiveMotion = () => state.motion !== false && state.motion !== 'off' && state.motion !== 'reduced' && !(typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)')?.matches);
  const itemLabel = (it) => (state.language === 'en' ? (it.en || it.name || it.id) : (it.name || it.en || it.id));
  const setClass = (node, cls, on) => { if (!node?.classList) return; if (on) node.classList.add(cls); else node.classList.remove(cls); };
  const setHover = (text, clickable = false) => { setClass(canvas, 'is-clickable', !state.editing && clickable); if (text !== lastHover) { lastHover = text; callbacks.onHoverChange?.(text); } };
  const needsLoop = () => {
    if (!supported || disposed || !visible || !effectiveMotion() || (typeof document !== 'undefined' && document.hidden) || typeof requestAnimationFrame !== 'function') return false;
    if (state.editing) return Boolean(drag);
    const w = cottageNormalizeWeather(state.env.windowWeather ?? state.env.weather), cue = state.expression?.cue || 'none';
    return Boolean(
      walk || drag || w === 'rain' || w === 'snow' || state.env.lampsOn || state.env.tvOn || cue !== 'none'
      || (!state.away && COTTAGE_RESTING_ACTS.has(state.activity))
    );
  };
  const stepWalk = (dt) => {
    if (!walk || !fishPos) return;
    const safeDt = Math.min(0.1, Math.max(0, dt));
    walk.elapsed = (walk.elapsed || 0) + safeDt;
    if (walk.elapsed < 0.27) return;
    if (walk.arrived !== undefined) {
      walk.arrived += safeDt;
      if (walk.arrived >= 0.34) walk = null;
      return;
    }
    const p = walk.dist / Math.max(1, walk.total), settle = Math.max(0.01, walk.settleDur || 0.18);
    const startFactor = walk.elapsed < settle ? 0.22 + 0.78 * (walk.elapsed / settle) : 1;
    let phaseFactor = 1;
    if (p < 0.15) phaseFactor = 0.45 + 0.55 * Math.sin((p / 0.15) * (Math.PI / 2));
    else if (p > 0.80) phaseFactor = 0.30 + 0.70 * Math.cos(((p - 0.80) / 0.20) * (Math.PI / 2));
    let move = walk.speed * Math.max(0.22, Math.min(1, startFactor * phaseFactor)) * safeDt;
    while (move > 0 && walk.seg < walk.pts.length - 1) {
      const nxt = walk.pts[walk.seg + 1], dx = nxt.x - fishPos.x, dy = nxt.y - fishPos.y, d = Math.hypot(dx, dy);
      if (d <= move) { fishPos.x = nxt.x; fishPos.y = nxt.y; walk.dist += d; move -= d; walk.seg += 1; }
      else { fishPos.x += (dx / d) * move; fishPos.y += (dy / d) * move; walk.dist += move; move = 0; }
    }
    fishPos.h = walk.fromH + (walk.target.h - walk.fromH) * Math.min(1, walk.dist / Math.max(1, walk.total));
    if (walk.seg >= walk.pts.length - 1) {
      fishPos = { x: walk.target.x, y: walk.target.y, h: walk.target.h };
      walk.arrived = 0;
    }
  };
  const tick = (ts) => {
    rafId = 0; if (!needsLoop()) return;
    const w = cottageNormalizeWeather(state.env.windowWeather ?? state.env.weather);
    const fastEnv = w === 'rain' || w === 'snow' || (state.activity === 'reading' && !state.away && cottagePageTurnProgress(ts / 1000, true) > 0);
    const minGap = (walk || drag) ? 0 : (fastEnv ? 50 : 100);
    if (minGap > 0 && lastDrawTs && ts - lastDrawTs < minGap) { rafId = requestAnimationFrame(tick); return; }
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
    if (cottageReadyImg(img)) {
      sceneCtx.drawImage(img, it.x, it.y, it.width, it.height);
      lastDrawItems.push({ ...it, drawIndex: drawSeq++ });
    }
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
    lastTraceBoxes = []; lastDrawItems = []; drawSeq = 0;
    if (!supported || disposed) return;
    const nowSec = effectiveMotion() && !state.editing ? (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000 : 1;
    const timeOfDay = state.env.timeOfDay || 'day', windowWeather = cottageNormalizeWeather(state.env.windowWeather ?? state.env.weather);
    const hideCtrl = !state.editing && state.env.hideTableController === true, sorted = [...items].sort((a, b) => a.zIndex - b.zIndex);
    const traceBoxes = state.editing ? [] : cottageResolveTraceBoxes(state.traces, items, { hideController: hideCtrl });
    const motionOn = effectiveMotion(), readingTurn = (!state.editing && !state.away && !walk && state.activity === 'reading') ? cottagePageTurnProgress(nowSec, motionOn) : 0;
    const hasBookTrace = traceBoxes.some((b) => b.trace.kind === 'book');
    const drawTraces = id => {
      for (const box of traceBoxes) if (box.drawAfter === id) {
        const pageTurn = box.trace.kind === 'book' ? readingTurn : 0;
        cottageDrawTrace(sceneCtx, box, box.trace.id === hoverTraceId || box.trace.id === state.activeTraceId, { pageTurn });
        lastTraceBoxes.push({ ...box, drawIndex: drawSeq++ });
      }
    };
    sceneCtx.clearRect(0, 0, W, H);
    cottageDrawWindowLayer(winCtx, { timeOfDay, windowWeather, sunnyImg: images.get('weather-sunny') || images.get('window-sunny') || null, maskImg: images.get('window-mask') || null, nowSec });
    sceneCtx.drawImage(winCanvas, 0, 0);
    const bg = getCustom('background') || images.get('room-cutout'); if (cottageReadyImg(bg)) sceneCtx.drawImage(bg, 0, 0, W, H);
    if (!state.editing && !getCustom('background')) {
      cottageDrawDaylight(sceneCtx, { ...state.env, windowWeather, timeOfDay }, nowSec, motionOn && !state.away);
      if (motionOn && !state.away) cottageDrawCurtain(sceneCtx, nowSec, windowWeather);
    }
    for (const it of sorted) if (it.layer === 'wall') { drawItem(it); drawTraces(it.id); }
    drawTraces('window');
    for (const it of sorted) if (it.layer === 'rug') drawItem(it);
    const target = cottageResolveFishTarget(state.activity, items), pos = fishPos || { x: target.x, y: target.y, h: target.h };
    const frame = cottageBodyFrame(state.activity, nowSec, walk, motionOn);
    const depth = walk && walk.elapsed < 0.27 ? cottageResolveFishTarget(walk.previous, items).depth
      : !walk || walk.arrived !== undefined ? target.depth : null;
    const showFish = !state.editing && !state.away, afterId = depth?.startsWith('after:') ? depth.slice(6) : null;
    let fishDrawn = !showFish; if (!showFish) lastFishBox = null;
    const drawFish = () => {
      const primary = getCharImg(frame.pose);
      const resolved = primary.img ? primary : getCharImg('idle');
      const fImg = resolved.img, ready = cottageReadyImg(fImg);
      const fh = pos.h || target.h || 120, natAspect = ready ? fImg.naturalWidth / fImg.naturalHeight : 0.72;
      let drawW = fh * natAspect, drawH = fh, boxW = drawW;
      if (resolved.isCustom && ready) {
        boxW = Math.max(fh * 0.45, Math.min(fh * 1.15, drawW));
        if (drawW > fh * 1.15) { const sc = (fh * 1.15) / drawW; drawW *= sc; drawH *= sc; }
      }
      const tempo = Number(state.expression?.tempo) || 1;
      const breathY = walk ? 0 : cottageBreathOffset(state.activity, nowSec, tempo, motionOn);
      const bob = frame.lift;
      const fx = pos.x - drawW / 2, fy = pos.y - drawH - bob + breathY;
      lastFishBox = { x: pos.x - boxW / 2, y: fy, w: boxW, h: drawH, topY: fy };
      const seated = !walk && COTTAGE_SEATED_ACTS.has(state.activity);
      const shScale = walk ? (1 - (bob / 4.5) * 0.16) : (1 - Math.max(0, -breathY) * 0.02);
      sceneCtx.save(); sceneCtx.fillStyle = seated ? 'rgba(42,32,24,0.18)' : 'rgba(42,32,24,0.22)'; sceneCtx.beginPath();
      sceneCtx.ellipse(pos.x, pos.y - 2, boxW * (seated ? 0.38 : 0.33) * shScale, Math.max(4.5, fh * (seated ? 0.072 : 0.078)) * shScale, 0, 0, Math.PI * 2); sceneCtx.fill(); sceneCtx.restore();
      if (ready) cottageDrawFigure(sceneCtx, fImg, frame, fx, fy, drawW, drawH, resolved.isCustom || !primary.img);
      if (readingTurn > 0 && (!resolved.isCustom || !hasBookTrace)) {
        cottageDrawReadingPageHint(sceneCtx, fx + drawW * 0.35, fy + drawH * 0.72, readingTurn);
      }
    };
    for (const it of sorted) {
      if (it.layer !== 'floor') continue;
      if (!fishDrawn && !afterId && it.y + it.height * 0.86 > pos.y) { drawFish(); fishDrawn = true; }
      for (const g of [it, ...cottageLinkedChildren(items, it.id)].sort((a, b) => a.zIndex - b.zIndex)) if (!(hideCtrl && g.id === 'controller')) drawItem(g);
      drawTraces(it.id);
      if (!fishDrawn && afterId === it.id) { drawFish(); fishDrawn = true; }
    }
    if (!fishDrawn) drawFish();
    const fg = getCustom('foreground'); if (cottageReadyImg(fg)) sceneCtx.drawImage(fg, 0, 0, W, H);
    cottageDrawInteriorLighting(sceneCtx, { timeOfDay, windowWeather, lampsOn: Boolean(state.env.lampsOn), tvOn: Boolean(state.env.tvOn), consoleOn: Boolean(state.env.consoleOn), items, nowSec });
    if (timeOfDay === 'night' && !state.editing && lastTraceBoxes.length) {
      for (const box of lastTraceBoxes) {
        if (!traceOccluder(box, { x: box.x + box.w / 2, y: box.y + box.h / 2 })) cottageDrawNightTraceLift(sceneCtx, box);
      }
    }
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
    const pool = (state.editing || !lastDrawItems.length) ? [...items].sort((a, b) => b.zIndex - a.zIndex) : [...lastDrawItems].reverse();
    for (const it of pool) {
      if ((hideCtrl && it.id === 'controller') || pt.x < it.x || pt.x > it.x + it.width || pt.y < it.y || pt.y > it.y + it.height) continue;
      if (maskHit(masks.get(`furniture:${it.id}`), (pt.x - it.x) / Math.max(1, it.width), (pt.y - it.y) / Math.max(1, it.height))) return it;
    }
    return null;
  };
  const traceOccluder = (box, pt) => [...lastDrawItems].reverse().find(it => it.drawIndex > box.drawIndex
    && pt.x >= it.x && pt.x <= it.x + it.width && pt.y >= it.y && pt.y <= it.y + it.height
    && maskHit(masks.get(`furniture:${it.id}`), (pt.x - it.x) / it.width, (pt.y - it.y) / it.height));
  const hitTrace = pt => {
    if (state.editing) return null;
    for (const box of [...lastTraceBoxes].reverse()) {
      if (pt.x < box.hitX || pt.x > box.hitX + box.hitW || pt.y < box.hitY || pt.y > box.hitY + box.hitH) continue;
      if (!traceOccluder(box, pt)) return box;
    }
    return null;
  };
  const coveredTraceItem = pt => state.editing ? null : lastTraceBoxes.reduce((hit, box) => hit || (
    pt.x >= box.hitX && pt.x <= box.hitX + box.hitW && pt.y >= box.hitY && pt.y <= box.hitY + box.hitH ? traceOccluder(box, pt) : null), null);
  const traceLabel = trace => {
    const en = state.language === 'en', meta = trace.meta || {};
    const places = en ? { fridge: 'fridge', shelf: 'snack shelf', table: 'table', window: 'window' } : { fridge: '冰箱', shelf: '零食柜', table: '餐桌', window: '窗边' };
    if (trace.kind === 'note') return en ? `Open note: ${places[meta.place] || 'cottage'}` : `点开查看：${places[meta.place] || '小屋'}的纸条`;
    const portion = meta.parts === 2 ? (en ? '½ ' : '半份') : meta.parts === 4 ? (en ? '¼ ' : '四分之一份') : '';
    if (trace.kind === 'food') return `${en ? 'Saved food: ' : '留食：'}${portion}${meta.name || trace.label}`;
    if (trace.kind === 'plate') return `${en ? 'On the table: ' : '桌上的菜：'}${portion}${meta.name || trace.label}`;
    return `${en ? 'View journal: ' : '回看：'}${trace.label || ''}`;
  };
  const hoverTrace = trace => { const id = trace?.id || ''; if (id !== hoverTraceId) { hoverTraceId = id; redraw(); } };
  const hitFish = (pt) => Boolean(!state.editing && !state.away && lastFishBox && pt.x >= lastFishBox.x && pt.x <= lastFishBox.x + lastFishBox.w && pt.y >= lastFishBox.y && pt.y <= lastFishBox.y + lastFishBox.h);
  const hitWindow = (pt) => pt.x >= 280 && pt.x <= 432 && pt.y >= 245 && pt.y <= 405 && maskHit(masks.get('window-mask'), pt.x / W, pt.y / H);
  const inspectLabel = (label) => (state.language === 'en' ? `Inspect: ${label}` : `点开查看：${label}`);
  const hitTest = pt => {
    if (!pt || !Number.isFinite(pt.x) || !Number.isFinite(pt.y)) return null;
    const box = hitTrace(pt);
    if (box) return { type: 'trace', trace: box.trace };
    const front = coveredTraceItem(pt);
    if (front) return { type: 'furniture', item: { ...front } };
    if (hitFish(pt)) return null;
    const item = hitItem(pt);
    if (item) return { type: 'furniture', item: { ...item } };
    if (!state.editing && hitWindow(pt)) return { type: 'window' };
    return null;
  };
  const evs = [
    ['pointerdown', (e) => { if (!state.editing) return; const pt = toLogical(e), hit = pt ? hitItem(pt) : null; if (!hit) return; selectedId = hit.id; callbacks.onSelectItem?.(hit.id); drag = { id: hit.id, pointerId: e.pointerId, startX: pt.x, startY: pt.y, baseItems: items.map((it) => ({ ...it })) }; try { canvas.setPointerCapture?.(e.pointerId); } catch {} e.preventDefault?.(); syncLoop(); redraw(); }],
    ['pointermove', (event) => {
      const point = toLogical(event);
      if (!point) return;
      if (drag) {
        const moved = cottageMoveGroup(drag.baseItems, drag.id, point.x - drag.startX, point.y - drag.startY);
        if (moved.ok) { items = moved.items; callbacks.onLayoutDraftChange?.(items, drag.id); redraw(); }
        return;
      }
      const hit = hitTest(point);
      if (state.editing) { setHover(hit ? itemLabel(hit.item) : ''); return; }
      hoverTrace(hit?.trace);
      if (hit?.type === 'trace') setHover(traceLabel(hit.trace), true);
      else if (hit?.type === 'furniture') setHover(inspectLabel(itemLabel(hit.item)), true);
      else if (hit?.type === 'window') setHover(inspectLabel(state.language === 'en' ? 'Sea window' : '海景窗'), true);
      else setHover('');
    }],
    ['pointerup', () => { if (!drag) return; try { canvas.releasePointerCapture?.(drag.pointerId); } catch {} drag = null; syncLoop(); redraw(); }],
    ['pointerleave', () => { if (!drag) { hoverTrace(null); setHover('', false); } }],
    ['click', (event) => {
      if (state.editing) return;
      const hit = hitTest(toLogical(event));
      if (hit?.type === 'trace') callbacks.onClickTrace?.(hit.trace);
      else if (hit?.type === 'furniture') callbacks.onClickFurniture?.(hit.item);
      else if (hit?.type === 'window') callbacks.onClickWindow?.();
    }],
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
      if (snapshot.traces !== undefined) { state.traces = Array.isArray(snapshot.traces) ? snapshot.traces : []; if (!state.traces.some(trace => trace.id === hoverTraceId)) { hoverTraceId = ''; setHover('', false); } }
      if (snapshot.activeTraceId !== undefined) state.activeTraceId = snapshot.activeTraceId || '';
      if (snapshot.environment && typeof snapshot.environment === 'object') state.env = { ...state.env, ...snapshot.environment };
      if (snapshot.expression !== undefined) state.expression = snapshot.expression || {};
      if (snapshot.customArt !== undefined) { state.customArt = snapshot.customArt; syncCustom(state.customArt); }
      const rawLayout = Array.isArray(snapshot.layout) ? snapshot.layout : snapshot.layout?.items;
      if (!state.editing && rawLayout) items = cottageCloneLayout(rawLayout);
      if (snapshot.activity) state.activity = snapshot.activity;
      const target = cottageResolveFishTarget(state.activity, items), tempo = Number(state.expression?.tempo) || 1;
      if (state.activity !== prevAct && !state.away && !state.editing && effectiveMotion() && hasInitialPos && fishPos && Math.hypot(target.x - fishPos.x, target.y - fishPos.y) >= 2) {
        const pts = cottageBuildWalkPath([fishPos.x, fishPos.y], [target.x, target.y]).map((p) => (Array.isArray(p) ? { x: p[0], y: p[1] } : { x: p.x, y: p.y }));
        let total = 0; for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        walk = { pts, previous: walk ? 'idle' : prevAct, seg: 0, dist: 0, total, fromH: fishPos.h || target.h, target, speed: 185 * tempo, elapsed: 0, settleDur: 0.18 };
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
    getTraceBoxes() { return [...lastTraceBoxes]; },
    hitTest,
    nudgeSelected(dx, dy) { return applyEdit(cottageMoveGroup(items, selectedId, dx, dy)); },
    scaleSelected(direction) { return applyEdit(cottageScaleGroup(items, selectedId, direction)); },
    moveLayerSelected(direction) { return applyEdit(cottageReorderLayer(items, selectedId, direction)); },
    setVisible(nextVisible) { visible = Boolean(nextVisible); syncLoop(); if (visible) redraw(); },
    isLoopRunning() { return Boolean(rafId); },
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
  ['current', '此刻安排', 'Current plan'], ['actual-list', '今日手账', "Today's log"],
  ['timeline', '日程时间线', 'Timeline'], ['controls', '计划与设置', 'Plans & settings'],
]);
const COTTAGE_SPOT_ENTRIES = Object.freeze([
  ['kitchenette', '料理台', 'Kitchenette'],
  ['coffee-table', '圆茶几', 'Coffee table'],
  ['bookshelf', '书柜', 'Bookshelf'],
  ['window', '海景窗', 'Sea window'],
  ['wall-whale-art', '鲸鱼画', 'Whale art'],
  ['sofa', '沙发', 'Sofa'],
  ['bed', '小床', 'Bed'],
  ['television', '电视', 'TV'],
]);
const COTTAGE_WIDGET_TEXT = Object.freeze({
  zh: {
    title: '鱼的家', arrange: '布置家具', dark: '深色底板', collapse: '收起', expand: '展开小屋', tapHint: '点家具、窗户或画作查看详情',
    tod: { morning: '清晨', day: '白天', dusk: '黄昏', night: '夜晚' },
    src: { temp: '临时活动', away: '外出安排', schedule: '跟随日程', default: '柔和默认', moment: '正在做', table: '同桌' },
    stale: '小屋状态已更新，正在刷新…', savedLayout: '已保存家具布置。', resetLayout: '已恢复默认布置。',
    savedMeta: '已保存备注与小心愿。', savedArt: '已更新自定义素材。', clearedArt: '已恢复该位置默认素材。',
    exported: '已导出小屋备份 JSON。', imported: '已导入小屋数据。', failed: '操作未能完成，请稍后重试。',
    follow: '恢复跟随日程', returned: '已恢复跟随日程。', switched: (label) => `已切换为「${label}」。`,
    close: '关闭', spotsLabel: '小屋位置与痕迹',
    awayInspect: '她现在外出中，仍可随时查看留食、手账、天气和挂画。',
    awayGeneral: '她现在外出中。',
    spotKitchenette: '料理台 · 冰箱与零食柜', spotKitchenShelf: '厨房挂架 · 冰箱与零食柜',
    kitchenEmpty: '冰箱和零食柜目前空空的，可以在菜单里点开一道菜留一份。',
    kitchenSummary: (n, names) => `冰箱与零食柜现有 ${n} 份留食：${names}`,
    kitchenNotes: (n) => `还有 ${n} 张厨房相关纸条，已在下方展开。`,
    focusKitchen: '定位到冰箱与零食柜', goCook: '去料理台做饭',
    spotCoffeeTable: '圆茶几 · 今日小桌',
    tableTogether: '正在同桌吃饭', tablePending: '正在等你一起吃', tableFood: '桌上留着一份菜',
    savedOnTable: '桌上留着', viewSaved: '查看留食',
    tableIdea: (names) => `今日配餐预览：${names}`,
    tableEmpty: '圆茶几现在空着，可以在今日小桌看看配餐。',
    viewCurrentTable: '去查看当前这桌', viewTodayTable: '查看今日小桌',
    playCards: '去茶几玩牌',
    spotBookshelf: '书柜 · 今日手账', keepsakesTitle: '书柜里的外部物件', readHere: '在书柜旁读书',
    spotWindow: '海景窗 · 窗外与天气', weatherNone: '天气未开启或暂无数据', lookSea: '去窗边看海',
    spotPainting: '墙面挂画', defaultPaintingLabel: '默认装饰画', defaultPaintingOrigin: '小屋自带装饰画（并非桌宠作品）',
    uploadPainting: '上传 / 替换挂画', resetPainting: '恢复默认挂画', jumpToDay: '回到那一天', paintHere: '在画前画画',
    readArtFailed: '图片读取失败，请重新选择。',
    collectiblesTitle: '已核验的外部藏品', collectibleInvalid: '该外部藏品资源已失效，可收起隐藏。',
    dismissCollectible: '收起', dismissedCollectible: '已收起该失效藏品。',
    goWatch: '去沙发看剧', goRest: '去小床休息', goGame: '去地毯打游戏', goTvWatch: '去电视前看剧', goRead: '去灯下读书',
    spotNow: (label) => `当前状态：${label}`,
  },
  en: {
    title: "Fish's Cottage", arrange: 'Arrange', dark: 'Dark backdrop', collapse: 'Collapse', expand: 'Expand cottage', tapHint: 'Select furniture, the window or artwork to inspect it',
    tod: { morning: 'Morning', day: 'Day', dusk: 'Dusk', night: 'Night' },
    src: { temp: 'Temporary', away: 'Outing plan', schedule: 'Schedule', default: 'Gentle default', moment: 'Happening now', table: 'At the table' },
    stale: 'Cottage updated elsewhere, refreshing…', savedLayout: 'Layout saved.', resetLayout: 'Layout reset to default.',
    savedMeta: 'Note & wish saved.', savedArt: 'Custom art updated.', clearedArt: 'Art slot reset to default.',
    exported: 'Cottage backup exported.', imported: 'Cottage backup imported.', failed: 'Action failed, please try again.',
    follow: 'Return to schedule', returned: 'Returned to schedule.', switched: (label) => `Switched to ${label}.`,
    close: 'Close', spotsLabel: 'Cottage spots and traces',
    awayInspect: 'She is currently out; you can still check saved food, journal, weather, and art.',
    awayGeneral: 'She is currently out.',
    spotKitchenette: 'Kitchenette · Fridge & pantry', spotKitchenShelf: 'Kitchen rack · Fridge & pantry',
    kitchenEmpty: 'Fridge and snack shelf are empty — open any dish in the menu to save a portion.',
    kitchenSummary: (n, names) => `${n} saved portion${n === 1 ? '' : 's'} in fridge & pantry: ${names}`,
    kitchenNotes: (n) => `${n} kitchen note${n === 1 ? '' : 's'} expanded below.`,
    focusKitchen: 'Jump to fridge & pantry', goCook: 'Cook at kitchenette',
    spotCoffeeTable: "Coffee table · Today's table",
    tableTogether: 'Eating together now', tablePending: 'Waiting to eat together', tableFood: 'Dish on the table',
    savedOnTable: 'Saved at the table', viewSaved: 'View saved food',
    tableIdea: (names) => `Today's meal preview: ${names}`,
    tableEmpty: "The coffee table is clear. Open today's table to preview a meal.",
    viewCurrentTable: 'View current table', viewTodayTable: "View today's table",
    playCards: 'Play cards here',
    spotBookshelf: "Bookshelf · Today's journal", keepsakesTitle: 'Keepsakes on the shelf', readHere: 'Read by bookshelf',
    spotWindow: 'Sea window · Outside & weather', weatherNone: 'Weather is off or unavailable right now.', lookSea: 'Look out at the sea',
    spotPainting: 'Wall painting', defaultPaintingLabel: 'Default whale print', defaultPaintingOrigin: 'Built-in cottage decor (not drawn by Fish)',
    uploadPainting: 'Upload / Replace art', resetPainting: 'Reset to default', jumpToDay: 'Go to that day', paintHere: 'Paint here',
    readArtFailed: 'Could not read that image file.',
    collectiblesTitle: 'Verified external collectibles', collectibleInvalid: 'This external item resource is no longer available.',
    dismissCollectible: 'Dismiss', dismissedCollectible: 'Dismissed broken collectible.',
    goWatch: 'Watch on sofa', goRest: 'Rest on bed', goGame: 'Game on rug', goTvWatch: 'Watch TV', goRead: 'Read by lamp',
    spotNow: (label) => `Current activity: ${label}`,
  },
});

function cottageSetClass(node, cls, on) { if (on) node.classList.add(cls); else node.classList.remove(cls); }
function cottageWidgetReadDataUrl(file) {
  if (!file || typeof FileReader !== 'function') return Promise.resolve('');
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(reader.error || new Error('read_failed'));
    reader.readAsDataURL(file);
  });
}
function cottageTraceSpotLabel(trace, lang) {
  const en = lang === 'en', meta = trace?.meta || {};
  const places = en ? { fridge: 'fridge', shelf: 'pantry', table: 'table', window: 'window' } : { fridge: '冰箱', shelf: '零食柜', table: '餐桌', window: '窗边' };
  if (trace?.kind === 'note') return en ? `Note: ${places[meta.place] || 'cottage'}` : `纸条：${places[meta.place] || '小屋'}`;
  if (trace?.kind === 'food') return `${en ? 'Saved: ' : '留食：'}${meta.name || trace.label || ''}`;
  if (trace?.kind === 'plate') return `${en ? 'Table: ' : '桌上：'}${meta.name || trace.label || ''}`;
  return `${en ? 'Journal: ' : '手账：'}${trace?.label || ''}`;
}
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
function cottageDeriveState(cottage) {
  const raw = cottage?.state || {}, away = Boolean(raw.away);
  const activity = raw.activity || 'idle';
  const match = (cottage?.activities || []).find((a) => a.id === activity);
  const label = away ? (raw.awayActivity || raw.label || activity) : (raw.label || match?.label || activity);
  const spot = away ? (raw.awayPlace || '') : (raw.spot ?? match?.spot ?? '');
  const source = away ? 'away' : (raw.source || 'schedule');
  return { ...raw, activity, label, spot, source, away };
}

function createCottageWidget({ ctx, language = 'zh', collapsed: initialCollapsed = false, onToggleCollapsed, onRefresh, onQuickNav, onClickTrace, onInspectSpot, onBookshelfToggle, onOpenDay } = {}) {
  const lang = language === 'en' ? 'en' : 'zh', t = COTTAGE_WIDGET_TEXT[lang];
  let disposed = false, busy = false, editing = false, darkBackdrop = false, lastVisible = true;
  let collapsed = Boolean(initialCollapsed);
  let currentCottage = null, currentTodayData = null, effectiveState = cottageDeriveState(null);
  let draftItems = [], selectedId = null, hoverText = '', actKey = '', actButtons = [], activeTraceId = '';
  let activeSpot = null, spotsTraceKey = '', spotButtons = [], traceButtons = [];
  const loadedAssets = new Set(), loadedCustom = new Set(), inFlight = new Set(), customCache = new Map(), assetCache = new Map(), objectUrls = new Set();

  const activityLabel = (id) => (currentCottage?.activities || []).find((a) => a.id === id)?.label || id || '';
  const setStatus = (text, bad = false) => { statusEl.textContent = text ? String(text) : ''; cottageSetClass(statusEl, 'is-bad', Boolean(bad && text)); };

  const root = el('section', 'feast-cottage'); root.setAttribute('aria-label', t.title);
  const head = el('div', 'feast-cottage-head'), titleRow = el('div', 'feast-cottage-title-row');
  const actPill = el('span', 'feast-cottage-pill'), srcPill = el('span', 'feast-cottage-pill');
  titleRow.append(el('h2', 'feast-cottage-title', t.title), actPill, srcPill);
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
  const momentSlot = el('div', 'feast-cottage-moment');
  bubble.append(bubbleText, bubbleHint); stage.append(canvas, fallback, momentSlot, bubble);
  const statusEl = el('p', 'feast-cottage-status'); statusEl.setAttribute('role', 'status'); statusEl.setAttribute('aria-live', 'polite');
  const spotsEl = el('div', 'feast-cottage-spots');
  const locations = el('details', 'feast-cottage-locations');
  const locationsTitle = el('summary', null, lang === 'en' ? 'More places' : '更多位置');
  locations.append(locationsTitle, spotsEl);
  spotsEl.setAttribute('role', 'toolbar');
  spotsEl.setAttribute('aria-label', t.spotsLabel);
  const contextEl = el('section', 'feast-cottage-context'); contextEl.hidden = true;
  const contextHead = el('div', 'feast-cottage-context-head');
  const contextTitle = el('h3', 'feast-cottage-context-title');
  const contextClose = el('button', 'feast-cottage-context-close', '×');
  contextClose.type = 'button'; contextClose.setAttribute('type', 'button'); contextClose.setAttribute('aria-label', t.close);
  contextClose.onclick = () => { closeSpot(); locationsTitle.focus?.({ preventScroll: true }); };
  contextHead.append(contextTitle, contextClose);
  const contextBody = el('div', 'feast-cottage-context-body');
  const journalHost = el('div', 'feast-cottage-journal-host');
  const bookshelfExtra = el('div', 'feast-cottage-bookshelf-extra');
  const contextActions = el('div', 'feast-cottage-context-actions');
  contextEl.append(contextHead, contextBody, contextActions);
  const activityStrip = el('div', 'feast-cottage-activity-strip'), quickbar = el('div', 'feast-cottage-quickbar');
  const poses = el('details', 'feast-cottage-poses');
  poses.append(el('summary', null, lang === 'en' ? 'Temporary poses' : '临时切换动作'), activityStrip);
  const followBtn = el('button', 'feast-cottage-pill', t.follow);
  followBtn.type = 'button';
  followBtn.onclick = () => runAction('cottageTempActivity', { followSchedule: true, revision: currentCottage?.revision }, () => {
    setStatus(t.returned); onRefresh?.();
  });
  for (const [key, zhLabel, enLabel] of COTTAGE_QUICK_NAV) {
    const btn = el('button', 'feast-cottage-pill', lang === 'en' ? enLabel : zhLabel);
    btn.type = 'button'; btn.onclick = () => onQuickNav?.(key); quickbar.appendChild(btn);
  }

  const syncEditor = () => editor.sync({ editing, items: cottageEnrichItems(draftItems.length ? draftItems : currentCottage?.layout?.items), selectedId, busy });
  const makeCtxBtn = (label, onClick, { primary = false, disabled = false } = {}) => {
    const btn = el('button', primary ? 'feast-btn-primary' : null, label);
    btn.type = 'button'; btn.setAttribute('type', 'button');
    btn.disabled = Boolean(disabled);
    btn.onclick = onClick;
    return btn;
  };
  const renderCollectiblesBlock = (items, heading) => {
    const sec = el('div', 'feast-cottage-collectibles');
    sec.appendChild(el('p', 'feast-cottage-context-subtitle', heading));
    const list = el('div', 'feast-cottage-collectibles-list');
    for (const item of items) {
      const row = el('div', `feast-cottage-collectible-item${item.invalid ? ' is-invalid' : ''}`);
      row.setAttribute('data-collectible-id', item.key || item.id || '');
      if (!item.invalid && item.imageUrl) {
        const thumb = el('img', 'feast-cottage-collectible-thumb');
        thumb.src = item.imageUrl; thumb.alt = item.title || '';
        row.appendChild(thumb);
      }
      const meta = el('div', 'feast-cottage-collectible-meta');
      meta.appendChild(el('strong', null, item.title || item.id || ''));
      const sub = [item.source, item.date].filter(Boolean).join(' · ');
      if (sub) meta.appendChild(el('small', 'feast-dim', sub));
      if (item.experience) meta.appendChild(el('p', null, item.experience));
      if (item.invalid) {
        meta.appendChild(el('p', 'feast-cottage-collectible-invalid', t.collectibleInvalid));
        meta.appendChild(makeCtxBtn(t.dismissCollectible, () => {
          runAction('cottageDismissCollectible', { id: item.key || item.id, revision: currentCottage?.revision }, () => {
            setStatus(t.dismissedCollectible); onRefresh?.();
          });
        }, { disabled: Boolean(busy || currentCottage?.damaged) }));
      }
      row.appendChild(meta);
      list.appendChild(row);
    }
    sec.appendChild(list);
    return sec;
  };
  function renderSpots() {
    spotsEl.hidden = Boolean(editing || !currentCottage);
    locations.hidden = spotsEl.hidden;
    const traces = Array.isArray(currentCottage?.traces) ? currentCottage.traces : [];
    const nextKey = traces.map((tr) => `${tr?.id || ''}:${tr?.kind || ''}:${tr?.label || ''}`).join('|');
    if (!spotButtons.length || nextKey !== spotsTraceKey) {
      spotsTraceKey = nextKey;
      spotButtons = COTTAGE_SPOT_ENTRIES.map(([id, zhLabel, enLabel]) => {
        const btn = el('button', 'feast-cottage-spot', lang === 'en' ? enLabel : zhLabel);
        btn.type = 'button'; btn.setAttribute('type', 'button'); btn.setAttribute('data-spot-id', id);
        btn.onclick = () => {
          openSpot(id);
          if (renderer.supported) locations.open = false;
          if (!contextEl.hidden) contextClose.focus?.({ preventScroll: false });
          else locationsTitle.focus?.({ preventScroll: true });
        };
        return { id, btn };
      });
      traceButtons = traces.map((tr) => {
        const btn = el('button', 'feast-cottage-spot is-trace', cottageTraceSpotLabel(tr, lang));
        btn.type = 'button'; btn.setAttribute('type', 'button'); btn.setAttribute('data-trace-id', tr.id || '');
        btn.onclick = () => {
          if (renderer.supported) locations.open = false;
          handleTraceClick(tr);
        };
        return { id: tr.id || '', btn };
      });
      spotsEl.replaceChildren(...spotButtons.map((s) => s.btn), ...traceButtons.map((tr) => tr.btn));
    }
    const dis = Boolean(busy || editing);
    for (const { id, btn } of spotButtons) {
      const on = activeSpot === id;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      cottageSetClass(btn, 'is-active', on);
      btn.disabled = dis;
    }
    for (const { id, btn } of traceButtons) {
      const on = Boolean(activeTraceId && activeTraceId === id);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      cottageSetClass(btn, 'is-active', on);
      btn.disabled = dis;
    }
  }
  function renderContext({ preserveJournal = false } = {}) {
    if (!activeSpot || !currentCottage || editing || collapsed) {
      contextEl.hidden = true;
      return;
    }
    contextEl.hidden = false;
    contextEl.setAttribute('data-spot-id', activeSpot);
    const away = Boolean(effectiveState.away);
    const env = effectiveState.environment || {};
    const home = currentTodayData?.home || {};
    const foods = Array.isArray(home.foods) ? home.foods : [];
    const notes = Array.isArray(home.notes) ? home.notes : [];
    const actDisabled = Boolean(busy || editing);
    const offerPose = (activity, label) => {
      if (away || effectiveState.activity === activity) return;
      contextActions.appendChild(makeCtxBtn(label, () => switchTempActivity(activity), { disabled: actDisabled }));
    };
    const sep = lang === 'en' ? ', ' : '、';
    const showBookmark = (host, poses) => {
      const active = currentTodayData?.moment;
      if (active && poses.includes(active.pose)) return;
      const last = currentTodayData?.lastByThread?.find(record => poses.includes(record.pose) && record.lastNote);
      if (!last) return;
      const date = last.lastNote.date;
      const ago = lang === 'en' ? `Last entry · ${date}` : `上次记到 · ${date}`;
      const title = currentTodayData?.threads?.items?.find(thread => thread.id === last.id)?.text;
      const detail = el('div', 'feast-cottage-bookmark');
      detail.append(el('small', 'feast-dim', ago), el('strong', null, title || last.activity),
        el('p', 'feast-cottage-context-text', last.lastNote.text));
      if (typeof onOpenDay === 'function') detail.appendChild(makeCtxBtn(lang === 'en' ? 'View day' : '回到那天', () => onOpenDay(date)));
      host.appendChild(detail);
    };

    if (activeSpot === 'bookshelf') {
      contextTitle.textContent = t.spotBookshelf;
      if (!preserveJournal || !contextBody.contains(journalHost)) {
        contextBody.replaceChildren(journalHost, bookshelfExtra);
      }
      bookshelfExtra.replaceChildren();
      showBookmark(bookshelfExtra, ['reading']);
      if (currentCottage.collectibles?.available === true) {
        const keepsakes = (currentCottage.collectibles.items || []).filter((it) => it?.kind === 'keepsake');
        if (keepsakes.length) bookshelfExtra.appendChild(renderCollectiblesBlock(keepsakes, t.keepsakesTitle));
      }
      if (away) bookshelfExtra.appendChild(el('p', 'feast-cottage-context-note', t.awayInspect));
      contextActions.replaceChildren();
      offerPose('reading', t.readHere);
      return;
    }

    contextBody.replaceChildren();
    contextActions.replaceChildren();

    if (activeSpot === 'kitchenette' || activeSpot === 'kitchen-wall-shelf') {
      contextTitle.textContent = activeSpot === 'kitchen-wall-shelf' ? t.spotKitchenShelf : t.spotKitchenette;
      const storedFoods = foods.filter(food => !food.onTable && food.place !== 'table');
      const kitchenNotes = notes.filter((n) => !n?.folded && (n.place === 'fridge' || n.place === 'shelf'));
      if (storedFoods.length) {
        const names = storedFoods.map((f) => f.name).filter(Boolean).join(sep);
        contextBody.appendChild(el('p', 'feast-cottage-context-text', t.kitchenSummary(storedFoods.length, names)));
      } else {
        contextBody.appendChild(el('p', 'feast-cottage-context-text', t.kitchenEmpty));
      }
      if (kitchenNotes.length) contextBody.appendChild(el('p', 'feast-cottage-context-note', t.kitchenNotes(kitchenNotes.length)));
      if (away) contextBody.appendChild(el('p', 'feast-cottage-context-note', t.awayInspect));
      if (storedFoods.length || kitchenNotes.length) {
        contextActions.appendChild(makeCtxBtn(t.focusKitchen, () => onInspectSpot?.('kitchenette'), { disabled: actDisabled }));
      }
      offerPose('cooking', t.goCook);
      return;
    }

    if (activeSpot === 'coffee-table') {
      contextTitle.textContent = t.spotCoffeeTable;
      const pending = currentTodayData?.pending || null;
      const together = currentTodayData?.together || null;
      const tableFoods = foods.filter((f) => f?.onTable);
      const saved = foods.filter(food => !food.onTable && food.place === 'table');
      const hasMeal = Boolean(pending || together?.active || tableFoods.length);
      if (hasMeal) {
        const names = [...new Set([
          ...(Array.isArray(pending?.left) ? pending.left : (pending?.name ? [pending.name] : [])),
          ...(Array.isArray(together?.dishes) ? together.dishes.map((d) => (typeof d === 'string' ? d : d?.name)) : []),
          ...tableFoods.map((f) => f?.name),
        ].filter(Boolean))];
        const statusText = together?.active ? t.tableTogether : (pending ? t.tablePending : t.tableFood);
        contextBody.appendChild(el('p', 'feast-cottage-context-text', names.length ? `${statusText}：${names.join(sep)}` : statusText));
        contextActions.appendChild(makeCtxBtn(t.viewCurrentTable, () => onInspectSpot?.('coffee-table'), { disabled: actDisabled }));
      } else if (!saved.length) {
        const ideaItems = (Array.isArray(currentTodayData?.mealIdea?.items) ? currentTodayData.mealIdea.items : [])
          .map((it) => (typeof it === 'string' ? it : (it?.name || it?.dish || ''))).filter(Boolean);
        contextBody.appendChild(el('p', 'feast-cottage-context-text', ideaItems.length ? t.tableIdea(ideaItems.join(sep)) : t.tableEmpty));
        contextActions.appendChild(makeCtxBtn(t.viewTodayTable, () => onInspectSpot?.('coffee-table'), { disabled: actDisabled }));
      }
      if (saved.length) {
        const names = saved.map(food => food.name).join(sep);
        contextBody.appendChild(el('p', 'feast-cottage-context-text', `${t.savedOnTable} · ${names}`));
        contextActions.appendChild(makeCtxBtn(t.viewSaved, () => handleTraceClick({
          id: `food:${saved[0].id}`, action: { type: 'open-food', id: saved[0].id },
        }), { disabled: actDisabled }));
      }
      if (away) contextBody.appendChild(el('p', 'feast-cottage-context-note', t.awayInspect));
      offerPose('cards', t.playCards);
      return;
    }

    if (activeSpot === 'window') {
      contextTitle.textContent = t.spotWindow;
      const todLabel = t.tod[env.timeOfDay] || env.timeOfDay || '';
      const weatherText = (typeof env.weatherText === 'string' && env.weatherText.trim())
        || (typeof currentTodayData?.weather?.text === 'string' && currentTodayData.weather.text.trim()) || '';
      const line = weatherText ? [todLabel, weatherText].filter(Boolean).join(' · ') : [todLabel, t.weatherNone].filter(Boolean).join(' · ');
      contextBody.appendChild(el('p', 'feast-cottage-context-text', line));
      if (away) contextBody.appendChild(el('p', 'feast-cottage-context-note', t.awayInspect));
      offerPose('looking_outside', t.lookSea);
      return;
    }

    if (activeSpot === 'wall-whale-art') {
      contextTitle.textContent = t.spotPainting;
      const pInfo = currentCottage.paintingInfo || {};
      const customPainting = cottageBuildCustomArt(currentCottage.customArt, customCache).painting;
      const previewSrc = customPainting || assetCache.get('furniture:wall-whale-art') || '';
      const wrap = el('div', 'feast-cottage-painting-wrap');
      const img = el('img', 'feast-cottage-painting-preview');
      img.alt = pInfo.label || t.defaultPaintingLabel;
      if (previewSrc) img.src = previewSrc; else img.hidden = true;
      const meta = el('div', 'feast-cottage-painting-meta');
      meta.appendChild(el('strong', 'feast-cottage-painting-label', pInfo.label || t.defaultPaintingLabel));
      meta.appendChild(el('p', 'feast-cottage-painting-origin', pInfo.originText || t.defaultPaintingOrigin));
      wrap.append(img, meta);
      contextBody.appendChild(wrap);
      showBookmark(contextBody, ['painting']);
      if (away) contextBody.appendChild(el('p', 'feast-cottage-context-note', t.awayInspect));
      if (currentCottage.collectibles?.available === true && Array.isArray(currentCottage.collectibles.items) && currentCottage.collectibles.items.length > 0) {
        contextBody.appendChild(renderCollectiblesBlock(currentCottage.collectibles.items, t.collectiblesTitle));
      }
      const writeDisabled = Boolean(busy || currentCottage.damaged);
      const uploadLabel = el('label', `feast-cottage-upload-btn${writeDisabled ? ' is-disabled' : ''}`);
      const fileInput = el('input');
      fileInput.type = 'file'; fileInput.setAttribute('type', 'file');
      fileInput.accept = 'image/png,image/jpeg,image/webp,image/gif';
      fileInput.setAttribute('accept', 'image/png,image/jpeg,image/webp,image/gif');
      fileInput.disabled = writeDisabled;
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files?.[0];
        if (!file || fileInput.disabled) return;
        try {
          const dataUrl = await cottageWidgetReadDataUrl(file);
          if (!disposed && dataUrl) {
            runAction('cottageCustomArt', { slot: 'painting', dataUrl, revision: currentCottage?.revision }, () => {
              loadedCustom.clear(); customCache.clear(); setStatus(t.savedArt); onRefresh?.();
            });
          } else if (!disposed) setStatus(t.readArtFailed, true);
        } catch { if (!disposed) setStatus(t.readArtFailed, true); }
        finally { fileInput.value = ''; }
      });
      uploadLabel.append(el('span', null, t.uploadPainting), fileInput);
      contextActions.appendChild(uploadLabel);
      if (pInfo.isCustom === true) {
        contextActions.appendChild(makeCtxBtn(t.resetPainting, () => {
          runAction('cottageCustomArt', { slot: 'painting', clear: true, revision: currentCottage?.revision }, () => {
            loadedCustom.clear(); customCache.clear(); setStatus(t.clearedArt); onRefresh?.();
          });
        }, { disabled: writeDisabled }));
      }
      if (pInfo.canJumpToDay && pInfo.sourceDate) {
        contextActions.appendChild(makeCtxBtn(t.jumpToDay, () => onOpenDay?.(pInfo.sourceDate), { primary: true }));
      }
      offerPose('painting', t.paintHere);
      return;
    }

    const item = COTTAGE_DEFAULT_BY_ID[activeSpot];
    contextTitle.textContent = item ? (lang === 'en' ? (item.en || item.name) : (item.name || item.en)) : activeSpot;
    const screen = ['sofa', 'television', 'tv-cabinet'].includes(activeSpot);
    if (screen) showBookmark(contextBody, activeSpot === 'sofa' ? ['watching'] : ['watching', 'gaming']);
    if (['game-console', 'controller', 'rug'].includes(activeSpot)) showBookmark(contextBody, ['gaming']);
    if (away) {
      contextBody.appendChild(el('p', 'feast-cottage-context-note', t.awayGeneral));
      return;
    }
    if (!contextBody.children.length) contextBody.appendChild(el('p', 'feast-cottage-context-text', t.spotNow([effectiveState.label, effectiveState.spot].filter(Boolean).join(' · '))));
    if (screen) offerPose('watching', activeSpot === 'sofa' ? t.goWatch : t.goTvWatch);
    else if (activeSpot === 'bed' || activeSpot === 'nightstand') offerPose('sleeping', t.goRest);
    else if (['game-console', 'controller', 'rug'].includes(activeSpot)) offerPose('gaming', t.goGame);
    else if (activeSpot === 'floor-lamp') offerPose('reading', t.goRead);
  }
  function closeSpot() {
    if (!activeSpot) return;
    const wasBookshelf = activeSpot === 'bookshelf';
    activeSpot = null;
    contextEl.hidden = true;
    contextEl.removeAttribute('data-spot-id');
    if (wasBookshelf) onBookshelfToggle?.(false, journalHost);
    contextBody.replaceChildren();
    contextActions.replaceChildren();
    renderSpots();
  }
  function openSpot(spotId) {
    if (disposed || editing || busy || collapsed || !currentCottage || !spotId) return;
    if (activeSpot === spotId) { closeSpot(); return; }
    if (activeSpot === 'bookshelf') onBookshelfToggle?.(false, journalHost);
    activeSpot = spotId;
    renderContext({ preserveJournal: false });
    if (spotId === 'bookshelf') onBookshelfToggle?.(true, journalHost);
    if (spotId === 'kitchenette' || spotId === 'kitchen-wall-shelf') onInspectSpot?.('kitchenette');
    renderSpots();
  }
  function handleTraceClick(trace) {
    if (editing || busy || !trace) return;
    closeSpot();
    activeTraceId = trace?.id || '';
    renderer.update({ activeTraceId });
    renderSpots();
    onClickTrace?.(trace);
  }
  const renderBubble = () => {
    const onSchedule = effectiveState.source === 'schedule' || effectiveState.away;
    bubbleText.textContent = effectiveState.away ? '' : effectiveState.expression?.bubble || '';
    bubbleHint.textContent = hoverText || (onSchedule ? effectiveState.scheduleRange || '' : '');
    bubble.hidden = !bubbleText.textContent && !bubbleHint.textContent;
    canvas.setAttribute('aria-label', effectiveState.away ? t.spotsLabel : t.tapHint);
  };
  const renderControls = () => {
    editBtn.setAttribute('aria-pressed', editing ? 'true' : 'false');
    editBtn.disabled = Boolean(busy || (!editing && currentCottage?.damaged));
    darkBtn.setAttribute('aria-pressed', darkBackdrop ? 'true' : 'false');
    cottageSetClass(stage, 'is-dark-backdrop', darkBackdrop);
    cottageSetClass(canvas, 'is-editing', editing);
    poses.hidden = Boolean(effectiveState.away || editing);
    followBtn.hidden = poses.hidden || effectiveState.source !== 'temp';
    followBtn.disabled = busy;
    for (const { id, btn } of actButtons) {
      const pressed = !effectiveState.away && effectiveState.activity === id;
      btn.setAttribute('aria-pressed', pressed ? 'true' : 'false'); cottageSetClass(btn, 'is-active', pressed);
      btn.disabled = Boolean(effectiveState.away || busy || editing);
    }
    syncEditor();
    renderSpots();
    if (activeSpot) renderContext({ preserveJournal: true });
    if (currentCottage) {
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
    setStatus(t.switched(activityLabel(activity))); onRefresh?.();
  });

  const renderer = createCottageRenderer(canvas, {
    onClickFurniture: (item) => { if (!editing && !busy && item?.id && currentCottage) openSpot(item.id); },
    onClickWindow: () => { if (!editing && !busy && currentCottage) openSpot('window'); },
    onClickTrace: (trace) => handleTraceClick(trace),
    onSelectItem: (id) => { selectedId = id || null; syncEditor(); },
    onLayoutDraftChange: (items) => { if (Array.isArray(items)) draftItems = items; syncEditor(); },
    onHoverChange: (info) => { hoverText = typeof info === 'string' ? info : (info?.hint || info?.text || ''); renderBubble(); },
  });
  canvas.hidden = !renderer.supported; fallback.hidden = Boolean(renderer.supported);
  locations.open = !renderer.supported;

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
    if (editing) { closeSpot(); draftItems = renderer.setEditing(true) || currentCottage?.layout?.items || COTTAGE_DEFAULT_ITEMS; selectedId = draftItems[0]?.id ?? 'tv-cabinet'; renderer.selectItem?.(selectedId); }
    else { selectedId = null; renderer.setEditing(false); }
    renderControls();
  };
  const applyCollapsed = (next, notify = false) => {
    collapsed = Boolean(next);
    if (collapsed && editing) {
      editing = false; selectedId = null; draftItems = [];
      renderer.setEditing(false);
    }
    if (collapsed) closeSpot();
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
  const links = el('div', 'feast-cottage-links');
  const homeSlot = el('div', 'feast-cottage-home');
  const navigation = el('details', 'feast-cottage-navigation');
  navigation.append(el('summary', null, lang === 'en' ? 'Jump to' : '快速查看'), quickbar);
  links.append(locations, poses, followBtn, navigation);
  body.append(warnEl, stage, statusEl, homeSlot, links, contextEl, editor.element, drawer.element);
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
      if (res.assets && typeof res.assets === 'object') for (const [k, v] of Object.entries(res.assets)) if (typeof v === 'string' && v) assetCache.set(k, v);
      if (res.custom && typeof res.custom === 'object') for (const [k, v] of Object.entries(res.custom)) customCache.set(k, v);
      const builtCustom = cottageBuildCustomArt(currentCottage?.customArt, customCache);
      renderer.setAssets(res.assets || {}, builtCustom);
      renderer.update({ customArt: builtCustom });
      if (activeSpot === 'wall-whale-art') renderContext({ preserveJournal: true });
    }).catch(() => { for (const id of needIds) inFlight.delete(`a:${id}`); for (const ref of needRefs) inFlight.delete(`c:${ref}`); });
  }

  function renderAll() {
    effectiveState = cottageDeriveState(currentCottage);
    const env = effectiveState.environment || {}, expr = effectiveState.expression || {};
    actPill.textContent = [effectiveState.label, effectiveState.spot].filter(Boolean).join(' · '); actPill.hidden = !actPill.textContent;
    const rem = effectiveState.source === 'temp' && Number(effectiveState.tempRemainingMin) > 0 ? ` · ${Math.round(effectiveState.tempRemainingMin)}m` : '';
    srcPill.textContent = `${t.src[effectiveState.source] || ''}${rem}`; srcPill.hidden = !srcPill.textContent || effectiveState.source === 'default';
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
    const traces = Array.isArray(currentCottage.traces) ? currentCottage.traces : [];
    if (activeTraceId && !traces.some((tr) => tr?.id === activeTraceId)) activeTraceId = '';
    renderer.update({ activity: effectiveState.activity, away: effectiveState.away, environment: env, expression: expr, layout: currentCottage.layout, motion: currentCottage.motion !== false, language: lang, customArt: cottageBuildCustomArt(currentCottage.customArt, customCache), traces, activeTraceId });
    renderControls();
  }

  return {
    element: root,
    momentSlot,
    homeSlot,
    sync(todayData, { visible = true } = {}) {
      if (disposed) return;
      lastVisible = Boolean(visible); currentTodayData = todayData || null; currentCottage = todayData?.cottage || null;
      if (!currentCottage || currentCottage.enabled === false) { closeSpot(); root.hidden = true; renderer.setVisible?.(false); return; }
      if (!visible) closeSpot();
      root.hidden = false;
      if (currentCottage.damaged && editing) { editing = false; selectedId = null; renderer.setEditing(false); }
      renderAll(); applyCollapsed(collapsed, false);
    },
    isEditing: () => editing,
    isCollapsed: () => collapsed,
    isCanvasSupported: () => Boolean(renderer.supported),
    setCollapsed(next) { applyCollapsed(next, false); renderControls(); },
    setActiveTrace(id) { activeTraceId = id || ''; renderer.update({ activeTraceId }); renderSpots(); },
    getTraceBoxes: () => renderer.getTraceBoxes?.() || [],
    openSpot,
    closeSpot,
    getActiveSpot: () => activeSpot,
    getJournalHost: () => journalHost,
    hitTest: (pt) => renderer.hitTest?.(pt) || null,
    dispose() {
      closeSpot();
      disposed = true; editing = false;
      renderer.dispose?.(); editor.dispose?.(); drawer.dispose?.();
      if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') for (const url of objectUrls) URL.revokeObjectURL(url);
      objectUrls.clear();
    },
  };
}

async function albumPreview(file) {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 8388608) throw new Error('image');
  const bitmap = await createImageBitmap(file);
  try {
    if (!bitmap.width || !bitmap.height || bitmap.width * bitmap.height > 24000000) throw new Error('size');
    const scale = Math.min(1, 960 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    context.fillStyle = '#fffaf1';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.88, 0.72, 0.55]) {
      const preview = canvas.toDataURL('image/jpeg', quality);
      if (preview.startsWith('data:image/jpeg;base64,') && preview.length <= 524320) return preview;
    }
    throw new Error('size');
  } finally { bitmap.close(); }
}

function createLifeAlbum({ ctx, english, alive, openDay, getDay }) {
  const word = (zh, en) => english ? en : zh;
  const button = (text, click, cls) => {
    const node = el('button', cls, text);
    node.type = 'button';
    node.onclick = click;
    return node;
  };
  const drawer = el('section', 'feast-album');
  const status = el('div', 'feast-note');
  const list = el('div', 'feast-album-grid');
  const tools = el('div', 'feast-album-tools');
  const patterns = el('div', 'feast-album-patterns');
  const more = button(word('更早的日子', 'Earlier days'), () => load(cursor));
  let cursor, sequence = 0, writing = false;
  drawer.hidden = true;
  more.hidden = true;
  status.setAttribute('role', 'status');
  drawer.append(tools, patterns, status, list, more);
  const labels = {
    joined: word('你也加入了', 'You joined in'),
    writing: word('她写下的', 'Her writing'),
    photo: word('你添的相片', 'Your photo'),
    souvenir: word('纪念品 · 她转记的', 'Souvenir · her trip note'),
  };
  const failure = word('暂时没能读到记录，请重新打开。', 'Could not read the journal. Try reopening it.');
  const close = () => {
    sequence++;
    drawer.hidden = true;
    list.replaceChildren();
    tools.replaceChildren();
    patterns.replaceChildren();
    status.textContent = '';
    more.hidden = true;
  };
  async function save(payload) {
    if (writing) return;
    const token = sequence;
    writing = true;
    try {
      const result = await ctx.invoke('albumPhoto', [payload]);
      if (!alive() || token !== sequence) return;
      if (!result?.ok) {
        status.textContent = english ? 'Could not save. Check the entry, duplicate photos or the 24-photo limit.' : result?.message || failure;
        return;
      }
      await load();
    } catch {
      if (alive() && token === sequence) status.textContent = failure;
    } finally { writing = false; }
  }
  function photoControl() {
    tools.replaceChildren();
    if (!getDay()?.actual?.length) return;
    const add = button(word('给这天添张相片', 'Add a photo to this day'), () => {
      const { date, actual } = getDay();
      if (!actual?.length) return photoControl();
      const select = el('select');
      select.setAttribute('aria-label', word('关联这天的经历', 'Link to an entry'));
      for (const entry of [...actual].reverse()) select.appendChild(option(`${entry.hm} · ${entry.text}`, entry.id));
      const picker = el('input');
      picker.type = 'file';
      picker.accept = 'image/jpeg,image/png,image/webp';
      picker.setAttribute('aria-label', word('选择相片', 'Choose photo'));
      const preview = el('img');
      preview.hidden = true;
      preview.alt = word('相片预览', 'Photo preview');
      const saveButton = button(word('收好', 'Save'), () => {
        if (!preview.hidden) void save({ action: 'add', sourceId: select.value, date, dataUrl: preview.src });
      }, 'feast-btn-primary');
      saveButton.disabled = true;
      picker.onchange = async () => {
        const file = picker.files?.[0];
        preview.hidden = saveButton.disabled = true;
        if (!file) return;
        try {
          const image = await albumPreview(file);
          if (!alive() || !tools.contains(picker) || picker.files?.[0] !== file) return;
          preview.src = image;
          preview.hidden = saveButton.disabled = false;
          status.textContent = '';
        } catch {
          if (tools.contains(picker)) status.textContent = word('请换一张 8 MB 以内的 JPG、PNG 或 WebP 图片。', 'Choose a JPG, PNG or WebP image under 8 MB.');
        }
      };
      tools.replaceChildren(el('small', null, word(`${date} · 关联一件发生过的事，仅在本地保存缩小副本。`,
        `${date} · Choose an entry. Only a resized copy is saved locally.`)), select, picker, preview,
        saveButton, button(word('取消', 'Cancel'), photoControl));
      select.focus?.();
    });
    tools.appendChild(add);
  }
  function albumCard(item) {
    const card = el('article', `feast-album-card is-${item.kind}`);
    const stamp = el('small', null, `${item.date} · ${item.hm}`);
    const label = el('small', 'feast-album-kind', labels[item.kind]);
    card.append(stamp, label);
    if (item.kind === 'photo') {
      const image = el('img');
      image.loading = 'lazy';
      image.alt = item.title || labels.photo;
      image.src = item.dataUrl;
      const zoom = button('', () => {
        const expanded = zoom.getAttribute('aria-expanded') !== 'true';
        zoom.setAttribute('aria-expanded', String(expanded));
        card.classList.toggle('is-large', expanded);
      }, 'feast-album-zoom');
      zoom.setAttribute('aria-expanded', 'false');
      zoom.appendChild(image);
      card.appendChild(zoom);
    }
    card.appendChild(el('strong', null, item.title || word('原记录已不在', 'Original entry unavailable')));
    if (item.detail) card.appendChild(el('p', null, item.detail));
    const footer = el('div', 'feast-album-links');
    if (!item.detached) footer.appendChild(button(word('回到这一天', 'View day'), () => {
      close();
      void openDay(item.date);
    }));
    if (item.kind === 'photo') {
      const remove = button(word('移除', 'Remove'), () => {
        const confirm = button(word('确认移除副本', 'Remove copy'), () => {
          void save({ action: 'remove', id: item.id, date: item.date, sourceId: item.sourceId });
        });
        const cancel = button(word('取消', 'Cancel'), () => { confirm.remove(); cancel.remove(); remove.hidden = false; });
        remove.hidden = true;
        footer.append(confirm, cancel);
      });
      footer.appendChild(remove);
    }
    card.appendChild(footer);
    return card;
  }
  async function load(before) {
    const token = ++sequence;
    more.hidden = true;
    if (!before) {
      list.replaceChildren();
      patterns.replaceChildren();
      photoControl();
    }
    status.textContent = word('翻一翻…', 'Looking back…');
    try {
      const result = await ctx.invoke('album', before ? [{ before }] : []);
      if (!alive() || token !== sequence) return;
      if (!result?.ok) throw new Error('album');
      for (const pattern of result.patterns) patterns.appendChild(el('p', null, word(
        `这两周，有 ${pattern.days} 天记下了「${pattern.title}」。`,
        `“${pattern.title}” appears on ${pattern.days} days in the last two weeks.`)));
      for (const item of result.items) list.appendChild(albumCard(item));
      cursor = result.before;
      more.hidden = !cursor;
      status.textContent = result.incomplete ? word('部分旧记录暂时读不到，原件已保留。', 'Some entries could not be read. Originals are intact.')
        : list.childElementCount || cursor ? '' : word('以后一起度过的片刻、她的短作和你添的相片，会慢慢留在这里。', 'Shared moments, writing and photos will appear here.');
    } catch {
      if (alive() && token === sequence) status.textContent = failure;
    }
  }
  return { drawer, close, open(host) { host.appendChild(drawer); drawer.hidden = false; void load(); } };
}

const todayPanel = {
  async mount(ctx) {
    const t = tableFor(ctx.language);
    const flow = dayFlowText(ctx.language);
    const root = ctx.root;
    root.classList.add('feast');
    const style = el('style');
    style.textContent = INSIGHT_CSS + CSS + VISUAL_CSS + COTTAGE_CSS + DAY_DINING_CSS;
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
    const english = ctx.language === 'en';
    const meetingDrafts = session.meetings ??= {};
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
      for (const button of [...wrap.querySelectorAll('button'), ...(cottageWidget?.homeSlot?.querySelectorAll('button') ?? [])]) {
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
    let mealDraft = null, pairing = false;
    let todayTimelineOpen = browse.timelineOpen === true;
    let tomorrowTimelineOpen = browse.tomorrowOpen === true;
    let controlsOpen = browse.controlsOpen === true;
    let pastOpen = browse.pastOpen === true;
    let earlierOpenDate = '';
    let cottageCollapsed = browse.cottageCollapsed === true;
    let bookshelfOpen = false;
    let bookshelfReturnScroll = null;
    let journalFavsOpen = false;
    const album = createLifeAlbum({ ctx, english, alive, openDay, getDay: () => viewing ? currentReview : data });
    let favCache = null;
    let threadsFoldOpen = false;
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
      const eatenMin = new Set((opts.mealsEaten ?? []).map((entry) => minuteOf(entry.hm)).filter(Number.isFinite));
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
      changeInputs.preview();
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
      const scheduleError = Boolean(data.workSchedulingError) || typeof data.workSchedulingEnabled !== 'boolean';
      const policyRow = el('div', 'feast-work-policy');
      policyRow.appendChild(el('h2', 'feast-block-t', t.workTitle));
      if (!scheduleError) {
        const enabled = data.workSchedulingEnabled;
        const toggle = el('button', 'feast-work-toggle', enabled ? t.workPolicyEnabled : t.workPolicyDisabled);
        toggle.type = 'button';
        toggle.setAttribute('role', 'switch');
        toggle.setAttribute('aria-label', t.workTitle);
        toggle.setAttribute('aria-checked', String(enabled));
        toggle.disabled = operating || actionReadPending;
        toggle.onclick = () => void setWorkScheduling(!enabled, toggle);
        policyRow.appendChild(toggle);
      }
      box.appendChild(policyRow);
      const retained = data.workSchedulingEnabled === false && data.retainedWork?.today;
      box.appendChild(el('div', scheduleError ? 'feast-note is-bad' : 'feast-note',
        scheduleError ? t.workPolicyError : retained ? t.todayWorkRetained : t.workPolicyHint));

      const daily = el('details', 'feast-work-daily');
      daily.open = Boolean(workDailyOpen || workPreview);
      daily.addEventListener('toggle', () => { if(staging||!root.contains(daily))return;workDailyOpen=daily.open;rememberView(); });
      daily.appendChild(el('summary', null, t.workDailyTitle));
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
      const impact = el('div', 'feast-change-impact');
      impact.setAttribute('role', 'status');
      function preview() {
        const start = minuteOf(startIn.value), end = minuteOf(endIn.value);
        impact.replaceChildren();
        if (!startIn.value && !endIn.value) return;
        if (start === null || end === null || start >= end) {
          impact.textContent = flow.invalid;
          return;
        }
        const affected = (data.today?.items ?? []).filter((item) => minuteOf(item.start) < end && minuteOf(item.end) > start);
        if (!affected.length) return;
        impact.appendChild(el('strong', null, flow.affected));
        for (const item of affected) impact.appendChild(el('span', null, `${item.start}–${item.end} ${item.activity}`));
      }
      for (const input of [startIn, endIn]) input.addEventListener('input', preview);
      function clearDraft() {
        for (const input of [startIn, endIn, actIn, categoryIn]) input.value = '';
        changeDrafts.delete(date);
        preview();
      }
      changeInputs = { box, startIn, endIn, actIn, categoryIn, preview }; changeInputDate = date;
      const go = el('button', 'feast-btn-primary', t.dayChangeGo);
      form.appendChild(startIn);
      form.appendChild(el('span', 'feast-dim', '–'));
      form.appendChild(endIn);
      form.appendChild(actIn);
      form.appendChild(categoryIn);
      form.appendChild(go);
      const clear = el('button', 'feast-change-clear', flow.clear);
      clear.onclick = () => { clearDraft(); startIn.focus(); };
      form.appendChild(clear);
      box.append(form, impact);
      box.appendChild(el('div', 'feast-note', t.dayChangeHint));

      go.onclick = async () => {
        const start = String(startIn.value ?? '').trim();
        const end = String(endIn.value ?? '').trim();
        const activity = String(actIn.value ?? '').trim();
        if (operating || actionReadPending) return;
        operating = true; go.disabled = true;
        try {
          const category = categoryIn.value;
          const r = await ctx.invoke('adjust', [{ date, start, end, activity, category }]);
          if (r?.ok) {
            if (startIn.value.trim() === start && endIn.value.trim() === end && actIn.value.trim() === activity && categoryIn.value === category) clearDraft();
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
      const box = el('details', 'feast-block feast-free-settings');
      box.open = Boolean(session.freeOpen);
      box.addEventListener('toggle', () => { if (root.contains(box)) session.freeOpen = box.open; });
      box.appendChild(el('summary', 'feast-block-t', t.freeTitle));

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

      const records = f.done.filter(entry => !entry.moment);
      if (records.length) {
        const list = el('div', 'feast-list');
        for (const d of records) {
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
      } else if (!f.done.length && f.enabled && !f.skipped) {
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
      const activeItems = items.some(item => item.status === 'active');
      const hasMeetings = Boolean(data?.meetings?.length);
      const hasMeetingDraft = Object.values(meetingDrafts).some(d => d && (d.time || (d.mode && d.mode !== 'later')));
      const shouldExpand = Boolean(activeItems || hasMeetings || threadDraft || hasMeetingDraft || threadsFoldOpen);
      const box = el('div', 'feast-block');
      box.appendChild(el('h2', 'feast-block-t', t.todayThreadTitle));
      const list = mark(el('div', 'feast-list'), 'thread-list');
      let previousDate = '';
      for (const thread of items) {
        if (thread.status !== 'active' && thread.status !== 'done' && thread.status !== 'dropped') continue;
        const meeting = data.meetings?.find(entry => entry.id === thread.id);
        if (meeting) {
          list.appendChild(meetingRow(meeting, english, threadAction, meetingDrafts[thread.id] ??= {}));
          continue;
        }
        const row = el('div', 'feast-item');
        const date = dateLabel(thread);
        if (date && date !== previousDate) { list.appendChild(el('h3', 'feast-thread-day', date)); previousDate = date; }
        const name = el('span', 'feast-item-n', thread.text);
        const progress = data.lastByThread?.find(entry => entry.id === thread.id);
        if (progress?.lastNote) name.appendChild(el('small', 'feast-moment-note',
          `${t.momentLast(momentDate(progress.lastNote.date))} · ${progress.lastNote.text}`));
        row.appendChild(name);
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
      box.appendChild(meetingForm(english, payload => {
        const text = threadDraft.trim();
        if (!text) { input.focus(); notify(english ? 'Write an idea first.' : '先写下想一起做的事。'); return; }
        void threadAction({ ...payload, text });
      }, null, meetingDrafts.new ??= {}));
      if (shouldExpand) return mark(box, 'threads');
      const fold = mark(el('details', 'feast-today-controls feast-threads-fold'), 'threads');
      fold.open = threadsFoldOpen;
      fold.addEventListener('toggle', () => { if (!staging && root.contains(fold)) threadsFoldOpen = fold.open; });
      fold.appendChild(el('summary', null, t.journalThreadsFold));
      fold.appendChild(box);
      return fold;
    }

    async function threadAction(payload) {
      if (operating || actionReadPending) return;
      operating = true; lockActions();
      try {
        const r = await ctx.invoke('thread', [payload]);
        operating = false;
        if (r?.ok === false) notify(r.message ?? t.sayNo, true);
        else {
          notify(english ? t.uiActionDone : r?.message ?? t.uiActionDone);
          if (Object.hasOwn(payload, 'text')) threadDraft = '';
          delete meetingDrafts[payload.id || 'new'];
          await refresh({saved:true});
        }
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
      const prev=el('button','feast-journal-step','‹');prev.setAttribute('aria-label',t.uiPreviousDay);prev.disabled=selected==='0001-01-01';prev.onclick=()=>void openDay(shiftDate(selected,-1));
      const dateFormat = { month: 'long', day: 'numeric', weekday: 'short', timeZone: 'UTC' };
      if (selected.slice(0, 4) !== latestDate?.slice(0, 4)) dateFormat.year = 'numeric';
      const label=el('button','feast-date-current',new Intl.DateTimeFormat(ctx.language==='en'?'en':'zh-CN',dateFormat).format(new Date(selected+'T12:00:00Z')));
      label.setAttribute('aria-label',t.uiOpenCalendar);label.setAttribute('aria-expanded',String(calendarOpen));label.title=selected;
      label.onclick=()=>{calendarOpen=!calendarOpen;if(calendarOpen){if(!calendarMonth)calendarMonth=selected.slice(0,7);void loadMonth(calendarMonth);}else{calendarSequence++;calendarLoading=false;renderDateNavigation();}rememberView();};
      const next=el('button','feast-journal-step','›');next.setAttribute('aria-label',t.uiNextDay);next.disabled=selected>=latestDate;next.onclick=()=>void openDay(shiftDate(selected,1));
      const today=el('button','feast-journal-today',t.uiReturnToday);today.disabled=!viewing&&selected===latestDate&&!pendingDayData;today.hidden=today.disabled;today.onclick=()=>void openDay(latestDate);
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
      album.close();
      stashCurrent();rememberView();const targetPosition=Number(positions[date===latestDate?'today':date])||0;const sequence=++reviewSequence;requestSequence++;calendarSequence++;calendarOpen=false;
      setViewStatus(t.uiReviewLoading(date));
      try{
        if(date===latestDate){
          const next=await ctx.invoke('list',[]);if(!alive()||sequence!==reviewSequence)return false;
          data=next;latestDate=next.date;pendingDayData=null;viewing=null;currentReview=null;
          if (Array.isArray(next.journalFavorites)) favCache = next.journalFavorites;
        }else{
          const review=await ctx.invoke('review',[date]);if(!alive()||sequence!==reviewSequence)return false;
          if(!review?.ok||review.date!==date)throw Error(review?.message||t.uiRefreshFailed);
          currentReview=review;viewing=date;
        }
        calendarMonth=date.slice(0,7);workPreview=null;workPreviewDate=null;presetPreview=null;
        render();setViewScrollTop(root,wrap,targetPosition);setViewStatus();rememberView();return true;
      }catch(err){if(alive()&&sequence===reviewSequence){setViewStatus(saved?t.uiSavedRefreshFailed:t.uiRefreshFailed,true,()=>openDay(date));renderDateNavigation();}return false;}
    }
    function allJournalFavorites() {
      if (Array.isArray(favCache)) return favCache;
      if (Array.isArray(data?.journalFavorites)) return data.journalFavorites;
      return [];
    }
    function starredNotes() {
      return (data?.home?.notes ?? []).filter(note => note?.favorite === true);
    }
    function favKey(date, sourceType, sourceId) {
      return `${date}|${sourceType}|${sourceId}`;
    }
    function formatHmInTz(at, tz) {
      if (!Number.isFinite(at)) return '';
      try {
        return new Intl.DateTimeFormat('en-GB', {
          timeZone: tz || data?.timezone || 'UTC', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
        }).format(at);
      } catch { return ''; }
    }
    function formatDateInTz(at, tz) {
      if (!Number.isFinite(at)) return '';
      try {
        const parts = new Intl.DateTimeFormat('en-CA', {
          timeZone: tz || data?.timezone || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit',
        }).formatToParts(at);
        return ['year', 'month', 'day'].map(key => parts.find(part => part.type === key)?.value).join('-');
      } catch { return ''; }
    }
    async function toggleJournalFavorite({ date, sourceType, sourceId, favorite }) {
      if (operating || actionReadPending || !date || !sourceType || !sourceId) return;
      operating = true; lockActions();
      try {
        const res = await ctx.invoke('journalFavorite', [{ date, sourceType, sourceId, favorite }]);
        operating = false;
        if (res?.ok === false) {
          notify(res.message ?? t.sayNo, true);
        } else {
          if (Array.isArray(res?.favorites)) {
            favCache = res.favorites;
            if (data) data.journalFavorites = res.favorites;
          }
          notify(t.uiActionDone);
          if (viewing) await openDay(viewing, { saved: true });
          else await refresh({ saved: true });
        }
      } catch (err) { unconfirmed(err); }
      finally { operating = false; if (alive()) render(); }
    }
    function makeFavButton({ date, sourceType, sourceId, isFav, label = '' }) {
      const btn = el('button', `feast-fav-btn${isFav ? ' is-fav' : ''}`, `${isFav ? '★' : '☆'} ${isFav ? t.journalUnfav : t.journalFav}`);
      btn.type = 'button';
      btn.setAttribute('data-fav-key', favKey(date, sourceType, sourceId));
      btn.setAttribute('aria-pressed', String(Boolean(isFav)));
      btn.setAttribute('aria-label', `${isFav ? t.journalUnfav : t.journalFav}${label ? `: ${label}` : ''}`);
      btn.disabled = operating || actionReadPending;
      btn.onclick = () => void toggleJournalFavorite({ date, sourceType, sourceId, favorite: !isFav });
      return btn;
    }
    function diaryCard(diary, isHistory = false) {
      if (!diary || typeof diary !== 'object') return null;
      const visibleQuotes = Array.isArray(diary.quotes) ? diary.quotes.filter(quote => quote?.source !== 'note' && quote?.text) : [];
      if (!diary.facts?.length && !visibleQuotes.length && diary.quotes?.length) return null;
      const card = el('details', 'feast-diary-card');
      card.open = session.diaryOpenDate === diary.date || (session.diaryOpenDate == null && visibleQuotes.length > 0);
      card.addEventListener('toggle', () => { if (root.contains(card)) session.diaryOpenDate = card.open ? diary.date : ''; });
      card.appendChild(el('summary', 'feast-diary-head', isHistory ? t.journalDiaryHistoryLabel : t.journalDiaryLabel));
      if (diary.summary) card.appendChild(el('p', 'feast-diary-summary', diary.summary));
      if (visibleQuotes.length) {
        const quotes = el('ul', 'feast-diary-quotes');
        for (const q of visibleQuotes) {
          const li = el('li', 'feast-diary-quote');
          const meta = [q.hm, q.label].filter(Boolean).join(' · ');
          if (meta) li.appendChild(el('span', 'feast-diary-quote-meta', meta));
          li.appendChild(el('span', 'feast-diary-quote-text', q.text || ''));
          quotes.appendChild(li);
        }
        card.appendChild(quotes);
      }
      return card;
    }
    function buildJournalFavsDrawer() {
      const drawer = el('div', 'feast-journal-favs');
      drawer.hidden = !journalFavsOpen;
      if (!journalFavsOpen) return drawer;
      const favItems = allJournalFavorites();
      const notes = starredNotes();
      if (!favItems.length && !notes.length) {
        drawer.appendChild(el('div', 'feast-note', t.journalFavsEmpty));
        return drawer;
      }
      for (const item of favItems) {
        const row = el('div', 'feast-journal-fav-item');
        row.setAttribute('data-fav-key', favKey(item.date, item.sourceType, item.sourceId));
        const jump = el('button', 'feast-journal-fav-jump');
        jump.type = 'button';
        jump.appendChild(el('span', 'feast-journal-fav-title', [item.date, item.hm, item.title].filter(Boolean).join(' · ')));
        if (item.detail) jump.appendChild(el('small', 'feast-journal-fav-detail', item.detail));
        jump.onclick = () => { if (item.date) void openDay(item.date); };
        const unstar = el('button', 'feast-fav-btn is-fav', t.journalUnfav);
        unstar.type = 'button';
        unstar.disabled = operating || actionReadPending;
        unstar.onclick = () => void toggleJournalFavorite({ date: item.date, sourceType: item.sourceType, sourceId: item.sourceId, favorite: false });
        row.append(jump, unstar);
        drawer.appendChild(row);
      }
      for (const note of notes) {
        const noteDate = formatDateInTz(note.at, data?.timezone) || data?.date || '';
        const row = el('div', 'feast-journal-fav-item');
        row.setAttribute('data-fav-note-id', note.id);
        const jump = el('button', 'feast-journal-fav-jump');
        jump.type = 'button';
        const place = homePlaceLabel(note.place, english);
        jump.appendChild(el('span', 'feast-journal-fav-title', [noteDate, place, note.text].filter(Boolean).join(' · ')));
        jump.onclick = () => {
          if (!viewing && noteDate === data?.date) {
            handleCottageTrace({ id: `note:${note.id}`, action: { type: 'open-note', id: note.id } });
          } else if (noteDate) {
            void openDay(noteDate);
          }
        };
        const unstar = el('button', 'feast-fav-btn is-fav', t.journalUnfav);
        unstar.type = 'button';
        unstar.disabled = operating || actionReadPending;
        unstar.onclick = () => void homeAction({ action: 'favorite', id: note.id, value: false }, unstar);
        row.append(jump, unstar);
        drawer.appendChild(row);
      }
      return drawer;
    }
    function journalBar(isHistory = false) {
      const host = mark(el('div', 'feast-journal-header'), 'journal-bar');
      const bar = el('div', 'feast-journal-bar');
      const titleWrap = el('div', 'feast-journal-bar-title');
      titleWrap.appendChild(el('h2', 'feast-block-t', isHistory ? t.uiHistoryActual : t.todayActualTitle));
      bar.appendChild(titleWrap);
      const actions = el('div', 'feast-journal-bar-actions');
      const totalFavs = allJournalFavorites().length + starredNotes().length;
      const favBtn = el('button', 'feast-journal-favs-toggle', t.journalFavsCount(totalFavs));
      favBtn.type = 'button';
      favBtn.setAttribute('aria-expanded', String(journalFavsOpen));
      let drawer = buildJournalFavsDrawer();
      const albumBtn = el('button', 'feast-album-toggle', english ? 'Moments' : '作品与回忆');
      albumBtn.type = 'button';
      albumBtn.setAttribute('aria-expanded', String(!album.drawer.hidden));
      albumBtn.onclick = () => {
        if (album.drawer.hidden) {
          journalFavsOpen = false;
          drawer.hidden = true;
          favBtn.setAttribute('aria-expanded', 'false');
          album.open(host);
        } else album.close();
        albumBtn.setAttribute('aria-expanded', String(!album.drawer.hidden));
      };
      favBtn.onclick = () => {
        album.close();
        albumBtn.setAttribute('aria-expanded', 'false');
        journalFavsOpen = !journalFavsOpen;
        favBtn.setAttribute('aria-expanded', String(journalFavsOpen));
        const nextDrawer = buildJournalFavsDrawer();
        if (drawer.parentNode) drawer.parentNode.replaceChild(nextDrawer, drawer);
        drawer = nextDrawer;
      };
      actions.append(albumBtn, favBtn);
      bar.appendChild(actions);
      host.append(bar, drawer);
      if (!staging && !album.drawer.hidden) host.appendChild(album.drawer);
      return host;
    }
    function paintHistory() {
      root.insertBefore(navHost, viewStatus);
      wrap.replaceChildren();changeInputs=null;changeInputDate='';
      const seen=el('div','feast-seen');seen.setAttribute('aria-label',t.uiReviewTitle(viewing));
      if(!currentReview){seen.appendChild(el('div','feast-empty',t.uiNothingSelected));wrap.appendChild(seen);return;}
      for(const issue of currentReview.issues||[])seen.appendChild(el('div','feast-note is-bad',issue.message));
      const actual=el('div','feast-today-actual');
      const journal=el('section','feast-day-log');
      journal.appendChild(journalBar(true));
      journal.appendChild(actualSection(viewing,currentReview.actual||[],null,{
        shared:currentReview.shared||[],
        met:currentReview.met||[],
        doneThreads:currentReview.doneThreads||[],
        favorites:currentReview.favorites||[],
        notes:currentReview.notes||[],
        timezone:data?.timezone,
        diary:currentReview.diary??null,
      }));
      actual.appendChild(journal);
      seen.appendChild(actual);
      const plan=el('details');plan.open=browse.historyPlanOpen===true;plan.appendChild(el('summary',null,t.uiHistoryPlan));plan.appendChild(daySection(viewing,currentReview.day,null));seen.appendChild(plan);
      wrap.appendChild(seen);
    }

    function feedback(text = '', bad = false) {
      const node = el('div', 'feast-feedback' + (bad ? ' is-bad' : ''), text);
      node.setAttribute('role', 'status'); node.setAttribute('aria-live', 'polite');
      return node;
    }

    function momentDate(date) {
      if (!validViewDate(date) || !validViewDate(data?.date)) return date;
      if (date === data.date) return t.momentToday;
      if (date === shiftDate(data.date, -1)) return t.momentYesterday;
      return new Intl.DateTimeFormat(ctx.language === 'en' ? 'en' : 'zh-CN',
        { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
    }

    function momentSection() {
      const box = mark(el('section', 'feast-moment'), 'moment');
      const table = data.together?.active ?? data.together?.isTogether;
      const moment = table ? null : data.moment;
      const temp = data.cottage?.state?.source === 'temp' && data.cottage.state.label;
      if (!moment && !table && !temp) { box.hidden = true; return box; }
      const meta = el('div', 'feast-moment-meta');
      meta.appendChild(el('span', null, temp && !table ? t.momentTemp : t.momentNow));
      if (moment?.hm) meta.appendChild(el('time', null, t.momentSince(moment.hm)));
      box.appendChild(meta);
      const tableTitle = t.togetherCompanyTitle[data.together?.company] || t.momentTable;
      box.appendChild(el('h2', null, table ? tableTitle : moment?.activity || temp));
      if (moment?.thread && moment.thread !== moment.activity) {
        const prefix = moment.fromDate && !moment.lastNote ? `${t.momentFrom(momentDate(moment.fromDate))} · ` : '';
        box.appendChild(el('div', 'feast-moment-thread', prefix + moment.thread));
      }
      if (moment?.checkpoint) box.appendChild(el('small', 'feast-moment-note', moment.checkpoint));
      else if (moment?.lastNote) box.appendChild(el('small', 'feast-moment-note',
        `${t.momentLast(momentDate(moment.lastNote.date))} · ${moment.lastNote.text}`));
      return box;
    }

    function actualSection(date, actual, moment = null, opts = {}) {
      const box = mark(el('div', 'feast-journal'), 'actual-list');
      const shared = Array.isArray(opts.shared) ? opts.shared : [];
      const met = Array.isArray(opts.met) ? opts.met : [];
      const doneThreads = Array.isArray(opts.doneThreads) ? opts.doneThreads : [];
      const notes = Array.isArray(opts.notes) ? opts.notes : [];
      const tz = opts.timezone || data?.timezone;
      const diary = opts.diary ?? null;
      const favSet = new Set([
        ...allJournalFavorites().map(item => favKey(item.date, item.sourceType, item.sourceId)),
        ...(Array.isArray(opts.favorites) ? opts.favorites : []).map(item => favKey(item.date, item.sourceType, item.sourceId)),
      ]);
      const card = diaryCard(diary, Boolean(viewing));
      if (card) box.appendChild(card);

      const list = Array.isArray(actual) ? [...actual] : [];
      if (moment) {
        const index = list.findLastIndex(entry => ['started', 'continue'].includes(entry.phase) && entry.at === moment.at && entry.text === moment.activity);
        if (index >= 0) list.splice(index, 1);
      }
      const sharedById = new Map(shared.filter(s => s?.id).map(s => [s.id, s]));
      const consumedSharedIds = new Set();
      const plateText = items => (items || []).map(item => portionText(item, english) + item.text).join(english ? ', ' : '、');
      const buildSharedInline = (item) => {
        const detail = el('div', 'feast-shared-inline feast-shared-history feast-shared-entry');
        const scene = mealSceneLabel(item.scene, english);
        if (scene) detail.appendChild(el('div', 'feast-shared-scene', scene));
        if (item.owner?.length) detail.appendChild(el('div', 'feast-shared-line', `${t.journalYou} · ${plateText(item.owner)}`));
        if (item.pet?.length) detail.appendChild(el('div', 'feast-shared-line', `${t.journalHer} · ${plateText(item.pet)}`));
        if (item.id) {
          detail.appendChild(makeFavButton({
            date, sourceType: 'shared', sourceId: item.id,
            isFav: favSet.has(favKey(date, 'shared', item.id)),
            label: scene || t.journalSharedLabel,
          }));
        }
        return detail;
      };

      const groups = groupMealEntries(list, () => date);
      const rows = [];
      for (const entries of groups) {
        const entry = entries[0];
        const row = el('div', 'feast-actual-row');
        row.appendChild(el('span', 'feast-item-t', entry.hm || ''));
        const phase = english ? { continue: 'Continued', pause: 'Paused', end: 'Session ended' }
          : { continue: '继续', pause: '暂停', end: '暂告一段落' };
        const category = entry.phase === 'started' ? (entry.fromDate ? t.momentResumed : t.momentStarted)
          : entry.kind === 'meal' ? t.todayActualMeal : phase[entry.phase] || t.todayActualActivity;
        row.appendChild(el('span', 'feast-category', category));
        const mealMatch = entries.find(e => e.kind === 'meal' && !e.bite && e.mealId && sharedById.has(e.mealId));
        if (mealMatch && consumedSharedIds.has(mealMatch.mealId)) continue;
        const content = mealMatch ? el('div', 'feast-item-n')
          : entries.length > 1 ? mealGroupContent(entries, t)
          : el('span', 'feast-item-n', (entry.text || '') + (entry.piece === 'writing' ? (english ? ' · Writing' : ' · 短作')
            : entry.note ? ' · ' + entry.note : ''));
        if (entry.joinedAt) content.appendChild(el('small', 'feast-shared-cross-date', english ? 'You joined in' : '你也加入了'));
        if (mealMatch) {
          const matchedShared = sharedById.get(mealMatch.mealId);
          const table = entries.find(item => item.table)?.table;
          if (table && table !== '自选一桌') content.appendChild(el('span', 'feast-meal-group-title', table));
          consumedSharedIds.add(matchedShared.id);
          row.setAttribute('data-meal-id', matchedShared.id);
          content.appendChild(buildSharedInline(matchedShared));
        } else {
          const crossDay = entries.find(e => e.kind === 'meal' && !e.bite && e.sharedDate && e.sharedDate !== date);
          if (crossDay) content.appendChild(el('small', 'feast-shared-cross-date', t.journalSharedOn(crossDay.sharedDate)));
        }
        row.appendChild(content);
        rows.push(row);
      }
      for (const item of shared) {
        if (item?.id && consumedSharedIds.has(item.id)) continue;
        const row = el('div', 'feast-actual-row');
        row.setAttribute('data-entry-kind', 'shared');
        if (item?.id) row.setAttribute('data-meal-id', item.id);
        row.appendChild(el('span', 'feast-item-t', formatHmInTz(item.at, tz)));
        row.appendChild(el('span', 'feast-category', t.journalSharedLabel));
        const content = el('span', 'feast-item-n');
        content.appendChild(buildSharedInline(item));
        row.appendChild(content);
        rows.push(row);
      }
      for (const item of met) {
        const row = el('div', 'feast-actual-row');
        row.setAttribute('data-entry-kind', 'met');
        if (item?.id) row.setAttribute('data-source-id', item.id);
        row.appendChild(el('span', 'feast-item-t', formatHmInTz(item.updatedAt, tz)));
        row.appendChild(el('span', 'feast-category', t.journalMetLabel));
        const content = el('span', 'feast-item-n', item.text || '');
        if (item?.id) {
          content.appendChild(makeFavButton({
            date, sourceType: 'met', sourceId: item.id,
            isFav: favSet.has(favKey(date, 'met', item.id)),
            label: item.text || '',
          }));
        }
        row.appendChild(content);
        rows.push(row);
      }
      for (const item of doneThreads) {
        const row = el('div', 'feast-actual-row');
        row.setAttribute('data-entry-kind', 'thread');
        if (item?.id) row.setAttribute('data-source-id', item.id);
        row.appendChild(el('span', 'feast-item-t', formatHmInTz(item.updatedAt, tz)));
        row.appendChild(el('span', 'feast-category', t.journalDoneLabel));
        const content = el('span', 'feast-item-n', item.text || '');
        if (item?.id) {
          content.appendChild(makeFavButton({
            date, sourceType: 'thread', sourceId: item.id,
            isFav: favSet.has(favKey(date, 'thread', item.id)),
            label: item.text || '',
          }));
        }
        row.appendChild(content);
        rows.push(row);
      }

      const hasHistoryNotes = Boolean(viewing && notes.length);
      if (!rows.length && !card && !hasHistoryNotes) {
        if (!moment) box.appendChild(el('div', 'feast-empty', viewing ? t.actualEmpty : t.todayActualEmpty));
        return box;
      }
      if (rows.length) {
        const stream = el('div', 'feast-actual-stream');
        const earlierCount = viewing ? 0 : Math.max(0, rows.length - 2);
        const earlier = el('div', 'feast-actual-stream');
        for (const [index, row] of rows.entries()) {
          (index < earlierCount ? earlier : stream).appendChild(row);
        }
        if (earlierCount) {
          const details = el('details', 'feast-moment-earlier');
          details.open = earlierOpenDate === date;
          details.append(el('summary', null, t.momentEarlier(earlierCount)), earlier);
          details.addEventListener('toggle', () => {
            if (!staging && root.contains(details)) earlierOpenDate = details.open ? date : '';
          });
          box.appendChild(details);
        }
        box.appendChild(stream);
      }
      if (hasHistoryNotes) {
        const noteBox = el('div', 'feast-history-notes');
        noteBox.appendChild(el('div', 'feast-history-notes-head', t.journalNotesTitle));
        for (const note of notes) {
          const item = el('div', 'feast-history-note');
          const place = homePlaceLabel(note.place, english);
          const hm = formatHmInTz(note.at, tz);
          item.appendChild(el('div', 'feast-history-note-meta', [hm, place].filter(Boolean).join(' · ')));
          item.appendChild(el('p', 'feast-history-note-text', note.text || ''));
          noteBox.appendChild(item);
        }
        box.appendChild(noteBox);
      }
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

    function mealKey(snapshot) {
      return JSON.stringify([snapshot.date, snapshot.home?.wish?.id, snapshot.mealIdea?.items?.map((dish) => dish.id)]);
    }

    async function homeAction(payload) {
      if ((viewing && payload.action !== 'favorite') || operating || pairing || actionReadPending || !alive()) return;
      let previewReady = false;
      operating = true;
      lockActions();
      try {
        if (payload.action === 'browseWish') {
          const menu = await viewMemory(ctx, 'menu');
          const wish = data.home.wish;
          menu.drafts.wishQuery = wish.canPair === false ? '' : wish.name || wish.dish || wish.text;
          notify(english ? 'Open Menu to choose together. Your tray is unchanged.' : '打开「菜单」就能一起挑，已选的菜会保留。');
          return;
        }
        const result = await ctx.invoke('home', [payload]);
        if (!alive()) return;
        if (!result?.ok && !result?.saved) {
          notify(english ? t.uiActionFailed : result?.message || t.sayNo, true);
          if (result?.stale || ['bring', 'share', 'putBack', 'favorite', 'fold', 'splitPlate'].includes(payload.action)) await refresh();
        } else if (payload.action === 'pairWish') {
          mealDraft = { key: mealKey(data), items: result.items };
          previewReady = true;
          notify(english ? 'Preview only. Swap any dish before serving.' : '先看看搭配，端上桌前还可以换。');
        } else {
          notify(result.saved ? flow.saved : english ? t.uiActionDone : result.message, Boolean(result.saved));
          await refresh({ saved: true });
          if (viewing) await openDay(viewing, { saved: true });
        }
      } catch (err) { unconfirmed(err); }
      finally {
        operating = false;
        if (alive()) {
          render();
          if (previewReady && !viewing) {
            const preview = island(wrap, 'daily-meal');
            if (preview) {
              preview.tabIndex = -1;
              preview.focus({ preventScroll: true });
              preview.scrollIntoView?.({ block: 'center' });
            }
          }
        }
      }
    }

    async function reviewMeal(at) {
      const parts = new Intl.DateTimeFormat('en-CA', { timeZone: data.timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(at);
      const date = ['year', 'month', 'day'].map(key => parts.find(part => part.type === key).value).join('-');
      if (date === data.date) navigateFromCottage('actual-list');
      else if (await openDay(date)) (wrap.querySelector('.feast-shared-history') || wrap.querySelector('.feast-today-actual'))?.scrollIntoView?.({ block: 'center' });
    }

    function homeDetails() {
      const box = mark(el('div', 'feast-home-details'), 'home-details');
      const notes = data.home?.notes ?? [];
      const foods = data.home?.foods ?? [];
      if (data.enabled && data.home?.wish) box.appendChild(mealWishView(data.home.wish, english, Boolean(data.pending), homeAction));
      if (notes.length) box.appendChild(notesView(data, english, homeAction, reviewMeal, session));
      const linkedFoodIds = new Set(notes.filter(note => !note.folded && note.food && foods.some(item => item.id === note.food)).map(note => note.food));
      const available = foods.filter(food => !food.onTable && !linkedFoodIds.has(food.id));
      if (available.length) box.appendChild(pantryFold(available, english, homeAction, session));
      const ready = data.meetings?.find(meeting => meeting.ready || (!meeting.confirmed && meeting.proposedBy === 'coo'));
      if (ready && data.enabled) {
        const label = ready.ready ? (english ? 'A good time' : '约好的事') : (english ? 'Her invitation' : '她的邀请');
        const link = el('button', 'feast-meeting-link', `${label} · ${ready.text}`);
        link.onclick = () => navigateFromCottage('threads');
        box.appendChild(link);
      }
      box.hidden = !box.children.length;
      return box;
    }

    function makeMealCard() {
      const key = mealKey(data);
      const choices = mealDraft?.key === key ? mealDraft.items : data.mealIdea?.items;
      const card = mark(dailyMealCard(data, choices, ctx.language, async (action, swap = '') => {
        if (!alive() || viewing || operating || actionReadPending || pairing || !root.contains(card)) return;
        const dishes = choices.map((dish) => dish.id);
        const date = data.date;
        if (action === 'serve') {
          operating = true;
          lockActions();
          try {
            const result = await ctx.invoke('serveSelection', [{ date, dishes }]);
            if (!alive()) return;
            if (result?.ok || result?.saved || result?.stale) {
              mealDraft = null;
              notify(result.saved ? flow.saved : result.ok ? t.uiServeWaiting(choices.map((dish) => dish.name).join(' · ')) : result.message, !result.ok);
              await refresh({ saved: !result.stale });
            } else notify(result?.message ?? t.sayNo, true);
          } catch (error) {
            if (alive()) unconfirmed(error);
          } finally {
            operating = false;
            render();
          }
          return;
        }
        pairing = true;
        card.setAttribute('aria-busy', 'true');
        for (const button of card.querySelectorAll('button')) button.disabled = true;
        try {
          const result = await ctx.invoke('pairMeal', [{
            dishes: swap ? dishes.filter((id) => id !== swap) : [], exclude: dishes, swap,
          }]);
          if (!alive() || !root.contains(card) || data.pending || mealKey(data) !== key || operating) return;
          if (!result?.ok || !result.items?.length) { notify(result?.message || flow.noMore, true); return; }
          const items = swap ? choices.map((dish) => dish.id === swap ? result.items[0] : dish) : result.items;
          mealDraft = { key, items };
          const next = makeMealCard();
          replaceViewIsland(card, next);
          const focus = swap ? next.querySelectorAll('.feast-meal-swap')[dishes.indexOf(swap)] : next.querySelector('.feast-meal-reroll');
          focus?.focus?.({ preventScroll: true });
        } catch (error) {
          if (alive() && root.contains(card)) notify(t.failed(error?.message ?? error), true);
        } finally {
          pairing = false;
          if (alive() && root.contains(card)) {
            card.removeAttribute('aria-busy');
            if (!operating && !actionReadPending) for (const button of card.querySelectorAll('button')) button.disabled = false;
          }
        }
      }), 'daily-meal');
      return card;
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
      wrap.appendChild(homeDetails());
      if (!data.enabled) {
        wrap.appendChild(el('div', 'feast-empty', t.dayOff));
        wrap.appendChild(actualSection(data.date, data.actual ?? [], null, {
          shared: data.shared || [], met: data.met || [], doneThreads: data.doneThreads || [],
          favorites: allJournalFavorites(), timezone: data.timezone, diary: data.diary ?? null,
        }));
        wrap.appendChild(pastSection());
        return;
      }

      // 首页先呈现生活摘要。计划与实际记录明确分开，绝不把安排写成已发生。
      const home = el('div', 'feast-stats feast-today-home');
      const todayTop = mark(el('div', 'feast-today-top'),'header');
      const topDay = data.today ?? {};
      todayTop.setAttribute('aria-label', data.date ?? '');
      if (topDay.dayType?.name && !['上班日','工作日','休息日','上班','休息'].includes(topDay.dayType.name)) todayTop.appendChild(el('span', 'feast-flag', topDay.dayType.name));
      if (topDay.title) todayTop.appendChild(el('h2', 'feast-today-title', topDay.title));
      const todayReady = topDay.source !== 'pending' && Boolean(topDay.items?.length);
      const workLabel = data.storageIssues?.some((issue) => issue.key === 'today') ? t.todayWorkReadError
        : !todayReady ? t.todayWorkUnknown
        : data.work ? t.todayWorking : t.todayNotWorking;
      todayTop.appendChild(el('span', `feast-work-pill${todayReady && data.work ? ' is-on' : ''}`, workLabel));
      const weatherText = typeof data.weather?.text === 'string' ? data.weather.text.trim() : '';
      if (weatherText) todayTop.appendChild(el('span', 'feast-weather-pill', weatherText));
      if(ctx.language==='en')todayTop.appendChild(el('p','feast-note',t.uiContentLanguage));
      const identity = el('div', 'feast-today-identity');
      syncAtmosphere(identity);
      if (!staging) identity.appendChild(navHost);
      identity.appendChild(todayTop);
      identity.appendChild(mark(rhythmStrip(data.rhythm, ctx.language), 'rhythm'));
      const actualCard = el('div', 'feast-today-actual');
      actualCard.appendChild(momentSection());
      const journal = el('section', 'feast-day-log');
      journal.appendChild(journalBar());
      journal.appendChild(actualSection(data.date, data.actual ?? [], data.moment, {
        shared: data.shared || [], met: data.met || [], doneThreads: data.doneThreads || [],
        favorites: allJournalFavorites(), timezone: data.timezone, diary: data.diary ?? null,
      }));
      actualCard.appendChild(journal);
      identity.appendChild(actualCard);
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
      const canChangeToday = Boolean(data.today?.items?.length) && data.today.source !== 'pending';
      const editPlan = canChangeToday && !viewing ? fillChange : null;
      const now = data.nowItem ?? (data.today?.items ?? []).find((item) => {
        const start = minuteOf(item.start); const end = minuteOf(item.end);
        return start !== null && end !== null && nowMinute !== null && start <= nowMinute && nowMinute < end;
      });
      const badge = currentBadge(now, nowMinute);
      if (badge) currentHeading.appendChild(badge);
      const current = el('div', 'feast-stat-v');
      current.appendChild(document.createTextNode(now ? withPlace(now.activity ?? '', now.scene || now.location, ctx.language) : t.dayNothingNow));
      const times = [now ? `${now.start}–${now.end}` : '', data.nowHm ? t.dayNowAt(data.nowHm) : ''].filter(Boolean);
      if (times.length) current.appendChild(el('small', null, times.join(' · ')));
      planCard.appendChild(current);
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
      planCard.appendChild(planActions(now, nowMinute, minuteOf, editPlan, flow));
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
      const side = el('div', 'feast-day-side');
      side.append(makeMealCard(), tomorrow);
      home.appendChild(side);
      const nextCard = mark(el('div', 'feast-stat'),'next');
      nextCard.appendChild(el('h2', 'feast-block-t', t.todayNextTitle));
      nextCard.appendChild(plannedNext(data.upcoming, nowMinute, minuteOf, editPlan, ctx.language));
      nextCard.appendChild(reminderSection());
      if (data.together?.invite) {
        const invitation = el('div', 'feast-invitation');
        invitation.appendChild(el('b', null, t.togetherHerAsk(data.together.invite.leftMin)));
        invitation.appendChild(el('div', 'feast-note', t.todayInviteHint)); nextCard.appendChild(invitation);
      }
      timelineCard.appendChild(nextCard);
      wrap.appendChild(home);

      // 今天：只有看今天时才给 nowMinute 高亮。点任意一段能填进下面的改主意表单。
      const oldTimeline = mark(el('div'),'timeline');
      oldTimeline.appendChild(el('h2', 'feast-combo-h', t.dayToday));
      const todayTimeline = daySection('', data.today, isToday() && !viewing ? data.nowMinute : null, {
        meals: data.mealSlots ?? [], mealsEaten: (data.actual ?? []).filter((entry) => entry.kind === 'meal' && !entry.bite),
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
        changeInputs.preview();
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
      const target = island(key === 'actual-list' ? root : wrap, key);
      if (key === 'controls' && target) { target.open = true; controlsOpen = true; rememberView(); }
      if (key === 'threads' && target?.tagName === 'DETAILS') { target.open = true; threadsFoldOpen = true; }
      if (key === 'timeline' && !todayTimelineOpen) target?.querySelector?.('.feast-timeline-toggle')?.click?.();
      target?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    }
    function clearTraceFocus() {
      for (const node of root.querySelectorAll('.feast-paper.is-focused, .feast-food-row.is-focused')) {
        node.classList.remove('is-focused');
      }
    }
    function findPaperById(id) {
      return [...root.querySelectorAll('.feast-paper')].find(node => node.getAttribute('data-note-id') === id) || null;
    }
    function findFoodRowById(id, scope = root) {
      return [...scope.querySelectorAll('.feast-food-row')].find(node => node.getAttribute('data-food-id') === id) || null;
    }
    function focusTraceTarget(container, foodId = '') {
      const row = foodId ? findFoodRowById(foodId, container || root) : null;
      if (row) row.classList.add('is-focused');
      const target = row || container;
      target?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
      const focusEl = row?.querySelector?.('.feast-share, .feast-bring, .feast-put-back, button')
        || container?.querySelector?.('.feast-share, .feast-bring, .feast-put-back, .feast-note-memory, summary');
      try { focusEl?.focus?.({ preventScroll: true }); } catch {}
    }
    function handleCottageTrace(trace) {
      if (!trace?.action || !data || viewing) return;
      const action = trace.action;
      const notes = data.home?.notes ?? [];
      const foods = data.home?.foods ?? [];
      if (action.type === 'open-note') {
        const id = action.id;
        const note = notes.find(item => item.id === id);
        if (!note) return;
        const open = session.notesOpen ??= new Set();
        open.add(id);
        if (note.folded) open.add('archive');
        session.focusedNoteId = id;
        session.focusedFoodId = note.food || '';
        clearTraceFocus();
        const paper = findPaperById(id);
        if (paper) {
          paper.open = true;
          paper.classList.add('is-focused');
          focusTraceTarget(paper, note.food || '');
        }
        cottageWidget?.setActiveTrace?.(trace.id);
      } else if (action.type === 'open-food') {
        const foodId = action.id;
        const food = foods.find(item => item.id === foodId);
        if (!food) return;
        clearTraceFocus();
        const note = notes.find(item => !item.folded && item.food === foodId);
        if (note) {
          (session.notesOpen ??= new Set()).add(note.id);
          session.focusedNoteId = note.id;
          session.focusedFoodId = foodId;
          const paper = findPaperById(note.id);
          if (paper) { paper.open = true; paper.classList.add('is-focused'); }
          focusTraceTarget(paper || root, foodId);
        } else {
          session.focusedNoteId = '';
          session.focusedFoodId = foodId;
          session.pantryOpen = true;
          const pantry = root.querySelector('.feast-pantry');
          if (pantry) pantry.open = true;
          focusTraceTarget(pantry || root, foodId);
        }
        cottageWidget?.setActiveTrace?.(trace.id);
      } else if (action.type === 'open-table') {
        clearTraceFocus();
        const foodId = action.foodId || '';
        const note = foodId ? notes.find(item => !item.folded && item.food === foodId) : null;
        if (note) {
          (session.notesOpen ??= new Set()).add(note.id);
          session.focusedNoteId = note.id;
          session.focusedFoodId = foodId;
          const paper = findPaperById(note.id);
          if (paper) { paper.open = true; paper.classList.add('is-focused'); }
          focusTraceTarget(paper || root, foodId);
        } else {
          session.focusedNoteId = '';
          session.focusedFoodId = '';
          island(wrap, 'daily-meal')?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
        }
        cottageWidget?.setActiveTrace?.(trace.id);
      } else if (action.type === 'open-journal') {
        cottageWidget?.setActiveTrace?.(trace.id);
        navigateFromCottage('actual-list');
      }
    }
    function handleCottageInspectSpot(spotId) {
      if (!data || viewing) return;
      const notes = data.home?.notes ?? [];
      const foods = data.home?.foods ?? [];
      if (spotId === 'kitchenette' || spotId === 'kitchen-wall-shelf') {
        const stored = foods.find(food => !food.onTable && food.place !== 'table');
        const kitchenNote = notes.find(item => !item.folded && (item.place === 'fridge' || item.place === 'shelf'));
        if (kitchenNote) {
          handleCottageTrace({ id: `note:${kitchenNote.id}`, action: { type: 'open-note', id: kitchenNote.id } });
        } else if (stored) {
          handleCottageTrace({ id: `food:${stored.id}`, action: { type: 'open-food', id: stored.id } });
        }
      } else if (spotId === 'coffee-table') {
        const tableFood = foods.find(item => item.onTable);
        const tableNote = tableFood ? notes.find(item => !item.folded && item.food === tableFood.id) : null;
        if (tableNote) {
          clearTraceFocus();
          (session.notesOpen ??= new Set()).add(tableNote.id);
          session.focusedNoteId = tableNote.id;
          session.focusedFoodId = tableFood.id;
          const paper = findPaperById(tableNote.id);
          if (paper) {
            paper.open = true;
            paper.classList.add('is-focused');
            focusTraceTarget(paper, tableFood.id);
            return;
          }
        }
        island(wrap, 'daily-meal')?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
      }
    }
    function cottageCanvasUnavailable() {
      return Boolean(typeof HTMLCanvasElement !== 'undefined' && cottageWidget && !cottageWidget.isCanvasSupported?.());
    }
    function cottageStageActive(nextData = data) {
      return Boolean(!viewing && nextData?.cottage?.enabled === true && !cottageCollapsed && !cottageCanvasUnavailable());
    }
    function syncCottageExpandedClass(nextData = data) {
      if (cottageStageActive(nextData)) root.classList.add('is-cottage-expanded');
      else root.classList.remove('is-cottage-expanded');
    }
    function placeHomeDetails(nextData = data) {
      const slot = cottageWidget?.homeSlot;
      const wrapDetails = island(wrap, 'home-details');
      const slotDetails = slot ? island(slot, 'home-details') : null;
      if (wrapDetails && slotDetails && wrapDetails !== slotDetails) slot.replaceChildren();
      const details = wrapDetails || slotDetails;
      if (!details) return;
      if (cottageStageActive(nextData) && slot) {
        if (!slot.contains(details)) slot.replaceChildren(details);
        return;
      }
      if (!wrap.contains(details)) {
        const storageHost = island(wrap, 'storage');
        if (storageHost?.parentNode === wrap) wrap.insertBefore(details, storageHost.nextSibling ?? null);
        else wrap.prepend(details);
      }
      if (slot && slot.contains(details)) slot.replaceChildren();
    }
    function placeJournal(restoreScroll = false) {
      const host = cottageWidget?.getJournalHost?.();
      const wrapJournal = wrap.querySelector('.feast-day-log');
      const hostJournal = host?.querySelector?.('.feast-day-log') || null;
      if (wrapJournal && hostJournal && wrapJournal !== hostJournal) host.replaceChildren();
      const journal = wrapJournal || hostJournal;
      if (!journal) return;
      const canMount = Boolean(bookshelfOpen && host && data?.enabled && cottageStageActive());
      if (canMount) {
        if (!host.contains(journal)) host.replaceChildren(journal);
        if (!journal.contains(navHost)) journal.prepend(navHost);
        return;
      }
      const identity = wrap.querySelector('.feast-today-identity');
      if (identity && journal.contains(navHost)) identity.prepend(navHost);
      const actualCard = wrap.querySelector('.feast-today-actual');
      if (actualCard && !actualCard.contains(journal)) actualCard.appendChild(journal);
      else if (host && host.contains(journal)) host.replaceChildren();
      if (restoreScroll && bookshelfReturnScroll !== null) {
        const saved = bookshelfReturnScroll;
        bookshelfReturnScroll = null;
        setViewScrollTop(root, wrap, saved);
      }
    }
    function handleBookshelfToggle(open) {
      if (open) {
        bookshelfOpen = true;
        if (bookshelfReturnScroll === null) bookshelfReturnScroll = viewScrollTop(root, wrap);
        placeJournal(false);
      } else {
        bookshelfOpen = false;
        placeJournal(true);
      }
    }
    function placeMoment() {
      const slot = cottageWidget?.momentSlot;
      if (!slot) return;
      const moment = island(wrap, 'moment') || island(slot, 'moment');
      if (cottageStageActive() && data?.enabled && moment && !moment.hidden) {
        if (!slot.contains(moment)) slot.replaceChildren(moment);
      } else {
        if (!viewing && moment && slot.contains(moment)) wrap.querySelector('.feast-today-actual')?.prepend(moment);
        slot.replaceChildren();
      }
    }
    function syncCottage(nextData = data) {
      if (nextData?.cottage?.enabled === false) {
        if (cottageWidget) {
          bookshelfOpen = false;
          placeJournal(false);
          placeHomeDetails(nextData);
          placeMoment();
          cottageWidget.dispose?.();
          cottageWidget = null;
          cottageHost.replaceChildren();
        }
        cottageHost.hidden = true;
        syncCottageExpandedClass(nextData);
        return;
      }
      const show = Boolean(!viewing && nextData?.cottage?.enabled === true);
      if (show) {
        if (!cottageWidget) {
          cottageWidget = createCottageWidget({
            ctx,
            language: ctx.language,
            collapsed: cottageCollapsed,
            onToggleCollapsed: (next) => { cottageCollapsed = Boolean(next); if (cottageCollapsed) bookshelfOpen = false; syncCottageExpandedClass(); placeHomeDetails(); placeMoment(); placeJournal(false); rememberView(); },
            onRefresh: () => refresh({ saved: true }),
            onQuickNav: navigateFromCottage,
            onClickTrace: handleCottageTrace,
            onInspectSpot: handleCottageInspectSpot,
            onBookshelfToggle: handleBookshelfToggle,
            onOpenDay: (date) => { if (date) void openDay(date); },
          });
          cottageHost.appendChild(cottageWidget.element);
        }
        cottageHost.hidden = false;
        cottageWidget.sync(nextData, { visible: true });
        syncCottageExpandedClass(nextData);
        placeHomeDetails(nextData);
        placeMoment();
        placeJournal(false);
      } else {
        bookshelfOpen = false;
        placeJournal(false);
        placeHomeDetails(nextData);
        placeMoment();
        cottageHost.hidden = true;
        cottageWidget?.sync?.(nextData, { visible: false });
        syncCottageExpandedClass(nextData);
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
      if (Array.isArray(next.journalFavorites)) favCache = next.journalFavorites;
      if(viewing){data=next;syncCottage(next);renderDateNavigation();return;}
      if(data&&next.date!==data.date&&(hasDraft()||operating)){pendingDayData=next;setViewStatus(t.uiNewDay,false,()=>openDay(latestDate));renderDateNavigation();return;}
      if(!data||next.date!==data.date||next.enabled!==data.enabled){album.close();pendingDayData=null;data=next;render();return;}
      const previous=data;const live=wrap;const oldChange=changeInputs,oldDate=changeInputDate,oldDraft=draftNode;
      const detached=el('div');const scroll=viewScrollTop(root,live);
      data=next;staging=true;wrap=detached;
      try{paintFull();}finally{wrap=live;staging=false;changeInputs=oldChange;changeInputDate=oldDate;draftNode=oldDraft;}
      const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
      const replace=(key,changed,protect=false)=>{if(!changed||protect)return;const old=island(['moment','home-details','actual-list','journal-bar'].includes(key)?root:live,key),fresh=island(detached,key);if(old&&fresh)replaceViewIsland(old,fresh);};
      const headerState = snapshot => [snapshot.today?.title, snapshot.today?.mood, snapshot.today?.dayType,
        snapshot.today?.source, Boolean(snapshot.today?.items?.length), snapshot.work, snapshot.storageIssues, snapshot.weather?.text];
      replace('header', !equal(headerState(previous), headerState(next)));
      replace('current',!equal([previous.nowItem,previous.nowHm,previous.nowMinute,previous.today?.items],[next.nowItem,next.nowHm,next.nowMinute,next.today?.items]));
      for (const node of live.querySelectorAll('.feast-today-identity,.feast-current-plan')) syncAtmosphere(node);
      replace('daylight',!equal([previous.today?.items,previous.nowMinute,previous.nowHm],[next.today?.items,next.nowMinute,next.nowHm]));
      replace('rhythm',!equal(previous.rhythm,next.rhythm));
      replace('next',!equal([previous.upcoming,previous.reminders,previous.nowMinute,previous.together],[next.upcoming,next.reminders,next.nowMinute,next.together]));
      replace('daily-meal',!equal([previous.mealIdea,previous.pending,previous.actual,previous.home?.wish],[next.mealIdea,next.pending,next.actual,next.home?.wish]));
      replace('home-details',!equal([previous.home,previous.meetings,Boolean(previous.pending)],[next.home,next.meetings,Boolean(next.pending)]),operating);
      if (!equal(previous.today?.items,next.today?.items)) changeInputs?.preview();
      replace('storage',!equal(previous.storageIssues,next.storageIssues));
      const momentChanged = !equal(previous.moment, next.moment);
      replace('moment',momentChanged || !equal([previous.together,previous.cottage?.state?.source,previous.cottage?.state?.label],
        [next.together,next.cottage?.state?.source,next.cottage?.state?.label]));
      const journalChanged = momentChanged
        || !equal(previous.actual, next.actual)
        || !equal(previous.shared, next.shared)
        || !equal(previous.met, next.met)
        || !equal(previous.doneThreads, next.doneThreads)
        || !equal(previous.diary, next.diary)
        || !equal(previous.journalFavorites, next.journalFavorites);
      replace('actual-list', journalChanged);
      replace('journal-bar', !equal(previous.journalFavorites, next.journalFavorites) || !equal(previous.home?.notes, next.home?.notes), !album.drawer.hidden);
      const timelineChanged=!equal([previous.today?.items,previous.mealSlots,previous.eatenToday],[next.today?.items,next.mealSlots,next.eatenToday]);
      if(timelineChanged){
        const expanded=new Set([...island(live,'timeline')?.querySelectorAll('.feast-tl-row')||[]].filter(row=>row.querySelector('details')?.open).map(row=>row.getAttribute('data-start')+'|'+row.getAttribute('data-end')));
        replace('timeline',true);
        for(const row of island(live,'timeline')?.querySelectorAll('.feast-tl-row')||[])if(expanded.has(row.getAttribute('data-start')+'|'+row.getAttribute('data-end'))){const details=row.querySelector('details');if(details)details.open=true;}
      }else for(const row of island(live,'timeline')?.querySelectorAll('.feast-tl-row')||[]){const start=minuteOf(row.getAttribute('data-start')),end=minuteOf(row.getAttribute('data-end'));row.classList.remove('is-now','is-past');if(start<=next.nowMinute&&next.nowMinute<end)row.classList.add('is-now');else if(end<=next.nowMinute)row.classList.add('is-past');}
      const policyChanged = previous.workSchedulingEnabled !== next.workSchedulingEnabled
        || previous.workSchedulingError !== next.workSchedulingError;
      const tomorrowState = snapshot => [snapshot.tomorrow, snapshot.planRetryAvailable, snapshot.retainedWork?.tomorrow];
      replace('tomorrow', policyChanged || !equal(tomorrowState(previous), tomorrowState(next)), asking || operating);
      const workState = snapshot => [snapshot.work, snapshot.workConflicts, snapshot.workUndoAvailable, snapshot.mealSlots,
        snapshot.retainedWork?.today, snapshot.today?.source, Boolean(snapshot.today?.items?.length)];
      replace('work', policyChanged || !equal(workState(previous), workState(next)), operating || (workPreview && !policyChanged));
      replace('thread-list',!equal([previous.threads,previous.lastByThread,previous.meetings],[next.threads,next.lastByThread,next.meetings]),operating);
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
        if(passive&&!wasPending)passiveSnapshot(next);else{data=next;latestDate=next.date;if(Array.isArray(next.journalFavorites))favCache=next.journalFavorites;if(viewing){renderDateNavigation();}else render();}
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
    const scheduleStream=ctx.stream?.({
      message(text){if(text==='schedule'&&alive()&&!viewing&&!operating)void refresh({passive:true});},
      open(){if(alive()&&!viewing&&!operating)void refresh({passive:true});},
    });
    const scroller=viewScrollOwner(root,wrap);
    let scrollSaveHandle=null;
    const onScroll=()=>{scrollSaveHandle?.dispose?.();if(ctx.timeout)scrollSaveHandle=ctx.timeout(()=>{scrollSaveHandle=null;rememberView();},160);else rememberView();};scroller?.addEventListener?.('scroll',onScroll,{passive:true});
    return{dispose(){if(disposed)return;stashCurrent();rememberView();disposed=true;requestSequence++;reviewSequence++;calendarSequence++;ticker?.dispose?.();scheduleStream?.dispose?.();scrollSaveHandle?.dispose?.();scroller?.removeEventListener?.('scroll',onScroll);cottageWidget?.dispose?.();for(const url of downloadUrls)URL.revokeObjectURL(url);downloadUrls.clear();}};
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

export default { panels: { today: todayPanel, menu: menuPanel, together: togetherPanel, history: historyPanel } };
