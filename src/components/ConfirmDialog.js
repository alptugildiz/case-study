// @ts-nocheck
import { LitElement, html, css } from "lit";
import { t } from "../locales/i18n.js";

export class ConfirmDialog extends LitElement {
  static properties = {
    open: { type: Boolean, reflect: true },
    variant: { type: String },
    title: { type: String },
    message: { type: String },
    proceedText: { type: String },
    cancelText: { type: String },
  };

  static styles = css`
    :host {
      position: fixed;
      inset: 0;
      display: none;
      align-items: center;
      justify-content: center;
      background: rgba(0, 0, 0, 0.45);
      z-index: 9999;
      font-family: inherit;
    }
    :host([open]) { display: flex; }
    .sheet {
      background: #fff;
      border-radius: 12px;
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.18);
      width: min(480px, 85vw);
      padding: 18px 18px 14px;
      animation: pop 0.18s ease-out;
    }
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
    }
    .title { font-size: 18px; font-weight: 700; color: var(--brand, #ff6200); margin: 0; }
    .close {
      width: 32px; height: 32px; border: none; background: transparent; cursor: pointer;
      border-radius: 8px; display:flex; align-items:center; justify-content:center; color:#ff6200; font-size:24px;
    }
    .close:hover { background: #fff2e8; }
    .body { font-size: 16px; color: #333; margin-bottom: 14px; }
    .actions { display: flex; gap: 10px; width: 100%; flex-direction: column; justify-content: flex-end; }
    button {
      height: 38px; padding: 0 16px; font-weight: 600; font-size: 14px;
      border-radius: 8px; border: 1px solid transparent; cursor: pointer;
    }
    .ok { background: var(--brand, #ff6200); color: #fff; }
    .ok:hover { filter: brightness(0.96); }
    .cancel { background: #fff; border-color: #000066; color: #000066; }
    .cancel:hover { background: #fafafa; }
    @keyframes pop { from { transform: translateY(-6px); opacity:0; } to { transform:none; opacity:1; } }
  `;

  constructor() {
    super();
    this.open = false;
    this.variant = "delete";
    this._onLang = () => this.requestUpdate();
  }

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener("lang-changed", this._onLang);
    window.addEventListener("keydown", this._onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback?.();
    window.removeEventListener("lang-changed", this._onLang);
    window.removeEventListener("keydown", this._onKey);
  }

  _defaultsByVariant() {
    switch (this.variant) {
      case "delete":
        return { title: t("confirm.deleteTitle"), message: t("confirm.deleteText") };
      case "update":
        return { title: t("confirm.updateTitle"), message: t("confirm.updateText") };
      case "discard":
        return { title: t("confirm.discardTitle"), message: t("confirm.discardText") };
      default:
        return { title: t("confirm.titleGeneric"), message: t("confirm.bodyGeneric") };
    }
  }
  _labels() {
    const def = this._defaultsByVariant();
    return {
      title: this.title ?? def.title,
      message: this.message ?? def.message,
      proceedText: this.proceedText ?? t("confirm.proceed"),
      cancelText: this.cancelText ?? t("confirm.cancel"),
    };
  }

  _backdropClick = (e) => { if (e.target === this) this._close(false); };
  _onKey = (e) => { if (this.open && e.key === "Escape") this._close(false); };

  _close(result) {
    this.open = false;
    this.dispatchEvent(new CustomEvent("close", { detail: result, bubbles: true, composed: true }));
  }

  render() {
    const { title, message, proceedText, cancelText } = this._labels();
    return html`
      <div class="sheet" @click=${(e) => e.stopPropagation()}>
        <div class="head">
          <h3 class="title">${title}</h3>
          <button class="close" aria-label=${t("confirm.cancel")} @click=${() => this._close(false)}>✕</button>
        </div>
        <div class="body">${message}</div>
        <div class="actions">
          <button class="ok" @click=${() => this._close(true)}>${proceedText}</button>
          <button class="cancel" @click=${() => this._close(false)}>${cancelText}</button>
        </div>
      </div>
    `;
  }

  firstUpdated() {
    this.addEventListener("click", this._backdropClick);
  }
}
customElements.define("confirm-dialog", ConfirmDialog);
