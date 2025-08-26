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
const addDays = (ymd, delta) => {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  const y2 = dt.getFullYear();
  const m2 = String(dt.getMonth() + 1).padStart(2, "0");
  const d2 = String(dt.getDate()).padStart(2, "0");
  return `${y2}-${m2}-${d2}`;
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

describe("<employee-upsert-page> validations & cancel", () => {
  it("boş submit → tüm required alanlar için hata mesajları görünür", async () => {
    await nav("/employees/add");
    const upsert = outlet.querySelector("employee-upsert-page");
    const sr = upsert.shadowRoot;

    const submit =
      sr.querySelector('button[type="submit"].save') ||
      sr.querySelector("button.save") ||
      sr.querySelector('button[type="submit"]');

    await userEvent.click(submit);
    await flush();

    expect(sr.querySelector("#fn-err")).toBeTruthy();
    expect(sr.querySelector("#ln-err")).toBeTruthy();
    expect(sr.querySelector("#doe-err")).toBeTruthy();
    expect(sr.querySelector("#dob-err")).toBeTruthy();
    expect(sr.querySelector("#ph-err")).toBeTruthy();
    expect(sr.querySelector("#em-err")).toBeTruthy();
    expect(sr.querySelector("#dep-err")).toBeTruthy();
    expect(sr.querySelector("#pos-err")).toBeTruthy();
  });

  it("telefon formatı ve tarih kuralları ihlallerinde uygun hatalar çıkar", async () => {
    await nav("/employees/add");
    const upsert = outlet.querySelector("employee-upsert-page");
    const sr = upsert.shadowRoot;
    sr.querySelector('input[name="firstName"]').value = "Test";
    sr.querySelector('input[name="firstName"]').dispatchEvent(
      new Event("input", { bubbles: true })
    );
    sr.querySelector('input[name="lastName"]').value = "User";
    sr.querySelector('input[name="lastName"]').dispatchEvent(
      new Event("input", { bubbles: true })
    );
    sr.querySelector('input[name="email"]').value = "valid@x.dev";
    sr.querySelector('input[name="email"]').dispatchEvent(
      new Event("input", { bubbles: true })
    );

    sr.querySelector('input[name="phone"]').value = "555123"; // kısa
    sr.querySelector('input[name="phone"]').dispatchEvent(
      new Event("input", { bubbles: true })
    );

    const dep = sr.querySelector('select[name="department"]');
    dep.value = "tech";
    dep.dispatchEvent(new Event("change", { bubbles: true }));
    const pos = sr.querySelector('select[name="position"]');
    pos.value = "senior";
    pos.dispatchEvent(new Event("change", { bubbles: true }));

    const tooYoungDob = addDays(upsert._dobMax, 1);
    sr.querySelector('input[name="dateOfBirth"]').value = tooYoungDob;
    sr.querySelector('input[name="dateOfBirth"]').dispatchEvent(
      new Event("input", { bubbles: true })
    );

    const beforeBirth = addDays(tooYoungDob, -1);
    sr.querySelector('input[name="dateOfEmployment"]').value = beforeBirth;
    sr.querySelector('input[name="dateOfEmployment"]').dispatchEvent(
      new Event("input", { bubbles: true })
    );

    const submit =
      sr.querySelector('button[type="submit"].save') ||
      sr.querySelector("button.save") ||
      sr.querySelector('button[type="submit"]');
    await userEvent.click(submit);
    await flush();

    const phErr = sr.querySelector("#ph-err");
    expect(phErr).toBeTruthy();
    expect((phErr.textContent || "").toLowerCase()).toMatch(/phone|tel|format/);

    const dobErr = sr.querySelector("#dob-err");
    expect(dobErr).toBeTruthy();
    expect((dobErr.textContent || "").toLowerCase()).toMatch(/18|age|min/);

    const doeErr = sr.querySelector("#doe-err");
    expect(doeErr).toBeTruthy();
    expect((doeErr.textContent || "").toLowerCase()).toMatch(
      /after|sonra|birth/
    );
  });

  it("Cancel butonu → confirm dialoğu açılır; Stay ile sayfada kalır, Leave ile listeye döner", async () => {
    await nav("/employees/add");
    const upsert = outlet.querySelector("employee-upsert-page");
    const sr = upsert.shadowRoot;

    sr.querySelector('input[name="firstName"]').value = "X";
    sr.querySelector('input[name="firstName"]').dispatchEvent(
      new Event("input", { bubbles: true })
    );

    const cancelBtn = sr.querySelector("button.cancel");
    expect(cancelBtn).toBeTruthy();

    await userEvent.click(cancelBtn);
    await flush();
    let dlg = document.querySelector("confirm-dialog");
    expect(dlg).toBeTruthy();
    let stay = dlg.shadowRoot.querySelector("button.cancel");
    await userEvent.click(stay);
    await flush();
    expect(window.location.pathname).toBe("/employees/add");

    await userEvent.click(cancelBtn);
    await flush();
    dlg = document.querySelector("confirm-dialog");
    const leave = dlg.shadowRoot.querySelector("button.ok");
    await userEvent.click(leave);
    await flush();
    expect(window.location.pathname).toBe("/employees");
  });
});
