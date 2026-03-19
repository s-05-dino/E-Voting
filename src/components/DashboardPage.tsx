import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Vote, CheckCircle, Clock, AlertCircle, BarChart, Shield, Receipt, FileText } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { createClient } from '../utils/supabase/client';
import { toast } from 'sonner';
import { useVoiceGuide } from '../hooks/useVoiceGuide';
import { useVoiceAccessibility } from '../utils/VoiceAccessibilityContext';
import { useLanguage } from '../utils/i18n/LanguageContext';
import { getVoiceMessage } from '../utils/voiceTranslations';



interface Election {
  id: string;
  name: string;
  constituency: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { isVoiceMode, voiceLanguage } = useVoiceAccessibility();
  const { t } = useLanguage();
  const hasAnnounced = useRef(false);
  const voiceGuideRef = useRef<any>(null);
  
  // Get session data
  const sessionData = JSON.parse(sessionStorage.getItem('sessionData') || '{}');
  const isAuthenticated = sessionStorage.getItem('isAuthenticated') === 'true';
  const voterID = sessionStorage.getItem('voterID');
  
  const [hasVoted, setHasVoted] = useState(false);
  const [voteReceipt, setVoteReceipt] = useState<string | null>(null);
  const [elections, setElections] = useState<Election[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Handle voice input for commands - FIXED: Added proper dependencies
  const handleVoiceInput = useCallback((voiceText: string) => {
    if (!isVoiceMode || !voiceGuideRef.current) return;
    
    const lowerText = voiceText.toLowerCase().trim();
    console.log('Dashboard voice command received:', lowerText);
    
    // Check for vote command
    if (lowerText.includes('vote') || lowerText.includes('cast vote') || lowerText.includes('ballot')) {
      if (hasVoted) {
        voiceGuideRef.current.speak(getVoiceMessage('alreadyVoted', voiceLanguage || 'en'), () => {
          voiceGuideRef.current?.listenForInput(handleVoiceInput);
        });
      } else if (elections.length > 0) {
        voiceGuideRef.current.speak(getVoiceMessage('navigatingToBallot', voiceLanguage || 'en'), () => {
          handleStartVoting(elections[0]);
        });
      } else {
        voiceGuideRef.current.speak(getVoiceMessage('noActiveElectionsVoice', voiceLanguage || 'en'), () => {
          voiceGuideRef.current?.listenForInput(handleVoiceInput);
        });
      }
      return;
    }
    
    // Check for results command
    if (lowerText.includes('results') || lowerText.includes('view results') || lowerText.includes('see results')) {
      voiceGuideRef.current.speak(getVoiceMessage('navigatingToResults', voiceLanguage || 'en'), () => {
        navigate('/results');
      });
      return;
    }
    
    // Check for receipt command
    if (lowerText.includes('receipt') || lowerText.includes('view receipt') || lowerText.includes('my receipt')) {
      if (hasVoted) {
        voiceGuideRef.current.speak(getVoiceMessage('navigatingToReceipt', voiceLanguage || 'en'), () => {
          navigate('/receipt-history');
        });
      } else {
        voiceGuideRef.current.speak(getVoiceMessage('noVoteReceipt', voiceLanguage || 'en'), () => {
          voiceGuideRef.current?.listenForInput(handleVoiceInput);
        });
      }
      return;
    }
    
    // Check for help command
    if (lowerText.includes('help') || lowerText.includes('instructions') || lowerText.includes('what can i say')) {
      if (hasVoted) {
        voiceGuideRef.current.speak(getVoiceMessage('dashboardHelpVoted', voiceLanguage || 'en'));
      } else if (elections.length > 0) {
        voiceGuideRef.current.speak(getVoiceMessage('dashboardHelpActive', voiceLanguage || 'en'));
      } else {
        voiceGuideRef.current.speak(getVoiceMessage('dashboardHelpNoElections', voiceLanguage || 'en'));
      }
      return;
    }
    
    // If no command matched, prompt user
    if (hasVoted) {
      voiceGuideRef.current.speak(getVoiceMessage('promptAfterVote', voiceLanguage || 'en'));
    } else if (elections.length > 0) {
      voiceGuideRef.current.speak(getVoiceMessage('promptActiveElection', voiceLanguage || 'en', { 
        electionName: elections[0]?.name || t.theElection || 'the election' 
      }));
    } else {
      voiceGuideRef.current.speak(getVoiceMessage('promptNoElections', voiceLanguage || 'en'));
    }
  }, [isVoiceMode, hasVoted, elections, voiceLanguage, navigate, t.theElection]);

  const voiceGuide = useVoiceGuide({
    page: 'dashboard',
    welcomeMessage: '', // We'll handle the welcome message manually
    commands: {}, // Using handleVoiceInput instead of separate commands to avoid duplication
    autoStart: false,
    onVoiceInput: handleVoiceInput,
  });

  // Store voiceGuide in ref for stable reference
  useEffect(() => {
    voiceGuideRef.current = voiceGuide;
  }, [voiceGuide]);

  const handleStartVoting = (election: Election) => {
    if (voiceGuideRef.current?.isListening) {
      voiceGuideRef.current.stopListening();
    }
    sessionStorage.setItem('currentElectionID', election.id);
    navigate('/ballot-loading');
  };

  useEffect(() => {
    if (voterID) {
      loadActiveElections();
    } else {
      setLoading(false);
      toast.error(t.sessionExpired || 'Session expired. Please login again.');
      navigate('/login');
    }
  }, [voterID, navigate, t.sessionExpired]);

  const loadActiveElections = async () => {
    setLoading(true);
    setError(null);

    try {
      console.log('🔍 Dashboard: Loading data...', { voterID });
      
      const supabase = createClient();

      // Load voter data
      const { data: voterData, error: voterError } = await supabase
        .from('voters')
        .select('has_voted, receipt_id')
        .eq('id', voterID)
        .single();

      if (voterError) {
        console.error('❌ Error loading voter data:', voterError);
        setError(t.failedLoadVoterInfo || 'Failed to load voter information');
        setLoading(false);
        return;
      }

      setHasVoted(voterData?.has_voted || false);
      setVoteReceipt(voterData?.receipt_id || null);

      // Load active elections
      const { data: electionsData, error: electionsError } = await supabase
        .from('elections')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (electionsError) {
        console.error('❌ Error loading elections:', electionsError);
        setError(t.failedLoadElections || 'Failed to load elections');
        setLoading(false);
        return;
      }

      if (!electionsData || electionsData.length === 0) {
        console.log('⚠️ No active elections found');
        setElections([]);
        setLoading(false);
        return;
      }

      console.log('✅ Dashboard: Successfully loaded data');
      setElections(electionsData);
    } catch (err) {
      console.error('❌ Dashboard: Error loading elections:', err);
      toast.error(t.failedLoadElections || 'Failed to load elections');
    } finally {
      setLoading(false);
    }
  };

  const checkVotedInElection = async (electionId: string): Promise<boolean> => {
    if (!voterID) {
      return false;
    }
    
    try {
      const supabase = createClient();
      
      const { data, error } = await supabase
        .from('votes')
        .select('id')
        .eq('voter_id', voterID)
        .eq('election_id', electionId);

      if (error) {
        console.error('❌ Error checking vote status:', error);
        return false;
      }

      return data && data.length > 0;
    } catch (err) {
      console.error('❌ Exception checking vote status:', err);
      return false;
    }
  };

  const handleProceedToVote = async (electionId: string) => {
    console.log('🗳️ handleProceedToVote called for election:', electionId);
    
    if (!voterID) {
      toast.error(t.voterIdNotFound || 'Voter ID not found. Please login again.');
      navigate('/login');
      return;
    }

    // Check if already voted
    const hasVotedInThisElection = await checkVotedInElection(electionId);
    
    if (hasVotedInThisElection) {
      toast.error(t.alreadyVotedThisElection || 'You have already voted in this election!');
      return;
    }

    // Store the election ID
    sessionStorage.setItem('currentElectionID', electionId);
    
    // Stop voice listening before navigation
    if (voiceGuideRef.current?.isListening) {
      voiceGuideRef.current.stopListening();
    }
    
    navigate('/ballot-loading');
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (voiceGuideRef.current?.isListening) {
        voiceGuideRef.current.stopListening();
      }
    };
  }, []);

  // Announce when elections and voting status are loaded
  useEffect(() => {
    if (!loading && isVoiceMode && !hasAnnounced.current && voiceGuideRef.current) {
      let welcomeMessage = '';
      
      if (hasVoted) {
        welcomeMessage = getVoiceMessage('dashboardWelcomeVoted', voiceLanguage || 'en');
      } else if (elections.length > 0) {
        welcomeMessage = getVoiceMessage('dashboardWelcomeActive', voiceLanguage || 'en', { 
          electionName: elections[0]?.name || t.theElection || 'the election' 
        });
      } else {
        welcomeMessage = getVoiceMessage('dashboardWelcomeNoElections', voiceLanguage || 'en');
      }
      
      voiceGuideRef.current.speak(welcomeMessage, () => {
        // Start listening for commands after welcome message
        console.log('Dashboard: Welcome message complete, starting to listen...');
        voiceGuideRef.current?.listenForInput(handleVoiceInput);
      });
      
      hasAnnounced.current = true;
    }
  }, [loading, hasVoted, elections, isVoiceMode, voiceLanguage, handleVoiceInput, t.theElection]);

  // Also start listening if voice mode is turned on after page loads
  useEffect(() => {
    if (!loading && isVoiceMode && !voiceGuide.isListening && !voiceGuide.isSpeaking && hasAnnounced.current) {
      const timer = setTimeout(() => {
        if (isVoiceMode && !voiceGuide.isListening && voiceGuideRef.current) {
          console.log('Dashboard: Manually starting voice listening');
          voiceGuideRef.current.listenForInput(handleVoiceInput);
        }
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [loading, isVoiceMode, voiceGuide.isListening, voiceGuide.isSpeaking, handleVoiceInput]);

  // Handle page visibility changes
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && voterID) {
        console.log('🔄 Dashboard: Page visible, reloading elections...');
        loadActiveElections();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [voterID]);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header showNav={false} />
        <main className="flex-1 py-12 bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin size-12 border-4 border-[#002B5B] border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-[#002B5B]">{t.loading || 'Loading...'}</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header showNav={false} />
      
      <main className="flex-1 py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          {/* Voice listening status indicator */}
          {isVoiceMode && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-900">
                    {t.voiceModeActive || 'Voice Mode Active - Listening for commands'}
                  </p>
                  {voiceGuide.isListening && (
                    <p className="text-xs text-green-700 mt-1">
                      {t.listeningForCommands || '🎤 Listening for voice commands...'}
                    </p>
                  )}
                  {voiceGuide.isSpeaking && (
                    <p className="text-xs text-green-700 mt-1">{t.speaking || '🔊 Speaking...'}</p>
                  )}
                  {!voiceGuide.isListening && !voiceGuide.isSpeaking && (
                    <p className="text-xs text-amber-700 mt-1">
                      💡 {t.sayToNavigate || 'Say "vote", "results", or "receipt" to navigate'}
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
                    {t.startListening || 'Start Listening'}
                  </Button>
                )}
              </div>
              
              {/* Voice command suggestions based on state */}
              {hasVoted ? (
                <p className="text-xs text-blue-700 mt-2">
                  <strong>{t.commands || 'Commands'}:</strong> {t.resultsCommandDesc || '"results" (view election results)'}, {t.receiptCommandDesc || '"receipt" (view your vote receipt)'}
                </p>
              ) : elections.length > 0 ? (
                <p className="text-xs text-blue-700 mt-2">
                  <strong>{t.commands || 'Commands'}:</strong> {t.voteCommandDesc || '"vote" (cast your vote)'}, {t.resultsCommandDesc || '"results" (view election results)'}
                </p>
              ) : (
                <p className="text-xs text-blue-700 mt-2">
                  <strong>{t.commands || 'Commands'}:</strong> {t.resultsCommandDesc || '"results" (view election results)'}
                </p>
              )}
            </div>
          )}

          <div className="mb-6">
            <h1 className="text-[#002B5B] mb-2">{t.voterDashboard || 'Voter Dashboard'}</h1>
            <p className="text-gray-600">{t.welcomeMessage || 'Welcome to your voting dashboard'}</p>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Voting Card */}
            <div className="lg:col-span-2 space-y-6">
              {/* Session Status Card */}
              <Card className="border-2 border-[#002B5B]">
                <CardHeader>
                  <CardTitle className="text-[#002B5B] flex items-center gap-2">
                    <Shield className="size-5" />
                    {t.sessionStatus || 'Session Status'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{t.status || 'Status'}:</span>
                      <Badge className={isAuthenticated ? 'bg-green-500' : 'bg-red-500'}>
                        {isAuthenticated ? t.active || 'Active' : t.inactive || 'Inactive'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{t.userID || 'User ID'}:</span>
                      <span className="text-sm text-[#002B5B] font-mono">{sessionData.userID || 'N/A'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{t.sessionID || 'Session ID'}:</span>
                      <span className="text-sm text-[#002B5B] font-mono">{sessionData.sessionID || 'N/A'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{t.hasVoted || 'Has Voted'}:</span>
                      <Badge variant={hasVoted ? 'default' : 'outline'} className={hasVoted ? 'bg-green-500' : ''}>
                        {hasVoted ? t.yes || 'Yes' : t.no || 'No'}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Election Card */}
              {elections.length === 0 ? (
                <Card className="border-2 border-amber-500">
                  <CardContent className="py-12 text-center">
                    <AlertCircle className="size-12 text-amber-600 mx-auto mb-4" />
                    <p className="text-[#002B5B] mb-2">{t.noActiveElections || 'No Active Elections'}</p>
                    <p className="text-sm text-gray-600">
                      {t.noElectionsDesc || 'There are currently no active elections. Please check back later.'}
                    </p>
                  </CardContent>
                </Card>
              ) : (
                elections.map(election => (
                  <Card key={election.id} className="border-2 border-[#002B5B]">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-[#002B5B] flex items-center gap-2">
                            <Vote className="size-5" />
                            {election.name}
                          </CardTitle>
                          <CardDescription className="mt-2">
                            {t.electionID || 'Election ID'}: {election.id.slice(0, 18)}...
                          </CardDescription>
                        </div>
                        <Badge className="bg-green-500 hover:bg-green-600">
                          <Clock className="size-3 mr-1" />
                          {t.active || 'Active'}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="bg-blue-50 rounded-lg p-4">
                          <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-gray-600">{t.schedule || 'Schedule'}</p>
                              <p className="text-[#002B5B]">
                                {new Date(election.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} - {new Date(election.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">{t.constituency || 'Constituency'}</p>
                              <p className="text-[#002B5B]">{election.constituency}</p>
                            </div>
                          </div>
                        </div>

                        {hasVoted ? (
                          <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
                            <CheckCircle className="size-5 text-green-600 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="text-green-900">
                                {t.votedSuccess || 'You have successfully cast your vote!'}
                              </p>
                              <p className="text-sm text-green-700 mt-1">
                                {t.votedThankYou || 'Thank you for participating in the democratic process.'}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
                              <AlertCircle className="size-5 text-amber-600 flex-shrink-0 mt-0.5" />
                              <div>
                                <p className="text-amber-900">
                                  {t.notVotedYet || 'You have not voted in this election yet.'}
                                </p>
                                <p className="text-sm text-amber-700 mt-1">
                                  {t.castVoteSoon || 'Cast your vote to make your voice heard.'}
                                </p>
                              </div>
                            </div>

                            <Button 
                              onClick={() => handleProceedToVote(election.id)}
                              className="w-full bg-[#FF9933] hover:bg-[#E88A2E] text-white"
                              size="lg"
                            >
                              <Vote className="size-4 mr-2" />
                              {t.proceedToVote || 'Proceed to Vote'}
                            </Button>
                          </>
                        )}

                        <Button
                          onClick={() => {
                            sessionStorage.setItem('currentElectionID', election.id);
                            navigate('/results');
                          }}
                          variant="outline"
                          className="w-full"
                        >
                          <BarChart className="size-4 mr-2" />
                          {t.viewElectionResults || 'View Election Results'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Voter Info Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-[#002B5B]">{t.voterInformation || 'Voter Information'}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{t.name || 'Name'}:</span>
                      <span className="text-[#002B5B]">{sessionData.name || 'N/A'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{t.aadhaar || 'Aadhaar'}:</span>
                      <span className="text-[#002B5B] font-mono">
                        {sessionData.aadhaar ? `XXXX-XXXX-${sessionData.aadhaar?.slice(-4)}` : 'N/A'}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Vote Receipt Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-[#002B5B] flex items-center gap-2">
                    <Receipt className="size-5" />
                    {t.voteReceipt || 'Vote Receipt'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {hasVoted && voteReceipt ? (
                    <div className="space-y-3">
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                        <p className="text-xs text-gray-600 mb-1">{t.receiptID || 'Receipt ID'}</p>
                        <p className="text-xs text-[#002B5B] font-mono break-all">{voteReceipt}</p>
                      </div>
                      <Button
                        onClick={() => navigate('/receipt-history')}
                        variant="outline"
                        className="w-full"
                        size="sm"
                      >
                        {t.viewReceiptHistory || 'View Receipt History'}
                      </Button>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">{t.noReceipt || 'No receipt available'}</p>
                  )}
                </CardContent>
              </Card>

              {/* Instructions */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-[#002B5B] flex items-center gap-2">
                    <FileText className="size-5" />
                    {t.instructions || 'Instructions'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-start gap-2">
                      <span className="text-[#FF9933] mt-1">•</span>
                      <span>{t.instruction1 || 'Review your voter information above'}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#FF9933] mt-1">•</span>
                      <span>{t.instruction2 || 'Click "Proceed to Vote" to cast your ballot'}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#FF9933] mt-1">•</span>
                      <span>{t.instruction3 || 'View results after voting'}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#FF9933] mt-1">•</span>
                      <span>{t.instruction4 || 'Save your vote receipt for verification'}</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}