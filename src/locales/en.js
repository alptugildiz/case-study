export default {
  brand: { name: "ING" },
  nav: { employees: "Employees", addNew: "Add New", language: "Language" },
  employees: {
    title: "Employee List",
    add: "Add New",
    edit: "Edit",
    delete: "Delete",
    searchPlaceholder: "Search employees...",
    viewModeList: "List",
    viewModeTable: "Table",
    actions: "Actions",
    pagination: { prev: "Prev", next: "Next" }
  },
  form: {
    titleAdd: "Add Employee",
    titleEdit: "Edit Employee",
    firstName: "First Name",
    lastName: "Last Name",
    dateOfEmployment: "Date of Employment",
    dateOfBirth: "Date of Birth",
    phone: "Phone",
    email: "Email",
    department: "Department",
    position: "Position",
    save: "Save",
    cancel: "Cancel",
    placeholders: {
      select: "Please Select"
    },
    validations: {
      required: "This field is required",
      email: "Enter a valid email",
      phone: "Enter a valid phone number",
      unique: "This record already exists",
      minAge18: "You must be at least 18 years old.",
      afterBirth: "Employment date must be after the date of birth.",
      noFuture: "Future dates are not allowed."
    }
  },
  confirm: {
    titleGeneric: "Are you sure?",
    bodyGeneric: "Please confirm your action.",
    proceed: "Proceed",
    cancel: "Cancel",

    deleteTitle: "Delete employee?",
    deleteText: "Selected employee record will be deleted.",
    updateTitle: "Confirm update",
    updateText: "You are about to update this employee.",

    // discard (unsaved changes)
    discardTitle: "Leave this page?",
    discardText: "Your changes will be lost. Are you sure?",
    leave: "Leave",
    stay: "Stay"
  },
  enums: {
    departments: { analytics: "Analytics", tech: "Tech" },
    positions: { junior: "Junior", medior: "Medior", senior: "Senior" }
  }
};
