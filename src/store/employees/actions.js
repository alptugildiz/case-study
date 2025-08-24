import {
  ADD_EMPLOYEE, UPDATE_EMPLOYEE, DELETE_EMPLOYEE, LOAD_EMPLOYEES,
  SET_QUERY, SET_PAGE, SET_PAGE_SIZE, SET_VIEW,
} from './types.js';

// CRUD
export const addEmployee    = (emp) => ({ type: ADD_EMPLOYEE, payload: emp });
export const updateEmployee = (emp) => ({ type: UPDATE_EMPLOYEE, payload: emp });
export const deleteEmployee = (id)  => ({ type: DELETE_EMPLOYEE, payload: id });
export const loadEmployees  = (list)=> ({ type: LOAD_EMPLOYEES, payload: list });

// UI
export const setQuery     = (q)            => ({ type: SET_QUERY, payload: q });
export const setPage      = (page)         => ({ type: SET_PAGE, payload: page });
export const setPageSize  = (size)         => ({ type: SET_PAGE_SIZE, payload: size });
export const setView      = (view)         => ({ type: SET_VIEW, payload: view });