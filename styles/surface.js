// Styles live in the renderer bundle. No filesystem or network URL is needed.
// Codex computes derived tokens at the theme root. Overriding only a child's
// foreground leaves previously resolved parent values on text and icons.
const astraRoles = {
  ink: 'codex-base-ink app-color-text-foreground app-color-icon-primary app-color-foreground-application-menu color-text color-text-emphasis color-text-prose color-text-primary color-token-foreground color-token-text-primary color-text-user-message user-message-text-color color-text-composer-primary color-token-dropdown-foreground color-text-execution-output color-text-button-outline color-text-mode-toggle-primary app-color-background-button-primary color-background-primary-solid',
  ink2: 'app-color-text-secondary app-color-text-foreground-secondary app-color-text-foreground-tertiary app-color-icon-secondary app-color-icon-tertiary app-color-text-button-secondary app-color-text-button-tertiary color-text-secondary color-text-tertiary color-token-text-secondary color-token-text-tertiary color-token-description-foreground color-text-toolbar-action color-text-mode-toggle-inactive color-text-execution-output-label',
  ink3: 'color-text-disabled',
  bg: 'codex-base-surface app-color-background-surface color-surface color-surface-canvas color-token-main-surface-primary color-token-bg-primary app-shell-page-window-fill smoothing-background-color color-background-primary-surface color-text-inverse app-color-text-button-primary color-text-primary-solid',
  side: 'app-color-background-surface-under app-color-background-application-menu app-shell-sidebar-docked-background app-shell-sidebar-popover-background color-token-side-bar-background color-surface-secondary',
  bg2: 'color-token-bg-secondary color-token-bg-tertiary color-surface-tertiary app-color-background-control color-background-control-opaque color-background-activity-soft color-background-activity-current color-background-secondary-soft color-background-secondary-solid color-token-diff-surface app-color-background-elevated-secondary app-color-background-elevated-secondary-opaque app-color-background-elevated-tertiary-opaque color-surface-elevated-secondary',
  card: 'app-color-background-elevated-primary app-color-background-elevated-primary-opaque app-color-background-card color-surface-elevated color-surface-card color-background-callout-surface color-background-panel app-shell-panel-background',
  codeBg: 'app-color-background-editor-opaque color-token-text-code-block-background codeblock-background-color color-background-execution-output',
  pop: 'color-token-dropdown-background',
  line: 'app-color-border color-border color-token-border color-token-border-default app-shell-sidebar-divider app-color-border-application-menu-separator color-border-overlay',
  sideBorder: 'app-color-border-heavy color-border-strong color-token-border-heavy color-token-input-border',
  lineSoft: 'app-color-border-light color-border-subtle color-token-border-light',
  accent: 'codex-base-accent codex-theme-accent-color app-color-border-focus',
  // 原生“续订”星标继承文字颜色。悬停、键盘焦点和展开状态共用浅色底。
  accentStrong: 'color-text-header-upgrade',
  accentSoft: 'color-background-header-upgrade-hover',
  sideHover: 'app-color-background-button-secondary-hover color-token-list-hover-background color-background-secondary-ghost-hover color-background-activity-hover'
};
const astraTokens = Object.entries(astraRoles).map(([role,names]) =>
  names.split(' ').map(name=>'--'+name+':var(--aa-'+role+')!important;').join('')
).join('');
const astraCSS = `
html[data-ad-astra] {
  --aa-mono: "Cascadia Mono", Consolas, monospace;
  --aa-ui: "Segoe UI", "Microsoft YaHei UI", sans-serif;
  --aa-card:var(--aa-elev);
  --aa-selected:var(--aa-bg2);
  --aa-stripe: linear-gradient(90deg,var(--aa-teal) 0 25%,var(--aa-ochre) 25% 50%,var(--aa-accent) 50% 100%);
}
html[data-ad-astra],html[data-ad-astra] :is(body,[data-theme],[data-app-shell-frame],[data-app-shell-page-surface],[data-app-shell-leading-sidebar],[data-app-shell-titlebar],[data-app-shell-application-menu-bar],[data-composer-surface-variant],[style*="--app-color-text-foreground"]) {
  ${astraTokens}
  --color-background-user-message:transparent!important;
  --user-message-background-color:transparent!important;
  --theme-variant:var(--aa-mode)!important;
  color-scheme:var(--aa-mode)!important;
  --color-codex-icon:var(--aa-ink2)!important;
  --color-codex-description:var(--aa-ink2)!important;
  --color-codex-application-menu:var(--aa-side)!important;
  --color-codex-diff-surface:var(--aa-bg2)!important;
  --color-codex-editor-inline-code-foreground:var(--aa-ink)!important;
  --color-codex-editor-inline-code-background:var(--aa-codeBg)!important;
  --color-codex-syntax-name:light-dark(#174987,#9ecbff)!important;
  --color-codex-syntax-keyword:light-dark(#862451,#ffabd5)!important;
  --color-codex-syntax-literal:light-dark(#823616,#ffc695)!important;
  --color-codex-syntax-comment:var(--aa-ink2)!important;
  --color-codex-syntax-variable:light-dark(#532684,#dbbbff)!important;
  --color-codex-syntax-attribute:light-dark(#714509,#ffdd8c)!important;
  --color-codex-syntax-string:light-dark(#145928,#93de95)!important;
  --app-color-decoration-added:light-dark(#146136,#8ce7ab)!important;
  --app-color-decoration-deleted:light-dark(#9d2121,#ff9a98)!important;
  --color-codex-git-added:var(--app-color-decoration-added)!important;
  --color-codex-git-deleted:var(--app-color-decoration-deleted)!important;
  --color-token-text-link-foreground:light-dark(#184a84,#9ecbff)!important;
}
html[data-ad-astra] body,html[data-ad-astra] [data-app-shell-frame] {
  background-color:var(--aa-side)!important;
  color:var(--aa-ink)!important;
}
html[data-ad-astra] :is(main[data-app-shell-main-surface],[data-app-action-sidebar-scroll],nav[data-app-navigation-rail],[data-app-shell-header-toolbar],[data-app-shell-titlebar-content],[data-codex-composer-root],.thread-scroll-container) {
  color-scheme:var(--aa-mode)!important;
  --color-text-foreground:var(--aa-ink)!important;
  --color-text-primary:var(--aa-ink)!important;
  --color-text-secondary:var(--aa-ink2)!important;
  --color-text-tertiary:var(--aa-ink2)!important;
  --color-token-text-primary:var(--aa-ink)!important;
  --color-token-text-secondary:var(--aa-ink2)!important;
  --color-token-text-tertiary:var(--aa-ink2)!important;
  --color-token-bg-primary:var(--aa-bg)!important;
  --color-token-bg-secondary:var(--aa-bg2)!important;
  --color-background-primary:var(--aa-bg)!important;
  --color-background-secondary:var(--aa-bg2)!important;
  --color-background-surface:var(--aa-elev)!important;
  --color-border-default:var(--aa-line)!important;
  --color-token-border:var(--aa-line)!important;
  --color-token-list-hover-background:var(--aa-sideHover)!important;
  color:var(--aa-ink)!important;
}
html[data-ad-astra] :is(main[data-app-shell-main-surface],.thread-scroll-container) {
  /* 星轨相对当前对话窗格居中，滚动正文时保持在同一位置。 */
  background:var(--aa-bg) var(--aa-field) center / 100% 100% no-repeat border-box!important;
  box-shadow:inset 0 0 0 1px var(--aa-line);
}
html[data-ad-astra] :is(main[data-app-shell-main-surface],.thread-scroll-container):has([data-codex-composer-root][data-composer-placement=home]) {
  background-image:var(--aa-home-field)!important;
}
html[data-ad-astra] main[data-app-shell-main-surface]:has(.thread-scroll-container) {
  background-image:none!important;
}
/* 画布固定在各自窗格内，负层级位于背景和原生内容之间，不参与排版和点击。 */
html[data-ad-astra] :is(main[data-app-shell-main-surface],.thread-scroll-container):has(> canvas.aa-orbit) {
  isolation:isolate;
  anchor-name:--aa-pane;
  anchor-scope:--aa-pane;
}
html[data-ad-astra] canvas:is(.aa-orbit,.aa-orbit-crop) {
  z-index:-1;pointer-events:none;user-select:none;
  display:block;box-sizing:border-box;max-width:none;max-height:none;
}
html[data-ad-astra] canvas.aa-orbit {
  position:fixed;position-anchor:--aa-pane;
  top:anchor(top,0px);left:anchor(left,0px);
  width:anchor-size(width,100%);height:anchor-size(height,100%);
}
html[data-ad-astra] [data-composer-surface-variant]:has(> canvas.aa-orbit-crop) {isolation:isolate}
html[data-ad-astra] [data-composer-surface-variant]:has(> canvas.aa-crop-static) {position:relative}
html[data-ad-astra] canvas.aa-orbit-crop {
  position:absolute;inset:0;width:100%;height:100%;border-radius:inherit;
}
/* Windows 浅色原生标题栏的符号固定为 #1f1f1f。只对齐主菜单，不影响下拉项。 */
html[data-ad-astra] [data-app-shell-application-menu-bar] [role=menubar] > [role=menuitem]:not([aria-disabled=true],[data-state=open]) {
  color:#1f1f1f!important;
}
html[data-ad-astra] :is([data-app-shell-header-toolbar],[data-app-shell-titlebar-content]) {
  background:var(--aa-stripe) top / 100% 3px no-repeat,var(--aa-side)!important;
  border-bottom:1px solid var(--aa-sideBorder);
}
html[data-ad-astra] :is(nav[data-app-navigation-rail],[data-app-action-sidebar-scroll],[data-app-shell-leading-sidebar],[data-app-shell-responsive-sidebar],[data-sidebar-navigation-root],[data-sidebar-primary-navigation],[data-sidebar-profile],[data-app-shell-titlebar],[data-app-shell-titlebar-strip],[data-app-shell-application-menu-bar],[data-app-shell-main-titlebar]) {
  background:var(--aa-side)!important;
  color:var(--aa-ink)!important;
  box-shadow:inset -1px 0 var(--aa-sideBorder);
}
html[data-ad-astra] [data-app-shell-fade] {
  background:linear-gradient(var(--aa-bg),transparent)!important;
  box-shadow:none!important;
}
html[data-ad-astra] :is([data-app-action-sidebar-project-row],[data-sidebar-destination],[data-app-action-sidebar-section-heading],[data-thread-title-trigger]) {
  color:var(--aa-ink)!important;
}
html[data-ad-astra] :is([data-response-annotation-target],[data-user-message-bubble],[data-app-shell-header-toolbar],[data-sidebar-navigation-root],[data-app-action-sidebar-scroll],[data-codex-composer-root]) :is(.text-token-foreground,.text-token-text-primary,.text-primary,.text-text,.text-emphasis,.text-prose,.markdown,.prose,[data-message-author-role]) {
  color:var(--aa-ink)!important;
}
html[data-ad-astra] :is([data-response-annotation-target],[data-user-message-bubble]) :is(p,li,th,td,strong,h1,h2,h3,h4,h5,h6):not(pre *,[role=button] *,button *) {
  color:var(--aa-ink)!important;
}
html[data-ad-astra] :is([data-response-annotation-target],[data-user-message-bubble]) :is(th,td) {
  border-color:var(--aa-line)!important;
}
html[data-ad-astra] [data-response-annotation-target] :is(.bg-surface-elevated,.bg-surface-elevated-secondary,.bg-token-bg-secondary,.bg-surface-secondary,.bg-surface-tertiary,.bg-surface-card,[class*="bg-surface-elevated/"],[class*="bg-surface-elevated-secondary/"],[class*="bg-token-bg-secondary/"],[class*="turn-diff-header"]) {
  background-color:var(--aa-bg2)!important;
  color:var(--aa-ink)!important;
}
html[data-ad-astra] [data-response-annotation-target] [class~="group/turn-diff-header"] {
  background-color:var(--aa-codeBg)!important;
}
html[data-ad-astra] [data-response-annotation-target] [class*="resource-card-row-padding-x"] .text-default {
  color:var(--aa-ink)!important;
}
html[data-ad-astra] :is([data-user-message-bubble],[data-response-annotation-target]) {
  --color-background-user-message:transparent!important;
  --user-message-background-color:transparent!important;
  background:transparent!important;
  box-shadow:none!important;
  border-color:transparent!important;
  color:var(--aa-ink)!important;
  box-sizing:border-box;
  min-width:0;max-width:100%;
  overflow-wrap:anywhere;
  text-shadow:0 0 3px var(--aa-bg),0 0 1px var(--aa-bg);
}
html[data-ad-astra] :is([data-message-author-role=user],[data-message-author-role=assistant],[data-markdown-text-style=assistant-message]) {
  --user-message-background-color:transparent!important;
  --color-background-user-message:transparent!important;
  background:transparent!important;
  color:var(--aa-ink)!important;
}
html[data-ad-astra] :is([data-user-message-bubble],[data-response-annotation-target]) :is(.markdown,.prose,[data-thread-title],p,li) {
  min-width:0;overflow-wrap:anywhere;
}
html[data-ad-astra] :is([data-response-annotation-target],[data-user-message-bubble]) pre {
  background:var(--aa-codeBg)!important;
  color:var(--aa-ink)!important;text-shadow:none;
  box-shadow:0 0 0 1px var(--aa-line);
  border-radius:8px;
  max-width:100%;overflow-x:auto;
}
html[data-ad-astra] :is([data-response-annotation-target],[data-user-message-bubble]) pre > code {
  background:transparent!important;color:inherit!important;
}
html[data-ad-astra] :is([data-response-annotation-target],[data-user-message-bubble]) code:not(pre code) {
  background-color:var(--aa-codeBg)!important;color:var(--aa-ink)!important;
  padding:.1em .3em;border-radius:4px;
}
html[data-ad-astra] [data-codex-composer-root],
html[data-ad-astra] [data-codex-composer-root] [data-composer-surface-variant] {
  --color-background-composer-primary:transparent!important;
  --color-background-composer-surface:transparent!important;
  --color-background-composer-action-bar:transparent!important;
  --composer-background-color:transparent!important;
  background:transparent!important;
}
html[data-ad-astra] [data-codex-composer-root]:not(:has([data-composer-surface-variant])),
html[data-ad-astra] [data-codex-composer-root] [data-composer-surface-variant] {
  --composer-layout-surface-background:transparent!important;
  --composer-layout-surface-fill:transparent!important;
  --composer-layout-surface-backdrop-filter:none!important;
  --composer-layout-surface-shadow:none!important;
  --composer-reply-background:var(--aa-bg2)!important;
  color:var(--aa-ink)!important;
  background:transparent!important;
  border-radius:15px!important;
  box-shadow:0 0 0 1px var(--aa-sideBorder)!important;
}
/* 浮动输入区只绘制所在窗格的对应部分，遮住下方滚过的文字。 */
html[data-ad-astra] [data-thread-scroll-footer] [data-codex-composer-root]:not([data-composer-placement=home]) [data-composer-surface-variant] {
  background:var(--aa-bg) var(--aa-field) var(--aa-crop,0 0 / 0 0) no-repeat border-box!important;
}
html[data-ad-astra] [data-codex-composer-root]:not(:has([data-composer-surface-variant])):focus-within,
html[data-ad-astra] [data-codex-composer-root] [data-composer-surface-variant]:focus-within {
  box-shadow:0 0 0 2px var(--aa-accentRing),0 6px 20px #11131724!important;
}
html[data-ad-astra] [data-codex-composer-root] :is(.ProseMirror,textarea) {
  background:transparent!important;color:var(--aa-ink)!important;caret-color:var(--aa-accent);
}
html[data-ad-astra] [data-codex-composer-root] :is([data-composer-footer-responsive],[contenteditable=true]) {
  color:var(--aa-ink)!important;
  --composer-editor-placeholder-opacity:1!important;
}
html[data-ad-astra] [data-codex-composer-root] .placeholder {
  color:var(--aa-ink2)!important;opacity:1!important;
}
html[data-ad-astra] [data-codex-composer-root] textarea::placeholder,
html[data-ad-astra] [data-codex-composer-root] [data-placeholder]::before {
  color:var(--aa-ink2)!important;opacity:1!important;
}
html[data-ad-astra] [data-codex-composer-root] button[type=submit]:enabled {
  color:var(--aa-ink)!important;background:var(--aa-selected)!important;
  box-shadow:inset 0 0 0 1px var(--aa-accent);
}
.aa-unit,.aa-panel {font:13px var(--aa-ui);color:var(--aa-ink);text-align:left;box-sizing:border-box}
.aa-panel *,.aa-unit * {box-sizing:border-box}
.aa-unit button,.aa-panel button {font:inherit;cursor:pointer;color:inherit;app-region:no-drag;-webkit-app-region:no-drag}
.aa-unit button,.aa-panel button {
  background:var(--aa-elev);border:1px solid var(--aa-line);border-radius:6px;padding:6px 9px
}
.aa-unit button:hover,.aa-panel button:hover {border-color:var(--aa-accent)}
.aa-unit button:focus-visible,.aa-panel :focus-visible {outline:2px solid var(--aa-accent);outline-offset:2px}
html[data-ad-astra] .aa-unit .aa-switch {
  display:flex;align-items:center;gap:8px;padding:4px 9px;white-space:nowrap;
  font:600 11px var(--aa-mono);border-radius:999px;
  background:var(--aa-side)!important;color:var(--aa-accentStrong)!important;
  border:1px solid var(--aa-accentRing);border-bottom:2px solid var(--aa-accent);
}
html[data-ad-astra] .aa-unit .aa-switch span {color:inherit!important}
html[data-ad-astra] .aa-unit .aa-switch:hover {
  background:var(--aa-bg)!important;border-color:var(--aa-accent);
}
.aa-dot {width:7px;height:7px;background:var(--aa-accent);border-radius:50%;box-shadow:0 0 0 3px var(--aa-accentSoft);display:inline-block}
.aa-micro {display:block;font:10px/1.6 var(--aa-mono);letter-spacing:.08em;color:var(--aa-ink3)}
.aa-row {display:flex;gap:10px;align-items:center;justify-content:space-between}
.aa-blink {animation:aa-pulse 3s ease-in-out infinite}
@keyframes aa-pulse {50%{opacity:.4;box-shadow:0 0 0 5px var(--aa-accentSoft)}}
@media(prefers-reduced-motion:reduce){.aa-blink{animation:none}}
dialog.aa-panel {position:fixed;inset:0;margin:auto;width:min(440px,94vw);max-height:91vh;overflow:auto;padding:0;border:1px solid var(--aa-sideBorder);border-radius:14px;box-shadow:0 18px 70px #0005}
dialog.aa-panel::backdrop {background:#10151d55;backdrop-filter:blur(3px)}
.aa-panel {color-scheme:var(--aa-mode);background:var(--aa-bg);color:var(--aa-ink);container-type:inline-size}
.aa-inner {padding:21px}
.aa-panel h2 {font:700 20px/1.25 var(--aa-ui);margin:2px 0 0}
.aa-options {display:grid;grid-template-columns:minmax(0,1fr);gap:8px;margin:16px 0}
.aa-options button {position:relative;text-align:left;padding:12px;min-width:0;background:var(--sw-bg);color:var(--sw-fg);border:1px solid var(--aa-line)}
.aa-options button[aria-pressed=true] {outline:2px solid var(--aa-accent);outline-offset:1px}
.aa-options button[aria-pressed=true]:after {content:"✓";position:absolute;top:6px;right:10px}
.aa-options small {display:block;font:10px var(--aa-mono);letter-spacing:.04em;margin-bottom:5px}
.aa-options b {display:block;font-weight:700}
.aa-options i {display:block;height:4px;margin-top:11px;background:var(--sw-bar)}
.aa-panel .aa-playback [role=group] {display:flex;gap:4px}
.aa-panel .aa-playback button {padding:5px 9px;font-size:12px;white-space:nowrap}
.aa-panel .aa-playback button[aria-pressed=true] {color:var(--aa-accentStrong);background:var(--aa-accentSoft);border-color:var(--aa-accent)}
.aa-panel .aa-playback button:disabled {opacity:.55;cursor:default}
.aa-panel :is(label.aa-row,.aa-playback) {min-height:38px;padding:8px 0;border-top:1px solid var(--aa-line)}
.aa-panel [data-status] {margin:0 0 10px;color:var(--aa-ink2)}
.aa-panel [data-close] {width:30px;height:30px;padding:0}
/* 客户端会将 input 的 appearance 重置为 none。仅在控制台内恢复系统控件。 */
.aa-panel input:is([type=checkbox],[type=range]) {
  all:revert!important;appearance:auto!important;box-sizing:border-box!important;
  color-scheme:light!important;accent-color:var(--aa-accent)!important;
  display:block!important;cursor:pointer!important;margin:0!important;
  height:16px!important;app-region:no-drag!important;-webkit-app-region:no-drag!important;
}
.aa-panel input[type=checkbox] {width:16px!important;flex:none!important}
.aa-panel input[type=checkbox]::before,.aa-panel input[type=checkbox]::after {content:none!important}
.aa-panel input[type=range] {width:129px!important;min-width:0!important;max-width:45%!important}
.aa-panel input[type=range]::-webkit-slider-runnable-track {all:revert!important}
.aa-panel input[type=range]::-webkit-slider-thumb {all:revert!important}
.aa-panel input:focus-visible {outline:2px solid var(--aa-accent)!important;outline-offset:2px!important}
.aa-panel footer {margin-top:12px}
/* 给 100% 留出四个字符，保持滑轨在拖动时不随数字位数移动。 */
.aa-panel output {font:12px var(--aa-mono);width:4ch;margin-inline-start:-1ch;text-align:right;flex:none}
@container(max-width:310px){.aa-inner{padding:12px}.aa-options button{padding:8px}}
@media(max-height:600px),(max-width:540px){.aa-switch span:last-child{display:none}}
`;
