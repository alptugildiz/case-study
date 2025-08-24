import { store } from "../store/index.js";
import { loadEmployees } from "../store/employees/actions.js";
import { generateEmployees } from "../utils/fakeEmployees.js";

export function seedIfNeeded(min = 200) {
  const state = store.getState();
  const current = state.employees.employees;
  if (current.length >= min) return;

  const add = generateEmployees(min - current.length);
  store.dispatch(loadEmployees([...current, ...add]));
  console.log(
    `[seed] generated ${add.length} employees (total: ${
      current.length + add.length
    })`
  );
}
