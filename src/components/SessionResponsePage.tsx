import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { createClient } from '../utils/supabase/client';
import { toast } from 'sonner';
import { useVoiceGuide } from '../hooks/useVoiceGuide';
import { useVoiceAccessibility } from '../utils/VoiceAccessibilityContext';
import { useLanguage } from '../utils/i18n/LanguageContext';
import { getVoiceMessage } from '../utils/voiceTranslations';

export default function SessionResponsePage() {
  const navigate = useNavigate();
  const { isVoiceMode, voiceLanguage } = useVoiceAccessibility();
  const { t } = useLanguage();
  const [isGranted, setIsGranted] = useState<boolean | null>(null);
  const [sessionData, setSessionData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Handle voice input for commands
  const handleVoiceInput = useCallback((voiceText: string) => {
    if (!isVoiceMode) return;
    
    const lowerText = voiceText.toLowerCase().trim();
    console.log('Voice command received on session page:', lowerText);
    
    // Check for continue commands
    if (lowerText.includes('continue') || lowerText.includes('proceed') || lowerText.includes('dashboard')) {
      if (isGranted) {
        voiceGuide.speak(getVoiceMessage('proceedDashboard', voiceLanguage || 'en'), () => {
          navigate('/dashboard');
        });
      } else {
        voiceGuide.speak(getVoiceMessage('cannotContinue', voiceLanguage || 'en'));
      }
      return;
    }
    
    // Check for retry commands
    if (lowerText.includes('retry') || lowerText.includes('try again') || lowerText.includes('register')) {
      voiceGuide.speak(getVoiceMessage('redirectRegister', voiceLanguage || 'en'), () => {
        navigate('/register');
      });
      return;
    }
    
    // If no command matched, prompt user
    if (isGranted) {
      voiceGuide.speak(getVoiceMessage('promptContinue', voiceLanguage || 'en'));
    } else {
      voiceGuide.speak(getVoiceMessage('promptRetry', voiceLanguage || 'en'));
    }
  }, [isVoiceMode, isGranted, voiceLanguage, navigate]);

  const voiceGuide = useVoiceGuide({
    page: 'session-response',
    welcomeMessage: '', // Empty - we'll handle it manually in useEffect
    commands: {
      'continue': () => {
        if (isGranted) {
          voiceGuide.speak(getVoiceMessage('proceedDashboard', voiceLanguage || 'en'), () => {
            navigate('/dashboard');
          });
        } else {
          voiceGuide.speak(getVoiceMessage('authInProgress', voiceLanguage || 'en'));
        }
      },
      'proceed': () => {
        if (isGranted) {
          voiceGuide.speak(getVoiceMessage('proceedDashboard', voiceLanguage || 'en'), () => {
            navigate('/dashboard');
          });
        }
      },
      'dashboard': () => {
        if (isGranted) {
          voiceGuide.speak(getVoiceMessage('goingDashboard', voiceLanguage || 'en'), () => {
            navigate('/dashboard');
          });
        }
      },
      'retry': () => {
        voiceGuide.speak(getVoiceMessage('redirectRegister', voiceLanguage || 'en'), () => {
          navigate('/register');
        });
      },
      'try again': () => {
        voiceGuide.speak(getVoiceMessage('redirectRegister', voiceLanguage || 'en'), () => {
          navigate('/register');
        });
      },
    },
    autoStart: false,
    onVoiceInput: handleVoiceInput, // ADDED: Connect voice input handler
  });

  useEffect(() => {
    createVoterSession();
  }, []);
  
  // Announce result when loading completes and start listening
  useEffect(() => {
    if (!loading && isVoiceMode) {
      if (isGranted && sessionData) {
        voiceGuide.speak(getVoiceMessage('authGranted', voiceLanguage || 'en', { 
          userId: sessionData.userID 
        }), () => {
          // Start actively listening for commands
          console.log('Auth granted, starting to listen for voice commands...');
          voiceGuide.listenForInput(handleVoiceInput);
          
          // Also speak instructions for user
          voiceGuide.speak(getVoiceMessage('sayContinue', voiceLanguage || 'en'));
        });
      } else if (isGranted === false) {
        voiceGuide.speak(getVoiceMessage('authDenied', voiceLanguage || 'en'), () => {
          // Start actively listening for commands
          console.log('Auth denied, starting to listen for voice commands...');
          voiceGuide.listenForInput(handleVoiceInput);
          
          // Also speak instructions for user
          voiceGuide.speak(getVoiceMessage('sayRetry', voiceLanguage || 'en'));
        });
      }
    }
  }, [loading, isGranted, sessionData, isVoiceMode, voiceLanguage]);

  // Also start listening when voice mode is turned on after page loads
  useEffect(() => {
    if (!loading && isVoiceMode && !voiceGuide.isListening && !voiceGuide.isSpeaking) {
      // Small delay to ensure everything is ready
      const timer = setTimeout(() => {
        if (isGranted !== null && !voiceGuide.isListening) {
          console.log('Manually starting voice listening on session page');
          voiceGuide.listenForInput(handleVoiceInput);
        }
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [loading, isVoiceMode, isGranted, voiceGuide.isListening, voiceGuide.isSpeaking]);

  const createVoterSession = async () => {
    try {
      const supabase = createClient();
      
      // Get registration data from sessionStorage
      const registrationData = JSON.parse(sessionStorage.getItem('registrationData') || '{}');
      const { name, aadhaar, phone } = registrationData;

      if (!aadhaar || !phone) {
        setIsGranted(false);
        setLoading(false);
        return;
      }

      // Check if voter already exists
      const { data: existingVoter, error: checkError } = await supabase
        .from('voters')
        .select('*')
        .eq('aadhaar_number', aadhaar)
        .single();

      let voterRecord;

      if (existingVoter) {
        // Voter exists, update session status
        const { data: updatedVoter, error: updateError } = await supabase
          .from('voters')
          .update({ session_status: true })
          .eq('id', existingVoter.id)
          .select()
          .single();

        if (updateError) {
          console.error('Error updating voter:', updateError);
          toast.error('Failed to create session');
          setIsGranted(false);
          setLoading(false);
          return;
        }

        voterRecord = updatedVoter;
      } else {
        // Create new voter
        const { data: newVoter, error: insertError } = await supabase
          .from('voters')
          .insert({
            aadhaar_number: aadhaar,
            phone_number: phone,
            has_voted: false,
            session_status: true,
            receipt_id: null
          })
          .select()
          .single();

        if (insertError) {
          console.error('Error creating voter:', insertError);
          console.error('Full error details:', JSON.stringify(insertError, null, 2));
          
          // More specific error messages
          if (insertError.message.includes('permission denied') || insertError.message.includes('policy')) {
            toast.error('Database permission error. Please contact administrator.');
            console.error('💡 FIX: Run /utils/supabase/fix-all-rls.sql in Supabase SQL Editor');
          } else {
            toast.error(`Failed to create voter account: ${insertError.message}`);
          }
          
          setIsGranted(false);
          setLoading(false);
          return;
        }

        voterRecord = newVoter;
      }

      // Store voter ID and session data
      const session = {
        voterID: voterRecord.id,
        userID: `USER-${voterRecord.id.slice(0, 8)}`,
        sessionID: `SESSION-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        timestamp: new Date().toLocaleString('en-IN'),
        aadhaar,
        phone,
        name
      };

      sessionStorage.setItem('sessionData', JSON.stringify(session));
      sessionStorage.setItem('isAuthenticated', 'true');
      sessionStorage.setItem('voterID', voterRecord.id);
      
      setSessionData(session);
      setIsGranted(true);
      setLoading(false);
      
    } catch (err: any) {
      console.error('Session creation error:', err);
      console.error('Error message:', err?.message || 'Unknown error');
      
      // Show more helpful error message
      if (err?.message?.includes('Failed to fetch')) {
        toast.error('Database connection error. Please check Supabase setup.');
        console.error('💡 FIX: The Supabase database needs RLS policies configured.');
        console.error('📖 STEP 1: Go to https://supabase.com/dashboard/project/pjqsobwfoyvsrutmfnta/sql');
        console.error('📖 STEP 2: Copy and paste the SQL from /utils/supabase/fix-all-rls.sql');
        console.error('📖 STEP 3: Click "Run" to execute the SQL');
        console.error('📖 See DATABASE_SETUP.md for detailed instructions');
      } else {
        toast.error('Failed to create session');
      }
      
      setIsGranted(false);
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (isGranted) {
      navigate('/dashboard');
    } else {
      navigate('/register');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header showNav={false} />
        <main className="flex-1 py-12 bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin size-12 border-4 border-[#002B5B] border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-[#002B5B]">{t.creatingSession || 'Creating session...'}</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header showNav={false} />
      
      <main className="flex-1 py-12 bg-gray-50 flex items-center justify-center">
        <div className="container mx-auto px-4">
          <div className="max-w-md mx-auto">
            {/* Voice listening status indicator */}
            {isVoiceMode && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-green-900">
                      Voice Mode Active - Listening for commands
                    </p>
                    {voiceGuide.isListening && (
                      <p className="text-xs text-green-700 mt-1">🎤 Listening for "continue" or "retry"...</p>
                    )}
                    {voiceGuide.isSpeaking && (
                      <p className="text-xs text-green-700 mt-1">🔊 Speaking...</p>
                    )}
                    {!voiceGuide.isListening && !voiceGuide.isSpeaking && (
                      <p className="text-xs text-amber-700 mt-1">
                        💡 Say "{isGranted ? 'continue' : 'retry'}" to {isGranted ? 'go to dashboard' : 'try again'}
                      </p>
                    )}
                  </div>
                  {/* Manual start button */}
                  {!voiceGuide.isListening && !voiceGuide.isSpeaking && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => voiceGuide.listenForInput(handleVoiceInput)}
                      className="text-xs"
                    >
                      Start Listening
                    </Button>
                  )}
                </div>
              </div>
            )}

            <Card className={`border-2 ${isGranted ? 'border-green-500' : 'border-red-500'}`}>
              <CardHeader>
                <CardTitle className={`flex items-center gap-2 ${isGranted ? 'text-green-600' : 'text-red-600'}`}>
                  {isGranted ? (
                    <>
                      <CheckCircle className="size-6" />
                      {t.authenticationGranted || 'Authentication Granted'}
                    </>
                  ) : (
                    <>
                      <XCircle className="size-6" />
                      {t.authenticationDenied || 'Authentication Denied'}
                    </>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {isGranted && sessionData ? (
                    <>
                      <div className={`bg-green-50 border border-green-200 rounded-lg p-4`}>
                        <p className="text-sm text-green-900 mb-4">
                          {t.sessionCreatedSuccess || 'Your identity has been successfully verified. Session created.'}
                        </p>
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between">
                            <span className="text-gray-600">{t.userId || 'User ID:'}</span>
                            <span className="text-green-900 font-mono">{sessionData.userID}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">{t.sessionId || 'Session ID:'}</span>
                            <span className="text-green-900 font-mono">{sessionData.sessionID}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">{t.time || 'Time:'}</span>
                            <span className="text-green-900">{sessionData.timestamp}</span>
                          </div>
                        </div>
                      </div>

                      {/* Voice instructions */}
                      {isVoiceMode && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                          <p className="text-xs text-blue-900 text-center">
                            <strong>Voice Command:</strong> Say "continue" to proceed to dashboard
                          </p>
                        </div>
                      )}

                      <Button 
                        onClick={handleContinue}
                        className="w-full bg-green-600 hover:bg-green-700"
                      >
                        {t.continueToDashboard || 'Continue to Dashboard'}
                      </Button>
                    </>
                  ) : (
                    <>
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <p className="text-sm text-red-900 mb-3">
                          {t.authenticationFailed || 'Authentication failed. Please verify your information and try again.'}
                        </p>
                        <div className="text-xs text-gray-700 space-y-2 bg-white p-3 rounded border border-gray-200">
                          <p className="font-semibold text-red-800">📋 {t.troubleshooting || 'Troubleshooting:'}</p>
                          <ol className="list-decimal list-inside space-y-1">
                            <li>{t.troubleshootStep1 || 'Open browser console (Press F12)'}</li>
                            <li>{t.troubleshootStep2 || 'Look for detailed error messages'}</li>
                            <li>{t.troubleshootStep3 || 'If you see "Failed to fetch", the database needs RLS policies'}</li>
                          </ol>
                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <p className="font-semibold mb-1">{t.quickFix || 'Quick Fix:'}</p>
                            <ol className="list-decimal list-inside space-y-1 text-gray-600">
                              <li>
                                {t.quickFixStep1Part1 || 'Go to '}
                                <a href="https://supabase.com/dashboard/project/pjqsobwfoyvsrutmfnta/sql" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
                                  {t.quickFixStep1Part2 || 'Supabase SQL Editor'}
                                </a>
                              </li>
                              <li>
                                {t.quickFixStep2Part1 || 'Copy SQL from '}
                                <code className="bg-gray-100 px-1 rounded">/utils/supabase/fix-all-rls.sql</code>
                              </li>
                              <li>{t.quickFixStep3 || 'Paste and click "Run"'}</li>
                            </ol>
                          </div>
                          <p className="text-gray-500 mt-2 pt-2 border-t border-gray-200">
                            {t.seeDetailedHelpPart1 || 'See '}
                            <code className="bg-gray-100 px-1 rounded">/TROUBLESHOOTING.md</code>
                            {t.seeDetailedHelpPart2 || ' for detailed help'}
                          </p>
                        </div>
                      </div>

                      {/* Voice instructions */}
                      {isVoiceMode && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                          <p className="text-xs text-blue-900 text-center">
                            <strong>Voice Command:</strong> Say "retry" to go back to registration
                          </p>
                        </div>
                      )}

                      <Button 
                        onClick={handleContinue}
                        variant="outline"
                        className="w-full border-red-500 text-red-600 hover:bg-red-50"
                      >
                        {t.tryAgain || 'Try Again'}
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}