// @ts-nocheck
import { LitElement, html, css } from "lit";
import { t } from "../../locales/i18n.js";
import { icons } from "../../assets/icons/index.js";
/** @typedef {import('../../types/employee.js').Employee} Employee */

export class EmployeeListView extends LitElement {
  static properties = { items: { type: Array } };

  static styles = css`
    :host {
      display: block;
    }

    .icon svg {
      width: 100%;
      height: 100%;
    }
    /* GRID */
    .list {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr)); /* desktop 2 sütun */
      gap: 24px;
    }
    @media (max-width: 920px) {
      .list {
        grid-template-columns: 1fr;
      } /* mobil 1 sütun */
    }

    /* CARD */
    .card {
      background: var(--surface, #fff);
      border: 1px solid var(--border, #e6e6e6);
      border-radius: var(--radius, 12px);
      box-shadow: var(--shadow, 0 2px 8px rgba(0, 0, 0, 0.06));
      padding: 18px 20px;
    }
    .card + .card {
      margin-top: 0;
    }

    /* İç düzen: solda/sağda alanlar */
    .meta {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px 28px; /* row gap, column gap */
    }
    @media (max-width: 520px) {
      .meta {
        grid-template-columns: 1fr;
        gap: 14px;
      }
    }

    .label {
      font-size: 12px;
      color: var(--muted, #6b7280);
      margin-bottom: 6px;
      display: block;
    }
    .value {
      font-size: 14px;
      color: var(--text, #1a1a1a);
    }
    /* İsimler daha baskın */
    .value.name {
      font-weight: 700;
      font-size: 16px;
    }

    /* Actions */
    .actions {
      margin-top: 14px;
      display: flex;
      gap: 10px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      height: 36px;
      padding: 0 14px;
      min-width: 105px;
      height: 36px;
      line-height: 1;
      padding: 0 12px;
      border-radius: 8px;
      border: 1px solid transparent;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      background: #f5f5f5;
      color: #333;
    }
    .btn .icon {
      width: 16px;
      height: 16px;
      display: inline-grid;
      place-items: center;
    }

    .btn-edit {
      background: #8a8ab8; /* morumsu mavi */
      border-color: #8a8ab8;
      color: #fff;
    }
    .btn-edit:hover {
      filter: brightness(0.95);
    }

    .btn-danger {
      background: var(--brand, #ff6200);
      border-color: var(--brand, #ff6200);
      color: #fff;
    }
    .btn-danger:hover {
      filter: brightness(0.96);
    }
  `;

  constructor() {
    super();
    /** @type {Employee[]} */
    this.items = [];
    window.addEventListener("lang-changed", () => this.requestUpdate());
  }

  _edit(id) {
    this.dispatchEvent(
      new CustomEvent("edit", { detail: { id }, bubbles: true, composed: true })
    );
  }
  _del(id) {
    this.dispatchEvent(
      new CustomEvent("delete", {
        detail: { id },
        bubbles: true,
        composed: true,
      })
    );
  }

  render() {
    return html`
      <div class="list">
        ${this.items.map(
          (e) => html`
            <div class="card">
              <div class="meta">
                <!-- İsimler -->
                <div class="field">
                  <span class="label">${t("form.firstName")}</span>
                  <span class="value name">${e.firstName}</span>
                </div>
                <div class="field">
                  <span class="label">${t("form.lastName")}</span>
                  <span class="value name">${e.lastName}</span>
                </div>

                <!-- Tarihler -->
                <div class="field">
                  <span class="label">${t("form.dateOfEmployment")}</span>
                  <span class="value">${e.dateOfEmployment}</span>
                </div>
                <div class="field">
                  <span class="label">${t("form.dateOfBirth")}</span>
                  <span class="value">${e.dateOfBirth}</span>
                </div>

                <!-- İletişim -->
                <div class="field">
                  <span class="label">${t("form.phone")}</span>
                  <span class="value">${e.phone}</span>
                </div>
                <div class="field">
                  <span class="label">${t("form.email")}</span>
                  <span class="value">${e.email}</span>
                </div>

                <!-- Departman / Pozisyon -->
                <div class="field">
                  <span class="label">${t("form.department")}</span>
                  <span class="value">${e.department}</span>
                </div>
                <div class="field">
                  <span class="label">${t("form.position")}</span>
                  <span class="value">${e.position}</span>
                </div>
              </div>

              <div class="actions">
                <button
                  class="btn btn-edit"
                  title=${t("employees.edit")}
                  @click=${() => this._edit(e.id)}
                >
                  <span class="icon">${icons?.edit ?? ""}</span>
                  <span> ${t("employees.edit")}</span>
                </button>
                <button
                  class="btn btn-danger"
                  title=${t("employees.delete")}
                  @click=${() => this._del(e.id)}
                >
                  <span class="icon">${icons?.delete ?? ""}</span>
                  <span> ${t("employees.delete")}</span>
                </button>
              </div>
            </div>
          `
        )}
      </div>
    `;
  }
}
customElements.define("employee-list-view", EmployeeListView);
