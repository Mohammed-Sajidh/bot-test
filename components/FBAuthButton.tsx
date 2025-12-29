
import React, { useState, useEffect, useCallback } from 'react';
import { Facebook, Loader2, AlertTriangle, ShieldAlert } from 'lucide-react';

interface FBAuthButtonProps {
  onSuccess: (authResponse: any) => void;
  isLoading: boolean;
  label: string;
}

declare global {
  interface Window {
    FB: any;
    fbInitialized: boolean;
  }
}

const FBAuthButton: React.FC<FBAuthButtonProps> = ({ onSuccess, isLoading, label }) => {
  const [isSDKReady, setIsSDKReady] = useState(false);
  const [isHttps, setIsHttps] = useState(true);

  useEffect(() => {
    // Determine if the environment is secure enough for FB Login
    const secure = window.location.protocol === 'https:' || 
                   window.location.hostname === 'localhost' || 
                   window.location.hostname === '127.0.0.1';
    setIsHttps(secure);

    const checkSDK = () => {
      if (window.fbInitialized && window.FB) {
        setIsSDKReady(true);
        return true;
      }
      return false;
    };

    // Check immediately
    if (checkSDK()) return;

    // Listen for custom event
    const handleReady = () => setIsSDKReady(true);
    window.addEventListener('fb-sdk-ready', handleReady);
    
    // Safety polling for 5 seconds
    let attempts = 0;
    const checkInterval = setInterval(() => {
      attempts++;
      if (checkSDK() || attempts > 20) {
        clearInterval(checkInterval);
      }
    }, 250);

    return () => {
      window.removeEventListener('fb-sdk-ready', handleReady);
      clearInterval(checkInterval);
    };
  }, []);

  const handleFBLogin = useCallback(() => {
    if (!isHttps) {
      return; // UI is disabled, but safety check
    }

    if (!window.FB || !window.fbInitialized) {
      console.warn('FB.login attempt before initialization.');
      return;
    }

    // Call FB.getLoginStatus first to ensure session is fresh and SDK is fully responsive
    window.FB.getLoginStatus((statusResponse: any) => {
      window.FB.login((response: any) => {
        if (response.authResponse) {
          onSuccess(response.authResponse);
        } else {
          console.warn('User cancelled login or did not fully authorize.');
        }
      }, { 
        scope: 'leads_retrieval,pages_manage_ads,pages_show_list,pages_read_engagement' 
      });
    });
  }, [isHttps, onSuccess]);

  // If not HTTPS and not localhost, we must block the call entirely as per FB policy
  if (!isHttps) {
    return (
      <div className="flex flex-col items-center p-4 bg-red-50 border border-red-100 rounded-xl max-w-xs text-center">
        <ShieldAlert className="w-8 h-8 text-red-500 mb-2" />
        <h3 className="text-sm font-bold text-red-700 mb-1">Insecure Connection</h3>
        <p className="text-xs text-red-600">
          Facebook Login requires HTTPS. Please reload this page using a secure connection.
        </p>
      </div>
    );
  }

  const buttonDisabled = isLoading || !isSDKReady;

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={handleFBLogin}
        disabled={buttonDisabled}
        className="flex items-center justify-center gap-2 px-6 py-3 bg-[#1877F2] hover:bg-[#166fe5] text-white rounded-lg font-semibold transition-all shadow-md active:scale-95 disabled:opacity-70 disabled:grayscale disabled:cursor-not-allowed"
      >
        {isLoading || !isSDKReady ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <Facebook className="w-5 h-5 fill-current" />
        )}
        {!isSDKReady ? 'Connecting to FB...' : label}
      </button>
      
      {!isSDKReady && (
        <p className="text-[10px] text-slate-400 animate-pulse">
          Initializing Facebook Secure SDK...
        </p>
      )}
    </div>
  );
};

export default FBAuthButton;
