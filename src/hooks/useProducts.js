
import { useEffect, useState } from "react";

const PRODUCTS_URL = "https://dummyjson.com/products";

// Network Tracking GET request test (HTTPBin)
export async function testNetworkRequest() {
    try {
        const response = await fetch("https://httpbin.org/status/200");

        console.log("HTTPBin GET Status:", response.status);
    } catch (error) {
        console.error("GET Network test failed:", error);
    }
}

// Network Tracking POST request test (DummyJSON)
export async function testPostNetworkRequest() {
    try {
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

        console.log("DummyJSON POST Status:", response.status);
        console.log("DummyJSON POST Response:", data);
    } catch (error) {
        console.error("POST Network test failed:", error);
    }
}

// Fetches the product catalogue and exposes loading / error state
export default function useProducts() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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
    }, []);

    return { products, loading, error };
}
