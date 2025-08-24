import {
  ADD_EMPLOYEE,
  UPDATE_EMPLOYEE,
  DELETE_EMPLOYEE,
  LOAD_EMPLOYEES,
  SET_QUERY,
  SET_PAGE,
  SET_PAGE_SIZE,
  SET_VIEW,
} from "./types.js";

const initialState = {
  employees: [],
  query: "",
  page: 1,
  pageSize: 10,
  view: "table",
};

export function employeesReducer(state = initialState, action) {
  switch (action.type) {
    // CRUD
    case ADD_EMPLOYEE:
      return { ...state, employees: [...state.employees, action.payload] };

    case UPDATE_EMPLOYEE:
      return {
        ...state,
        employees: state.employees.map((e) =>
          e.id === action.payload.id ? { ...e, ...action.payload } : e
        ),
      };

    case DELETE_EMPLOYEE:
      return {
        ...state,
        employees: state.employees.filter((e) => e.id !== action.payload),
      };

    case LOAD_EMPLOYEES:
      return { ...state, employees: action.payload };

    // UI
    case SET_QUERY:
      return { ...state, query: action.payload, page: 1 };
    case SET_PAGE:
      return { ...state, page: action.payload };
    case SET_PAGE_SIZE:
      return { ...state, pageSize: action.payload, page: 1 };
    case SET_VIEW:
      return { ...state, view: action.payload };

    default:
      return state;
  }
}
