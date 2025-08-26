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
  if (!customElements.get("employee-list-page")) {
    await import("../../src/pages/EmployeeListPage.js");
  }
  if (!customElements.get("employee-upsert-page")) {
    await import("../../src/pages/EmployeeUpsertPage.js");
  }
  await customElements.whenDefined("employee-list-page");
  await customElements.whenDefined("employee-upsert-page");
};

let outlet, router;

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

describe("<employee-upsert-page> extras", () => {
  it("dirty iken beforeunload engeller; leave ile ayrılınca yeni sayfada engellemez", async () => {
    await nav("/employees/add");
    let upsert = outlet.querySelector("employee-upsert-page");
    const sr = upsert.shadowRoot;

    const fn = sr.querySelector('input[name="firstName"]');
    fn.value = "X";
    fn.dispatchEvent(new Event("input", { bubbles: true }));

    const e1 = new Event("beforeunload", { bubbles: false, cancelable: true });
    const preventedSpy = vi.spyOn(e1, "preventDefault");
    window.dispatchEvent(e1);

    expect(preventedSpy).toHaveBeenCalledOnce();
    expect(e1.defaultPrevented).toBe(true);
    const cancelBtn = sr.querySelector("button.cancel");
    await userEvent.click(cancelBtn);
    await flush();
    const dlg = document.querySelector("confirm-dialog");
    const ok = dlg.shadowRoot.querySelector("button.ok");
    await userEvent.click(ok);
    await flush();
    expect(window.location.pathname).toBe("/employees");

    await nav("/employees/add");
    upsert = outlet.querySelector("employee-upsert-page");
    const e2 = new Event("beforeunload", { bubbles: false, cancelable: true });
    const preventedSpy2 = vi.spyOn(e2, "preventDefault");
    window.dispatchEvent(e2);

    expect(preventedSpy2).not.toHaveBeenCalled();
    expect(e2.defaultPrevented).toBe(false);
  });

  it("telefon inputu yazarken +90 5xx xxx xx xx biçimine formatlanır", async () => {
    await nav("/employees/add");
    const upsert = outlet.querySelector("employee-upsert-page");
    const sr = upsert.shadowRoot;

    const ph = sr.querySelector('input[name="phone"]');
    ph.value = "905551234567";
    ph.dispatchEvent(new Event("input", { bubbles: true }));
    expect(ph.value).toBe("+90 555 123 45 67");
  });
});
