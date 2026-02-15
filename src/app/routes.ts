import { createBrowserRouter } from "react-router";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Messaging from "./pages/Messaging";
import Attendance from "./pages/Attendance";
import Timetable from "./pages/Timetable";
import Clubs from "./pages/Clubs";
import Sports from "./pages/Sports";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Login,
  },
  {
    path: "/dashboard",
    Component: Dashboard,
  },
  {
    path: "/messaging",
    Component: Messaging,
  },
  {
    path: "/attendance",
    Component: Attendance,
  },
  {
    path: "/timetable",
    Component: Timetable,
  },
  {
    path: "/clubs",
    Component: Clubs,
  },
  {
    path: "/sports",
    Component: Sports,
  },
]);
