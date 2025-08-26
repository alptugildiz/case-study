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
  (list, query) => {
    const q = normalize(query);
    if (!q) return list;
    return list.filter((e) => {
      const f = (v) => normalize(v).includes(q);
      return (
        f(e.firstName) ||
        f(e.lastName) ||
        f(e.email) ||
        f(e.phone) ||
        f(e.department) ||
        f(e.position)
      );
    });
  }
);

// --- SIRALAMA (önce bunu tanımlıyoruz) ---
export const selectSortedEmployees = createSelector(
  [selectFilteredEmployees, selectSortDir],
  (list, dir) => {
    const asc = dir !== "desc";
    return [...list].sort((a, b) => {
      const ln = normalize(a.lastName).localeCompare(normalize(b.lastName));
      if (ln !== 0) return asc ? ln : -ln;
      const fn = normalize(a.firstName).localeCompare(normalize(b.firstName));
      return asc ? fn : -fn;
    });
  }
);

export const selectPagedEmployees = createSelector(
  [selectSortedEmployees, selectPage, selectPageSize],
  (list, page, size) => {
    const totalPages = Math.max(1, Math.ceil((list.length || 0) / (size || 1)));
    const p = Math.min(Math.max(1, page || 1), totalPages);
    const start = (p - 1) * (size || 1);
    return list.slice(start, start + (size || 1));
  }
);

export const selectTotalCount = createSelector(
  [selectFilteredEmployees],
  (list) => list.length
);

export const selectTotalPages = createSelector(
  [selectTotalCount, selectPageSize],
  (count, size) => Math.max(1, Math.ceil((count || 0) / (size || 1)))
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
