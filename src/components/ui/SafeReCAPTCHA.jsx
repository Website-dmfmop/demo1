import React, { Component, useEffect, useRef } from 'react';
// eslint-disable-next-line no-restricted-imports
import ReCAPTCHA from 'react-google-recaptcha';

class CaptchaErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error) {
        console.error('ReCAPTCHA render error:', error);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm border border-red-200 text-center my-2">
                    Unable to load reCAPTCHA verification. Please refresh or try again later.
                </div>
            );
        }
        return this.props.children;
    }
}

const SafeReCAPTCHA = ({ sitekey, onChange, ...props }) => {
    const activeSiteKey = sitekey || import.meta.env.VITE_RECAPTCHA_SITE_KEY;
    const isDev = import.meta.env.DEV;
    const onChangeRef = useRef(onChange);

    useEffect(() => {
        onChangeRef.current = onChange;
    }, [onChange]);

    useEffect(() => {
        if (!activeSiteKey && isDev && onChangeRef.current) {
            // In development without a site key, pass a dummy token so local form testing works
            onChangeRef.current('dummy-dev-token');
        }
    }, [activeSiteKey, isDev]);

    if (!activeSiteKey) {
        if (isDev) {
            return (
                <div className="p-3 bg-yellow-50 text-yellow-800 rounded-lg text-sm border border-yellow-200 text-center my-2">
                    reCAPTCHA disabled (missing VITE_RECAPTCHA_SITE_KEY in .env)
                </div>
            );
        }
        return (
            <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm border border-red-200 text-center my-2">
                reCAPTCHA verification is currently unavailable (missing site key).
            </div>
        );
    }

    return (
        <CaptchaErrorBoundary>
            <ReCAPTCHA sitekey={activeSiteKey} onChange={onChange} {...props} />
        </CaptchaErrorBoundary>
    );
};

export default SafeReCAPTCHA;
