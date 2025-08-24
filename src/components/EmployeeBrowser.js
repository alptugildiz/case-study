// @ts-nocheck
import { LitElement, html, css } from "lit";
import { t } from "../locales/i18n.js";
import "./views/EmployeeTableView.js";
import "./views/EmployeeListView.js";
import { icons } from "../assets/icons/index.js";

const TABLE_SIZES = [5, 10, 25];
const DEFAULTS = { list: 4, table: 10 };
const LS_KEY = "employee_browser_prefs_v1";

export class EmployeeBrowser extends LitElement {
  static properties = {
    title: { type: String },
    items: { type: Array },
    view: { type: String },     // 'table' | 'list'
    pageSize: { type: Number },
    _query: { state: true },
    _page: { state: true },
  };

  static styles = css`
    /* Header (title + controls) */
    .toolbar {
      display: grid;
      grid-template-columns: 1fr auto;
      align-items: center;
      gap: 12px;
      margin: 12px 0 10px;
    }
    .title {
      font-size: clamp(18px, 2.2vw, 24px);
      font-weight: 700;
      color: var(--brand, #ff6200);
    }
    .controls {
      display: flex;
      align-items: center;
      gap: 8px;
      justify-content: flex-end;
      min-width: 0;
    }

    /* Inputs */
    input[type="search"] {
      padding: 10px 12px;
      font-size: 15px;
      border: 1px solid var(--border, #e9e9e9);
      border-radius: var(--radius, 12px);
      min-width: min(340px, 100%);
      background: #fff;
    }
    select {
      padding: 10px 12px;
      font-size: 15px;
      border: 1px solid var(--border, #e9e9e9);
      border-radius: var(--radius, 12px);
      background: #fff;
    }

    /* View toggle buttons */
    .view-toggle { display: flex; }
    .icon-button {
      background: transparent;
      border: 1px solid transparent;
      cursor: pointer;
      color: var(--brand, #ff6200);
      width: 40px;
      height: 40px; /* dokunma alanı */
      border-radius: 10px;
      display: inline-grid;
      place-items: center;
    }
    .icon-button:hover { background: #fff2e8; }

    /* === PAGER LAYOUT (Grid ile sabit merkez) === */
    .pagerbar{
      display: grid;
      grid-template-columns: 1fr auto 1fr; /* sol boş | ORTA pagination | sağ page-size */
      align-items: center;
      gap: 8px;
      margin-top: 16px;
    }
    /* ORTA: her zaman merkezde */
    .pagination{
      grid-column: 2;
      justify-self: center;

      display: flex;
      align-items: center;
      gap: 8px;

      max-width: 100%;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      padding-bottom: 6px;
      flex-wrap: nowrap;
    }
    .pg-btn, .pg-num{
      min-width: 36px;
      height: 36px;
      padding: 0 12px;
      border-radius: 18px;
      border: 1px solid transparent;
      background: transparent;
      cursor: pointer;
      font-size: 15px;
      flex: 0 0 auto;
    }
    .pg-btn:hover, .pg-num:hover { background:#fff2e8; }
    .pg-num.active{
      background: var(--brand, #ff6200);
      color:#fff; border-color: var(--brand, #ff6200);
      font-weight:600;
    }
    .ellipsis{ padding:0 4px; color:#999; }

    /* SAĞ: page-size sağa yaslı */
    .page-size{
      grid-column: 3;
      justify-self: end;
    }
    .page-size select{
      padding:10px 12px; font-size:15px;
      border:1px solid var(--border, #e9e9e9);
      border-radius: var(--radius, 12px);
      background:#fff;
    }

    /* Mobile */
    @media (max-width: 768px) {
      .toolbar {
        grid-template-columns: 1fr;
        width: 100%;
        gap: 10px;
      }
      .controls { justify-content: space-between; }
      input[type="search"] { width: 100%; min-width: 0; }
      .page-size { display: none; } /* mobilde gizle */
    }
    @media (max-width: 520px){
      .pg-btn, .pg-num{
        min-width:30px; height:30px; padding:0 8px; font-size:14px;
      }
      .ellipsis{ margin:0 2px; }
      .pagination{ gap:4px; }
    }
  `;

  constructor() {
    super();
    this.title = "";
    this.items = [];
    this.view = "table";
    this.pageSize = DEFAULTS.table;
    this._query = "";
    this._page = 1;
  }

  connectedCallback() {
    super.connectedCallback();
    this._loadPrefsSafe();

    // İlk mount'ta görünümün defaultuna zorla
    if (this.view === "list") {
      this.pageSize = DEFAULTS.list; // 4
    } else if (!TABLE_SIZES.includes(this.pageSize)) {
      this.pageSize = DEFAULTS.table; // 10
    }
    window.addEventListener("lang-changed", () => this.requestUpdate());
  }

  updated(changed) {
    if (changed.has("view") || changed.has("pageSize")) this._savePrefsSafe();
  }

  // === derived data ===
  get _filtered() {
    const q = (this._query ?? "").trim().toLowerCase();
    if (!q) return this.items;
    return this.items.filter((e) => {
      const hay = [
        e.firstName, e.lastName, e.email, e.phone,
        e.department, e.position, e.dateOfBirth, e.dateOfEmployment,
      ].map((x) => (x ?? "").toString().toLowerCase()).join(" ");
      return hay.includes(q);
    });
  }
  get _total()      { return this._filtered.length; }
  get _totalPages() { return Math.max(1, Math.ceil(this._total / this.pageSize)); }
  get _paged() {
    const start = (this._page - 1) * this.pageSize;
    return this._filtered.slice(start, start + this.pageSize);
  }

  // === prefs ===
  _loadPrefsSafe() {
    try {
      if (typeof localStorage === "undefined") return;
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return;
      const prefs = JSON.parse(raw);
      if (prefs && typeof prefs === "object") {
        if (prefs.view === "table" || prefs.view === "list") this.view = prefs.view;
        if (this.view === "table" && typeof prefs.pageSize === "number") {
          this.pageSize = TABLE_SIZES.includes(prefs.pageSize) ? prefs.pageSize : DEFAULTS.table;
        }
      }
    } catch {}
  }
  _savePrefsSafe() {
    try {
      if (typeof localStorage === "undefined") return;
      const data = { view: this.view };
      if (this.view === "table") data.pageSize = this.pageSize;
      localStorage.setItem(LS_KEY, JSON.stringify(data));
    } catch {}
  }

  // === pagination helpers ===
  _pageNumbers() {
    const last = this._totalPages;
    const p = this._page;
    const nums = new Set([1, last, p, p - 1, p + 1, p - 2, p + 2].filter(n => n >= 1 && n <= last));
    return Array.from(nums).sort((a, b) => a - b);
  }

  // === handlers ===
  _onSearch = (e) => { this._query = e.target.value ?? ""; this._page = 1; };

  _changePage(delta) {
    const next = Math.max(1, Math.min(this._page + delta, this._totalPages));
    if (next !== this._page) this._page = next;
  }
  _gotoPage = (p) => { if (p >= 1 && p <= this._totalPages) this._page = p; };

  _changePageSize = (e) => {
    if (this.view !== "table") return;
    const next = Number(e.target.value);
    this.pageSize = TABLE_SIZES.includes(next) ? next : DEFAULTS.table;
    this._page = 1;
  };

  _setView(v) {
    if (this.view !== v) {
      this.view = v;
      if (this.view === "list") this.pageSize = DEFAULTS.list; // 4
      else if (!TABLE_SIZES.includes(this.pageSize)) this.pageSize = DEFAULTS.table; // 10
      this._page = 1;
      this.dispatchEvent(new CustomEvent("view-change", { detail: v, bubbles: true, composed: true }));
    }
  }

  _edit = (e) => this.dispatchEvent(new CustomEvent("edit",   { detail: e.detail, bubbles: true, composed: true }));
  _del  = (e) => this.dispatchEvent(new CustomEvent("delete", { detail: e.detail, bubbles: true, composed: true }));

  // === renders ===
  _header() {
    return html`
      <div class="toolbar">
        <div class="title">${this.title || t("employees.title")}</div>
        <div class="controls">
          <input
            type="search"
            placeholder=${t("employees.searchPlaceholder")}
            .value=${this._query}
            @input=${this._onSearch}
          />
          <div class="view-toggle">
            <button
              class="icon-button"
              aria-pressed=${this.view === "table"}
              @click=${() => this._setView("table")}
              title=${t("employees.viewModeTable")}
            >${icons.table}</button>
            <button
              class="icon-button"
              aria-pressed=${this.view === "list"}
              @click=${() => this._setView("list")}
              title=${t("employees.viewModeList")}
            >${icons.list}</button>
          </div>
        </div>
      </div>
    `;
  }

  _pagination() {
    const pages = this._pageNumbers();
    return html`
      <div class="pagerbar">
        <div class="pagination">
          <button class="pg-btn" @click=${() => this._changePage(-1)} aria-label="Prev">‹</button>
          ${pages.map((n, i) => {
            const prev = i > 0 ? pages[i - 1] : null;
            const gap = prev !== null && n - prev > 1;
            return html`
              ${gap ? html`<span class="ellipsis">…</span>` : null}
              <button
                class=${"pg-num " + (n === this._page ? "active" : "")}
                @click=${() => this._gotoPage(n)}
                aria-current=${n === this._page ? "page" : "false"}
              >${n}</button>
            `;
          })}
          <button class="pg-btn" @click=${() => this._changePage(1)} aria-label="Next">›</button>
        </div>

        ${this.view === "table" ? html`
          <div class="page-size">
            <select .value=${String(this.pageSize)} @change=${this._changePageSize}>
              ${TABLE_SIZES.map(n => html`
                <option value=${String(n)} ?selected=${n === this.pageSize}>${String(n)}</option>
              `)}
            </select>
          </div>
        ` : null}
      </div>
    `;
  }

  render() {
    return html`
      ${this._header()}
      ${this.view === "list"
        ? html`
            <employee-list-view
              .items=${this._paged}
              @edit=${this._edit}
              @delete=${this._del}
            ></employee-list-view>
          `
        : html`
            <employee-table-view
              .items=${this._paged}
              @edit=${this._edit}
              @delete=${this._del}
            ></employee-table-view>
          `}
      ${this._pagination()}
    `;
  }
}
customElements.define("employee-browser", EmployeeBrowser);
