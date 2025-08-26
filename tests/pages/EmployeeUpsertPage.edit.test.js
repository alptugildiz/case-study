import { describe, it, expect, beforeEach, vi } from "vitest";
import { Router } from "@vaadin/router";
import userEvent from "@testing-library/user-event";

const flush = async () => {
  await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
};
const nav = async (path) => {
  window.history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
  await flush();
};

const seed = () => [
  {
    id: "1",
    firstName: "Ada",
    lastName: "Lovelace",
    email: "ada@x.dev",
    phone: "+90 555 000 00 01",
    department: "tech",
    position: "senior",
    dateOfBirth: "1990-01-01",
    dateOfEmployment: "2015-06-01",
  },
  {
    id: "2",
    firstName: "Grace",
    lastName: "Hopper",
    email: "grace@x.dev",
    phone: "+90 555 000 00 02",
    department: "tech",
    position: "medior",
    dateOfBirth: "1980-01-01",
    dateOfEmployment: "2005-06-01",
  },
];

const ensurePages = async () => {
  if (!customElements.get("employee-list-page")) {
    await import("../../src/pages/EmployeeListPage.js");
  }
  if (!customElements.get("employee-upsert-page")) {
    await import("../../src/pages/EmployeeUpsertPage.js");
  }
  await customElements.whenDefined("employee-list-page");
  await customElements.whenDefined("employee-upsert-page");
};

let outlet;
let router;

beforeEach(async () => {
  document.body.innerHTML = "";
  localStorage.clear();
  vi.resetModules();

  outlet = document.createElement("div");
  outlet.id = "outlet";
  document.body.appendChild(outlet);

  await ensurePages();

  router = new Router(outlet);
  router.setRoutes([
    { path: "/", redirect: "/employees" },
    { path: "/employees", component: "employee-list-page" },
    { path: "/employees/add", component: "employee-upsert-page" },
    { path: "/employees/edit/:id", component: "employee-upsert-page" },
  ]);
});

describe("<employee-upsert-page> (Edit mode)", () => {
  it("URL /employees/edit/:id → form alanları doldurulur; onaylayınca günceller ve listeye döner", async () => {
    const { store } = await import("../../src/store/index.js");
    const actions = await import("../../src/store/employees/actions.js");

    store.dispatch(actions.loadEmployees(seed()));
    await nav("/employees/edit/1");

    const upsert = outlet.querySelector("employee-upsert-page");
    expect(upsert).toBeTruthy();
    const sr = upsert.shadowRoot;

    const get = (sel) => sr.querySelector(sel);
    const fn = get('input[name="firstName"]');
    const ln = get('input[name="lastName"]');
    const em = get('input[name="email"]');
    const ph = get('input[name="phone"]');
    const dob = get('input[name="dateOfBirth"]');
    const doe = get('input[name="dateOfEmployment"]');
    const dep = get('select[name="department"]');
    const pos = get('select[name="position"]');

    expect(fn.value).toBe("Ada");
    expect(ln.value).toBe("Lovelace");
    expect(em.value).toBe("ada@x.dev");
    expect(ph.value.startsWith("+90 555")).toBe(true);
    expect(dob.value).toBe("1990-01-01");
    expect(doe.value).toBe("2015-06-01");
    expect(dep.value).toBe("tech");
    expect(pos.value).toBe("senior");

    ln.value = "L.";
    ln.dispatchEvent(new Event("input", { bubbles: true }));

    const submit = sr.querySelector(
      'button[type="submit"].save, button.save, button[type="submit"]'
    );
    await userEvent.click(submit);
    await flush();
    const dlg = document.querySelector("confirm-dialog");
    expect(dlg).toBeTruthy();
    const ok = dlg.shadowRoot.querySelector("button.ok");
    await userEvent.click(ok);
    await flush();
    const updated = store
      .getState()
      .employees.employees.find((e) => String(e.id) === "1");
    expect(updated).toBeTruthy();
    expect(updated.lastName).toBe("L.");
    expect(window.location.pathname).toBe("/employees");
  });

  it("Edit’te kaydet → confirm 'cancel' yapılırsa güncellemez ve sayfada kalır", async () => {
    const { store } = await import("../../src/store/index.js");
    const actions = await import("../../src/store/employees/actions.js");

    store.dispatch(actions.loadEmployees(seed()));
    const before = JSON.parse(
      JSON.stringify(store.getState().employees.employees)
    );

    await nav("/employees/edit/1");

    const upsert = outlet.querySelector("employee-upsert-page");
    const sr = upsert.shadowRoot;

    const ln = sr.querySelector('input[name="lastName"]');
    ln.value = "CHANGED";
    ln.dispatchEvent(new Event("input", { bubbles: true }));

    const submit = sr.querySelector(
      'button[type="submit"].save, button.save, button[type="submit"]'
    );
    await userEvent.click(submit);
    await flush();

    const dlg = document.querySelector("confirm-dialog");
    const cancel = dlg.shadowRoot.querySelector("button.cancel");
    await userEvent.click(cancel);
    await flush();

    const after = store.getState().employees.employees;
    expect(after).toEqual(before);
    expect(window.location.pathname).toBe("/employees/edit/1");
  });
});
