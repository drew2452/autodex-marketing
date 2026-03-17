import { createBrowserRouter } from "react-router";
import { LandingPage } from "./components/landing/LandingPage";
import { ContactPage } from "./components/landing/ContactPage";
import { ShowcaseManager } from "./components/admin/ShowcaseManager";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: LandingPage,
  },
  {
    path: "/contact",
    Component: ContactPage,
  },
  {
    path: "/admin/showcase",
    Component: ShowcaseManager,
  },
]);
