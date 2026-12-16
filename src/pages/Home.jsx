
import ProductList from "../components/ProductList/ProductList";

import useProducts, {
    testNetworkRequest,
    testPostNetworkRequest
} from "../hooks/useProducts";

import { useEffect, useRef } from "react";
import { trackEvent } from "../analytics/amplitude";
import "./home.css";

function Home() {
    const productState = useProducts();

    const homeTracked = useRef(false);
    const productListTracked = useRef(false);

    const products = productState.products || [];

    // EV005: Home Page Viewed
    useEffect(() => {
        if (!homeTracked.current) {
            trackEvent("Home Page Viewed", {
                page_name: "Home",
                page_type: "product_discovery"
            });

            homeTracked.current = true;
        }
    }, []);

    // EV006: Product List Viewed
    useEffect(() => {
        if (products.length > 0 && !productListTracked.current) {
            trackEvent("Product List Viewed", {
                page_name: "Home",
                product_count: products.length
            });

            productListTracked.current = true;
        }
    }, [products]);

    return (
        <div className="home-page">

            {/* TEST 1: AUTOCAPTURE + CUSTOM PROPERTIES */}

            <div className="privacy-demo-section">
                <h3>Autocapture Text Masking + Custom Properties</h3>

                <p>
                    Click the button to test automatic event capture,
                    text masking and custom event properties.
                </p>

                <button
                    type="button"
                    data-amp-track-action="contact"
                    data-amp-track-section="privacy_demo"
                    data-amp-track-demo_type="text_masking"
                    data-amp-track-page="home"
                    onClick={() => console.log("Autocapture test clicked")}
                >
                    Contact john@example.com
                </button>

                <p>
                    Expected: Amplitude automatically captures the click,
                    masks the email and collects the custom properties.
                </p>
            </div>

            {/* TEST 2: SESSION REPLAY INPUT MASKING */}

            <div className="privacy-demo-section">
                <h3>Session Replay Input Masking Test</h3>

                <p>
                    Enter demo customer information and check
                    how it appears in Session Replay.
                </p>

                <div className="privacy-input-group">
                    <div>
                        <label htmlFor="customer-name">
                            Customer Name
                        </label>

                        <input
                            id="customer-name"
                            type="text"
                            data-private
                            defaultValue="John Smith"
                            placeholder="Enter customer name"
                            autoComplete="off"
                        />
                    </div>

                    <div>
                        <label htmlFor="customer-email">
                            Customer Email
                        </label>

                        <input
                            id="customer-email"
                            type="email"
                            data-private
                            defaultValue="john@example.com"
                            placeholder="Enter customer email"
                            autoComplete="off"
                        />
                    </div>
                </div>
            </div>

            {/* TEST 3: ATTRIBUTE MASKING */}

            <div className="privacy-demo-section">
                <h3>Attribute Masking Test</h3>

                <p>
                    This button contains a demo confidential
                    accessibility label.
                </p>

                <button
                    type="button"
                    data-amp-mask
                    aria-label="Customer confidential information"
                    onClick={() => console.log("Attribute masking test")}
                >
                    View Account
                </button>
            </div>

            {/* TEST 4: CONTENT BLOCKING */}

            <div
                className="privacy-demo-section"
                data-amp-block
            >
                <h3>Content Blocking Test</h3>

                <p>This is sensitive customer information.</p>

                <p>Customer Email: john@example.com</p>
            </div>

            {/* TEST 5: NETWORK TRACKING */}

            <div className="privacy-demo-section">
                <h3>Network Tracking Test</h3>

                <p>
                    Test GET and POST API requests and verify
                    their network details in Amplitude.
                </p>

                <div className="network-test-buttons">
                    <button
                        type="button"
                        onClick={testNetworkRequest}
                    >
                        Test GET Request (Status 200)
                    </button>

                    <button
                        type="button"
                        onClick={testPostNetworkRequest}
                    >
                        Test POST Request (Status 201)
                    </button>
                </div>
            </div>

            {/* EXISTING PRODUCT LIST */}

            <ProductList {...productState} />

        </div>
    );
}

export default Home;
