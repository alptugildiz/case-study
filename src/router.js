import { Router } from "@vaadin/router";

import "./pages/EmployeeListPage.js";
import "./pages/EmployeeUpsertPage.js";

window.addEventListener("load", () => {
  const outlet = document.getElementById("outlet");
  const router = new Router(outlet);

  router.setRoutes([
    { path: "/", redirect: "/employees" },
    { path: "/employees", component: "employee-list-page", title: "Employees" },
    {
      path: "/employees/add",
      component: "employee-upsert-page",
      title: "Add Employee",
    },
    {
      path: "/employees/edit/:id",
      component: "employee-upsert-page",
      title: "Edit Employee",
    },
  ]);

  window.addEventListener("vaadin-router-location-changed", (e) => {
    const route = e.detail.location.route;
    if (route && route.title) {
      document.title = `${route.title}`;
    } else {
      document.title = "Employee App";
    }
  });
});
