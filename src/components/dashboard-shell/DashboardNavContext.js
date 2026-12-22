import { createContext, useContext } from "react";

export const DashboardNavContext = createContext({
  firstTabId: "",
  goHome: () => {},
  navigateTab: () => {},
});

export function useDashboardNav() {
  return useContext(DashboardNavContext);
}
