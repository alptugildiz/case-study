import { describe, it, expect } from "vitest";

import {
  selectFilteredEmployees,
  selectPagedEmployees,
  selectTotalCount,
  selectTotalPages,
  selectEmployeeById,
  selectEmailExists,
} from "../src/store/employees/selectors.js";

const baseState = (over = {}) => ({
  employees: {
    employees: [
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
    ],
    query: "",
    page: 1,
    pageSize: 10,
    sortDir: "asc",
    view: "table",
    ...over,
  },
});

describe("employees selectors", () => {
  it("query boşken tüm liste döner", () => {
    const s = baseState();
    const list = selectFilteredEmployees(s);
    expect(list).toHaveLength(3);
  });

  it("query ile isim/soyisim/email/phone/department/position eşleşir", () => {
    const s1 = baseState({ query: "tur" }); // Turing
    expect(selectFilteredEmployees(s1).map((e) => e.id)).toEqual([3]);

    const s2 = baseState({ query: "dev" }); // email domain
    expect(selectFilteredEmployees(s2)).toHaveLength(3);

    const s3 = baseState({ query: "analytics" });
    expect(selectFilteredEmployees(s3).map((e) => e.id)).toEqual([3]);

    const s4 = baseState({ query: "senior" });
    expect(selectFilteredEmployees(s4).map((e) => e.id)).toEqual([1]);
  });

  it("sayfalama doğru çalışır", () => {
    const s = baseState({ page: 2, pageSize: 2 });
    const paged = selectPagedEmployees(s);
    expect(paged).toHaveLength(1); // 3. kayıt
    expect(paged[0].id).toBe(3);
  });

  it("toplam sayım ve sayfa sayısı doğru", () => {
    const s = baseState({ query: "tech", pageSize: 1 });
    expect(selectTotalCount(s)).toBe(2);
    expect(selectTotalPages(s)).toBe(2);
  });

  it("id ile çalışan bulunur / bulunmazsa null", () => {
    const s = baseState();
    expect(selectEmployeeById(s, 2)?.email).toBe("grace@x.dev");
    expect(selectEmployeeById(s, 99)).toBeNull();
  });

  it("email var mı kontrolü (excludeId ile)", () => {
    const s = baseState();
    expect(selectEmailExists(s, "ada@x.dev")).toBe(true);
    expect(selectEmailExists(s, "nope@x.dev")).toBe(false);
    expect(selectEmailExists(s, "ada@x.dev", 1)).toBe(false);
  });
});
