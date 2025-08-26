import { describe, it, expect } from "vitest";

import { employeesReducer } from "../src/store/employees/reducer.js";
import * as actions from "../src/store/employees/actions.js";

const init = () => employeesReducer(undefined, { type: "@@INIT" });

const EMP_A = {
  id: 1,
  firstName: "Ada",
  lastName: "Lovelace",
  email: "ada@x.dev",
  phone: "555-0001",
  department: "tech",
  position: "senior",
};
const EMP_G = {
  id: 2,
  firstName: "Grace",
  lastName: "Hopper",
  email: "grace@x.dev",
  phone: "555-0002",
  department: "tech",
  position: "medior",
};
const EMP_T = {
  id: 3,
  firstName: "Alan",
  lastName: "Turing",
  email: "alan@x.dev",
  phone: "555-0003",
  department: "analytics",
  position: "junior",
};

describe("employeesReducer", () => {
  it("başlangıç state'i döndürür (shape doğrulama)", () => {
    const s = init();
    expect(s).toBeTypeOf("object");
    expect(s).toHaveProperty("employees");
    expect(Array.isArray(s.employees)).toBe(true);
    expect(s).toHaveProperty("query");
    expect(s).toHaveProperty("page");
    expect(s).toHaveProperty("pageSize");
    expect(s).toHaveProperty("view");
  });

  it("loadEmployees ile liste yüklenir (overwrite)", () => {
    let s = init();
    expect(s.employees.length).toBe(0);

    s = employeesReducer(s, actions.loadEmployees([EMP_A, EMP_G]));
    expect(s.employees.length).toBe(2);
    expect(s.employees[0].email).toBe("ada@x.dev");

    s = employeesReducer(s, actions.loadEmployees([EMP_T]));
    expect(s.employees.length).toBe(1);
    expect(s.employees[0].id).toBe(3);
  });

  it("addEmployee yeni kaydı ekler", () => {
    let s = employeesReducer(init(), actions.loadEmployees([EMP_A]));
    s = employeesReducer(s, actions.addEmployee(EMP_G));
    expect(s.employees.map((e) => e.id)).toEqual([1, 2]);
  });

  it("updateEmployee var olan id'yi günceller", () => {
    let s = employeesReducer(init(), actions.loadEmployees([EMP_A]));
    s = employeesReducer(
      s,
      actions.updateEmployee({ ...EMP_A, phone: "555-9999", position: "lead" })
    );
    expect(s.employees[0].phone).toBe("555-9999");
    expect(s.employees[0].position).toBe("lead");
  });

  it("deleteEmployee id'ye göre siler", () => {
    let s = employeesReducer(init(), actions.loadEmployees([EMP_A, EMP_G, EMP_T]));
    s = employeesReducer(s, actions.deleteEmployee(2));
    expect(s.employees.map((e) => e.id)).toEqual([1, 3]);
  });

  it("setQuery, setPage, setPageSize, setView alanlarını günceller", () => {
    let s = init();

    s = employeesReducer(s, actions.setQuery("ada"));
    expect(s.query).toBe("ada");

    s = employeesReducer(s, actions.setPage(3));
    expect(s.page).toBe(3);

    s = employeesReducer(s, actions.setPageSize(25));
    expect(s.pageSize).toBe(25);

    s = employeesReducer(s, actions.setView("list"));
    expect(s.view).toBe("list");
  });

  it("olmayan id'yi update/delete etmez (state değişmeden kalır)", () => {
    let s = employeesReducer(init(), actions.loadEmployees([EMP_A]));
    const before = s;

    s = employeesReducer(s, actions.updateEmployee({ ...EMP_T }));
    expect(s).toEqual(before); 

    s = employeesReducer(s, actions.deleteEmployee(999));
    expect(s).toEqual(before); 
  });
});
