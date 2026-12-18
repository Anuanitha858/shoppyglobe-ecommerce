
import { useEffect, useState } from "react";

const PRODUCTS_URL = "https://dummyjson.com/products";

// Network tracking GET test against the same product service as the catalogue.
export async function testNetworkRequest() {
    const response = await fetch(PRODUCTS_URL);
    const data = await response.json();
    return { status: response.status, data };
}

// Local request used to demonstrate the configured ignored-host behavior.
export async function testIgnoredLocalRequest() {
    const response = await fetch(window.location.origin, { cache: "no-store" });
    return { status: response.status };
}

// Network Tracking POST request test (DummyJSON)
export async function testPostNetworkRequest() {
    const response = await fetch(
        "https://dummyjson.com/products/add",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: "Demo Laptop",
                price: 750,
                description: "Confidential demo description"
            })
        }
    );

    const data = await response.json();
    return { status: response.status, data };
}

// Fetches the product catalogue and exposes loading / error state
export default function useProducts() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadCount, setReloadCount] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function fetchProducts() {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(PRODUCTS_URL, {
                    signal: controller.signal
                });

                if (!response.ok) {
                    throw new Error(
                        `Unable to load products (HTTP ${response.status}).`
                    );
                }

                const data = await response.json();
                setProducts(data.products ?? []);

            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(
                        err.message ||
                        "Something went wrong while loading products."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchProducts();

        return () => controller.abort();
    }, [reloadCount]);

    const reload = () => {
        setLoading(true);
        setError("");
        setReloadCount((count) => count + 1);
    };

    return { products, loading, error, reload };
}
