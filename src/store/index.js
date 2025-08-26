import { legacy_createStore as createStore, combineReducers } from 'redux';
import { employeesReducer } from './employees/reducer.js';

const STORAGE_KEY = 'employees';

function loadEmployeesFromStorage() {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const rootReducer = combineReducers({
  employees: employeesReducer,
});

const initialRootState = rootReducer(undefined, { type: '@@INIT' });

const preloadedEmployees = loadEmployeesFromStorage();

const preloadedState = preloadedEmployees
  ? {
      ...initialRootState,
      employees: {
        ...initialRootState.employees,
        employees: preloadedEmployees,
      },
    }
  : initialRootState;

const devtools =
  typeof window !== 'undefined' && window.__REDUX_DEVTOOLS_EXTENSION__
    ? window.__REDUX_DEVTOOLS_EXTENSION__()
    : undefined;

export const store = createStore(rootReducer, preloadedState, devtools);

store.subscribe(() => {
  try {
    if (typeof localStorage === 'undefined') return;
    const state = store.getState();
    const list = state?.employees?.employees ?? [];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
});

export { rootReducer };
export default store;
