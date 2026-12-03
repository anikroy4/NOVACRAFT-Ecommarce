import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  loginWithFirebaseGoogle,
  loginWithGoogleToken,
  selectAuth,
} from '../store/slices/authSlice.js';

function GoogleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.69 1.28 6.61l4 3.1c.95-2.84 3.6-4.95 6.72-4.95Z"
      />
    </svg>
  );
}

export default function GoogleSignInButton({ onSuccess, onError, text = 'continue_with' }) {
  const dispatch = useDispatch();
  const { googleClientId, firebaseClientConfigured } = useSelector(selectAuth);
  const containerRef = useRef(null);
  const [gsiReady, setGsiReady] = useState(false);
  const [firebaseBusy, setFirebaseBusy] = useState(false);

  useEffect(() => {
    if (!googleClientId) return undefined;

    const existing = document.getElementById('google-gsi-script');
    const initButton = () => {
      if (!window.google?.accounts?.id || !containerRef.current) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response) => {
          const action = await dispatch(loginWithGoogleToken(response.credential));
          if (loginWithGoogleToken.fulfilled.match(action)) {
            onSuccess?.(action.payload);
          } else {
            onError?.(action.payload || 'Google sign-in failed.');
          }
        },
      });
      containerRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(containerRef.current, {
        theme: 'outline',
        size: 'large',
        width: 380,
        text,
        shape: 'rectangular',
      });
      setGsiReady(true);
    };

    if (existing) {
      if (window.google?.accounts?.id) initButton();
      else existing.addEventListener('load', initButton, { once: true });
      return undefined;
    }

    const script = document.createElement('script');
    script.id = 'google-gsi-script';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initButton;
    document.head.appendChild(script);
    return undefined;
  }, [dispatch, googleClientId, onError, onSuccess, text]);

  const handleFirebaseSignIn = async () => {
    setFirebaseBusy(true);
    const action = await dispatch(loginWithFirebaseGoogle());
    setFirebaseBusy(false);

    if (loginWithFirebaseGoogle.fulfilled.match(action)) {
      onSuccess?.(action.payload);
    } else {
      onError?.(action.payload || 'Firebase Google sign-in failed.');
    }
  };

  return (
    <div className="grid gap-2.5">
      <button
        type="button"
        className="btn btn-secondary btn-full"
        disabled={firebaseBusy}
        onClick={handleFirebaseSignIn}
      >
        <GoogleGlyph />
        <span>
          {firebaseBusy
            ? 'Signing in with Google...'
            : firebaseClientConfigured
            ? 'Continue with Google'
            : 'Continue with Google (Firebase Auth)'}
        </span>
      </button>

      {googleClientId ? (
        <div className="grid min-h-11 place-items-center">
          <div ref={containerRef} />
          {!gsiReady && (
            <span className="text-xs text-ink-subtle">Loading Google Sign-In...</span>
          )}
        </div>
      ) : null}
    </div>
  );
}
