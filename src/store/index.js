import { createStore, combineReducers } from 'redux';
import { employeesReducer } from './employees/reducer.js';

const STORAGE_KEY = 'employees';

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

const rootReducer = combineReducers({
  employees: employeesReducer
});

// sadece employees dizisini persist edelim (UI state anlık kalsın)
const preloaded = loadFromStorage();
const preloadedState = preloaded ? { employees: { ...employeesReducer(undefined, {type:'@@INIT'}), employees: preloaded } } : undefined;

export const store = createStore(
  rootReducer,
  preloadedState,
  window.__REDUX_DEVTOOLS_EXTENSION__ && window.__REDUX_DEVTOOLS_EXTENSION__()
);

store.subscribe(() => {
  const state = store.getState();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.employees.employees));
  } catch {}
});
