import React, { useEffect, useRef, useState } from 'react';

// Declare google object from GSI script for TypeScript
declare global {
  const google: any;
}

interface LoginPageProps {
  onLoginSuccess: (credentialResponse: any) => void;
  onLocalLogin: (username: string) => void;
  onGuestLogin: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, onLocalLogin, onGuestLogin }) => {
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const isInitialized = useRef(false);
  const [username, setUsername] = useState('');

  useEffect(() => {
    if (isInitialized.current) {
        return;
    }

    const initializeGsi = () => {
      if (typeof google === 'undefined' || !google.accounts?.id || !googleButtonRef.current) return;
      
      isInitialized.current = true;
      google.accounts.id.initialize({
        client_id: 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com', // IMPORTANT: Replace with your actual Google Client ID
        callback: onLoginSuccess,
        use_fedcm_for_prompt: true, // Opt-in to FedCM to address GSI warnings
      });

      google.accounts.id.renderButton(
        googleButtonRef.current,
        { theme: 'outline', size: 'large', text: 'signin_with', width: '280' }
      );
      // google.accounts.id.prompt(); // One Tap prompt can be disabled for a cleaner UI if desired
    };
    
    // Check if the script has already loaded.
    if (typeof google !== 'undefined' && google.accounts) {
        initializeGsi();
    } else {
        // If not, wait for it to load.
        const script = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
        if (script) {
            const handleLoad = () => initializeGsi();
            script.addEventListener('load', handleLoad);
            return () => script.removeEventListener('load', handleLoad);
        }
    }
    
  }, [onLoginSuccess]);

  const handleUsernameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLocalLogin(username);
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen w-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="text-center">
        <h1 className="text-6xl md:text-8xl font-bold mb-4 animate-fade-in">
          <span style={{ color: 'var(--accent-600)' }}>XTR</span>
          <span className="text-gray-500 dark:text-gray-400"> Trades</span>
        </h1>
        <p className="text-gray-600 dark:text-gray-300 mb-8">Your professional trading journal.</p>
      </div>

      <div className="w-full max-w-sm p-8 bg-white dark:bg-gray-800 rounded-lg shadow-md">
        <div ref={googleButtonRef} className="flex justify-center"></div>
        
        <div className="flex items-center my-6">
            <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
            <span className="flex-shrink mx-4 text-gray-400 dark:text-gray-500 text-sm">OR</span>
            <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
        </div>

        <form onSubmit={handleUsernameSubmit} className="space-y-4">
            <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700 sr-only">Username</label>
                <input
                    id="username"
                    name="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent-500"
                    placeholder="Enter a username"
                />
            </div>
            <button
                type="submit"
                className="w-full bg-accent-600 hover:bg-accent-700 text-white font-bold py-2 px-4 rounded-md transition duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent-500"
            >
                Continue with Username
            </button>
        </form>
         
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-4 text-center">
            Log in to get started. Data is saved locally to your device.
        </p>

        <div className="mt-4 text-center">
            <button
                onClick={onGuestLogin}
                className="text-sm text-gray-500 dark:text-gray-400 hover:text-accent-600 hover:underline"
            >
                Continue as Guest
            </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;