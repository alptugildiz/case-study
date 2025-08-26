import { describe, it, expect, beforeEach } from "vitest";

const ensure = async () => {
  if (!customElements.get("employee-list-view")) {
    await import("../../src/components/views/EmployeeListView.js");
  }
  await customElements.whenDefined("employee-list-view");
};
const flush = async () => {
  await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
};
const seed = () => ([
  { id: "1", firstName: "Ada", lastName: "Lovelace", email: "ada@x.dev", phone: "+90 555 000 00 01", department: "tech", position: "senior", dateOfBirth: "1990-01-01", dateOfEmployment: "2015-06-01" },
  { id: "2", firstName: "Grace", lastName: "Hopper", email: "grace@x.dev", phone: "+90 555 000 00 02", department: "tech", position: "medior", dateOfBirth: "1980-01-01", dateOfEmployment: "2005-06-01" },
]);

beforeEach(async () => {
  document.body.innerHTML = "";
  await ensure();
});

describe("<employee-list-view>", () => {
  it("items render edilir ve items değişince ekran güncellenir", async () => {
    const el = document.createElement("employee-list-view");
    document.body.appendChild(el);
    el.items = seed();
    await el.updateComplete;
    await flush();

    const txt1 = (el.shadowRoot?.textContent || "").toLowerCase();
    expect(txt1).toMatch(/ada/);
    expect(txt1).toMatch(/grace/);

    el.items = [seed()[1]];
    await el.updateComplete;
    await flush();

    const txt2 = (el.shadowRoot?.textContent || "").toLowerCase();
    expect(txt2).toMatch(/grace/);
    expect(txt2).not.toMatch(/ada/);
  });

  it("edit ve delete event'leri id ile yayınlanır", async () => {
    const el = document.createElement("employee-list-view");
    document.body.appendChild(el);
    el.items = seed();
    await el.updateComplete;
    await flush();

    const card = el.shadowRoot.querySelector(".card");
    const editBtn = card.querySelector(".btn-edit");
    const delBtn = card.querySelector(".btn-danger");

    const editP = new Promise((res) => {
      el.addEventListener("edit", (e) => res(e.detail?.id));
    });
    editBtn.click();
    const editId = await editP;
    expect(String(editId)).toBe("1");

    const delP = new Promise((res) => {
      el.addEventListener("delete", (e) => res(e.detail?.id));
    });
    delBtn.click();
    const delId = await delP;
    expect(String(delId)).toBe("1");
  });
});
