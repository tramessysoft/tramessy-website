import { createBrowserRouter } from "react-router-dom";
import Main from "../Layout/Main/Main";
import Home from "../Pages/Home/Home";
import NotFound from "../NotFound/NotFound";
import Features from "../Pages/Features/Features";
import PackagePricing from "../Pages/PackagePricing/PackagePricing";
import About from "../Pages/About/About";
import ContactUs from "../Pages/ContactUs/ContactUs";
import RefundsPolicy from "../Pages/RefundPolicy/RefundPolicy";
import PrivacyPolicy from "../Pages/PrivacyPolicy/PrivacyPolicy";
import TermsOfService from "../Pages/TermsOfService/TermsOfService";
import Payment from "../Pages/payment/Payment";
import SignIn from "../Pages/Account/SignIn";
import SignUp from "../Pages/Account/SignUp";
import DashboardLayout from "../Pages/Account/DashboardLayout";
import DashboardOverview from "../Pages/Account/DashboardOverview";
import DashboardProfile from "../Pages/Account/DashboardProfile";
import Blog from "../Pages/Blog";
import BlogPost from "../Pages/BlogPost";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Main />,
    errorElement: <NotFound />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/home",
        element: <Home />,
      },
      {
        path: "/features",
        element: <Features />,
      },
      {
        path: "/package-pricing",
        element: <PackagePricing />,
      },
      {
        path: "/about-us",
        element: <About/>
      },
      {
        path: "/contact-us",
        element: <ContactUs/>
      },
      {
        path: "/refund-policy",
        element: <RefundsPolicy/>
      },
      {
        path: "/privacy-policy",
        element: <PrivacyPolicy/>
      },
      {
        path: "/terms-of-service",
        element: <TermsOfService/>
      },
      {
        path: "/payment",
        element: <Payment/>
      },
      {
        path: "/signin",
        element: <SignIn/>
      },
      {
        path: "/signup",
        element: <SignUp/>
      },
      {
        path: "/dashboard",
        element: <DashboardLayout/>,
        children: [
          { index: true, element: <DashboardOverview/> },
          { path: "profile", element: <DashboardProfile/> },
        ],
      },
      {
        path: "/blog",
        element: <Blog/>
      },
      {
        path: "/blog/:slug",
        element: <BlogPost/>
      }
    ],
  },
  // {
  //   path: "/dashboard",
  //   element: <DashboardLayout />,
  //   children: [
  //     {
  //       path: "/dashboard",
  //       element: <DashboardHome />,
  //     },
  //   ],
  // },
]);

export default router;
