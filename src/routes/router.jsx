/* eslint-disable react-refresh/only-export-components -- This module exports the route object, not a React component. */
// import { lazy, Suspense } from "react";
// import { createBrowserRouter, Outlet } from "react-router-dom";

// const Header = lazy(() => import("../components/Header/Header"));
// const Home = lazy(() => import("../pages/Home"));
// const ProductDetail = lazy(() => import("../components/ProductDetail/ProductDetail"));
// const CartPage = lazy(() => import("../pages/CartPage"));
// const Checkout = lazy(() => import("../components/Checkout/Checkout"));
// // route-level lazy imports keep non-home screens out of the initial bundle
// const NotFound = lazy(() => import("../components/NotFound/NotFound"));

// function AppLayout() {
//     return (
//         <>
//             <Suspense fallback={<div className="page-loader">Loading ShoppyGlobe...</div>}>
//                 <Header />
//             </Suspense>
//             <main className="container">
//                 <Suspense fallback={<div className="page-loader">Loading page...</div>}>
//                     <Outlet />
//                 </Suspense>
//             </main>
//             <footer>© {new Date().getFullYear()} ShoppyGlobe</footer>
//         </>
//     )
// }

// export const router = createBrowserRouter([
//     {
//         path: '/',
//         element: <AppLayout />,
//         children: [
//             { 
//                 index: true,
//                 element: <Home />
//             },
//             {
//                 path: "products/:productId",
//                 element: <ProductDetail />
//             },
//             {
//                 path: "cart",
//                 element: <CartPage />
//             },
//             {
//                 path: "checkout",
//                 element: <Checkout /> 
//             },
//             {
//                 path: "*",
//                 element: <NotFound />
//             }
//         ]
//     }
// ]);



import { lazy, Suspense } from "react";
import {
    createBrowserRouter,
    Outlet,
    Navigate
} from "react-router-dom";

// Page and component imports
const Header = lazy(() => import("../components/Header/Header"));
const Home = lazy(() => import("../pages/Home"));
const Login = lazy(() => import("../pages/Login"));
const ProductDetail = lazy(() => import("../components/ProductDetail/ProductDetail"));
const CartPage = lazy(() => import("../pages/CartPage"));
const Checkout = lazy(() => import("../components/Checkout/Checkout"));
const AutocaptureLab = lazy(() => import("../pages/AutocaptureLab"));
const NotFound = lazy(() => import("../components/NotFound/NotFound"));

// Check whether the user is logged in
function ProtectedRoute({ children }) {
    const isLoggedIn =
        localStorage.getItem("shoppyglobe_logged_in") === "true";

    return isLoggedIn
        ? children
        : <Navigate to="/login" replace />;
}

// Application layout after login
function AppLayout() {
    return (
        <>
            <Suspense fallback={<div className="page-loader">Loading ShoppyGlobe...</div>}>
                <Header />
            </Suspense>

            <main className="container">
                <Suspense fallback={<div className="page-loader">Loading page...</div>}>
                    <Outlet />
                </Suspense>
            </main>

            <footer>
                © {new Date().getFullYear()} ShoppyGlobe
            </footer>
        </>
    );
}

// Application routes
export const router = createBrowserRouter([

    // Login page - accessible before login
    {
        path: "/login",
        element: (
            <>
                <Suspense fallback={<div className="page-loader">Loading ShoppyGlobe...</div>}>
                    <Header />
                </Suspense>
                <main className="container">
                    <Suspense fallback={<div className="page-loader">Loading Login...</div>}>
                        <Login />
                    </Suspense>
                </main>
            </>
        )
    },

    // Protected shopping pages
    {
        path: "/",
        element: (
            <ProtectedRoute>
                <AppLayout />
            </ProtectedRoute>
        ),
        children: [
            {
                index: true,
                element: <Home />
            },
            {
                path: "products/:productId",
                element: <ProductDetail />
            },
            {
                path: "cart",
                element: <CartPage />
            },
            {
                path: "checkout",
                element: <Checkout />
            },
            {
                path: "autocapture-lab",
                element: <AutocaptureLab />
            }
        ]
    },

    // Page not found
    {
        path: "*",
        element: (
            <Suspense fallback={<div>Loading...</div>}>
                <NotFound />
            </Suspense>
        )
    }

]);
