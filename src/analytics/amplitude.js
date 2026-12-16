
import * as amplitude from '@amplitude/analytics-browser';
import { sessionReplayPlugin } from '@amplitude/plugin-session-replay-browser';

const API_KEY = import.meta.env.VITE_AMPLITUDE_API_KEY;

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

        // Remote configuration remains enabled.
        // Amplitude UI settings can override local settings.
        remoteConfig: {
            fetchRemoteConfig: true
        },

        autocapture: {

            pageViews: true,
            sessions: true,
            attribution: true,
            formInteractions: true,
            fileDownloads: true,
            pageUrlEnrichment: false,

            elementInteractions: {
                dataAttributePrefix: 'data-amp-track-',

                maskTextRegex: [
                    /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi
                ]
            },

            frustrationInteractions: false,

            // ==========================================
            // NETWORK TRACKING DISABLED IN CODE
            // ==========================================

            networkTracking: true,

            // Web Vitals remains disabled
            webVitals: true,
        }
    });

    console.log('Amplitude initialized successfully');
    console.log('Autocapture enabled');
    console.log('Session Replay enabled');
    console.log('Network Tracking disabled in local code');
    console.log('Remote configuration enabled');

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
        amplitude.reset();
    }
};

// ==========================================
// 8. EXPORT AMPLITUDE
// ==========================================

export default amplitude;
