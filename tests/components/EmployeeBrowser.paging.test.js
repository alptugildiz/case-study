import { describe, it, expect, beforeEach, vi } from "vitest";

const flush = async () => {
  await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
};

const ensureDeps = async () => {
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

const makeItems = (n = 5) =>
  Array.from({ length: n }, (_, i) => {
    const id = i + 1;
    return {
      id: String(id),
      firstName: `F${id}`,
      lastName: `L${id}`,
      email: `u${id}@x.dev`,
      phone: `+90 555 000 0${String(id).padStart(2, "0")}`,
      department: id % 2 ? "tech" : "analytics",
      position: id % 3 ? "senior" : "junior",
      dateOfBirth: "1990-01-01",
      dateOfEmployment: "2015-01-01",
    };
  });

let el, browser, store, actions;

beforeEach(async () => {
  document.body.innerHTML = "";
  localStorage.clear();
  vi.resetModules();
  await ensureDeps();
  ({ store } = await import("../../src/store/index.js"));
  actions = await import("../../src/store/employees/actions.js");
  el = document.createElement("employee-list-page");
  document.body.appendChild(el);
  await el.updateComplete;
  await flush();
  browser = el.shadowRoot.querySelector("employee-browser");
  await browser.updateComplete;
});

describe("<employee-browser> paging via page props", () => {
  it("page/pageSize değişince _paged doğru dilimi döner", async () => {
    store.dispatch(actions.loadEmployees(makeItems(5)));
    await flush();
    await browser.updateComplete;

    store.dispatch(actions.setPageSize(10));
    store.dispatch(actions.setPage(1));
    await flush();
    await browser.updateComplete;
    expect(browser._paged.map((x) => Number(x.id))).toEqual([1, 2, 3, 4, 5]);
  });
});
