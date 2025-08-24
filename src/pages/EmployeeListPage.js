// @ts-nocheck
import { LitElement, html, css } from "lit";
import { t } from "../locales/i18n.js";
import { store } from "../store/index.js";
import "../components/EmployeeBrowser.js";
import "../components/ConfirmDialog.js";

export class EmployeeListPage extends LitElement {
  static styles = css``;

  static properties = { items: { type: Array } };

  constructor() {
    super();
    this.items = [];
    this._syncFromStore();
    this._unsubscribe = store.subscribe(() => {
      this._syncFromStore();
      this.requestUpdate();
    });
    window.addEventListener("lang-changed", () => this.requestUpdate());
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    this._unsubscribe && this._unsubscribe();
  }

  _syncFromStore() {
    const state = store.getState();
    this.items = state.employees?.employees ?? [];
  }

  _goAdd = () => {
    window.history.pushState({}, "", "/employees/add");
    window.dispatchEvent(new PopStateEvent("popstate"));
  };
  _goEdit = (id) => {
    window.history.pushState({}, "", `/employees/edit/${id}`);
    window.dispatchEvent(new PopStateEvent("popstate"));
  };
  _confirmDelete(id) {
    const emp = this.items.find((e) => e.id === id);
    const dlg = this.renderRoot.querySelector("#confirm");

    const base = t("confirm.deleteText");
    const name = emp ? ` ${emp.firstName} ${emp.lastName}` : "";
    dlg.message = `${base}${name ? ` ${name}` : ""}`;

    dlg.open = true;

    const onClose = (ev) => {
      if (ev.detail) {
        import("../store/employees/actions.js").then(({ deleteEmployee }) => {
          store.dispatch(deleteEmployee(id));
        });
      }
      dlg.removeEventListener("close", onClose);
    };
    dlg.addEventListener("close", onClose);
  }

  render() {
    return html`
      <employee-browser
        .title=${t("employees.title")}
        .items=${this.items}
        @edit=${(e) => {
          this._goEdit(e.detail.id);
        }}
        @delete=${(e) => {
          this._confirmDelete(e.detail.id);
        }}
      ></employee-browser>
      <confirm-dialog id="confirm"></confirm-dialog>
    `;
  }
}
customElements.define("employee-list-page", EmployeeListPage);
