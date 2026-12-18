
import * as amplitude from '@amplitude/analytics-browser';
import { sessionReplayPlugin } from '@amplitude/plugin-session-replay-browser';

const API_KEY = import.meta.env.VITE_AMPLITUDE_API_KEY;
const EMAIL_MASK_REGEX = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const DEMO_PHONE_MASK_REGEX = /\b(?:\+1[-.\s]?)?\(?555\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g;
const LAB_URL = /^https?:\/\/[^/]+\/autocapture-lab\/?(?:[?#].*)?$/;

// ==========================================
// 1. INITIALIZE AMPLITUDE
// ==========================================

if (API_KEY) {

    // ==========================================
    // 2. SESSION REPLAY
    // ==========================================

    const sessionReplay = sessionReplayPlugin({
        sampleRate: 1,

        privacyConfig: {
            defaultMaskLevel: 'medium',
            maskAttributes: ['placeholder', 'aria-label'],
            maskSelector: ['[data-private]'],
            blockSelector: ['[data-sensitive]', '[data-amp-block]']
        }
    });

    amplitude.add(sessionReplay);

    // ==========================================
    // 3. AUTOCAPTURE
    // ==========================================

    amplitude.init(API_KEY, {

        // Phase 1 uses code-only settings. Dashboard Remote Configuration is
        // intentionally disabled so it cannot override this configuration.
        remoteConfig: {
            fetchRemoteConfig: false
        },

        autocapture: {

            pageViews: {
                // React Router navigation changes the path without a full reload.
                trackHistoryChanges: 'all'
            },
            sessions: true,
            attribution: true,
            formInteractions: true,
            fileDownloads: true,
            pageUrlEnrichment: false,

            elementInteractions: {
                // Keep the SDK defaults and add explicit lab demo controls.
                cssSelectorAllowlist: [
                    ...amplitude.Types.DEFAULT_CSS_SELECTOR_ALLOWLIST,
                    '[data-amp-track-id]'
                ],
                // Custom containers are tracked only when they trigger navigation or a DOM change.
                actionClickAllowlist: ['[data-amp-track-action]'],
                pageUrlAllowlist: [
                    /^https?:\/\/[^/]+\/(?:|login|cart|checkout|autocapture-lab)\/?(?:[?#].*)?$/,
                    /^https?:\/\/[^/]+\/products\/\d+\/?(?:[?#].*)?$/
                ],
                // Avoid capturing login form element changes. Existing manual login events remain.
                pageUrlExcludelist: [/\/login(?:\/|$)/],
                dataAttributePrefix: 'data-amp-track-',
                maskTextRegex: [EMAIL_MASK_REGEX, DEMO_PHONE_MASK_REGEX],
                shadowDomEnabled: true,
                maxShadowDomDepth: 2,
                viewportContentUpdated: {
                    enabled: true,
                    exposureDuration: 500
                }
            },

            frustrationInteractions: {
                rageClicks: {
                    cssSelectorAllowlist: ['[data-autocapture-demo="rage"]']
                },
                deadClicks: {
                    cssSelectorAllowlist: ['[data-autocapture-demo="dead"]']
                },
                errorClicks: {
                    cssSelectorAllowlist: ['[data-autocapture-demo="error"]']
                },
                thrashedCursor: {
                    directionChanges: 6,
                    threshold: 1000
                },
                pageUrlAllowlist: [LAB_URL]
            },

            networkTracking: {
                ignoreAmplitudeRequests: true,
                ignoreHosts: ['localhost', '127.0.0.1'],
                captureRules: [
                    {
                        urls: ['https://dummyjson.com/products/add'],
                        methods: ['POST'],
                        statusCodeRange: '200-299',
                        requestHeaders: ['content-type'],
                        responseHeaders: ['content-type'],
                        requestBody: {
                            allowlist: ['/title', '/price'],
                            excludelist: ['/description', '/email', '/password']
                        },
                        responseBody: {
                            allowlist: ['/id', '/title', '/price'],
                            excludelist: ['/description', '/email', '/password', '/token']
                        }
                    },
                    {
                        urls: [
                            'https://dummyjson.com/products',
                            'https://dummyjson.com/products/*'
                        ],
                        methods: ['GET'],
                        statusCodeRange: '200-299',
                        requestHeaders: ['accept'],
                        responseHeaders: ['content-type']
                    },
                    // Retain visibility into server errors without capturing all successful traffic.
                    { statusCodeRange: '500-599' }
                ]
            },

            webVitals: true,
            engagedTimeTracking: false,
        }
    });

    console.log('Amplitude initialized successfully');
    console.log('Autocapture enabled');
    console.log('Session Replay enabled');
    console.log('Network Tracking enabled in local code');
    console.log('Remote configuration disabled for Phase 1');

} else {

    console.error(
        'Amplitude API key is missing. Check your .env.local file.'
    );
}

// ==========================================
// 4. MANUAL EVENT TRACKING
// ==========================================

export const trackEvent = (eventName, eventProperties = {}) => {

    if (!API_KEY) {
        console.error('Amplitude API key is missing');
        return;
    }

    amplitude.track(eventName, eventProperties);
};

// ==========================================
// 5. IDENTIFY USER
// ==========================================

export const identifyUser = (userId) => {

    if (API_KEY) {
        amplitude.setUserId(userId);
    }
};

// Log only identifiers exposed by the Browser SDK. Amplitude ID is assigned
// server-side and isn't available from the Browser SDK identity API.
export const logAmplitudeIdentity = (label, userName) => {

    if (!API_KEY) {
        console.info(`[Amplitude identity] ${label}`, JSON.stringify({
            userName,
            userId: null,
            deviceId: null,
            amplitudeId: 'Unavailable: Amplitude API key is not configured'
        }));
        return;
    }

    const { userId, deviceId } = amplitude.getIdentity();
    console.info(`[Amplitude identity] ${label}`, JSON.stringify({
        userName,
        userId: userId ?? null,
        deviceId: deviceId ?? null,
        amplitudeId: 'Not exposed by the Browser SDK; check Amplitude User Profiles after events arrive'
    }));
};

// ==========================================
// 6. START A NEW SESSION
// ==========================================

export const startNewSession = () => {

    if (API_KEY) {
        const newSessionId = Date.now();

        amplitude.setSessionId(newSessionId);

        console.log('New Amplitude session started:', newSessionId);
    }
};

// ==========================================
// 7. RESET USER IDENTITY ON LOGOUT
// ==========================================

export const resetAmplitudeUser = () => {

    if (API_KEY) {
        const deviceIdBeforeReset = amplitude.getDeviceId();
        console.info('[Amplitude identity] Device ID before reset:', deviceIdBeforeReset);
        amplitude.reset();
        const deviceIdAfterReset = amplitude.getDeviceId();
        console.info('[Amplitude identity] Device ID after reset:', deviceIdAfterReset);
        console.info('[Amplitude identity] Reset verification:', JSON.stringify({
            userId: amplitude.getUserId() ?? null,
            deviceIdChanged: deviceIdBeforeReset !== deviceIdAfterReset
        }));
    }
};

// ==========================================
// 8. EXPORT AMPLITUDE
// ==========================================

export default amplitude;
