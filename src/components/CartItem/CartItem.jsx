
import PropTypes from "prop-types";
import { useDispatch } from "react-redux";
import {
    decreaseQuantity,
    increaseQuantity,
    removeFromCart
} from "../../redux/cartSlice";
import { trackEvent } from "../../analytics/amplitude";
import "./CartItem.css";

function CartItem({ item }) {
    const dispatch = useDispatch();

    // EV010: Product Quantity Updated
    const handleQuantityChange = (action) => {
        const newQuantity =
            action === "increase"
                ? item.quantity + 1
                : item.quantity - 1;

        if (newQuantity < 1) return;

        dispatch(
            action === "increase"
                ? increaseQuantity(item.id)
                : decreaseQuantity(item.id)
        );

        trackEvent("Product Quantity Updated", {
            product_id: item.id,
            product_name: item.title,
            product_price: item.price,
            previous_quantity: item.quantity,
            new_quantity: newQuantity,
            action: action,
            page_name: "Cart"
        });
    };

    // EV011: Product Removed From Cart
    const handleRemove = () => {
        dispatch(removeFromCart(item.id));

        trackEvent("Product Removed From Cart", {
            product_id: item.id,
            product_name: item.title,
            product_category: item.category,
            product_price: item.price,
            quantity: item.quantity,
            page_name: "Cart"
        });
    };

    return (
        <article className="cart-item">

            <img
                src={item.thumbnail}
                alt={item.title}
                loading="lazy"
            />

            <div className="cart-item-info">

                <h2>{item.title}</h2>

                <p>${item.price.toFixed(2)} each</p>

                <div className="quantity-control">

                    <button
                        type="button"
                        onClick={() => handleQuantityChange("decrease")}
                        disabled={item.quantity === 1}
                        aria-label={`Decrease ${item.title}`}
                    >
                        -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                        type="button"
                        onClick={() => handleQuantityChange("increase")}
                        aria-label={`Increase ${item.title}`}
                    >
                        +
                    </button>

                </div>
            </div>

            <div className="cart-item-action">

                <strong>
                    ${(item.price * item.quantity).toFixed(2)}
                </strong>

                <button
                    type="button"
                    className="danger-button"
                    onClick={handleRemove}
                >
                    Remove
                </button>

            </div>

        </article>
    );
}

CartItem.propTypes = {
    item: PropTypes.shape({
        id: PropTypes.number.isRequired,
        title: PropTypes.string.isRequired,
        category: PropTypes.string,
        price: PropTypes.number.isRequired,
        thumbnail: PropTypes.string.isRequired,
        quantity: PropTypes.number.isRequired
    }).isRequired
};

export default CartItem;
