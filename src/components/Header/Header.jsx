// import { Link } from "react-router-dom";
// import { useDispatch, useSelector } from "react-redux";
// import { selectCartCount } from "../../redux/cartSlice";
// import { selectSearchQuery, setSearchQuery } from "../../redux/searchSlice";
// import "./Header.css";

// function Header() {
//     const dispatch = useDispatch();
//     const query = useSelector(selectSearchQuery);
//     const cartCount = useSelector(selectCartCount);

//     const handleSearch = (event) => {
//         const value = event.target.value;
//         dispatch(setSearchQuery(value));
//     }

//     return (
//         <header className="site-header">
//             <Link className="brand" to="/">ShoppyGlobe</Link>

//             <nav aria-label="Main navigation" data-testid="main-navigation">
//                 <Link to="/">Home</Link>
//                 <Link to="/cart" className="cart-link">Cart 
//                     <span>{cartCount}</span>    
//                 </Link>
//             </nav>

//             <label className="search-box">
//                 <span className="sr-only">Search products</span>
//                 <input value={query} onChange={handleSearch} placeholder="Search products..." />
//             </label>
//         </header>
//     )
// }

// export default Header;



import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectCartCount } from "../../redux/cartSlice";
import { selectSearchQuery, setSearchQuery } from "../../redux/searchSlice";
import { resetAmplitudeUser, trackEvent, logAmplitudeIdentity } from "../../analytics/amplitude";
import "./Header.css";

function Header() {
    const dispatch = useDispatch();
    const query = useSelector(selectSearchQuery);
    const cartCount = useSelector(selectCartCount);
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [isLoggedIn, setIsLoggedIn] = useState(
        () => localStorage.getItem("shoppyglobe_logged_in") === "true"
    );
    const [signedInUser, setSignedInUser] = useState(
        () => localStorage.getItem("shoppyglobe_user_name") || ""
    );
    const hideSearch = pathname === "/login" || pathname === "/autocapture-lab";

    const handleSearch = (event) => {
        const value = event.target.value;
        dispatch(setSearchQuery(value));
    }

    const handleLogout = () => {
        const userName = localStorage.getItem("shoppyglobe_user_name") || "Unknown demo user";
        logAmplitudeIdentity("Logout started", userName);
        trackEvent("Logout", { user_name: userName });
        resetAmplitudeUser();

        localStorage.removeItem("shoppyglobe_logged_in");
        localStorage.removeItem("shoppyglobe_user_name");
        localStorage.removeItem("shoppyglobe_user_id");
        setIsLoggedIn(false);
        setSignedInUser("");

        console.info(`[Authentication] ${userName} logged out; app authentication state cleared.`);
        navigate("/login", { replace: true });
    };

    return (
        <header className={`site-header${hideSearch ? " site-header--compact" : ""}`}>

            <Link className="brand" to="/">
                ShoppyGlobe
            </Link>

            <nav aria-label="Main navigation" data-testid="main-navigation">

                <NavLink to="/" end className={({ isActive }) => isActive ? "nav-current" : undefined}>Home</NavLink>

                <NavLink to="/login" className={({ isActive }) => isActive ? "nav-current" : undefined}>Login</NavLink>

                <NavLink to="/autocapture-lab" className={({ isActive }) => isActive ? "nav-current" : undefined}>Analytics Lab</NavLink>

                <NavLink to="/cart" className={({ isActive }) => isActive || pathname === "/checkout" ? "cart-link nav-current" : "cart-link"}>
                    Cart <span>{cartCount}</span>
                </NavLink>

                {isLoggedIn && signedInUser && (
                    <span className="signed-in-user" aria-label={`Signed in as ${signedInUser}`}>
                        Signed in: <strong>{signedInUser}</strong>
                    </span>
                )}

                {isLoggedIn && (
                    <button type="button" className="logout-button" onClick={handleLogout}>
                        Log out
                    </button>
                )}

            </nav>

            {!hideSearch && <label className="search-box">
                <span className="sr-only">Search products</span>
                <input value={query} onChange={handleSearch} placeholder="Search products..." />
            </label>}

        </header>
    )
}

export default Header;
