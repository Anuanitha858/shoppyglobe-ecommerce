
import { useEffect, useRef } from "react";
import Cart from "../components/Cart/Cart";
import { trackEvent } from "../analytics/amplitude";

export default function CartPage() {

    const cartViewedTracked = useRef(false);

    // EV012: Cart Viewed
    useEffect(() => {

        if (!cartViewedTracked.current) {

            trackEvent("Cart Viewed", {
                page_name: "Cart",
                page_type: "shopping_cart"
            });

            cartViewedTracked.current = true;
        }

    }, []);

    return <Cart />;
}
