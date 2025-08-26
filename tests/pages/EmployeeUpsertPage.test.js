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
    id: 1,
    firstName: "Ada",
    lastName: "Lovelace",
    email: "ada@x.dev",
    phone: "+90 555 000 00 01",
    department: "tech",
    position: "senior",
    dateOfBirth: "1990-01-01",
    dateOfEmployment: "2010-01-01",
  },
  {
    id: 2,
    firstName: "Grace",
    lastName: "Hopper",
    email: "grace@x.dev",
    phone: "+90 555 000 00 02",
    department: "tech",
    position: "medior",
    dateOfBirth: "1980-01-01",
    dateOfEmployment: "2000-01-01",
  },
  {
    id: 3,
    firstName: "Alan",
    lastName: "Turing",
    email: "alan@x.dev",
    phone: "+90 555 000 00 03",
    department: "analytics",
    position: "junior",
    dateOfBirth: "1970-01-01",
    dateOfEmployment: "1990-01-01",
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

function setInput(sr, name, value) {
  const el = sr.querySelector(`input[name="${name}"]`);
  if (!el) throw new Error(`input[name="${name}"] not found`);
  el.value = value;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  return el;
}
function setSelect(sr, name, value) {
  const el = sr.querySelector(`select[name="${name}"]`);
  if (!el) throw new Error(`select[name="${name}"] not found`);
  el.value = value;
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return el;
}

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
  ]);
});

describe("<employee-upsert-page> (Add mode)", () => {
  it("geçerli submit → store'a yeni çalışan eklenir ve /employees'e gider", async () => {
    const { store } = await import("../../src/store/index.js");
    const actions = await import("../../src/store/employees/actions.js");

    store.dispatch(actions.loadEmployees(seed()));

    await nav("/employees/add");

    const upsert = outlet.querySelector("employee-upsert-page");
    expect(upsert).toBeTruthy();
    const sr = upsert.shadowRoot;

    setInput(sr, "firstName", "Katherine");
    setInput(sr, "lastName", "Johnson");
    setInput(sr, "phone", "5551234567");
    setInput(sr, "email", "katherine@x.dev");
    setInput(sr, "dateOfBirth", "1990-01-01");
    setInput(sr, "dateOfEmployment", "2015-06-01");
    setSelect(sr, "department", "tech");
    setSelect(sr, "position", "senior");

    const before = store.getState().employees.employees.length;

    const submit =
      sr.querySelector('button[type="submit"].save') ||
      sr.querySelector("button.save") ||
      sr.querySelector('button[type="submit"]');
    expect(submit).toBeTruthy();

    await userEvent.click(submit);
    await flush();

    const after = store.getState().employees.employees.length;
    expect(after).toBe(before + 1);

    const last = store.getState().employees.employees.at(-1);
    expect(last.email).toBe("katherine@x.dev");
    expect(window.location.pathname).toBe("/employees");
  });

  it("duplicate email ile submit → ekleme yapılmaz ve sayfada kalır", async () => {
    const { store } = await import("../../src/store/index.js");
    const actions = await import("../../src/store/employees/actions.js");

    store.dispatch(actions.loadEmployees(seed()));

    await nav("/employees/add");

    const upsert = outlet.querySelector("employee-upsert-page");
    const sr = upsert.shadowRoot;

    setInput(sr, "firstName", "Someone");
    setInput(sr, "lastName", "Else");
    setInput(sr, "phone", "5550000000");
    setInput(sr, "email", "ada@x.dev");
    setInput(sr, "dateOfBirth", "1990-01-01");
    setInput(sr, "dateOfEmployment", "2015-06-01");
    setSelect(sr, "department", "tech");
    setSelect(sr, "position", "senior");

    const before = store.getState().employees.employees.length;

    const submit =
      sr.querySelector('button[type="submit"].save') ||
      sr.querySelector("button.save") ||
      sr.querySelector('button[type="submit"]');

    await userEvent.click(submit);
    await flush();

    const after = store.getState().employees.employees.length;
    expect(after).toBe(before);
    expect(window.location.pathname).toBe("/employees/add");
    const err = sr.querySelector("#em-err, .error");
    const errText = (err?.textContent || "").toLowerCase();
    expect(errText.length).toBeGreaterThan(0);
    expect(errText).toMatch(/unique|benzersiz|email|exist/);
  });
});
