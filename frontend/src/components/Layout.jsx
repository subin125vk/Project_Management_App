import React from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { APP_NAME } from "../labels";
import { clearSession } from "../session";

export default function Layout({ username }) {
    return (
        <>
            <header className="topbar">
                <Link to="/" className="brand">{APP_NAME}</Link>
                <nav aria-label="Main">
                    <NavLink to="/" end>Overview</NavLink>
                    <NavLink to="/projects">Projects</NavLink>
                </nav>
                <div className="account">
                    <span className="username">{username}</span>
                    <button className="quiet" onClick={() => clearSession()}>Sign out</button>
                </div>
            </header>
            <main>
                <Outlet />
            </main>
        </>
    );
}
