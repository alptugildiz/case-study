import { describe, it, expect, beforeEach } from "vitest";
import userEvent from "@testing-library/user-event";

import "../../src/components/EmployeeBrowser.js";
import "../../src/components/views/EmployeeTableView.js";
import "../../src/components/views/EmployeeListView.js";

const makeItems = () => [
  ...Array.from({ length: 4 }, (_, i) => ({
    id: i + 1,
    firstName: "Ada",
    lastName: "Lovelace",
    email: `ada${i + 1}@x.dev`,
    phone: `555-000${i + 1}`,
    department: "tech",
    position: "senior",
  })),
  ...Array.from({ length: 4 }, (_, i) => ({
    id: i + 101,
    firstName: "Grace",
    lastName: "Hopper",
    email: `grace${i + 1}@x.dev`,
    phone: `555-100${i + 1}`,
    department: "tech",
    position: "medior",
  })),
  ...Array.from({ length: 4 }, (_, i) => ({
    id: i + 201,
    firstName: "Alan",
    lastName: "Turing",
    email: `alan${i + 1}@x.dev`,
    phone: `555-200${i + 1}`,
    department: "analytics",
    position: "junior",
  })),
];

const mount = (items = makeItems()) => {
  const el = document.createElement("employee-browser");
  el.items = items;
  document.body.appendChild(el);
  return el;
};

beforeEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
});

describe("<employee-browser>", () => {
  it("render eder ve varsayılan view'da child view mount olur", async () => {
    const el = mount();
    await el.updateComplete;

    const sr = el.shadowRoot;
    const table = sr.querySelector("employee-table-view");
    const list = sr.querySelector("employee-list-view");
    expect(table || list).toBeTruthy();

    expect(Array.isArray(el._paged)).toBe(true);
    expect(el._paged.length).toBeGreaterThan(0);
  });

  it("view property değişince uygun alt view render edilir", async () => {
    const el = mount();
    await el.updateComplete;

    el.view = "table";
    await el.updateComplete;
    expect(el.shadowRoot.querySelector("employee-table-view")).toBeTruthy();

    el.view = "list";
    await el.updateComplete;
    expect(el.shadowRoot.querySelector("employee-list-view")).toBeTruthy();
  });

  it("arama (_query) filtrelemeyi etkiler ve `_paged` güncellenir", async () => {
    const items = makeItems();
    const el = mount(items);
    await el.updateComplete;

    const initialLen = el._paged.length;
    expect(initialLen).toBeGreaterThan(0);

    el._query = "ada";
    await el.updateComplete;

    expect(el._paged.length).toBeLessThanOrEqual(4);
    expect(el._paged.length).toBeGreaterThan(0);

    el._query = "alan";
    await el.updateComplete;
    expect(el._paged.length).toBeLessThanOrEqual(4);
    expect(el._paged.length).toBeGreaterThan(0);

    el._query = "";
    await el.updateComplete;
    expect(el._paged.length).toBe(initialLen);
  });

  it("pageSize değişince `_paged` uzunluğu güncellenir", async () => {
    const el = mount();
    await el.updateComplete;

    el.pageSize = 5;
    await el.updateComplete;
    expect(el._paged.length).toBeLessThanOrEqual(5);
    expect(el._paged.length).toBeGreaterThan(0);

    el.pageSize = 25;
    await el.updateComplete;
    expect(el._paged.length).toBeLessThanOrEqual(25);
    expect(el._paged.length).toBeGreaterThan(0);
  });
});
