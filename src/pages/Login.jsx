
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    trackEvent,
    identifyUser,
    startNewSession,
    logAmplitudeIdentity
} from '../analytics/amplitude';

import './Login.css';

export default function Login() {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [demoUser, setDemoUser] = useState('Anitha');
    const [error, setError] = useState('');

    const navigate = useNavigate();

    // Prevent duplicate page-view tracking in React StrictMode
    const pageViewTracked = useRef(false);

    // EV001: Login Page Viewed
    useEffect(() => {
        if (!pageViewTracked.current) {
            trackEvent('Login Page Viewed', {
                page_name: 'Login',
                page_type: 'authentication'
            });

            pageViewTracked.current = true;
        }
    }, []);

    // EV002: Login Button Clicked
    const handleLoginClick = () => {
        trackEvent('Login Button Clicked', {
            page_name: 'Login'
        });
    };

    // Handle login submission
    const handleSubmit = (e) => {
        e.preventDefault();

        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email.trim())) {
            setError('Please enter a valid email address.');

            // EV003: Login Validation Failed
            trackEvent('Login Validation Failed', {
                failure_reason: 'invalid_email',
                page_name: 'Login'
            });

            return;
        }

        // Validate password
        if (password.length < 8) {
            setError('Password must contain at least 8 characters.');

            // EV003: Login Validation Failed
            trackEvent('Login Validation Failed', {
                failure_reason: 'password_too_short',
                page_name: 'Login'
            });

            return;
        }

        setError('');

        const selectedUser = demoUser === 'Ramya'
            ? { name: 'Ramya', userId: 'Ramya_102' }
            : { name: 'Anitha', userId: 'Anitha_101' };

        // Save the demo authentication state and selected identity.
        localStorage.setItem('shoppyglobe_logged_in', 'true');
        localStorage.setItem('shoppyglobe_user_name', selectedUser.name);
        localStorage.setItem('shoppyglobe_user_id', selectedUser.userId);

        // Assign the selected identity before tracking authenticated activity.
        identifyUser(selectedUser.userId);
        logAmplitudeIdentity('Login', selectedUser.name);

        // EV004: Login Successful
        trackEvent('Login Successful', {
            login_method: 'email',
            user_type: 'demo_user',
            user_name: selectedUser.name
        });

        // Start a separate Amplitude session after successful login
        startNewSession();

        // Navigate to Home
        navigate('/');
    };

    return (
        <div className="login-container">

            <div className="login-card">

                <h1>Welcome Back!</h1>

                <p>Login to continue shopping.</p>

                <form onSubmit={handleSubmit} noValidate>

                    <div className="form-group">
                        <label htmlFor="demo-user">Demo user</label>
                        <select
                            id="demo-user"
                            value={demoUser}
                            onChange={(event) => setDemoUser(event.target.value)}
                        >
                            <option value="Anitha">Anitha (Anitha_101)</option>
                            <option value="Ramya">Ramya (Ramya_102)</option>
                        </select>
                    </div>

                    {/* Email */}
                    <div className="form-group">
                        <label htmlFor="email">
                            Email Address
                        </label>

                        <input
                            type="email"
                            id="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    {/* Password */}
                    <div className="form-group">
                        <label htmlFor="password">
                            Password
                        </label>

                        <input
                            type="password"
                            id="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    {/* Error Message */}
                    {error && (
                        <p className="error-message">
                            {error}
                        </p>
                    )}

                    {/* Login Button */}
                    <button
                        type="submit"
                        onClick={handleLoginClick}
                    >
                        Login
                    </button>

                </form>

                <p className="signup-text">
                    Don't have an account? Sign up
                </p>

            </div>

        </div>
    );
}
