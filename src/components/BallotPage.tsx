import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Vote, CheckCircle } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { createClient } from '../utils/supabase/client';
import { toast } from 'sonner';
import VoiceVotingInterface from './VoiceVotingInterface';
import { useLanguage } from '../utils/i18n/LanguageContext';
import { useVoiceGuide } from '../hooks/useVoiceGuide';
import { useVoiceAccessibility } from '../utils/VoiceAccessibilityContext';
import { getVoiceMessage } from '../utils/voiceTranslations';

interface Candidate {
  id: string;
  name: string;
  party: string;
  symbol: string;
  description: string;
}

interface Election {
  id: string;
  name: string;
  constituency: string;
}

export default function BallotPage() {
  const navigate = useNavigate();
  const [selectedCandidate, setSelectedCandidate] = useState<string>('');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [election, setElection] = useState<Election | null>(null);
  const [loading, setLoading] = useState(true);
  const voterID = sessionStorage.getItem('voterID');
  const { language, t } = useLanguage();
  const { isVoiceMode, voiceLanguage } = useVoiceAccessibility();
  const hasAnnounced = useRef(false); // Track if we've already announced

  // Generate voice guidance message for candidates
  const generateCandidatesMessage = () => {
    if (candidates.length === 0) {
      return getVoiceMessage('noCandidatesAvailable', voiceLanguage || 'en');
    }
    
    const candidateList = candidates.map((c, idx) => {
      const numberWord = getVoiceMessage(`number${idx + 1}`, voiceLanguage || 'en') || String(idx + 1);
      return getVoiceMessage('candidateListItem', voiceLanguage || 'en', {
        number: numberWord,
        name: c.name,
        party: c.party
      });
    }).join(' ');
    
    return getVoiceMessage('candidateListIntro', voiceLanguage || 'en', { 
      count: candidates.length 
    }) + ' ' + candidateList + ' ' + getVoiceMessage('selectionInstructions', voiceLanguage || 'en');
  };

  // Handle voice input for commands
  const handleVoiceInput = useCallback((voiceText: string) => {
    if (!isVoiceMode) return;
    
    const lowerText = voiceText.toLowerCase().trim();
    console.log('Ballot voice command received:', lowerText);
    
    // Check for candidate selection by number
    for (let i = 0; i < candidates.length; i++) {
      const numberWord = getVoiceMessage(`number${i + 1}`, voiceLanguage || 'en') || String(i + 1);
      if (lowerText.includes(numberWord) || lowerText.includes(`candidate ${i + 1}`) || lowerText.includes(`option ${i + 1}`)) {
        const candidate = candidates[i];
        setSelectedCandidate(candidate.id);
        voiceGuide.speak(getVoiceMessage('candidateSelectedVoice', voiceLanguage || 'en', {
          name: candidate.name,
          party: candidate.party
        }), () => {
          voiceGuide.listenForInput(handleVoiceInput); // Restart listening
        });
        return;
      }
    }
    
    // Check for candidate selection by name
    candidates.forEach((candidate, index) => {
      const candidateName = candidate.name.toLowerCase();
      const partyName = candidate.party.toLowerCase();
      
      if (lowerText.includes(candidateName) || lowerText.includes(partyName)) {
        setSelectedCandidate(candidate.id);
        voiceGuide.speak(getVoiceMessage('candidateSelectedVoice', voiceLanguage || 'en', {
          name: candidate.name,
          party: candidate.party
        }), () => {
          voiceGuide.listenForInput(handleVoiceInput); // Restart listening
        });
        return;
      }
    });
    
    // Check for confirm command
    if (lowerText.includes('confirm') || lowerText.includes('cast vote') || lowerText.includes('submit')) {
      if (!selectedCandidate) {
        voiceGuide.speak(getVoiceMessage('noCandidateSelected', voiceLanguage || 'en'), () => {
          voiceGuide.listenForInput(handleVoiceInput); // Restart listening
        });
        return;
      }
      handleVoiceVote();
      return;
    }
    
    // Check for change command
    if (lowerText.includes('change') || lowerText.includes('clear') || lowerText.includes('select again')) {
      setSelectedCandidate('');
      voiceGuide.speak(getVoiceMessage('selectionCleared', voiceLanguage || 'en'), () => {
        voiceGuide.speak(generateCandidatesMessage(), () => {
          voiceGuide.listenForInput(handleVoiceInput); // Restart listening
        });
      });
      return;
    }
    
    // Check for list candidates command
    if (lowerText.includes('list') || lowerText.includes('candidates') || lowerText.includes('options')) {
      voiceGuide.speak(generateCandidatesMessage(), () => {
        voiceGuide.listenForInput(handleVoiceInput); // Restart listening
      });
      return;
    }
    
    // Check for help command
    if (lowerText.includes('help') || lowerText.includes('instructions') || lowerText.includes('what can i say')) {
      voiceGuide.speak(getVoiceMessage('ballotHelp', voiceLanguage || 'en'), () => {
        voiceGuide.listenForInput(handleVoiceInput); // Restart listening
      });
      return;
    }
    
    // If no command matched, prompt user
    if (selectedCandidate) {
      const candidate = candidates.find(c => c.id === selectedCandidate);
      if (candidate) {
        voiceGuide.speak(getVoiceMessage('promptAfterSelection', voiceLanguage || 'en', {
          name: candidate.name,
          party: candidate.party
        }));
      }
    } else {
      voiceGuide.speak(getVoiceMessage('promptSelectCandidate', voiceLanguage || 'en'));
    }
  }, [isVoiceMode, candidates, selectedCandidate, voiceLanguage]);

  const voiceGuide = useVoiceGuide({
    page: 'ballot',
    welcomeMessage: '', // Empty - we'll handle manually in useEffect
    commands: {
      ...candidates.reduce((acc, candidate, idx) => {
        // Add commands for candidate numbers
        const numberWord = getVoiceMessage(`number${idx + 1}`, voiceLanguage || 'en') || String(idx + 1);
        acc[`candidate ${numberWord}`] = () => {
          setSelectedCandidate(candidate.id);
          voiceGuide.speak(getVoiceMessage('candidateSelectedVoice', voiceLanguage || 'en', {
            name: candidate.name,
            party: candidate.party
          }), () => {
            voiceGuide.listenForInput(handleVoiceInput); // Restart listening after speaking
          });
        };
        
        // Add commands for candidate names
        const nameParts = candidate.name.toLowerCase().split(' ');
        nameParts.forEach(part => {
          if (part.length > 3) { // Only match meaningful name parts
            acc[part] = () => {
              setSelectedCandidate(candidate.id);
              voiceGuide.speak(getVoiceMessage('candidateSelectedVoice', voiceLanguage || 'en', {
                name: candidate.name,
                party: candidate.party
              }), () => {
                voiceGuide.listenForInput(handleVoiceInput); // Restart listening after speaking
              });
            };
          }
        });
        
        return acc;
      }, {} as Record<string, () => void>),
      'confirm': () => {
        if (!selectedCandidate) {
          voiceGuide.speak(getVoiceMessage('noCandidateSelected', voiceLanguage || 'en'), () => {
            voiceGuide.listenForInput(handleVoiceInput); // Restart listening after speaking
          });
          return;
        }
        handleVoiceVote();
      },
      'change': () => {
        setSelectedCandidate('');
        voiceGuide.speak(getVoiceMessage('selectionCleared', voiceLanguage || 'en'), () => {
          voiceGuide.speak(generateCandidatesMessage(), () => {
            voiceGuide.listenForInput(handleVoiceInput); // Restart listening after speaking
          });
        });
      },
      'list candidates': () => {
        voiceGuide.speak(generateCandidatesMessage(), () => {
          voiceGuide.listenForInput(handleVoiceInput); // Restart listening after speaking
        });
      },
    },
    autoStart: false, // Disabled - we control it manually
    onVoiceInput: handleVoiceInput, // Connect voice input handler
  });

  // Announce when candidates are loaded AND start listening
  useEffect(() => {
    if (!loading && election && candidates.length > 0 && isVoiceMode && !hasAnnounced.current) {
      const message = getVoiceMessage('ballotWelcome', voiceLanguage || 'en', {
        electionName: election.name,
        constituency: election.constituency
      }) + ' ' + generateCandidatesMessage();
      
      voiceGuide.speak(message, () => {
        // IMPORTANT: Start listening after announcement
        console.log('Ballot: Welcome message complete, starting to listen...');
        voiceGuide.listenForInput(handleVoiceInput);
      });
      hasAnnounced.current = true; // Prevent re-announcing
    }
  }, [loading, election, candidates, isVoiceMode, voiceLanguage]);

  // Also start listening if voice mode is turned on after page loads
  useEffect(() => {
    if (!loading && isVoiceMode && !voiceGuide.isListening && !voiceGuide.isSpeaking && hasAnnounced.current) {
      // Small delay to ensure everything is ready
      const timer = setTimeout(() => {
        if (isVoiceMode && !voiceGuide.isListening) {
          console.log('Ballot: Manually starting voice listening');
          voiceGuide.listenForInput(handleVoiceInput);
        }
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [loading, isVoiceMode, voiceGuide.isListening, voiceGuide.isSpeaking]);

  const handleVoiceVote = () => {
    const candidate = candidates.find(c => c.id === selectedCandidate);
    if (!candidate) return;

    voiceGuide.confirmAction(
      getVoiceMessage('voteConfirmationPrompt', voiceLanguage || 'en', {
        name: candidate.name,
        party: candidate.party
      }),
      () => {
        voiceGuide.speak(getVoiceMessage('submittingVote', voiceLanguage || 'en'), () => {
          handleCastVote();
        });
      },
      () => {
        voiceGuide.speak(getVoiceMessage('voteCancelled', voiceLanguage || 'en'), () => {
          voiceGuide.listenForInput(handleVoiceInput); // Restart listening
        });
      }
    );
  };

  useEffect(() => {
    loadElectionAndCandidates();
  }, []);

  const checkIfVotedInElection = async (electionId: string) => {
    if (!voterID) return false;

    try {
      const supabase = createClient();
      
      console.log('🔍 BallotPage: Checking global voting status...', { voterID });
      
      // Check global has_voted flag in voters table
      const { data: voterData, error: voterError } = await supabase
        .from('voters')
        .select('has_voted')
        .eq('id', voterID)
        .single();

      console.log('📊 BallotPage voter check result:', { voterData, voterError });

      if (voterData && voterData.has_voted) {
        console.warn('⚠️ Voter has already cast their vote, redirecting...');
        toast.error('You have already cast your vote. Only one vote is allowed per Aadhaar.');
        navigate('/dashboard');
        return true;
      }
      
      return false;
    } catch (err) {
      console.error('❌ Error checking voter status:', err);
      return false;
    }
  };

  const loadElectionAndCandidates = async () => {
    try {
      const supabase = createClient();
      
      // Get the election ID from sessionStorage (set by dashboard)
      const electionId = sessionStorage.getItem('currentElectionID');
      
      console.log('🔍 BallotPage: Loading election from sessionStorage:', electionId);
      
      if (!electionId) {
        console.warn('⚠️ No election ID in sessionStorage, searching for active election...');
        // Fallback: Find an active election
        const { data: electionsData, error: electionsError } = await supabase
          .from('elections')
          .select('id, name, constituency')
          .eq('is_active', true)
          .order('created_at', { ascending: false })
          .limit(1);

        console.log('📊 Elections query result:', { electionsData, electionsError });

        if (electionsError || !electionsData || electionsData.length === 0) {
          console.error('❌ No active election found');
          toast.error('No active elections available');
          setLoading(false);
          return;
        }

        const activeElection = electionsData[0];
        console.log('✅ Found active election (fallback):', activeElection);
        setElection(activeElection);
        sessionStorage.setItem('currentElectionID', activeElection.id);
        
        // Check if already voted in this election
        const hasVoted = await checkIfVotedInElection(activeElection.id);
        if (hasVoted) return;
        
        await loadCandidatesForElection(activeElection.id);
      } else {
        // Load the specific election
        const { data: electionData, error: electionError } = await supabase
          .from('elections')
          .select('id, name, constituency')
          .eq('id', electionId)
          .single();

        console.log('📊 Election query result:', { electionData, electionError });

        if (electionError || !electionData) {
          console.error('❌ Error loading election:', electionError);
          toast.error('Failed to load election');
          setLoading(false);
          return;
        }

        console.log('✅ Loaded election:', electionData);
        setElection(electionData);
        
        // Check if already voted in this election
        const hasVoted = await checkIfVotedInElection(electionId);
        if (hasVoted) return;
        
        await loadCandidatesForElection(electionId);
      }
    } catch (err) {
      console.error('❌ Error:', err);
      toast.error('Failed to load ballot');
      setLoading(false);
    }
  };

  const loadCandidatesForElection = async (electionId: string) => {
    try {
      const supabase = createClient();
      
      console.log('🔍 Loading candidates for election:', electionId);
      
      const { data: candidatesData, error: candidatesError } = await supabase
        .from('candidates')
        .select('*')
        .eq('election_id', electionId);

      console.log('📊 Candidates query result:', { candidatesData, candidatesError });

      if (candidatesError) {
        console.error('❌ Error loading candidates:', candidatesError);
        toast.error('Failed to load candidates');
      } else if (candidatesData) {
        if (candidatesData.length === 0) {
          console.warn('⚠️ No candidates found for election:', electionId);
          toast.error('No candidates registered for this election');
        } else {
          console.log('✅ Found candidates:', candidatesData.length);
        }
        setCandidates(candidatesData);
      }
    } catch (err) {
      console.error('❌ Error loading candidates:', err);
      toast.error('Failed to load candidates');
    } finally {
      setLoading(false);
    }
  };

  const handleCastVote = () => {
    if (!selectedCandidate) {
      toast.error('Please select a candidate');
      return;
    }

    if (!election) {
      toast.error('No active election found');
      return;
    }

    // Store selected candidate and navigate to validation
    sessionStorage.setItem('selectedCandidateID', selectedCandidate);
    navigate('/validating-vote');
  };

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header showNav={false} />
        <main className="flex-1 py-12 bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin size-12 border-4 border-[#002B5B] border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-[#002B5B]">{t.loading || 'Loading ballot...'}</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!election || candidates.length === 0) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header showNav={false} />
        <main className="flex-1 py-12 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto">
              <Card className="border-2 border-amber-500">
                <CardContent className="py-12 text-center">
                  <p className="text-[#002B5B] mb-2">{t.noActiveElections || 'No Active Elections'}</p>
                  <p className="text-sm text-gray-600 mb-4">
                    {!election ? t.noElectionsDesc || 'There are currently no active elections.' : t.noCandidatesDesc || 'No candidates have been registered yet.'}
                  </p>
                  <Button onClick={() => navigate('/dashboard')} variant="outline">
                    {t.backToDashboard || 'Back to Dashboard'}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header showNav={false} />
      
      <main className="flex-1 py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            {/* Voice listening status indicator */}
            {isVoiceMode && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-green-900">
                      Voice Mode Active - Listening for candidate selection
                    </p>
                    {voiceGuide.isListening && (
                      <p className="text-xs text-green-700 mt-1">
                        🎤 Listening for candidate selection...
                      </p>
                    )}
                    {voiceGuide.isSpeaking && (
                      <p className="text-xs text-green-700 mt-1">🔊 Speaking...</p>
                    )}
                    {!voiceGuide.isListening && !voiceGuide.isSpeaking && (
                      <p className="text-xs text-amber-700 mt-1">
                        💡 Say candidate number or name to select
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
                
                {/* Voice command suggestions */}
                {selectedCandidate ? (
                  <p className="text-xs text-blue-700 mt-2">
                    <strong>Selected:</strong> {candidates.find(c => c.id === selectedCandidate)?.name}. 
                    Say "confirm" to vote or "change" to select another.
                  </p>
                ) : (
                  <p className="text-xs text-blue-700 mt-2">
                    <strong>Commands:</strong> Say candidate number (1-{candidates.length}) or name. 
                    Say "list candidates" to hear options.
                  </p>
                )}
              </div>
            )}

            {/* Election Info */}
            <Card className="mb-6 border-2 border-[#002B5B]">
              <CardContent className="pt-6">
                <div className="text-center">
                  <h1 className="text-[#002B5B] mb-2">{election.name}</h1>
                  <p className="text-gray-600">{election.constituency}</p>
                  <Badge className="bg-green-500 mt-2">{t.activeElection || 'Active Election'}</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Voice Voting Interface */}
            <VoiceVotingInterface
              candidates={candidates}
              selectedCandidate={selectedCandidate}
              onSelectCandidate={setSelectedCandidate}
              electionName={election.name}
            />

            <Card>
              <CardContent className="pt-6">
                <div className="mb-6">
                  <h2 className="text-[#002B5B] mb-2">{t.electronicBallot || 'Electronic Ballot'}</h2>
                  <p className="text-sm text-gray-600">{t.selectCandidateBelow || 'Select your preferred candidate below'}</p>
                </div>

                <RadioGroup value={selectedCandidate} onValueChange={setSelectedCandidate}>
                  <div className="space-y-3">
                    {candidates.map((candidate) => (
                      <div
                        key={candidate.id}
                        className={`border-2 rounded-lg p-4 transition-all cursor-pointer ${
                          selectedCandidate === candidate.id
                            ? 'border-[#FF9933] bg-orange-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setSelectedCandidate(candidate.id)}
                      >
                        <div className="flex items-center">
                          <RadioGroupItem value={candidate.id} id={candidate.id} className="mr-3" />
                          <Label htmlFor={candidate.id} className="flex items-center gap-4 flex-1 cursor-pointer">
                            <div className="size-12 bg-blue-50 rounded-lg flex items-center justify-center text-2xl flex-shrink-0">
                              {candidate.symbol}
                            </div>
                            <div className="flex-1">
                              <p className="text-[#002B5B] mb-1">{candidate.name}</p>
                              <p className="text-sm text-gray-600">{candidate.party}</p>
                              <p className="text-xs text-gray-500 mt-1">{candidate.description}</p>
                            </div>
                            {selectedCandidate === candidate.id && (
                              <CheckCircle className="size-6 text-[#FF9933] flex-shrink-0" />
                            )}
                          </Label>
                        </div>
                      </div>
                    ))}
                  </div>
                </RadioGroup>

                <div className="mt-6 space-y-3">
                  <Button
                    onClick={handleCastVote}
                    className="w-full bg-[#FF9933] hover:bg-[#E68A2E]"
                    disabled={!selectedCandidate}
                  >
                    <Vote className="size-4 mr-2" />
                    {t.castVote || 'Cast Vote'}
                  </Button>
                  <Button
                    onClick={() => navigate('/dashboard')}
                    variant="outline"
                    className="w-full"
                  >
                    {t.cancel || 'Cancel'}
                  </Button>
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