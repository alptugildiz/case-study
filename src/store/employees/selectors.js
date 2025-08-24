import { createSelector } from "reselect";

export const selectEmployeesState = (root) => root.employees;

export const selectAllEmployees = (root) =>
  selectEmployeesState(root).employees;
export const selectQuery = (root) => selectEmployeesState(root).query;
export const selectPage = (root) => selectEmployeesState(root).page;
export const selectPageSize = (root) => selectEmployeesState(root).pageSize;
export const selectSortDir = (root) => selectEmployeesState(root).sortDir;
export const selectView = (root) => selectEmployeesState(root).view;

const normalize = (s) => (s ?? "").toString().toLowerCase().trim();

export const selectFilteredEmployees = createSelector(
  [selectAllEmployees, selectQuery],
  (employees, q) => {
    const nq = normalize(q);
    if (!nq) return employees;

    return employees.filter((e) => {
      const hay = [
        e.firstName,
        e.lastName,
        e.email,
        e.phone,
        e.department,
        e.position,
      ]
        .map(normalize)
        .join(" ");
      return hay.includes(nq);
    });
  }
);

export const selectPagedEmployees = createSelector(
  [selectFilteredEmployees, selectPage, selectPageSize],
  (rows, page, size) => {
    const start = (page - 1) * size;
    return rows.slice(start, start + size);
  }
);

export const selectTotalCount = createSelector(
  [selectFilteredEmployees],
  (rows) => rows.length
);

export const selectTotalPages = createSelector(
  [selectTotalCount, selectPageSize],
  (count, size) => Math.max(1, Math.ceil(count / size))
);

export const selectEmployeeById = (root, id) =>
  selectAllEmployees(root).find((e) => e.id === id) || null;

export const selectEmailExists = (root, email, excludeId = null) => {
  if (!email) return false;
  const norm = email.toLowerCase().trim();
  return selectAllEmployees(root).some(
    (e) => e.email?.toLowerCase() === norm && e.id !== excludeId
  );
};