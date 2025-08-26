import { describe, it, expect, beforeEach } from "vitest";
import { getByText, within } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";

import "../../src/components/ConfirmDialog.js";

const mount = () => {
  const el = document.createElement("confirm-dialog");
  document.body.appendChild(el);
  return el;
};

const openAndGet = async (el) => {
  el.open = true;
  await el.updateComplete;
  const sr = el.shadowRoot;
  const ui = {
    sheet: sr.querySelector(".sheet"),
    title: sr.querySelector(".title"),
    body: sr.querySelector(".body"),
    ok: sr.querySelector("button.ok"),
    cancel: sr.querySelector("button.cancel"),
  };
  return { sr, ui };
};

beforeEach(() => {
  document.body.innerHTML = "";
});

describe("confirm-dialog", () => {
  it("varsayılan (delete) varyant başlık ve metni gösterir", async () => {
    const el = mount();
    const { ui } = await openAndGet(el);

    expect(ui.title.textContent.trim()).toBe("Delete employee?");
    expect(ui.body.textContent.trim()).toBe("Selected employee record will be deleted.");
  });

  it("proceed/cancel butonları close event'i doğru detail ile yollar", async () => {
    const el = mount();
    const { ui } = await openAndGet(el);

    const events = [];
    el.addEventListener("close", (e) => events.push(e.detail));

    await userEvent.click(ui.ok);
    await el.updateComplete;
    expect(events.at(-1)).toBe(true);
    expect(el.open).toBe(false);

    el.open = true;
    await el.updateComplete;
    await userEvent.click(ui.cancel);
    expect(events.at(-1)).toBe(false);
    expect(el.open).toBe(false);
  });

  it("arka plan tıklanınca cancel (false) ile kapanır", async () => {
    const el = mount();
    const { sr } = await openAndGet(el);

    const events = [];
    el.addEventListener("close", (e) => events.push(e.detail));

    await userEvent.click(el);
    expect(events.at(-1)).toBe(false);
    expect(el.open).toBe(false);

    el.open = true;
    await el.updateComplete;
    const sheet = sr.querySelector(".sheet");
    await userEvent.click(sheet);
    expect(el.open).toBe(true);
  });

  it("Escape tuşu ile cancel (false) göndererek kapanır", async () => {
    const el = mount();
    await openAndGet(el);

    const events = [];
    el.addEventListener("close", (e) => events.push(e.detail));

    await userEvent.keyboard("{Escape}");
    expect(events.at(-1)).toBe(false);
    expect(el.open).toBe(false);
  });

  it("variant/title/message override edildiğinde etiketleri günceller", async () => {
    const el = mount();
    el.variant = "update";
    await el.updateComplete;

    const { ui } = await openAndGet(el);
    expect(ui.title.textContent.trim()).toBe("Confirm update");
    expect(ui.body.textContent.trim()).toBe("You are about to update this employee.");

    el.open = true;
    el.title = "Custom Title";
    el.message = "Custom Body";
    await el.updateComplete;

    expect(ui.title.textContent.trim()).toBe("Custom Title");
    expect(ui.body.textContent.trim()).toBe("Custom Body");
  });
});
