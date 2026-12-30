import { lazy, Suspense, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { company } from "../data/content";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import "./PhotoAdmin.css";

const MediaConverter = lazy(() =>
  import("../components/MediaConverter").then((module) => ({ default: module.MediaConverter })),
);

export function PhotoAdmin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [ready, setReady] = useState(!isSupabaseConfigured);

  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;
    void supabase.auth.getSession().then(({ data }) => {
      if (!cancelled) {
        setSignedIn(Boolean(data.session));
        setReady(true);
      }
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
    });
    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setMessage("");
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (error) setMessage(error.message);
  }

  async function onSignOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSignedIn(false);
  }

  return (
    <div className="photo-admin">
      <header className="photo-admin__bar">
        <Link to="/">{company.name}</Link>
        {signedIn ? (
          <button type="button" className="btn btn--dark" onClick={() => void onSignOut()}>
            Sign out
          </button>
        ) : null}
      </header>

      <main className="photo-admin__main">
        <p className="eyebrow">Office</p>
        <h1>Project photos</h1>

        {!isSupabaseConfigured ? (
          <p>
            Photo storage is not connected yet. Add the Supabase URL and anon key, then reload this
            page.
          </p>
        ) : !ready ? (
          <p>Checking sign-in…</p>
        ) : signedIn ? (
          <Suspense fallback={<p>Loading photo tools…</p>}>
            <MediaConverter />
          </Suspense>
        ) : (
          <form className="photo-admin__form" onSubmit={(event) => void onSubmit(event)}>
            <p>Sign in with the office photo account to add gallery photos.</p>
            <label>
              Email
              <input
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>
            {message ? <p className="photo-admin__error">{message}</p> : null}
            <button type="submit" className="btn btn--primary" disabled={busy}>
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
