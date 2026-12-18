
import PropTypes from "prop-types";
import { useSelector } from "react-redux";
import { useEffect, useRef } from "react";
import { selectSearchQuery } from "../../redux/searchSlice";
import { trackEvent } from "../../analytics/amplitude";
import ProductItem from "../ProductItem/ProductItem";
import "./ProductList.css";

function ProductList({ products, loading, error, heading = "Explore products", category = "" }) {

    const query = useSelector(selectSearchQuery).trim().toLowerCase();

    const lastTrackedQuery = useRef("");

    // EV007: Product Searched
    useEffect(() => {

        if (query && query !== lastTrackedQuery.current) {

            const filteredCount = products.filter((product) =>
                `${product.title} ${product.category}`.toLowerCase().includes(query)
                && (!category || product.category?.toLowerCase() === category.toLowerCase())
            ).length;

            trackEvent("Product Searched", {
                search_term: query,
                results_count: filteredCount,
                page_name: "Home"
            });

            lastTrackedQuery.current = query;
        }

    }, [query, products, category]);

    if (loading) return <p className="status">Loading products...</p>;

    if (error) return <p className="status error">Unable to load products: {error}</p>;

    const filteredProducts = products.filter((product) =>
        `${product.title} ${product.category}`.toLowerCase().includes(query)
        && (!category || product.category?.toLowerCase() === category.toLowerCase())
    );

    return (
        <section>
            <div className="section-heading">
                <h1>{heading}</h1>
                <p>
                    {filteredProducts.length} product
                    {filteredProducts.length === 1 ? "" : "s"} found
                </p>
            </div>

            {filteredProducts.length === 0 ? (
                <p className="status">No products match your search.</p>
            ) : (
                <div className="product-grid">
                    {filteredProducts.map((product) => (
                        <ProductItem key={product.id} product={product} />
                    ))}
                </div>
            )}
        </section>
    );
}

ProductList.propTypes = {
    products: PropTypes.arrayOf(
        PropTypes.shape({
            id: PropTypes.number.isRequired,
            title: PropTypes.string.isRequired,
            category: PropTypes.string,
            price: PropTypes.number.isRequired,
            thumbnail: PropTypes.string.isRequired
        })
    ).isRequired,
    loading: PropTypes.bool.isRequired,
    error: PropTypes.string,
    heading: PropTypes.string,
    category: PropTypes.string
};

export default ProductList;
