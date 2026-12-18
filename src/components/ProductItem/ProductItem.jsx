
import PropTypes from "prop-types";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addToCart } from "../../redux/cartSlice";
import { trackEvent } from "../../analytics/amplitude";
import "./ProductItem.css";

function ProductItem({ product }) {
    const dispatch = useDispatch();
    const [added, setAdded] = useState(false);

    // EV009: Product Added To Cart
    const handleAddToCart = () => {

        dispatch(addToCart(product));
        setAdded(true);

        trackEvent("Product Added To Cart", {
            product_id: product.id,
            product_name: product.title,
            product_category: product.category,
            product_price: product.price,
            quantity: 1,
            page_name: "Home"
        });

    };

    return (
        <article className="product-card">

            <Link
                to={`/products/${product.id}`}
                className="product-image-link"
                data-amp-track-action="view_product"
                data-amp-track-product-id={product.id}
            >
                <img
                    src={product.thumbnail}
                    alt={product.title}
                    loading="lazy"
                />
            </Link>

            <div className="product-card-body">

                <p className="category">
                    {product.category}
                </p>

                <h2>
                    <Link to={`/products/${product.id}`} data-amp-track-action="view_product" data-amp-track-product-id={product.id}>
                        {product.title}
                    </Link>
                </h2>

                <p className="price">
                    ${product.price.toFixed(2)}
                </p>

                <button
                    type="button"
                    onClick={handleAddToCart}
                    data-amp-track-action="add_to_cart"
                    data-amp-track-section="product_details"
                    data-amp-track-product-id={product.id}
                    aria-live="polite"
                >
                    {added ? "Added to Cart" : "Add to Cart"}
                </button>

            </div>
        </article>
    );
}

ProductItem.propTypes = {
    product: PropTypes.shape({
        id: PropTypes.number.isRequired,
        title: PropTypes.string.isRequired,
        category: PropTypes.string,
        price: PropTypes.number.isRequired,
        thumbnail: PropTypes.string.isRequired
    }).isRequired
};

export default ProductItem;
