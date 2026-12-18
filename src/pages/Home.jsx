import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import ProductList from "../components/ProductList/ProductList";
import useProducts from "../hooks/useProducts";
import { trackEvent } from "../analytics/amplitude";
import "./home.css";

function Home() {
    const location = useLocation();
    const productState = useProducts();
    const homeTracked = useRef(false);
    const productListTracked = useRef(false);
    const products = productState.products;

    useEffect(() => {
        if (homeTracked.current) return;
        trackEvent("Home Page Viewed", {
            page_name: "Home",
            page_type: "product_discovery"
        });
        homeTracked.current = true;
    }, []);

    useEffect(() => {
        if (products.length === 0 || productListTracked.current) return;
        trackEvent("Product List Viewed", {
            page_name: "Home",
            product_count: products.length
        });
        productListTracked.current = true;
    }, [products]);

    useEffect(() => {
        if (!location.hash) return undefined;
        let highlightTimer;
        const frame = window.requestAnimationFrame(() => {
            const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
            if (!target) return;
            document.querySelectorAll(".scenario-target-highlight").forEach((element) => {
                element.classList.remove("scenario-target-highlight");
            });
            target.scrollIntoView({ behavior: "smooth", block: "center" });
            target.classList.add("scenario-target-highlight");
            highlightTimer = window.setTimeout(() => target.classList.remove("scenario-target-highlight"), 3000);
        });
        return () => {
            window.cancelAnimationFrame(frame);
            window.clearTimeout(highlightTimer);
        };
    }, [location.hash, location.key]);

    return (
        <div className="home-page">
            <section className="shop-intro">
                <div>
                    <p className="shop-eyebrow">ShoppyGlobe / Insights</p>
                    <h1>Shop with a clearer view.</h1>
                    <p>Explore the product catalogue, or open the analytics lab to see how customer journeys are measured.</p>
                </div>
                <Link className="lab-link" to="/autocapture-lab">Explore the Autocapture Lab <span aria-hidden="true">↗</span></Link>
            </section>
            <div id="home-products" className="home-products-demo">
                <ProductList {...productState} />
            </div>
        </div>
    );
}

export default Home;
