// @ts-nocheck
import { LitElement, html, css } from "lit";
import { t } from "../locales/i18n.js";
import { store } from "../store/index.js";
import { addEmployee, updateEmployee } from "../store/employees/actions.js";
import {
  selectEmployeeById,
  selectEmailExists,
} from "../store/employees/selectors.js";
import "../components/ConfirmDialog.js";

const uid = () => Math.random().toString(36).slice(2, 10);
const DEPARTMENT_OPTIONS = ["analytics", "tech"];
const POSITION_OPTIONS = ["junior", "medior", "senior"];

const sanitizeSelect = (val, allowed) => {
  const v = String(val ?? "")
    .toLowerCase()
    .trim();
  return allowed.includes(v) ? v : "";
};

const onlyDigits = (s) => String(s ?? "").replace(/\D+/g, "");
function formatTRMobile(input) {
  let d = onlyDigits(input);
  if (d.startsWith("90")) d = d.slice(2);
  if (d.startsWith("0")) d = d.slice(1);
  d = d.slice(0, 10);
  const p1 = d.slice(0, 3);
  const p2 = d.slice(3, 6);
  const p3 = d.slice(6, 8);
  const p4 = d.slice(8, 10);
  if (d.length <= 3) return `+90 ${p1}`;
  if (d.length <= 6) return `+90 ${p1} ${p2}`;
  if (d.length <= 8) return `+90 ${p1} ${p2} ${p3}`;
  return `+90 ${p1} ${p2} ${p3} ${p4}`;
}
const phoneStrictRx = /^\+90\s5\d{2}\s\d{3}\s\d{2}\s\d{2}$/;

function ymd(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const da = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${da}`;
}
function todayMinusYears(n) {
  const d = new Date();
  d.setFullYear(d.getFullYear() - n);
  return ymd(d);
}

export class EmployeeUpsertPage extends LitElement {
  static properties = {
    mode: { type: String },
    empId: { type: String },
    form: { state: true },
    errors: { state: true },
    _dobMax: { state: true },
    _today: { state: true },
    _dirty: { state: true },
  };

  static styles = css`
    :host {
      display: block;
      color: #1f1f1f;
    }
    .page {
      max-width: 1040px;
      margin: 0 auto;
      padding: 24px 16px;
    }
    .title {
      font-size: 26px;
      font-weight: 700;
      color: var(--brand, #ff6200);
      margin: 0 0 16px;
    }
    .panel {
      background: #fff;
      border: 1px solid #eee;
      border-radius: 12px;
      box-shadow: 0 1px 1px rgba(0, 0, 0, 0.02), 0 4px 14px rgba(0, 0, 0, 0.04);
      padding: 28px;
    }
    form {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 20px 22px;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    label {
      font-size: 13px;
      font-weight: 600;
      color: #4d4d4d;
    }
    input,
    select {
      height: 40px;
      padding: 0 12px;
      font-size: 14px;
      background: #fff;
      border: 1px solid #dfe3e8;
      border-radius: 6px;
      outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    input::placeholder {
      color: #a9b0b6;
    }
    input:focus,
    select:focus {
      border-color: var(--brand, #ff6200);
      box-shadow: 0 0 0 2px rgba(255, 98, 0, 0.15);
    }
    .error {
      font-size: 12px;
      color: #c62828;
      margin-top: 2px;
    }
    .actions {
      grid-column: 1 / -1;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 24px;
      margin-top: 8px;
      padding-top: 8px;
    }
    .btn {
      height: 42px;
      min-width: 220px;
      padding: 0 20px;
      border-radius: 8px;
      border: 1px solid transparent;
      font-weight: 700;
      font-size: 15px;
      cursor: pointer;
      transition: filter 0.15s ease, background 0.15s ease,
        border-color 0.15s ease;
    }
    .btn.save {
      background: var(--brand, #ff6200);
      color: #fff;
    }
    .btn.save:hover {
      filter: brightness(0.96);
    }
    .btn.cancel {
      background: #fff;
      color: #3b3f9f;
      border-color: #a7a8dd;
    }
    .btn.cancel:hover {
      background: #f7f7ff;
      border-color: #8e90d4;
    }
    @media (max-width: 1024px) {
      form {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 720px) {
      .page {
        padding: 16px 12px;
      }
      .panel {
        padding: 18px;
      }
      form {
        grid-template-columns: 1fr;
        gap: 16px;
      }
      .actions {
        gap: 12px;
      }
      .btn {
        min-width: 160px;
      }
    }
  `;

  constructor() {
    super();
    this.mode = "add";
    this.empId = undefined;
    this.form = {
      firstName: "",
      lastName: "",
      dateOfEmployment: "",
      dateOfBirth: "",
      phone: "",
      email: "",
      department: "",
      position: "",
    };
    this.errors = {};
    this._dobMax = todayMinusYears(18);
    this._today = ymd(new Date());
    this._dirty = false;
    this._unsub = null;
    this._onLang = null;
    this._beforeUnload = (e) => {
      if (this._hasChanges()) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
  }

  connectedCallback() {
    super.connectedCallback();
    const m = window.location.pathname.match(/\/employees\/edit\/([^/]+)$/);
    if (m) {
      this.mode = "edit";
      this.empId = m[1];
      const state = store.getState();
      const emp = selectEmployeeById(state, this.empId);
      if (!emp) {
        this._goList();
        return;
      }
      this.form = {
        ...emp,
        phone: emp.phone ? formatTRMobile(emp.phone) : "",
        department: sanitizeSelect(emp.department, DEPARTMENT_OPTIONS),
        position: sanitizeSelect(emp.position, POSITION_OPTIONS),
      };
    } else {
      this.mode = "add";
    }
    this._initialSnapshot = JSON.stringify(this.form);
    this._unsub = store.subscribe(() => this.requestUpdate());
    this._onLang = () => this.requestUpdate();
    window.addEventListener("lang-changed", this._onLang);
    window.addEventListener("beforeunload", this._beforeUnload);
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    this._unsub && this._unsub();
    window.removeEventListener("lang-changed", this._onLang);
    window.removeEventListener("beforeunload", this._beforeUnload);
  }

  _hasChanges() {
    return JSON.stringify(this.form) !== this._initialSnapshot;
  }
  _markDirty() {
    this._dirty = this._hasChanges();
  }

  _onInput = (e) => {
    const { name, value } = e.target;
    if (name === "phone") {
      const el = e.target;
      const formatted = formatTRMobile(value);
      el.value = formatted;
      this.form = { ...this.form, phone: formatted };
      return this._markDirty();
    }
    if (name === "department") {
      this.form = {
        ...this.form,
        department: sanitizeSelect(value, DEPARTMENT_OPTIONS),
      };
      return this._markDirty();
    }
    if (name === "position") {
      this.form = {
        ...this.form,
        position: sanitizeSelect(value, POSITION_OPTIONS),
      };
      return this._markDirty();
    }
    this.form = { ...this.form, [name]: value };
    this._markDirty();
  };

  _openPicker = (e) => {
    const el = e.currentTarget;
    try {
      if (typeof el.showPicker === "function") el.showPicker();
      else el.focus();
    } catch {}
  };

  _validate() {
    const f = this.form;
    const errors = {};
    const req = (v) => !!(v && String(v).trim());
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!req(f.firstName)) errors.firstName = t("form.validations.required");
    if (!req(f.lastName)) errors.lastName = t("form.validations.required");
    if (!req(f.dateOfEmployment))
      errors.dateOfEmployment = t("form.validations.required");
    if (!req(f.dateOfBirth))
      errors.dateOfBirth = t("form.validations.required");
    if (!req(f.department)) errors.department = t("form.validations.required");
    if (!req(f.position)) errors.position = t("form.validations.required");
    if (!req(f.email)) errors.email = t("form.validations.required");
    if (!req(f.phone)) errors.phone = t("form.validations.required");

    if (!errors.email && !emailRx.test(f.email))
      errors.email = t("form.validations.email");
    if (!errors.phone && !phoneStrictRx.test(f.phone))
      errors.phone = t("form.validations.phone");

    if (!errors.dateOfBirth && f.dateOfBirth) {
      if (f.dateOfBirth > this._dobMax)
        errors.dateOfBirth = t("form.validations.minAge18");
    }
    if (!errors.dateOfEmployment && f.dateOfEmployment && f.dateOfBirth) {
      if (f.dateOfEmployment <= f.dateOfBirth)
        errors.dateOfEmployment = t("form.validations.afterBirth");
    }
    if (!errors.dateOfEmployment && f.dateOfEmployment) {
      if (f.dateOfEmployment > this._today)
        errors.dateOfEmployment = t("form.validations.noFuture");
    }

    const exists = selectEmailExists(
      store.getState(),
      f.email,
      this.empId ?? null
    );
    if (!errors.email && exists) errors.email = t("form.validations.unique");

    this.errors = errors;
    return Object.keys(errors).length === 0;
  }

  _buildPayload() {
    return {
      ...this.form,
      firstName: this.form.firstName.trim(),
      lastName: this.form.lastName.trim(),
      email: this.form.email.trim(),
      phone: this.form.phone ? formatTRMobile(this.form.phone) : "",
      department: this.form.department,
      position: this.form.position,
      dateOfEmployment: this.form.dateOfEmployment,
      dateOfBirth: this.form.dateOfBirth,
    };
  }

  // ---- UNIVERSAL CONFIRM (dialog'u body'ye ekler) ----
  _confirm({ variant, title, message, proceedText, cancelText }) {
    return new Promise((resolve) => {
      const dlg = document.createElement("confirm-dialog");
      if (variant) dlg.variant = variant;
      if (title) dlg.title = title;
      if (message) dlg.message = message;
      if (proceedText) dlg.proceedText = proceedText;
      if (cancelText) dlg.cancelText = cancelText;
      document.body.appendChild(dlg);
      dlg.open = true;
      const onClose = (evt) => {
        resolve(!!evt.detail);
        dlg.removeEventListener("close", onClose);
        dlg.remove();
      };
      dlg.addEventListener("close", onClose);
    });
  }

  _save = async (ev) => {
    ev?.preventDefault?.();
    if (!this._validate()) return;
    const payload = this._buildPayload();

    if (this.mode === "edit" && this.empId) {
      const ok = await this._confirm({
        variant: "update",
        title: t("confirm.updateTitle"),
        message: t("confirm.updateText"),
        proceedText: t("confirm.proceed"),
        cancelText: t("confirm.cancel"),
      });
      if (!ok) return;
      store.dispatch(updateEmployee({ ...payload, id: this.empId }));
      this._dirty = false;
      this._goList();
    } else {
      const id = this.form.id || uid();
      store.dispatch(addEmployee({ ...payload, id }));
      this._dirty = false;
      this._goList();
    }
  };

  _goList() {
    window.history.pushState({}, "", "/employees");
    window.dispatchEvent(new PopStateEvent("popstate"));
  }

  _cancel = async (ev) => {
    ev?.preventDefault?.();
    ev?.stopPropagation?.();

    const ok = await this._confirm({
      variant: "discard",
      title: t("confirm.discardTitle") || t("confirm.titleGeneric"),
      message:
        t("confirm.discardText") ||
        (t("form.confirmLoseChanges") ??
          "Değişiklikler kaybolacak. Emin misiniz?"),
      proceedText: t("confirm.leave") || t("confirm.proceed"),
      cancelText: t("confirm.stay") || t("confirm.cancel"),
    });
    if (ok) {
      this._dirty = false;
      this._goList();
    }
  };

  render() {
    const f = this.form,
      e = this.errors;

    return html`
      <div class="page">
        <h2 class="title">
          ${this.mode === "edit" ? t("form.titleEdit") : t("form.titleAdd")}
        </h2>

        <div class="panel">
          <form @submit=${this._save} novalidate>
            <div class="field">
              <label for="fn">${t("form.firstName")}</label>
              <input
                id="fn"
                name="firstName"
                required
                aria-invalid=${!!e.firstName}
                aria-describedby="fn-err"
                .value=${f.firstName}
                @input=${this._onInput}
              />
              ${e.firstName
                ? html`<div id="fn-err" class="error">${e.firstName}</div>`
                : null}
            </div>

            <div class="field">
              <label for="ln">${t("form.lastName")}</label>
              <input
                id="ln"
                name="lastName"
                required
                aria-invalid=${!!e.lastName}
                aria-describedby="ln-err"
                .value=${f.lastName}
                @input=${this._onInput}
              />
              ${e.lastName
                ? html`<div id="ln-err" class="error">${e.lastName}</div>`
                : null}
            </div>

            <div class="field">
              <label for="doe">${t("form.dateOfEmployment")}</label>
              <input
                id="doe"
                type="date"
                name="dateOfEmployment"
                required
                max=${this._today}
                aria-invalid=${!!e.dateOfEmployment}
                aria-describedby="doe-err"
                .value=${f.dateOfEmployment}
                @input=${this._onInput}
                @focus=${this._openPicker}
                @click=${this._openPicker}
              />
              ${e.dateOfEmployment
                ? html`<div id="doe-err" class="error">
                    ${e.dateOfEmployment}
                  </div>`
                : null}
            </div>

            <div class="field">
              <label for="dob">${t("form.dateOfBirth")}</label>
              <input
                id="dob"
                type="date"
                name="dateOfBirth"
                required
                max=${this._dobMax}
                aria-invalid=${!!e.dateOfBirth}
                aria-describedby="dob-err"
                .value=${f.dateOfBirth}
                @input=${this._onInput}
                @focus=${this._openPicker}
                @click=${this._openPicker}
              />
              ${e.dateOfBirth
                ? html`<div id="dob-err" class="error">${e.dateOfBirth}</div>`
                : null}
            </div>

            <div class="field">
              <label for="ph">${t("form.phone")}</label>
              <input
                id="ph"
                name="phone"
                required
                inputmode="numeric"
                autocomplete="tel"
                placeholder="+90 5xx xxx xx xx"
                aria-invalid=${!!e.phone}
                aria-describedby="ph-err"
                .value=${f.phone}
                @input=${this._onInput}
              />
              ${e.phone
                ? html`<div id="ph-err" class="error">${e.phone}</div>`
                : null}
            </div>

            <div class="field">
              <label for="em">${t("form.email")}</label>
              <input
                id="em"
                name="email"
                required
                aria-invalid=${!!e.email}
                aria-describedby="em-err"
                .value=${f.email}
                @input=${this._onInput}
              />
              ${e.email
                ? html`<div id="em-err" class="error">${e.email}</div>`
                : null}
            </div>

            <div class="field">
              <label for="dep">${t("form.department")}</label>
              <select
                id="dep"
                name="department"
                required
                aria-invalid=${!!e.department}
                aria-describedby="dep-err"
                .value=${f.department}
                @change=${this._onInput}
              >
                <option value="" disabled hidden>
                  ${t("form.placeholders.select")}
                </option>
                ${DEPARTMENT_OPTIONS.map(
                  (v) =>
                    html`<option value=${v} ?selected=${f.department === v}>
                      ${t(`enums.departments.${v}`)}
                    </option>`
                )}
              </select>
              ${e.department
                ? html`<div id="dep-err" class="error">${e.department}</div>`
                : null}
            </div>

            <div class="field">
              <label for="pos">${t("form.position")}</label>
              <select
                id="pos"
                name="position"
                required
                aria-invalid=${!!e.position}
                aria-describedby="pos-err"
                .value=${f.position}
                @change=${this._onInput}
              >
                <option value="" disabled hidden>
                  ${t("form.placeholders.select")}
                </option>
                ${POSITION_OPTIONS.map(
                  (v) =>
                    html`<option value=${v} ?selected=${f.position === v}>
                      ${t(`enums.positions.${v}`)}
                    </option>`
                )}
              </select>
              ${e.position
                ? html`<div id="pos-err" class="error">${e.position}</div>`
                : null}
            </div>

            <div class="field"></div>

            <div class="actions">
              <button type="submit" class="btn save">${t("form.save")}</button>
              <button type="button" class="btn cancel" @click=${this._cancel}>
                ${t("form.cancel")}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  }
}
customElements.define("employee-upsert-page", EmployeeUpsertPage);
