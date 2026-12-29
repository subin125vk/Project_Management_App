import React, { useState } from "react";
import { Link } from "react-router-dom";
import { login, register } from "../api";
import { useSubmit } from "../components/Dialog";
import { APP_NAME } from "../labels";
import { getEndReason, setSession } from "../session";

export default function AuthPage({ registering = false }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const { busy, error, submit } = useSubmit(async () =>
        setSession(await (registering ? register : login)({ username, password }))
    );

    return (
        <main className="auth">
            <p className="brand">{APP_NAME}</p>
            <h1>{registering ? "Create your account" : "Sign in"}</h1>
            {!registering && getEndReason() === "expired" && !error && <p>Your session ended. Sign in again to continue.</p>}
            <form onSubmit={submit}>
                <label>
                    Username
                    <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
                </label>
                <label>
                    Password
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete={registering ? "new-password" : "current-password"}
                        minLength={registering ? 8 : undefined}
                        required
                    />
                    {registering && <small>At least 8 characters</small>}
                </label>
                {error && <p className="error" role="alert">{error}</p>}
                <button className="primary" disabled={busy}>{registering ? "Create account" : "Sign in"}</button>
            </form>
            {registering ? (
                <p>Already have an account? <Link to="/login">Sign in</Link></p>
            ) : (
                <p>New here? <Link to="/register">Create an account</Link></p>
            )}
        </main>
    );
}
