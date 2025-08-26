import { describe, it, expect, beforeEach, vi } from "vitest";

const flush = async () => {
  await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
};

const makeItems = () => [
  {
    id: 1,
    firstName: "Ada",
    lastName: "Lovelace",
    email: "ada@x.dev",
    phone: "555-0001",
    department: "tech",
    position: "senior",
  },
  {
    id: 2,
    firstName: "Grace",
    lastName: "Hopper",
    email: "grace@x.dev",
    phone: "555-0002",
    department: "tech",
    position: "medior",
  },
  {
    id: 3,
    firstName: "Alan",
    lastName: "Turing",
    email: "alan@x.dev",
    phone: "555-0003",
    department: "analytics",
    position: "junior",
  },
];

const ensureComponents = async () => {
  if (!customElements.get("employee-browser")) {
    await import("../../src/components/EmployeeBrowser.js");
  }
  if (!customElements.get("employee-table-view")) {
    await import("../../src/components/views/EmployeeTableView.js");
  }
  if (!customElements.get("employee-list-view")) {
    await import("../../src/components/views/EmployeeListView.js");
  }
  if (!customElements.get("employee-list-page")) {
    await import("../../src/pages/EmployeeListPage.js");
  }
  await customElements.whenDefined("employee-browser");
  await customElements.whenDefined("employee-list-page");
};

beforeEach(async () => {
  document.body.innerHTML = "";
  localStorage.clear();
  vi.resetModules(); 
});

describe("<employee-list-page>", () => {
  it("store'dan listeyi alır ve <employee-browser> içine geçirir", async () => {
    const { store } = await import("../../src/store/index.js");
    const actions = await import("../../src/store/employees/actions.js");

    store.dispatch(actions.loadEmployees(makeItems()));

    await ensureComponents();

    const el = document.createElement("employee-list-page");
    document.body.appendChild(el);
    await el.updateComplete;
    await flush();

    const browser = el.shadowRoot.querySelector("employee-browser");
    expect(browser).toBeTruthy();
    await browser.updateComplete;
    await flush();

    const expected = store.getState().employees.employees.length;
    expect(Array.isArray(browser.items)).toBe(true);
    expect(browser.items.length).toBe(expected); 

    store.dispatch(actions.deleteEmployee(2));
    await flush();
    await el.updateComplete;
    await browser.updateComplete;

    const expectedAfter = store.getState().employees.employees.length;
    expect(browser.items.length).toBe(expectedAfter);
  });

  it("employee-browser içindeki arama page seviyesinde de çalışır (integration)", async () => {
    const { store } = await import("../../src/store/index.js");
    const actions = await import("../../src/store/employees/actions.js");

    const big = [
      ...makeItems(),
      ...makeItems().map((e, i) => ({
        ...e,
        id: e.id + 100,
        email: `x${i}@x.dev`,
      })),
      ...makeItems().map((e, i) => ({
        ...e,
        id: e.id + 200,
        email: `y${i}@x.dev`,
      })),
    ];
    store.dispatch(actions.loadEmployees(big)); 

    await ensureComponents();

    const el = document.createElement("employee-list-page");
    document.body.appendChild(el);
    await el.updateComplete;
    await flush();

    const browser = el.shadowRoot.querySelector("employee-browser");
    expect(browser).toBeTruthy();
    await browser.updateComplete;
    await flush();

    const initial = browser._paged.length;
    expect(initial).toBeGreaterThan(0);

    browser._query = "alan";
    await browser.updateComplete;
    await flush();

    expect(browser._paged.length).toBeGreaterThan(0);
    expect(browser._paged.length).toBeLessThanOrEqual(initial);
  });
});
