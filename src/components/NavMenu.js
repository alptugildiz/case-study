// @ts-nocheck
import { LitElement, html, css } from "lit";
import { t } from "../locales/i18n.js";
import { icons } from "../assets/icons/index.js";

import ingLogo from "../assets/img/ingLogo.webp";
import flagTR from "../assets/img/tr.svg";
import flagEN from "../assets/img/gb.svg";

export class NavMenu extends LitElement {
  static properties = {
    currentPath: { type: String },
    currentLang: { type: String },
  };

  static styles = css`
    :host {
      /* Brand rengi burada: istersen başka yerden override edebilirsin */
      --brand: #ff6200;

      display: block;
      position: sticky;
      top: 0;
      z-index: 10;
      background: #fff;
    }
    nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 10px 16px;
      border-bottom: 1px solid #eee;
    }

    .left {
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-weight: 700;
      color: var(--brand);
      letter-spacing: 0.3px;
      .brand-text {
        color: black;
      }
    }
    .brand-badge {
      width: 28px;
      height: 28px;
      border-radius: 8px;
      background: var(--brand);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-weight: 800;
      font-size: 14px;
      user-select: none;
    }

    .right {
      display: inline-flex;
      justify-content: center;
      align-items: center;
      gap: 18px;
    }

    .link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--brand);
      text-decoration: none;
      font-weight: 500;
      opacity: 0.9;
      transition: opacity 0.15s, transform 0.15s;
    }
    .link:hover {
      opacity: 1;
      transform: translateY(-1px);
    }
    .link.active {
      font-weight: 700;
      text-decoration: none;
      opacity: 1;
    }

    .icon {
      display: inline-flex;
      width: 24px;
      height: 24px;
      color: var(--brand);
    }

    .lang {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      padding: 4px 8px;
      border: none;
      background: transparent;
      color: var(--brand);
      font-weight: 600;
      font-size: 12px;
    }
    .lang:hover {
      background: #fff2e8;
    }

    .brand-logo {
      cursor: pointer;
      width: 28px;
      height: 28px;
      object-fit: contain;
      border-radius: 8px;
    }
    .flag {
      width: 18px;
      height: 12px;
      object-fit: cover;
      border-radius: 2px;
    }
    @media (max-width: 520px) {
      .right {
        gap: 12px;
      }
      .left .brand-text {
        color: black;
        display: none;
      }
    }
  `;

  constructor() {
    super();
    this.currentPath = window.location.pathname;
    this.currentLang = document.documentElement.lang || "en";

    window.addEventListener("vaadin-router-location-changed", (e) => {
      this.currentPath = e.detail.location.pathname;
    });
    window.addEventListener("lang-changed", () => {
      this.currentLang = document.documentElement.lang || "en";
    });
  }

  _nav(e, href) {
    e.preventDefault();
    if (href && href !== this.currentPath) {
      window.history.pushState({}, "", href);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  }

  _toggleLang = () => {
    const newLang = this.currentLang === "tr" ? "en" : "tr";
    document.documentElement.lang = newLang;
    this.currentLang = newLang;
    window.dispatchEvent(new CustomEvent("lang-changed"));
  };

  _flagIcon(lang) {
    return lang === "tr" ? flagTR : flagEN;
  }

  render() {
    const isEmployees = this.currentPath === "/employees";
    const isAdd = this.currentPath === "/employees/add";

    return html`
      <nav>
        <div class="left" @click=${(e) => this._nav(e, "/")}>
          <img src=${ingLogo} alt="ING Logo" class="brand-logo" />
          <span class="brand-text">ING</span>
        </div>

        <div class="right">
          <a
            href="/employees"
            class="link ${isEmployees ? "active" : ""}"
            @click=${(e) => this._nav(e, "/employees")}
            title=${t("nav.employees")}
          >
            <span class="icon">${icons?.user ?? ""}</span>
            <span>${t("nav.employees")}</span>
          </a>

          <a
            href="/employees/add"
            class="link ${isAdd ? "active" : ""}"
            @click=${(e) => this._nav(e, "/employees/add")}
            title=${t("nav.addNew")}
          >
            <span class="icon">${icons?.plus ?? ""}</span>
            <span>${t("nav.addNew")}</span>
          </a>

          <button class="lang" @click=${this._toggleLang}>
            <img src=${this._flagIcon(this.currentLang)} class="flag" />
          </button>
        </div>
      </nav>
    `;
  }
}
customElements.define("nav-menu", NavMenu);
