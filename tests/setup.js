import "@testing-library/jest-dom";

import { vi } from "vitest";

if (!window.scrollTo) window.scrollTo = vi.fn();

beforeEach(() => {
  localStorage.clear();
});
