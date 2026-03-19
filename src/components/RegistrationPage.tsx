import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { toast } from 'sonner@2.0.3';
import { useVoiceGuide } from '../hooks/useVoiceGuide';
import VoiceAccessibilityNotice from './VoiceAccessibilityNotice';
import { useVoiceAccessibility } from '../utils/VoiceAccessibilityContext';
import { useLanguage } from '../utils/i18n/LanguageContext';
import { getVoiceMessage } from '../utils/voiceTranslations';

type FormField = 'name' | 'aadhaar' | 'phone' | 'review';

export default function RegistrationPage() {
  const navigate = useNavigate();
  const { isVoiceMode, voiceLanguage } = useVoiceAccessibility()
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    aadhaar: '',
    phone: ''
  });
  const [currentField, setCurrentField] = useState<FormField>('name');
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  
  // Use refs to always have the latest values in callbacks
  const currentFieldRef = useRef<FormField>(currentField);
  const formDataRef = useRef(formData);
  
  // Keep refs in sync with state
  useEffect(() => {
    currentFieldRef.current = currentField;
  }, [currentField]);
  
  useEffect(() => {
    formDataRef.current = formData;
  }, [formData]);

  // Handle voice input for current field
  const handleVoiceInput = useCallback((voiceText: string) => {
    if (!isVoiceMode || isProcessingVoice) return;
    
    const activeField = currentFieldRef.current; // Use ref for latest value
    const activeFormData = formDataRef.current; // Use ref for latest value
    const lowerText = voiceText.toLowerCase().trim();
    console.log('Processing voice input for field:', activeField, 'Input:', voiceText, 'Language:', voiceLanguage);
    
    // Ignore if the user is just repeating the field prompt
    const ignoredPhrases = [
      'ready',
      'name',
      'aadhaar number',
      'aadhar number', 
      'mobile number',
      'phone number',
      'full name',
      'please say',
      'say your',
      'enter your',
      'moving to',
      'digits needed',
      // Hindi phrases
      'तैयार',
      'नाम',
      'आधार नंबर',
      'मोबाइल नंबर',
      'फोन नंबर',
      'पूरा नाम',
      'कृपया बोलें',
      'अपना बोलें',
      'दर्ज करें',
      'अंकों की आवश्यकता'
    ];
    
    // Check if input is just a field prompt being repeated
    const isJustPrompt = ignoredPhrases.some(phrase => 
      lowerText === phrase || lowerText.startsWith(phrase + ' ') || lowerText.endsWith(' ' + phrase)
    );
    
    if (isJustPrompt && lowerText.split(' ').length < 3) {
      console.log('Ignoring field prompt echo:', voiceText);
      voiceGuide.speak(getVoiceMessage('pleaseProvideInfo', voiceLanguage || 'en'), () => {
        setIsProcessingVoice(false);
        voiceGuide.listenForInput(handleVoiceInput);
      });
      return;
    }
    
    // Check for navigation commands - BOTH ENGLISH AND HINDI
    const submitCommands = voiceLanguage === 'hi' 
      ? ['सबमिट', 'otp भेजें', 'ओटीपी भेजें', 'जारी रखें', 'आगे बढ़ें']
      : ['submit', 'send otp', 'continue'];
    
    const hasSubmitCommand = submitCommands.some(cmd => lowerText.includes(cmd));
    
    if (hasSubmitCommand) {
      handleVoiceSubmit();
      return;
    }

    // Check for skip command in both languages
    const skipCommands = voiceLanguage === 'hi' ? ['स्किप', 'छोड़ें'] : ['skip'];
    const hasSkipCommand = skipCommands.some(cmd => lowerText.includes(cmd));
    
    if (hasSkipCommand) {
      moveToNextField();
      return;
    }

    setIsProcessingVoice(true);

    // Process based on current field
    switch (activeField) {
      case 'name':
        // Filter out command words and get clean name
        let cleanName = voiceText.trim();
        
        // Remove common voice command artifacts in both languages
        const removePrefixes = voiceLanguage === 'hi' 
          ? ['तैयार', 'नाम', 'पूरा नाम', 'कृपया', 'बोलें']
          : ['ready', 'name', 'full name', 'please', 'say'];
          
        const removeSuffixes = voiceLanguage === 'hi'
          ? ['कृपया', 'बोलें', 'अपना', 'नाम']
          : ['please', 'say', 'your', 'name'];
        
        // Remove prefixes
        removePrefixes.forEach(prefix => {
          const regex = new RegExp(`^${prefix}\\s*`, 'i');
          cleanName = cleanName.replace(regex, '');
        });
        
        // Remove suffixes
        removeSuffixes.forEach(suffix => {
          const regex = new RegExp(`\\s*${suffix}$`, 'i');
          cleanName = cleanName.replace(regex, '');
        });
        
        cleanName = cleanName.trim();
        
        if (cleanName.length < 2) {
          voiceGuide.speak(getVoiceMessage('nameTooShort', voiceLanguage || 'en'), () => {
            setIsProcessingVoice(false);
            voiceGuide.listenForInput(handleVoiceInput);
          });
          return;
        }
        
        setFormData(prev => ({ ...prev, name: cleanName }));
        voiceGuide.speak(getVoiceMessage('nameEntered', voiceLanguage || 'en', { name: cleanName }), () => {
          setCurrentField('aadhaar');
          voiceGuide.speak(getVoiceMessage('fieldPrompt_aadhaar', voiceLanguage || 'en'), () => {
            setIsProcessingVoice(false);
            voiceGuide.listenForInput(handleVoiceInput);
          });
        });
        break;

      case 'aadhaar':
        // Extract digits from voice input
        const aadhaarDigits = voiceText.replace(/\D/g, '');
        if (aadhaarDigits.length > 0) {
          const currentAadhaar = activeFormData.aadhaar;
          const newAadhaar = (currentAadhaar + aadhaarDigits).slice(0, 12);
          setFormData(prev => ({ ...prev, aadhaar: newAadhaar }));
          
          if (newAadhaar.length === 12) {
            voiceGuide.speak(getVoiceMessage('aadhaarComplete', voiceLanguage || 'en', { 
              lastFour: newAadhaar.slice(-4) 
            }), () => {
              setCurrentField('phone');
              voiceGuide.speak(getVoiceMessage('fieldPrompt_phone', voiceLanguage || 'en'), () => {
                setIsProcessingVoice(false);
                voiceGuide.listenForInput(handleVoiceInput);
              });
            });
          } else {
            const remaining = 12 - newAadhaar.length;
            voiceGuide.speak(getVoiceMessage('aadhaarPartial', voiceLanguage || 'en', { 
              entered: newAadhaar.length, 
              remaining: remaining 
            }), () => {
              setIsProcessingVoice(false);
              voiceGuide.listenForInput(handleVoiceInput);
            });
          }
        } else {
          voiceGuide.speak(getVoiceMessage('noDigitsDetected', voiceLanguage || 'en'), () => {
            setIsProcessingVoice(false);
            voiceGuide.listenForInput(handleVoiceInput);
          });
        }
        break;

      case 'phone':
        // Extract digits from voice input
        const phoneDigits = voiceText.replace(/\D/g, '');
        if (phoneDigits.length > 0) {
          const currentPhone = activeFormData.phone;
          const newPhone = (currentPhone + phoneDigits).slice(0, 10);
          setFormData(prev => ({ ...prev, phone: newPhone }));
          
          if (newPhone.length === 10) {
            voiceGuide.speak(getVoiceMessage('phoneComplete', voiceLanguage || 'en', { 
              lastFour: newPhone.slice(-4) 
            }), () => {
              setCurrentField('review');
              const reviewData = formDataRef.current;
              voiceGuide.speak(getVoiceMessage('reviewDetails', voiceLanguage || 'en', {
                name: reviewData.name,
                aadhaarLastFour: reviewData.aadhaar.slice(-4),
                phoneLastFour: reviewData.phone.slice(-4)
              }), () => {
                setIsProcessingVoice(false);
                voiceGuide.listenForInput(handleVoiceInput);
              });
            });
          } else {
            const remaining = 10 - newPhone.length;
            voiceGuide.speak(getVoiceMessage('phonePartial', voiceLanguage || 'en', { 
              entered: newPhone.length, 
              remaining: remaining 
            }), () => {
              setIsProcessingVoice(false);
              voiceGuide.listenForInput(handleVoiceInput);
            });
          }
        } else {
          voiceGuide.speak(getVoiceMessage('noDigitsDetected', voiceLanguage || 'en'), () => {
            setIsProcessingVoice(false);
            voiceGuide.listenForInput(handleVoiceInput);
          });
        }
        break;

      case 'review':
        // Check for re-enter commands in both languages first
        const reenterCommands = voiceLanguage === 'hi' 
          ? ['फिर से दर्ज', 'पुनः दर्ज', 'शुरू से', 'फिर से शुरू']
          : ['re-enter', 'restart', 'start over'];
        
        const hasReenterCommand = reenterCommands.some(cmd => lowerText.includes(cmd));
        
        // Check for field edit commands
        const wantsName = voiceLanguage === 'hi' 
          ? lowerText.includes('नाम')
          : lowerText.includes('name');
          
        const wantsAadhaar = voiceLanguage === 'hi'
          ? lowerText.includes('आधार')
          : lowerText.includes('aadhaar');
          
        const wantsPhone = voiceLanguage === 'hi'
          ? lowerText.includes('फोन') || lowerText.includes('मोबाइल')
          : lowerText.includes('phone') || lowerText.includes('mobile');
        
        // Allow editing specific fields or re-entering all data
        if (hasReenterCommand) {
          voiceGuide.speak(getVoiceMessage('editingRestart', voiceLanguage || 'en'), () => {
            setCurrentField('name');
            setFormData({ name: '', aadhaar: '', phone: '' });
            setIsProcessingVoice(false);
            voiceGuide.listenForInput(handleVoiceInput);
          });
        } else if (wantsName) {
          voiceGuide.speak(getVoiceMessage('editingName', voiceLanguage || 'en'), () => {
            setCurrentField('name');
            setFormData(prev => ({ ...prev, name: '' }));
            setIsProcessingVoice(false);
            voiceGuide.listenForInput(handleVoiceInput);
          });
        } else if (wantsAadhaar) {
          voiceGuide.speak(getVoiceMessage('editingAadhaar', voiceLanguage || 'en'), () => {
            setCurrentField('aadhaar');
            setFormData(prev => ({ ...prev, aadhaar: '' }));
            setIsProcessingVoice(false);
            voiceGuide.listenForInput(handleVoiceInput);
          });
        } else if (wantsPhone) {
          voiceGuide.speak(getVoiceMessage('editingPhone', voiceLanguage || 'en'), () => {
            setCurrentField('phone');
            setFormData(prev => ({ ...prev, phone: '' }));
            setIsProcessingVoice(false);
            voiceGuide.listenForInput(handleVoiceInput);
          });
        } else {
          // If user says something else in review, check if it's a submit command
          if (hasSubmitCommand) {
            handleVoiceSubmit();
          } else {
            voiceGuide.speak(getVoiceMessage('reviewOptions', voiceLanguage || 'en'), () => {
              setIsProcessingVoice(false);
              voiceGuide.listenForInput(handleVoiceInput);
            });
          }
        }
        break;
    }
  }, [isVoiceMode, isProcessingVoice, voiceLanguage]);

  // Get language-aware welcome message
  const registrationWelcomeMessage = getVoiceMessage('fieldPrompt_name', voiceLanguage || 'en');

  const voiceGuide = useVoiceGuide({
    page: 'registration',
    welcomeMessage: registrationWelcomeMessage,
    commands: {
      'ready': () => {
        setCurrentField('name');
        voiceGuide.speak(getVoiceMessage('fieldPrompt_name', voiceLanguage || 'en'), () => {
          voiceGuide.listenForInput(handleVoiceInput);
        });
      },
    },
    autoStart: true,
    onVoiceInput: handleVoiceInput,
  });

  const moveToNextField = () => {
    if (currentField === 'name') {
      setCurrentField('aadhaar');
      voiceGuide.speak(getVoiceMessage('movingToAadhaar', voiceLanguage || 'en'), () => {
        voiceGuide.speak(getVoiceMessage('fieldPrompt_aadhaar', voiceLanguage || 'en'), () => {
          voiceGuide.listenForInput(handleVoiceInput);
        });
      });
    } else if (currentField === 'aadhaar') {
      setCurrentField('phone');
      voiceGuide.speak(getVoiceMessage('movingToPhone', voiceLanguage || 'en'), () => {
        voiceGuide.speak(getVoiceMessage('fieldPrompt_phone', voiceLanguage || 'en'), () => {
          voiceGuide.listenForInput(handleVoiceInput);
        });
      });
    } else if (currentField === 'phone') {
      setCurrentField('review');
      voiceGuide.speak(getVoiceMessage('movingToReview', voiceLanguage || 'en'), () => {
        voiceGuide.speak(getVoiceMessage('reviewOptions', voiceLanguage || 'en'), () => {
          voiceGuide.listenForInput(handleVoiceInput);
        });
      });
    }
  };

  const handleVoiceSubmit = () => {
    const currentFormData = formDataRef.current; // Use ref for latest value
    
    console.log('🔍 handleVoiceSubmit called with data:', currentFormData);
    
    if (!currentFormData.name || !currentFormData.aadhaar || !currentFormData.phone) {
      console.log('❌ Missing fields detected');
      voiceGuide.speak(getVoiceMessage('someFieldsEmpty', voiceLanguage || 'en'), () => {
        // Go back to first empty field
        if (!currentFormData.name) {
          setCurrentField('name');
          voiceGuide.speak(getVoiceMessage('fieldPrompt_name', voiceLanguage || 'en'), () => {
            voiceGuide.listenForInput(handleVoiceInput);
          });
        } else if (!currentFormData.aadhaar || currentFormData.aadhaar.length !== 12) {
          setCurrentField('aadhaar');
          voiceGuide.speak(getVoiceMessage('fieldPrompt_aadhaar', voiceLanguage || 'en'), () => {
            voiceGuide.listenForInput(handleVoiceInput);
          });
        } else if (!currentFormData.phone || currentFormData.phone.length !== 10) {
          setCurrentField('phone');
          voiceGuide.speak(getVoiceMessage('fieldPrompt_phone', voiceLanguage || 'en'), () => {
            voiceGuide.listenForInput(handleVoiceInput);
          });
        }
      });
      return;
    }

    if (currentFormData.aadhaar.length !== 12) {
      console.log('❌ Aadhaar validation failed:', currentFormData.aadhaar.length);
      voiceGuide.speak(getVoiceMessage('aadhaarValidation', voiceLanguage || 'en'), () => {
        setCurrentField('aadhaar');
        setFormData(prev => ({ ...prev, aadhaar: '' }));
        voiceGuide.listenForInput(handleVoiceInput);
      });
      return;
    }

    if (currentFormData.phone.length !== 10) {
      console.log('❌ Phone validation failed:', currentFormData.phone.length);
      voiceGuide.speak(getVoiceMessage('phoneValidation', voiceLanguage || 'en'), () => {
        setCurrentField('phone');
        setFormData(prev => ({ ...prev, phone: '' }));
        voiceGuide.listenForInput(handleVoiceInput);
      });
      return;
    }

    console.log('✅ All validations passed, showing confirmation');
    voiceGuide.confirmAction(
      getVoiceMessage('confirmRegistration', voiceLanguage || 'en', {
        name: currentFormData.name,
        aadhaarLastFour: currentFormData.aadhaar.slice(-4),
        phoneLastFour: currentFormData.phone.slice(-4)
      }),
      () => {
        console.log('✅ Confirmed, navigating to OTP page');
        sessionStorage.setItem('registrationData', JSON.stringify(formDataRef.current));
        voiceGuide.speak(getVoiceMessage('registrationValidated', voiceLanguage || 'en'), () => {
          toast.success('Registration data validated');
          navigate('/verify-otp');
        });
      },
      () => {
        console.log('❌ User cancelled confirmation');
        setCurrentField('review');
        voiceGuide.speak(getVoiceMessage('registrationCancelled', voiceLanguage || 'en'), () => {
          voiceGuide.listenForInput(handleVoiceInput);
        });
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.aadhaar || !formData.phone) {
      toast.error('Please fill all required fields');
      return;
    }

    if (formData.aadhaar.length !== 12) {
      toast.error('Aadhaar number must be 12 digits');
      return;
    }

    if (formData.phone.length !== 10) {
      toast.error('Mobile number must be 10 digits');
      return;
    }

    // Store registration data for later use
    sessionStorage.setItem('registrationData', JSON.stringify(formData));
    
    toast.success('Registration data validated');
    navigate('/verify-otp');
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <main className="flex-1 py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-md mx-auto space-y-6">
            {/* Voice Accessibility Notice */}
            <VoiceAccessibilityNotice compact />

            {/* Voice Mode Status Indicator */}
            {isVoiceMode && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-green-900">
                      Voice Mode Active - Current Field: <span className="uppercase">{currentField}</span>
                    </p>
                    {voiceGuide.isListening && (
                      <p className="text-xs text-green-700 mt-1">🎤 Listening...</p>
                    )}
                    {voiceGuide.isSpeaking && (
                      <p className="text-xs text-green-700 mt-1">🔊 Speaking...</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="text-[#002B5B]">{t.registerToVote}</CardTitle>
                <CardDescription>{t.landingSubtitle}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6 flex items-start gap-2">
                  <AlertCircle className="size-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-900">
                    {t.disclaimerText}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="fullName">{t.fullName}</Label>
                    <Input
                      id="fullName"
                      type="text"
                      placeholder={t.fullNamePlaceholder}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className={`mt-1 ${isVoiceMode && currentField === 'name' ? 'ring-2 ring-green-500' : ''}`}
                    />
                  </div>

                  <div>
                    <Label htmlFor="aadhaar">{t.aadhaarNumber} ({t.landingDescription})</Label>
                    <Input
                      id="aadhaar"
                      type="text"
                      placeholder={t.aadhaarPlaceholder}
                      maxLength={12}
                      value={formData.aadhaar}
                      onChange={(e) => setFormData({ ...formData, aadhaar: e.target.value.replace(/\\D/g, '') })}
                      className={`mt-1 ${isVoiceMode && currentField === 'aadhaar' ? 'ring-2 ring-green-500' : ''}`}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      12-digit number (any digits for demo) {formData.aadhaar.length > 0 && `- ${formData.aadhaar.length}/12`}
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="mobile">{t.phoneNumber}</Label>
                    <Input
                      id="mobile"
                      type="tel"
                      placeholder={t.phonePlaceholder}
                      maxLength={10}
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\\D/g, '') })}
                      className={`mt-1 ${isVoiceMode && currentField === 'phone' ? 'ring-2 ring-green-500' : ''}`}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {formData.phone.length > 0 && `${formData.phone.length}/10`}
                    </p>
                  </div>

                  <Button type="submit" className="w-full bg-[#002B5B] hover:bg-[#003D7A]">
                    {t.registerNow}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}