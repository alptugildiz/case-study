import { describe, it, expect, beforeEach, vi } from "vitest";
import { Router } from "@vaadin/router";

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

describe("App Router", () => {
  it("'/employees' rotasında <employee-list-page> mount eder", async () => {
    await nav("/employees");

    const listPage = outlet.querySelector("employee-list-page");
    expect(listPage).toBeTruthy();
  });

  it("'/employees/add' rotasında <employee-upsert-page> mount eder ve geri dönüş çalışır", async () => {
    await nav("/employees/add");

    const upsertPage = outlet.querySelector("employee-upsert-page");
    expect(upsertPage).toBeTruthy();

    await nav("/employees");

    const listPage = outlet.querySelector("employee-list-page");
    expect(listPage).toBeTruthy();
  });
});
