// @ts-nocheck
import { LitElement, html, css } from "lit";
import { t } from "../../locales/i18n.js";
import { icons } from "../../assets/icons/index.js";

export class EmployeeTableView extends LitElement {
  static properties = { items: { type: Array } };

  static styles = css`
    :host {
      display: block;
    }

    /* Beyaz yüzey + hafif çerçeve */
    .table-wrap {
      background: var(--surface, #fff);
      border: 1px solid var(--border, #e5e5e5);
      overflow: hidden;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      background: transparent;
    }
    thead th {
      position: sticky;
      top: 0;
      z-index: 1;
      background: var(--surface, #fff);
      color: var(--brand, #ff6200);
      font-weight: 600;
      font-size: 14px;
      border-bottom: 1px solid var(--border, #e5e5e5);
      padding: 14px 12px;
      text-align: left;
      white-space: nowrap;
    }
    tbody td {
      padding: 16px 12px;
      border-bottom: 1px solid var(--border, #e5e5e5);
      font-size: 14px;
      text-align: left;
      vertical-align: middle;
    }
    tr:last-child td {
      border-bottom: none;
    }

    .actions {
      display: flex;
      gap: 4px;
      justify-content: flex-start;
      align-items: center;
      position: relative;
      top: 1px;
    }
    .icon-btn {
      width: 36px;
      height: 36px;
      display: inline-grid;
      place-items: center;
      border: none;
      background: transparent;
      color: var(--brand, #ff6200);
      border-radius: 8px;
      cursor: pointer;
    }
    .icon-btn:hover {
      background: #fff2e8;
    }

    /* --- Responsive --- */
    /* Orta ekran: yatay kaydırma gerekirse sarmala */
    @media (max-width: 960px) {
      .table-wrap {
        overflow: auto;
      }
    }

    /* Küçük ekran: tabloyu "stacked card" görünüme çevir */
    @media (max-width: 640px) {
      .table-wrap {
        overflow: visible;
      }
      table,
      thead,
      tbody,
      th,
      td,
      tr {
        display: block;
      }
      thead {
        display: none;
      }

      tr {
        background: var(--surface, #fff);
        border-bottom: 1px solid var(--border, #e5e5e5);
        padding: 10px 12px;
      }

      tbody td {
        border: none;
        display: flex;
        gap: 12px;
        justify-content: space-between;
        align-items: center;
        padding: 10px 0;
      }
      /* sol tarafta etiket */
      tbody td::before {
        content: attr(data-label);
        font-weight: 600;
        color: var(--muted, #666);
        flex: 0 0 auto;
        margin-right: 8px;
      }

      /* actions sağa hizalansın */
      td.actions {
        justify-content: flex-end;
        padding-top: 8px;
        border-top: 1px dashed var(--border, #e5e5e5);
      }
    }
  `;

  constructor() {
    super();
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
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${t("form.firstName")}</th>
              <th>${t("form.lastName")}</th>
              <th>${t("form.dateOfEmployment")}</th>
              <th>${t("form.dateOfBirth")}</th>
              <th>${t("form.phone")}</th>
              <th>${t("form.email")}</th>
              <th>${t("form.department")}</th>
              <th>${t("form.position")}</th>
              <th>${t("employees.actions")}</th>
            </tr>
          </thead>
          <tbody>
            ${this.items.map(
              (e) => html`
                <tr>
                  <td data-label=${t("form.firstName")}>${e.firstName}</td>
                  <td data-label=${t("form.lastName")}>${e.lastName}</td>
                  <td data-label=${t("form.dateOfEmployment")}>
                    ${e.dateOfEmployment}
                  </td>
                  <td data-label=${t("form.dateOfBirth")}>${e.dateOfBirth}</td>
                  <td data-label=${t("form.phone")}>${e.phone}</td>
                  <td data-label=${t("form.email")}>${e.email}</td>
                  <td data-label=${t("form.department")}>${e.department}</td>
                  <td data-label=${t("form.position")}>${e.position}</td>
                  <td class="actions" data-label=${t("employees.actions")}>
                    <button
                      class="icon-btn"
                      title=${t("employees.edit")}
                      @click=${() => this._edit(e.id)}
                    >
                      ${icons.edit}
                    </button>
                    <button
                      class="icon-btn"
                      title=${t("employees.delete")}
                      @click=${() => this._del(e.id)}
                    >
                      ${icons.delete}
                    </button>
                  </td>
                </tr>
              `
            )}
            ${this.items.length === 0
              ? html` <tr>
                  <td data-label="" colspan="9">
                    ${t("employees.empty") || "No records"}
                  </td>
                </tr>`
              : null}
          </tbody>
        </table>
      </div>
    `;
  }
}
customElements.define("employee-table-view", EmployeeTableView);
