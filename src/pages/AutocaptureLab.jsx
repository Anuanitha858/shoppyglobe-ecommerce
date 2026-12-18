import { useRef, useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { testNetworkRequest, testPostNetworkRequest, testIgnoredLocalRequest } from "../hooks/useProducts";
import { addToCart } from "../redux/cartSlice";
import { startNewSession, trackEvent } from "../analytics/amplitude";
import "./AutocaptureLab.css";

const autocaptureScenarios = [
    { id: "downloads", title: "File Downloads", group: "Autocapture settings", scenario: "A shopper downloads an order summary.", action: "Click Download invoice.", result: "Find [Amplitude] File Downloaded and confirm sample-product-invoice.csv.", target: "#invoice-demo" },
    { id: "form-interactions", title: "Form Interactions", group: "Autocapture settings", scenario: "A shopper joins the sample mailing list.", action: "Enter made-up details in the signup form and submit it. The form does not create an account.", result: "Find [Amplitude] Form Started and [Amplitude] Form Submitted.", target: "#registration-demo" },
    { id: "sessions", title: "Sessions", group: "Autocapture settings", scenario: "A shopper starts a fresh visit and browses the store.", action: "Click Start a fresh visit, then click Home and browse a product.", result: "Check the session ID on the events. Start a fresh visit again and compare the ID.", target: "#session-start" },
    { id: "page-views", title: "Page Views", group: "Autocapture settings", scenario: "A shopper opens Home, then visits the Analytics Lab.", action: "Click Home in the top navigation, then return to Analytics Lab.", result: "Find [Amplitude] Page Viewed for both pages. Confirm the URL is / or /autocapture-lab.", target: "#home-shopping-demo" },
    { id: "engaged-time", title: "Engaged Time", group: "Autocapture settings", scenario: "Engaged Time tracking is turned off in this demo.", action: "You can still open Home to check Page Viewed events; no waiting is needed for this disabled feature.", result: "No Engaged Time snapshots or engagement properties are expected. Page Views remain enabled.", target: "/#home-products" },
    { id: "element-interactions", title: "Element Interactions", group: "Element Interactions", scenario: "A shopper searches, filters, and adds a product.", action: "Open Home, search for a product, choose a category, and click Add to Cart.", result: "Find [Amplitude] Element Clicked and [Amplitude] Element Changed. Product Added To Cart is a separate app event.", target: "/#home-products" },
    { id: "data-attribute-prefix", title: "Data Attribute Prefix", group: "Element Interactions", scenario: "A product button sends useful custom attributes with its click.", action: "Open Home and click Add to Cart on a product.", result: "Open [Amplitude] Element Clicked and look for action = add_to_cart and section = product_details. Product Added To Cart is a separate app event.", target: "/#home-products" },
    { id: "element-selector", title: "Element Selector", group: "Element Interactions", scenario: "Amplitude identifies the clicked product control with a CSS selector.", action: "Open Home and click Add to Cart on any product.", result: "Open [Amplitude] Element Clicked and inspect Element Path and Element Attributes. This demo uses stable data attributes; selector-generation options are managed in Amplitude settings.", target: "/#home-products" },
    { id: "network-tracking", title: "Network Tracking", group: "Autocapture settings", scenario: "A shopper sends a product GET and POST request.", action: "Click Load product catalogue, then Submit demo product request.", result: "Find [Amplitude] Network Request and inspect URL, method, status, and allowed body fields.", target: "#network-demo" },
    { id: "ignore-amplitude", title: "Ignore Amplitude Requests", group: "Network Tracking settings", scenario: "The SDK sends analytics while the shop sends a product request.", action: "Click Load product catalogue in the network test section.", result: "Find the DummyJSON request. Amplitude SDK requests are excluded from network request events.", target: "#network-demo" },
    { id: "ignore-hosts", title: "Ignore Hosts", group: "Network Tracking settings", scenario: "A local app request is ignored by network tracking.", action: "Click Test ignored local host in the network section.", result: "The page shows a successful local response, but there should be no Network Request event for localhost.", target: "#network-demo" },
    { id: "capture-rules", title: "Capture Rules", group: "Network Tracking settings", scenario: "A product API request is filtered by the configured capture rule.", action: "Click Load product catalogue (GET) and Submit demo product request (POST).", result: "GET and POST events should show URL, method, and status. For POST body capture, title and price are allowed; description is excluded.", target: "#network-demo" },
    { id: "rage-clicks", title: "Rage Clicks", group: "Frustration Interactions", scenario: "A shopper clicks the same control rapidly several times.", action: "Click the test button four times in under one second.", result: "Find [Amplitude] Rage Click and inspect its click count and target.", target: "#frustration-demo" },
    { id: "dead-clicks", title: "Dead Clicks", group: "Frustration Interactions", scenario: "A shopper clicks a control that does not respond.", action: "Click the unresponsive test button once, then wait three seconds without clicking elsewhere.", result: "Find [Amplitude] Dead Click and inspect its target. Session Replay must be recording.", target: "#frustration-demo" },
    { id: "error-clicks", title: "Error Clicks", group: "Frustration Interactions", scenario: "A shopper clicks a control followed by a browser error.", action: "Click the test button. It logs a controlled demo error; the shopping page remains usable.", result: "Find [Amplitude] Error Click and inspect the error and clicked target.", target: "#frustration-demo" },
    { id: "thrashed-cursor", title: "Thrashed Cursor", group: "Frustration Interactions", scenario: "A shopper moves the pointer back and forth quickly.", action: "Move the pointer left-right or up-down at least six times within one second, then stop and wait one second for the event.", result: "Find [Amplitude] Thrashed Cursor in the event list.", target: "#frustration-demo" },
    { id: "viewport-content-updated", title: "Viewport Content Updated", group: "Element Interactions", scenario: "A new offer appears in the visible part of the page.", action: "Click Reveal travel offer. Keep it visible for one second, then click Home to flush the page's exposure event.", result: "Find Viewport Content Updated in the extension or Live Events. The reveal button also creates a separate Element Clicked event.", target: "#viewport-content-demo" },
    { id: "web-vitals", title: "Web Vitals", group: "Autocapture settings", scenario: "Measure a fresh page load.", action: "Refresh the Lab page, wait a few seconds, then switch to another tab so the browser can send the metrics.", result: "Find [Amplitude] Web Vitals. The metrics shown depend on browser support.", target: "#web-vitals-demo" },
    { id: "attribution", title: "Campaign Attribution", group: "Additional scenarios", scenario: "A shopper arrives from a campaign link.", action: "Open the sample link, then browse a product.", result: "Open the page-view event and look for source sample and campaign autocapture_test.", target: "/autocapture-lab?utm_source=sample&utm_medium=lab&utm_campaign=autocapture_test&scenario=attribution#offers" },
    { id: "text-masking", title: "Text Masking", group: "Element Interactions", scenario: "A shopper clicks a control with fake email and phone text in its label.", action: "Click the sample button below. Its email and phone are fictional and are included to test masking.", result: "Open [Amplitude] Element Clicked and inspect Element Text. The email and phone should be masked. Typed form values are not included in Element Changed events.", target: "#text-masking-demo" },
    { id: "replay-privacy", title: "Session Replay Privacy", group: "Additional scenarios", scenario: "Review a visit where the shopper used sample private fields.", action: "Reveal the account details, then inspect this visit's replay.", result: "In Session Replays, confirm the fields are masked and the private order note is blocked.", target: "#privacy-demo" },
    { id: "shadow-dom", title: "Shadow DOM clicks", group: "Element Interactions", scenario: "A shopper adds the recommended product to their bag.", action: "In the Analytics demo item section, click Add to bag.", result: "Find [Amplitude] Element Clicked for the recommendation. Product Added To Cart is also sent by the app.", target: "#recommendation-demo" }
];

const scenarioGroups = ["Autocapture settings", "Element Interactions", "Network Tracking settings", "Frustration Interactions", "Additional scenarios"];

const shadowDemoProduct = {
    id: 999999,
    title: "Analytics demo item",
    category: "analytics-demo",
    price: 9.99,
    thumbnail: "/analytics-demo-item.svg"
};

function ShadowRecommendation({ product, onAdd }) {
    const hostRef = useRef(null);
    const onAddRef = useRef(onAdd);

    useEffect(() => {
        onAddRef.current = onAdd;
    }, [onAdd]);

    useEffect(() => {
        const host = hostRef.current;
        if (!host || host.shadowRoot) return;

        const root = host.attachShadow({ mode: "open" });
        root.innerHTML = `
          <style>
            :host { display: block; font: 14px system-ui, sans-serif; }
            .recommendation { display:flex; align-items:center; justify-content:space-between; gap:16px; border:1px solid #e4e8ef; border-radius:14px; padding:14px; background:#fff; }
            img { width:64px; height:56px; flex:0 0 auto; border:1px solid #e4e8ef; border-radius:9px; object-fit:cover; }
            .product-copy { flex:1; min-width:0; }
            strong { display:block; color:#172b4d; font-size:15px; }
            small { display:block; margin-top:4px; color:#667085; }
            button { border:0; border-radius:9px; padding:10px 14px; background:#214f9b; color:#fff; cursor:pointer; font:inherit; font-weight:700; }
            button:disabled { opacity:.45; cursor:wait; }
          </style>
          <div class="recommendation">
            <img src="/analytics-demo-item.svg" alt="Browser click captured as an analytics event" />
            <div class="product-copy"><strong>Product recommendation</strong><small>Recommended with your recent browsing</small></div>
            <button type="button" disabled data-amp-track-id="recommended-product" data-amp-track-action="add_recommended_product">Add to bag</button>
          </div>
        `;
        root.querySelector("button")?.addEventListener("click", (event) => {
            onAddRef.current();
            event.currentTarget.textContent = "Added to bag";
        });
    }, []);

    useEffect(() => {
        const root = hostRef.current?.shadowRoot;
        if (!root || !product) return;
        root.querySelector("strong").textContent = product.title;
        root.querySelector("small").textContent = `Recommended for $${product.price.toFixed(2)}`;
        root.querySelector("button").disabled = false;
    }, [product]);

    return <div className="shadow-recommendation" ref={hostRef} aria-label="Recommended product" />;
}

export default function AutocaptureLab() {
    const dispatch = useDispatch();
    const location = useLocation();
    const navigate = useNavigate();
    const highlightTimerRef = useRef(null);
    const [selectedScenarioId, setSelectedScenarioId] = useState(() => {
        const requestedScenario = new URLSearchParams(window.location.search).get("scenario");
        return autocaptureScenarios.some((scenario) => scenario.id === requestedScenario)
            ? requestedScenario
            : "page-views";
    });
    const [offerVisible, setOfferVisible] = useState(false);
    const [coupon, setCoupon] = useState("");
    const [couponMessage, setCouponMessage] = useState("");
    const [registrationMessage, setRegistrationMessage] = useState("");
    const [networkMessage, setNetworkMessage] = useState("");
    const [accountVisible, setAccountVisible] = useState(false);
    const recommendedProduct = shadowDemoProduct;
    const selectedScenario = autocaptureScenarios.find((scenario) => scenario.id === selectedScenarioId) ?? autocaptureScenarios[0];

    useEffect(() => {
        if (!location.hash) return undefined;
        const frame = window.requestAnimationFrame(() => {
            const targetElement = document.getElementById(decodeURIComponent(location.hash.slice(1)));
            if (!targetElement) return;
            document.querySelectorAll(".scenario-target-highlight").forEach((element) => {
                element.classList.remove("scenario-target-highlight");
            });
            window.clearTimeout(highlightTimerRef.current);
            targetElement.scrollIntoView({ behavior: "smooth", block: "center" });
            targetElement.classList.add("scenario-target-highlight");
            highlightTimerRef.current = window.setTimeout(() => {
                targetElement.classList.remove("scenario-target-highlight");
            }, 3000);
        });
        return () => window.cancelAnimationFrame(frame);
    }, [location.hash, location.key]);

    const addRecommendedProduct = () => {
        if (!recommendedProduct) return;
        dispatch(addToCart(recommendedProduct));
        trackEvent("Product Added To Cart", {
            product_id: recommendedProduct.id,
            product_name: recommendedProduct.title,
            product_category: recommendedProduct.category,
            product_price: recommendedProduct.price,
            quantity: 1,
            page_name: "Analytics Lab",
            source: "shadow_recommendation"
        });
    };

    const applyCoupon = (event) => {
        event.preventDefault();
        setCouponMessage(coupon.trim().toUpperCase() === "GLOBE10"
            ? "Sample code recognized. This preview does not change cart totals."
            : "Try the sample code GLOBE10.");
    };

    const submitRegistration = (event) => {
        event.preventDefault();
        setRegistrationMessage("Thanks for joining. This demo did not create an account or send your details.");
        event.currentTarget.reset();
    };

    const runGetDemo = async () => {
        setNetworkMessage("Loading products from DummyJSON…");
        try {
            const result = await testNetworkRequest();
            setNetworkMessage(`Collection loaded · HTTP ${result.status} · ${result.data.products?.length ?? 0} products`);
        } catch {
            setNetworkMessage("The product request failed. Check your connection and try again.");
        }
    };

    const runIgnoredLocalDemo = async () => {
        setNetworkMessage("Sending a local request (configured to be ignored by network tracking)…");
        try {
            const result = await testIgnoredLocalRequest();
            setNetworkMessage(`Local response received · HTTP ${result.status} · This host should not create a Network Request event.`);
        } catch {
            setNetworkMessage("The local request failed. Try again while the dev server is running.");
        }
    };

    const runPostDemo = async () => {
        setNetworkMessage("Submitting sample product to DummyJSON…");
        try {
            const result = await testPostNetworkRequest();
            setNetworkMessage(`Sample request completed · HTTP ${result.status} · Reference ${result.data.id ?? "received"}`);
        } catch {
            setNetworkMessage("The sample request failed. Check your connection and try again.");
        }
    };

    const goToScenarioTarget = (event, target) => {
        if (!target.startsWith("#")) {
            event.preventDefault();
            navigate(target);
            return;
        }
        const targetElement = document.querySelector(target);
        if (!targetElement) return;

        event.preventDefault();
        document.querySelectorAll(".scenario-target-highlight").forEach((element) => {
            element.classList.remove("scenario-target-highlight");
        });
        window.clearTimeout(highlightTimerRef.current);
        targetElement.scrollIntoView({ behavior: "smooth", block: "center" });
        targetElement.classList.add("scenario-target-highlight");
        highlightTimerRef.current = window.setTimeout(() => {
            targetElement.classList.remove("scenario-target-highlight");
        }, 2500);
    };

    const scenarioDemoControl = {
        "rage-clicks": <button className="store-button store-button-light" type="button" data-autocapture-demo="rage">Click rapidly several times</button>,
        "dead-clicks": <button className="store-button store-button-light" type="button" data-autocapture-demo="dead">Click this unresponsive button</button>,
        "error-clicks": <button className="store-button store-button-light" type="button" data-autocapture-demo="error" onClick={() => console.error("Intentional ShoppyGlobe error-click test.")}>Click to trigger a demo error</button>,
        "thrashed-cursor": <div className="cursor-sandbox" aria-label="Move your pointer back and forth in this area">Move your pointer back and forth here <span aria-hidden="true">↔</span></div>
    }[selectedScenarioId];

    return (
        <div className="shop-lab">
            <section className="store-hero" id="engaged-time-demo">
                <div className="store-hero-copy">
                    <p className="store-eyebrow">THE SHOP · NEW SEASON</p>
                    <h1>Little things.<br />Better everyday.</h1>
                    <p>Discover customer favourites, practical finds, and thoughtful details for home and on the go.</p>
                    <Link className="store-button store-button-dark" to="/" data-amp-track-action="shop_collection" data-amp-track-section="hero">Shop the collection <span aria-hidden="true">↓</span></Link>
                </div>
                <div className="hero-product-art" aria-label="Featured canvas bag illustration">
                    <div className="art-sun" />
                    <div className="art-bag"><div className="art-handle" /><span>SG</span></div>
                    <span className="art-caption">THE WEEKEND EDIT</span>
                </div>
            </section>

            <nav className="shop-subnav" aria-label="Shop categories">
                <Link to="/" data-amp-track-action="browse_category" data-amp-track-category="all">Home products</Link>
                <a href="#offers" data-amp-track-action="browse_category" data-amp-track-category="offers">Offers</a>
                <Link to="/cart" data-amp-track-action="browse_category" data-amp-track-category="bag">Your bag</Link>
                <button type="button" id="session-start" className="new-session-button" onClick={startNewSession} data-amp-track-action="start_new_session">Start a fresh visit</button>
            </nav>


            <section className="autocapture-guide" aria-labelledby="autocapture-guide-title">
                <div className="autocapture-guide-heading">
                    <div>
                        <p className="store-eyebrow">ONE FEATURE AT A TIME</p>
                        <h2 id="autocapture-guide-title">What do you want to test?</h2>
                        <p>Choose one feature. The example below tells you what to do and what result to find in Amplitude. In User Profiles, click an event and use Raw to inspect its exact event name and payload; the timeline can show friendly names.</p>
                    </div>
                </div>
                <label className="scenario-picker">Choose a feature
                    <select value={selectedScenarioId} onChange={(event) => setSelectedScenarioId(event.target.value)}>
                        {scenarioGroups.map((group) => <optgroup key={group} label={group}>
                            {autocaptureScenarios.filter((scenario) => scenario.group === group).map((scenario) => <option key={scenario.id} value={scenario.id}>{scenario.title}</option>)}
                        </optgroup>)}
                    </select>
                </label>
                <article className="scenario-result-card" aria-live="polite">
                    <p className="scenario-example-label">EXAMPLE SCENARIO</p>
                    <h3>{selectedScenario.title}</h3>
                    <p className="scenario-example">{selectedScenario.scenario}</p>
                    <div className="scenario-instructions">
                        <div><b>Do this</b><p>{selectedScenario.action}</p>{selectedScenario.target && <a href={selectedScenario.target} onClick={(event) => goToScenarioTarget(event, selectedScenario.target)}>Go to this example ↓</a>}</div>
                        <div><b>Expected result</b><p>{selectedScenario.result}</p></div>
                    </div>
                    {selectedScenarioId === "replay-privacy" && <p className="scenario-replay-note">For this test, open the same user profile’s <strong>Session Replays</strong> tab instead of Activity.</p>}
                </article>
            </section>



            <section className="campaign-strip" id="offers">
                <div><span className="campaign-tag feature-label">ELEMENT INTERACTIONS · AUTOCAPTURE</span><h2>Coupon field and button</h2><p>Try changing the code, then click Apply code.</p></div>
                <form className="coupon-form" onSubmit={applyCoupon}>
                    <label className="sr-only" htmlFor="coupon-code">Coupon code</label>
                    <input id="coupon-code" value={coupon} onChange={(event) => setCoupon(event.target.value)} placeholder="Enter coupon code" data-amp-track-action="coupon_code" data-amp-track-section="offer" />
                    <button type="submit" data-amp-track-action="apply_coupon" data-amp-track-section="offer">Apply code</button>
                    {couponMessage && <span className="inline-feedback" role="status">{couponMessage}</span>}
                </form>
            </section>

            <section className="home-test-callout" id="home-shopping-demo">
                <div><p className="store-eyebrow">PRODUCT TESTS</p><h2>Use the Home page for shopping scenarios</h2><p>Home already has the full product catalogue. Search, open a product, add it to your cart, or change its quantity there.</p></div>
                <Link className="store-button store-button-dark" to="/">Go to Home products <span aria-hidden="true">→</span></Link>
            </section>

            <section className="offer-feature" id="viewport-content-demo" aria-label="Featured promotion">
                <div className="offer-feature-copy">
                    <p className="store-eyebrow feature-label">VIEWPORT EXPOSURE · AUTOCAPTURE</p>
                    <h2>Ready for the long weekend?</h2>
                    <p>Our travel edit keeps the essentials close, organized, and ready for wherever the day goes.</p>
                    <button className="store-button store-button-dark" type="button" onClick={() => setOfferVisible((visible) => !visible)} data-amp-track-action="reveal_travel_offer" data-amp-track-section="promotion">{offerVisible ? "Hide travel offer" : "Reveal travel offer"}</button>
                </div>
                <div className="offer-feature-visual" aria-hidden="true"><span>TRAVEL<br />LIGHT</span><div className="visual-orbit" /></div>
                {offerVisible && <div className="revealed-offer" data-amp-track-id="travel-offer-panel"><div><span className="campaign-tag">LIMITED OFFER</span><h3>Free delivery on your next order</h3><p>Keep this offer in view, then add a travel favourite to your bag.</p></div><Link to="/" className="store-button store-button-dark" data-amp-track-action="shop_offer" data-amp-track-section="promotion">Shop the offer</Link></div>}
            </section>

            <section className="recommendation-section" id="recommendation-demo">
                <div className="shop-section-heading compact-heading"><div><p className="store-eyebrow feature-label">SHADOW DOM · ELEMENT INTERACTION</p><h2>Analytics demo item</h2></div><span className="subtle-label">A sample item just for testing clicks</span></div>
                <ShadowRecommendation product={recommendedProduct} onAdd={addRecommendedProduct} />
            </section>

            <section className="shop-utility-grid">
                <section className="utility-panel registration-panel" id="registration-demo">
                    <div className="utility-panel-heading"><span className="utility-icon" aria-hidden="true">✳</span><div><p className="store-eyebrow feature-label">FORM INTERACTIONS · AUTOCAPTURE</p><h2>Join for first looks</h2><p>Get new arrivals and small-shop updates.</p></div></div>
                    <form className="registration-form" onSubmit={submitRegistration} onChange={() => setRegistrationMessage("")}>
                        <label>Full name<input name="demo_name" autoComplete="off" placeholder="Jordan Sample" required data-private data-amp-track-field="name" /></label>
                        <div className="registration-row"><label>Email address<input name="demo_email" type="email" autoComplete="off" placeholder="jordan@example.com" required data-private data-amp-track-field="email" /></label><label>Phone number<input name="demo_phone" type="tel" autoComplete="off" placeholder="(555) 010-2048" data-private data-amp-track-field="phone" /></label></div>
                        <label>Country<select name="country" defaultValue="US" data-amp-track-field="country"><option value="US">United States</option><option value="CA">Canada</option><option value="GB">United Kingdom</option><option value="IN">India</option></select></label>
                        <fieldset><legend>What would you like to hear about?</legend><label><input type="radio" name="updates" value="new-arrivals" /> New arrivals</label><label><input type="radio" name="updates" value="offers" /> Member offers</label></fieldset>
                        <button className="store-button store-button-dark" type="submit" data-amp-track-action="join_mailing_list">Sign me up</button>
                        {registrationMessage && <p className="form-feedback" role="status">{registrationMessage}</p>}
                    </form>
                    <div className="blocked-sample" data-amp-block><span className="blocked-label">PRIVATE ORDER NOTE · BLOCKED IN REPLAY</span><p>Sample customer reference: SG-DEMO-2048</p></div>
                </section>

                <div className="utility-stack">
                    <section className="utility-panel download-panel" id="invoice-demo">
                        <span className="utility-icon" aria-hidden="true">↓</span><p className="store-eyebrow feature-label">FILE DOWNLOAD · AUTOCAPTURE</p><h2>Sample order summary</h2><p>A small downloadable receipt with fictional order details.</p>
                        <a className="store-button store-button-light" href="/sample-product-invoice.csv" download data-amp-track-action="download_invoice">Download invoice <span aria-hidden="true">↓</span></a>
                    </section>
                    <section className="utility-panel privacy-panel" id="privacy-demo">
                        <div><span className="store-eyebrow feature-label">SESSION REPLAY · MASKING AND BLOCKING</span><h2>Privacy, built in</h2><p>Replay hides private fields. This sample label is masked too.</p></div>
                        <label className="privacy-field">Demo account label<input data-private readOnly value="Sample Member · SG-2048" aria-label="Masked demo account label" /></label>
                        <button className="text-button" type="button" data-amp-mask aria-label="Private sample account marker" data-amp-track-action="view_account" onClick={() => setAccountVisible((visible) => !visible)}>{accountVisible ? "Hide account details" : "View account details"}</button>
                        {accountVisible && <p className="account-feedback" role="status">Sample member account · fictional data only.</p>}
                    </section>
                </div>
            </section>

            <section className="request-shelf" id="network-demo">
                <div><p className="store-eyebrow feature-label">NETWORK TRACKING · AUTOCAPTURE</p><h2>Product request scenario</h2><p>Send a product GET request or submit a sample POST request.</p></div>
                <div className="request-actions"><button className="store-button store-button-light" type="button" onClick={runGetDemo} data-amp-track-action="load_product_catalogue">Load product catalogue</button><button className="store-button store-button-dark" type="button" onClick={runPostDemo} data-amp-track-action="submit_demo_product">Submit demo product request</button><button className="store-button store-button-light" type="button" onClick={runIgnoredLocalDemo} data-amp-track-action="test_ignored_local_host">Test ignored local host</button></div>
                {networkMessage && <p className="request-feedback" role="status" aria-live="polite">{networkMessage}</p>}
            </section>

            {scenarioDemoControl && <section className="interaction-sandbox scenario-target" id="frustration-demo">
                <div className="shop-section-heading compact-heading"><div><p className="store-eyebrow feature-label">AUTOCAPTURE · {selectedScenario.title.toUpperCase()}</p><h2>{selectedScenario.title} test</h2></div><span className="subtle-label">Only the selected test is shown here.</span></div>
                <div className="scenario-demo-control"><b>Run this test now</b>{scenarioDemoControl}</div>
            </section>}

            {selectedScenarioId === "text-masking" && <section className="interaction-sandbox" id="text-masking-demo">
                <div className="shop-section-heading compact-heading"><div><p className="store-eyebrow feature-label">TEXT MASKING · ELEMENT INTERACTIONS</p><h2>Click the sample contact label</h2></div></div>
                <p className="scenario-example">This control uses fictional contact details. Autocapture should mask them in the clicked element text.</p>
                <button className="store-button store-button-light" type="button" data-amp-track-id="masking-sample-contact">Contact sample.user@example.com · (555) 010-2048</button>
            </section>}

            <section className="web-vitals-callout" id="web-vitals-demo">
                <p className="store-eyebrow feature-label">WEB VITALS · AUTOCAPTURE</p>
                <h2>Test this page load</h2>
                <p>To test Web Vitals, refresh the page, wait a few seconds, and browse normally. The event is sent when the browser tab becomes hidden.</p>
            </section>

            <footer className="shop-footer"><span>SHOPPYGLOBE</span><p>Thoughtful finds for everyday living.</p><Link to="/">Continue shopping</Link></footer>
        </div>
    );
}
