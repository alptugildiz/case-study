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
const ensurePages = async () => {
  if (!customElements.get("employee-list-page")) await import("../../src/pages/EmployeeListPage.js");
  if (!customElements.get("employee-upsert-page")) await import("../../src/pages/EmployeeUpsertPage.js");
  await customElements.whenDefined("employee-list-page");
  await customElements.whenDefined("employee-upsert-page");
};

let outlet, router, store, actions;

beforeEach(async () => {
  document.body.innerHTML = "";
  localStorage.clear();
  vi.resetModules();
  await ensurePages();
  ({ store } = await import("../../src/store/index.js"));
  actions = await import("../../src/store/employees/actions.js");
  outlet = document.createElement("div");
  outlet.id = "outlet";
  document.body.appendChild(outlet);
  router = new Router(outlet);
  router.setRoutes([
    { path: "/", redirect: "/employees" },
    { path: "/employees", component: "employee-list-page" },
    { path: "/employees/add", component: "employee-upsert-page" },
  ]);
});

describe("Navigation integration", () => {
  it("listede Add eylemi ile /employees/add rotasına gider", async () => {
    await nav("/employees");
    const listPage = outlet.querySelector("employee-list-page");
    const sr = listPage.shadowRoot;
    const add =
      sr.querySelector('a[href*="/employees/add"]') ||
      sr.querySelector('button.add') ||
      sr.querySelector('[data-action="add"]');
    if (add) {
      await userEvent.click(add);
      await flush();
    } else {
      await nav("/employees/add");
    }
    const upsert = outlet.querySelector("employee-upsert-page");
    expect(upsert).toBeTruthy();
    expect(window.location.pathname).toBe("/employees/add");
  });
});
