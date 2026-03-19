// Voice-specific translations for accessibility
export const voiceTranslations = {
  en: {
    // Add these keys to both 'en' and 'hi' sections:
    dashboardWelcomeActive: 'Welcome to your voter dashboard. There is an active election: {electionName}. Say "Vote" to cast your vote, or "View Results" to see current results.',


// Ballot welcome messages
ballotWelcome: 'You are on the ballot page for {electionName}, {constituency}.',
noCandidatesAvailable: 'No candidates available.',

// Candidate list messages
candidateListIntro: 'There are {count} candidates.',
candidateListItem: 'Candidate {number}: {name}, from {party}.',
selectionInstructions: 'Say the candidate number or name to select.',

// Candidate selection messages
candidateSelectedVoice: 'You have selected {name} from {party}. Say "Confirm" to cast your vote, or say "Change" to select a different candidate.',

// Error/Info messages
noCandidateSelected: 'No candidate selected. Please select a candidate first.',
selectionCleared: 'Selection cleared.',

// Confirmation messages
voteConfirmationPrompt: 'You are about to cast your vote for {name} from {party}. This action cannot be undone.',
submittingVote: 'Submitting your vote. Please wait.',
voteCancelled: 'Vote cancelled. You can select a different candidate.',

// Help messages
ballotHelp: 'You can say candidate numbers (1, 2, 3, etc.) or candidate names to select. Say "Confirm" to vote, "Change" to clear selection, or "List candidates" to hear options.',

// Prompt messages
promptAfterSelection: 'You have selected {name} from {party}. Say "Confirm" to cast your vote, or "Change" to select a different candidate.',
promptSelectCandidate: 'Please select a candidate by saying the candidate number or name.',

// Number words (add for all numbers 1-10)
number1: 'one',
number2: 'two',
number3: 'three',
number4: 'four',
number5: 'five',
number6: 'six',
number7: 'seven',
number8: 'eight',
number9: 'nine',
number10: 'ten',
    loadingBallot: 'Loading your ballot. Please wait while we prepare the election details and candidate list.',
    languagePrompt: 'Welcome to voice mode. What language do you prefer? Say Hindi language for Hindi, or English language for English.',
    languageNotUnderstood: 'I did not understand. Please say Hindi language or English language.',
    hindiSelected: 'Hindi language selected. Proceeding.',
    englishSelected: 'English language selected. Proceeding.',
    
    // Common voice messages
    repeat: 'Repeating the current instruction.',
    goingBack: 'Going back.',
    exitingVoiceMode: 'Exiting voice mode.',
    commandNotUnderstood: 'Sorry, I did not understand that command. Please try again.',
    
    // Registration page
   fieldPrompt_name: 'Please say your full name.',
  fieldPrompt_aadhaar: 'Please say your 12-digit Aadhaar number.',
  fieldPrompt_phone: 'Please say your 10-digit mobile number.',
  fieldPrompt_review: 'All fields completed. Say "submit" to proceed.',
  
  // Registration success messages
  nameEntered: 'Name entered as {name}. Moving to Aadhaar number.',
  aadhaarPartial: '{entered} digits entered. {remaining} more digits needed.',
  aadhaarComplete: 'Aadhaar number complete: ending in {lastFour}. Moving to mobile number.',
  phonePartial: '{entered} digits entered. {remaining} more digits needed.',
  phoneComplete: 'Mobile number complete: ending in {lastFour}. All fields are filled.',
  
  // Review messages
  reviewDetails: 'Let me read your details. Name: {name}. Aadhaar number ending in {aadhaarLastFour}. Mobile number ending in {phoneLastFour}. Say "send OTP" to proceed, or say "re-enter" to start over, or say a field name to edit it.',
  
  // Error messages
  nameTooShort: 'Name is too short. Please say your full name clearly.',

  someFieldsEmpty: 'Some fields are still empty. Please complete all fields before submitting.',
  
  // Navigation prompts
  movingToAadhaar: 'Moving to Aadhaar number.',
  movingToPhone: 'Moving to mobile number.',
  movingToReview: 'All fields completed.',
  
  // Edit prompts
  editingName: 'Editing name. Please say your full name.',
  editingAadhaar: 'Editing Aadhaar. Please say your 12-digit Aadhaar number.',
  editingPhone: 'Editing mobile number. Please say your 10-digit mobile number.',
  
  // Final confirmation
  registrationValidated: 'Registration validated. Sending OTP. Please wait.',
  registrationCancelled: 'Registration cancelled. Say "submit" to try again, or say a field name to edit it.',
  
  // Validation
  aadhaarValidation: 'Aadhaar number must be exactly 12 digits. Please provide your complete 12-digit Aadhaar number.',
  phoneValidation: 'Mobile number must be exactly 10 digits. Please provide your complete 10-digit mobile number.',
  
  // Confirmation prompt
  confirmRegistration: 'Please confirm your details. Name: {name}. Aadhaar ending in {aadhaarLastFour}. Mobile ending in {phoneLastFour}.',
    // Login page
    welcomeLogin: 'Welcome to voter login. Please provide your Aadhaar number to proceed.',
    loginSuccess: 'Login successful. Proceeding to verification.',
    
    // OTP verification
    // Add these keys to both 'en' and 'hi' sections:

// OTP verification messages
welcomeOTP: 'OTP verification page. Please say your 6-digit OTP code. You can say the digits one by one, or all together. Say "resend" to request a new OTP, or say "clear" to start over.',
fieldPrompt_otp: 'Please say your 6-digit OTP code.',

// OTP processing messages
otpPartial: '{entered} digits entered. {remaining} more {remaining, plural, one {digit} other {digits}} needed.',
otpComplete: 'Complete! OTP is {otpDigits}. Verifying now.',
otpCleared: 'OTP cleared. Please say your 6-digit OTP code.',
otpResent: 'Demo OTP has been resent. Please say your 6-digit OTP code.',
otpSuccess: 'OTP verified successfully. Proceeding to validate your session.',

// OTP validation messages
otpIncomplete: 'You have entered {entered} digits. Please provide all 6 digits.',
noDigitsDetected: 'No digits detected. Please say the digits.',

// Resend messages
waitBeforeResend: 'Please wait {seconds} seconds before requesting a new OTP.',

// Info/Error messages
pleaseProvideInfo: 'Please say the actual digits of your OTP code, not the field name.',
    // Dashboard
    welcomeDashboard: 'Welcome to your voter dashboard. Say vote to proceed to voting, or say results to view election results.',
    navigatingToVote: 'Navigating to voting ballot.',
    navigatingToResults: 'Navigating to election results.',
    // Add these keys to both 'en' and 'hi' sections:

// Ballot loading messages
loadingBallot: 'Loading your ballot. Please wait while we prepare the election details and candidate list.',
    // Ballot page
    welcomeBallot: 'Welcome to the voting ballot. I will read out the list of candidates. Listen carefully and say the candidate name or number to select.',
    candidateSelected: 'You have selected',
    confirmVotePrompt: 'Say confirm to cast your vote, or say change to select a different candidate.',
    voteConfirmed: 'Your vote has been confirmed and submitted. Thank you for voting.',
    voteCancelled: 'Vote cancelled. Please select again.',
    
    // Results page
    welcomeResults: 'Election results page. I will read out the current standings.',
    
    // Confirmation page
    voteSubmittedSuccess: 'Your vote has been successfully submitted. You will receive a confirmation receipt. Say download to download your receipt, or say dashboard to return to the main menu.',
    
    // ===== NEW: VOTING-SPECIFIC MESSAGES =====
    // Voting flow
    welcomeVoting: "Welcome to voice voting. Say 'Start Voting' to begin.",
    candidateListIntro: "Here are the candidates:",
    selectCandidate: "Candidate {number}: {name} from {party}.",
    selectionInstructions: "Say the candidate number or name to select.",
    candidateSelectedVoting: "You selected {name} from {party}.",
    confirmVote: "You selected {name}. Say 'Confirm' to vote, or 'Cancel' to change.",
    voteConfirmedVoting: "Your vote for {name} was recorded successfully. Thank you!",
    voteCancelledVoting: "Voting cancelled.",
    selectionCancelled: "Selection cancelled. Choosing new candidate.",
    // Add these keys to both 'en' and 'hi' sections:

// Session response messages
authGranted: 'Authentication granted. Your identity has been successfully verified. User ID: {userId}. Say "continue" to proceed to the dashboard.',
authDenied: 'Authentication denied. There was an error creating your session. Please try again. Say "retry" to go back to registration.',
proceedDashboard: 'Proceeding to dashboard.',
goingDashboard: 'Going to dashboard.',
redirectRegister: 'Redirecting to registration.',
authInProgress: 'Please wait. Authentication is still in progress.',
// Add these keys to both 'en' and 'hi' sections:

// Dashboard welcome messages
dashboardWelcomeVoted: 'You have already cast your vote. Say "View Results" to see election results, or "View Receipt" to see your vote receipt.',
dashboardWelcomeNoElections: 'Welcome to your voter dashboard. There are currently no active elections.',

// Navigation messages
navigatingToBallot: 'Navigating to ballot page.',

navigatingToReceipt: 'Navigating to your vote receipt.',

// Error/Info messages
alreadyVoted: 'You have already cast your vote. Only one vote is allowed.',
noActiveElectionsVoice: 'There are no active elections at this time.',
noVoteReceipt: 'You have not voted yet. Please cast your vote first.',

// Help messages
dashboardHelpVoted: 'You can say "View Results" to see election results or "View Receipt" to see your vote receipt.',
dashboardHelpActive: 'You can say "Vote" to cast your vote or "View Results" to see election results.',
dashboardHelpNoElections: 'There are currently no active elections. You can say "View Results" to see past election results.',

// Prompt messages
promptAfterVote: 'Please say "View Results" to see election results or "View Receipt" to see your vote receipt.',
promptActiveElection: 'Please say "Vote" to cast your vote in {electionName} or "View Results" to see election results.',
promptNoElections: 'There are no active elections. You can say "View Results" to see past election results.',


// Add these keys to both 'en' and 'hi' sections:

// New session response messages
sayContinue: 'Say "continue" to proceed to the dashboard.',
sayRetry: 'Say "retry" to go back to registration.',
cannotContinue: 'Cannot continue. Authentication was not successful.',
promptContinue: 'Please say "continue" to proceed to the dashboard.',
promptRetry: 'Please say "retry" to go back to registration.',

 
  // Prompt messages (Hindi)
  
    // Errors
    errorNotUnderstood: "I didn't understand. Please say 'Help' for instructions.",
    errorNoSpeech: "I didn't hear anything. Please try again.",
    
    // Help
    helpInstructions: "Say 'Start Voting' to begin. Say candidate numbers to select. Say 'Confirm' to vote.",
    selectionHelp: "Say the candidate number or name. For example: 'One' or 'Candidate Name'.",
  },
  
  hi: {
    dashboardWelcomeVoted: 'आपने पहले ही अपना वोट डाल दिया है। चुनाव परिणाम देखने के लिए "परिणाम देखें" कहें, या अपना वोट रसीद देखने के लिए "रसीद देखें" कहें।',
dashboardWelcomeNoElections: 'आपके मतदाता डैशबोर्ड में आपका स्वागत है। वर्तमान में कोई सक्रिय चुनाव नहीं हैं।',
  
     // Navigation messages (Hindi)
  navigatingToBallot: 'मतपत्र पृष्ठ पर जा रहे हैं।',
  navigatingToResults: 'चुनाव परिणामों पर जा रहे हैं।',
  navigatingToReceipt: 'आपके वोट रसीद पर जा रहे हैं।',
  
  // Error/Info messages (Hindi)
  alreadyVoted: 'आपने पहले ही अपना वोट डाल दिया है। केवल एक वोट की अनुमति है।',
  noActiveElectionsVoice: 'इस समय कोई सक्रिय चुनाव नहीं हैं।',
  noVoteReceipt: 'आपने अभी तक वोट नहीं डाला है। कृपया पहले अपना वोट डालें।',
  
  // Help messages (Hindi)
  dashboardHelpVoted: 'आप चुनाव परिणाम देखने के लिए "परिणाम देखें" या अपना वोट रसीद देखने के लिए "रसीद देखें" कह सकते हैं।',
  dashboardHelpActive: 'आप अपना वोट डालने के लिए "वोट" या चुनाव परिणाम देखने के लिए "परिणाम देखें" कह सकते हैं।',
  dashboardHelpNoElections: 'वर्तमान में कोई सक्रिय चुनाव नहीं हैं। आप पिछले चुनाव परिणाम देखने के लिए "परिणाम देखें" कह सकते हैं।',
  
    promptAfterVote: 'कृपया चुनाव परिणाम देखने के लिए "परिणाम देखें" या अपना वोट रसीद देखने के लिए "रसीद देखें" कहें।',
  promptActiveElection: 'कृपया {electionName} में अपना वोट डालने के लिए "वोट" या चुनाव परिणाम देखने के लिए "परिणाम देखें" कहें।',
  promptNoElections: 'कोई सक्रिय चुनाव नहीं हैं। आप पिछले चुनाव परिणाम देखने के लिए "परिणाम देखें" कह सकते हैं।',

    reviewDetailsHindi: 'मुझे आपका विवरण पढ़ने दें। नाम: {name}। आधार नंबर अंतिम अंक {aadhaarLastFour}। मोबाइल नंबर अंतिम अंक {phoneLastFour}। आगे बढ़ने के लिए "OTP भेजें" कहें, या फिर से शुरू करने के लिए "फिर से दर्ज करें" कहें, या संपादित करने के लिए फ़ील्ड का नाम कहें।',
  dashboardWelcomeActive: 'आपके मतदाता डैशबोर्ड में आपका स्वागत है। एक सक्रिय चुनाव है: {electionName}। अपना वोट डालने के लिए "वोट" कहें, या वर्तमान परिणाम देखने के लिए "परिणाम देखें" कहें।',

  reviewOptionsHindi: 'कृपया "OTP भेजें" कहें या फ़ील्ड का नाम बोलें।',
  
  // Submit prompts in Hindi
  submitPromptHindi: 'आगे बढ़ने के लिए "OTP भेजें" कहें।',
    languagePrompt: 'वॉइस मोड में आपका स्वागत है। आप किस भाषा को पसंद करते हैं? हिंदी के लिए हिंदी भाषा कहें, या अंग्रेजी के लिए अंग्रेजी भाषा कहें।',
    languageNotUnderstood: 'मैं समझ नहीं पाया। कृपया हिंदी भाषा या अंग्रेजी भाषा कहें।',
    hindiSelected: 'हिंदी भाषा चयनित। आगे बढ़ रहे हैं।',
    englishSelected: 'अंग्रेजी भाषा चयनित। आगे बढ़ रहे हैं।',
    
    // Common voice messages
    repeat: 'वर्तमान निर्देश दोहरा रहे हैं।',
    goingBack: 'वापस जा रहे हैं।',
    exitingVoiceMode: 'वॉइस मोड से बाहर निकल रहे हैं।',
    commandNotUnderstood: 'क्षमा करें, मैं वह आदेश समझ नहीं पाया। कृपया पुनः प्रयास करें।',
    
    // Registration page
    // Registration field prompts (Hindi)
  fieldPrompt_name: 'कृपया अपना पूरा नाम बोलें।',
  fieldPrompt_aadhaar: 'कृपया अपना 12 अंकों का आधार नंबर बोलें।',
  fieldPrompt_phone: 'कृपया अपना 10 अंकों का मोबाइल नंबर बोलें।',
  fieldPrompt_review: 'सभी फ़ील्ड भरे गए हैं। आगे बढ़ने के लिए "सबमिट" कहें।',
  
  // Registration success messages (Hindi)
  nameEntered: 'नाम {name} के रूप में दर्ज किया गया। आधार नंबर की ओर बढ़ रहे हैं।',
  aadhaarPartial: '{entered} अंक दर्ज किए गए। {remaining} और अंकों की आवश्यकता है।',
  aadhaarComplete: 'आधार नंबर पूरा हुआ: अंतिम अंक {lastFour}। मोबाइल नंबर की ओर बढ़ रहे हैं।',
  phonePartial: '{entered} अंक दर्ज किए गए। {remaining} और अंकों की आवश्यकता है।',
  phoneComplete: 'मोबाइल नंबर पूरा हुआ: अंतिम अंक {lastFour}। सभी फ़ील्ड भर गए हैं।',
  authGranted: 'प्रमाणीकरण प्रदान किया गया। आपकी पहचान सफलतापूर्वक सत्यापित की गई है। यूजर आईडी: {userId}। डैशबोर्ड पर जाने के लिए "जारी रखें" कहें।',
  authDenied: 'प्रमाणीकरण अस्वीकृत। आपका सत्र बनाने में त्रुटि हुई। कृपया पुनः प्रयास करें। पंजीकरण पर वापस जाने के लिए "पुनः प्रयास करें" कहें।',
  proceedDashboard: 'डैशबोर्ड पर जा रहे हैं।',
  goingDashboard: 'डैशबोर्ड पर जा रहे हैं।',
  redirectRegister: 'पंजीकरण पर पुनर्निर्देशित किया जा रहा है।',
  authInProgress: 'कृपया प्रतीक्षा करें। प्रमाणीकरण अभी भी प्रगति पर है।',
  // Review messages (Hindi)
  reviewDetails: 'मुझे आपका विवरण पढ़ने दें। नाम: {name}। आधार नंबर अंतिम अंक {aadhaarLastFour}। मोबाइल नंबर अंतिम अंक {phoneLastFour}। आगे बढ़ने के लिए "OTP भेजें" कहें, या फिर से शुरू करने के लिए "फिर से दर्ज करें" कहें, या संपादित करने के लिए फ़ील्ड का नाम कहें।',
  
  // Error messages (Hindi)
  nameTooShort: 'नाम बहुत छोटा है। कृपया अपना पूरा नाम स्पष्ट रूप से बोलें।',
 
  someFieldsEmpty: 'कुछ फ़ील्ड अभी भी खाली हैं। सबमिट करने से पहले कृपया सभी फ़ील्ड भरें।',
  
  // Navigation prompts (Hindi)
  movingToAadhaar: 'आधार नंबर की ओर बढ़ रहे हैं।',
  movingToPhone: 'मोबाइल नंबर की ओर बढ़ रहे हैं।',
  movingToReview: 'सभी फ़ील्ड पूरे हो गए।',
  
  // Edit prompts (Hindi)
  editingName: 'नाम संपादित कर रहे हैं। कृपया अपना पूरा नाम बोलें।',
  editingAadhaar: 'आधार संपादित कर रहे हैं। कृपया अपना 12-अंकीय आधार नंबर बोलें।',
  editingPhone: 'मोबाइल नंबर संपादित कर रहे हैं। कृपया अपना 10-अंकीय मोबाइल नंबर बोलें।',
  
  // Final confirmation (Hindi)
  registrationValidated: 'पंजीकरण सत्यापित। OTP भेजा जा रहा है। कृपया प्रतीक्षा करें।',
  registrationCancelled: 'पंजीकरण रद्द। पुनः प्रयास करने के लिए "सबमिट" कहें, या संपादित करने के लिए फ़ील्ड का नाम कहें।',
  
  // Validation (Hindi)
  aadhaarValidation: 'आधार नंबर बिल्कुल 12 अंकों का होना चाहिए। कृपया अपना पूरा 12-अंकीय आधार नंबर प्रदान करें।',
  phoneValidation: 'मोबाइल नंबर बिल्कुल 10 अंकों का होना चाहिए। कृपया अपना पूरा 10-अंकीय मोबाइल नंबर प्रदान करें।',
  
  // Confirmation prompt (Hindi)
  confirmRegistration: 'कृपया अपना विवरण पुष्टि करें। नाम: {name}। आधार अंतिम अंक {aadhaarLastFour}। मोबाइल अंतिम अंक {phoneLastFour}।',

    // Login page
    welcomeLogin: 'मतदाता लॉगिन में आपका स्वागत है। कृपया आगे बढ़ने के लिए अपना आधार नंबर प्रदान करें।',
    loginSuccess: 'लॉगिन सफल। सत्यापन की ओर बढ़ रहे हैं।',
    
    // OTP verification
     welcomeOTP: 'OTP सत्यापन पृष्ठ। कृपया अपना 6-अंकीय OTP कोड बोलें। आप अंक एक-एक करके या एक साथ बोल सकते हैं। नया OTP अनुरोध करने के लिए "पुनः भेजें" कहें, या फिर से शुरू करने के लिए "साफ़ करें" कहें।',
  fieldPrompt_otp: 'कृपया अपना 6-अंकीय OTP कोड बोलें।',
  loadingBallot: 'आपका मतपत्र लोड किया जा रहा है। कृपया प्रतीक्षा करें जब हम चुनाव विवरण और उम्मीदवार सूची तैयार करते हैं।',
  // OTP processing messages (Hindi)
  otpPartial: '{entered} अंक दर्ज किए गए। {remaining} और {remaining, plural, one {अंक} other {अंकों}} की आवश्यकता है।',
  otpComplete: 'पूर्ण! OTP {otpDigits} है। अभी सत्यापित किया जा रहा है।',
  otpCleared: 'OTP साफ़ किया गया। कृपया अपना 6-अंकीय OTP कोड बोलें।',
  otpResent: 'डेमो OTP पुनः भेजा गया है। कृपया अपना 6-अंकीय OTP कोड बोलें।',
  otpSuccess: 'OTP सफलतापूर्वक सत्यापित। आपका सत्र सत्यापित किया जा रहा है।',
  
  // OTP validation messages (Hindi)
  otpIncomplete: 'आपने {entered} अंक दर्ज किए हैं। कृपया सभी 6 अंक प्रदान करें।',
  noDigitsDetected: 'कोई अंक नहीं पाया गया। कृपया अपने OTP कोड के अंक बोलें।',
  
  // Resend messages (Hindi)
  waitBeforeResend: 'नया OTP अनुरोध करने से पहले कृपया {seconds} सेकंड प्रतीक्षा करें।',
  
  // Info/Error messages (Hindi)
  pleaseProvideInfo: 'कृपया फ़ील्ड का नाम नहीं, बल्कि अपने OTP कोड के वास्तविक अंक बोलें।',
    
    // Dashboard
    welcomeDashboard: 'आपके मतदाता डैशबोर्ड में आपका स्वागत है। मतदान के लिए वोट कहें, या चुनाव परिणाम देखने के लिए परिणाम कहें।',
    navigatingToVote: 'मतदान पत्र की ओर जा रहे हैं।',
    navigatingToResults: 'चुनाव परिणामों की ओर जा रहे हैं।',
    
    // Ballot page
    welcomeBallot: 'मतदान पत्र में आपका स्वागत है। मैं उम्मीदवारों की सूची पढ़ूंगा। ध्यान से सुनें और चयन करने के लिए उम्मीदवार का नाम या नंबर बोलें।',
    candidateSelected: 'आपने चयनित किया है',
    confirmVotePrompt: 'अपना वोट डालने के लिए पुष्टि करें कहें, या किसी अन्य उम्मीदवार का चयन करने के लिए बदलें कहें।',
    voteConfirmed: 'आपका वोट पुष्टि और सबमिट कर दिया गया है। मतदान के लिए धन्यवाद।',
    voteCancelled: 'वोट रद्द किया गया। कृपया फिर से चयन करें।',
    
    // Results page
    welcomeResults: 'चुनाव परिणाम पृष्ठ। मैं वर्तमान स्थिति पढ़ूंगा।',
    loadingBallot: 'आपका मतपत्र लोड किया जा रहा है। कृपया प्रतीक्षा करें जब हम चुनाव विवरण और उम्मीदवार सूची तैयार करते हैं।',
    // Confirmation page
    voteSubmittedSuccess: 'आपका वोट सफलतापूर्वक सबमिट कर दिया गया है। आपको पुष्टि रसीद प्राप्त होगी। अपनी रसीद डाउनलोड करने के लिए डाउनलोड कहें, या मुख्य मेनू पर वापस जाने के लिए डैशबोर्ड कहें।',
    
    // ===== NEW: VOTING-SPECIFIC MESSAGES (Hindi) =====
    // Voting flow
    welcomeVoting: "वॉइस वोटिंग में स्वागत है। शुरू करने के लिए 'मतदान शुरू करें' कहें।",
    candidateListIntro: "यहां उम्मीदवार हैं:",
    selectCandidate: "उम्मीदवार {number}: {name} {party} से।",
    selectionInstructions: "चुनने के लिए उम्मीदवार नंबर या नाम कहें।",
    candidateSelectedVoting: "आपने {name} {party} से चुना।",
    confirmVote: "आपने {name} चुना। वोट के लिए 'पुष्टि करें' कहें, या बदलने के लिए 'रद्द करें' कहें।",
    voteConfirmedVoting: "{name} के लिए आपका वोट सफलतापूर्वक दर्ज किया गया। धन्यवाद!",
    voteCancelledVoting: "वोटिंग रद्द।",
    selectionCancelled: "चयन रद्द। नया उम्मीदवार चुन रहे हैं।",
     sayContinue: 'डैशबोर्ड पर जाने के लिए "जारी रखें" कहें।',
  sayRetry: 'पंजीकरण पर वापस जाने के लिए "पुनः प्रयास करें" कहें।',
  cannotContinue: 'जारी नहीं रखा जा सकता। प्रमाणीकरण सफल नहीं हुआ।',
  promptContinue: 'कृपया डैशबोर्ड पर जाने के लिए "जारी रखें" कहें।',
  promptRetry: 'कृपया पंजीकरण पर वापस जाने के लिए "पुनः प्रयास करें" कहें।',
    // Errors
    errorNotUnderstood: "मैं समझा नहीं। कृपया निर्देशों के लिए 'मदद' कहें।",
    errorNoSpeech: "मैंने कुछ नहीं सुना। कृपया पुनः प्रयास करें।",
    
    // Help
    helpInstructions: "शुरू करने के लिए 'मतदान शुरू करें' कहें। चुनने के लिए उम्मीदवार नंबर कहें। वोट के लिए 'पुष्टि करें' कहें।",
    selectionHelp: "उम्मीदवार नंबर या नाम कहें। उदाहरण के लिए: 'एक' या 'उम्मीदवार का नाम'।",
  },
};

// Helper function to get number words in different languages
export const getNumberWord = (language: string, index: number): string => {
  const numberWords = {
    en: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
    hi: ['एक', 'दो', 'तीन', 'चार', 'पांच', 'छह', 'सात', 'आठ', 'नौ', 'दस'],
    ta: ['ஒன்று', 'இரண்டு', 'மூன்று', 'நான்கு', 'ஐந்து', 'ஆறு', 'ஏழு', 'எட்டு', 'ஒன்பது', 'பத்து'],
    te: ['ఒకటి', 'రెండు', 'మూడు', 'నాలుగు', 'ఐదు', 'ఆరు', 'ఏడు', 'ఎనిమిది', 'తొమ్మిది', 'పది'],
    bn: ['এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়', 'দশ']
  };
  
  const words = numberWords[language as keyof typeof numberWords] || numberWords.en;
  return words[index] || String(index + 1);
};

// Enhanced getVoiceMessage with replacement support
export function getVoiceMessage(key: string, language: string = 'en', replacements: Record<string, string> = {}): string {
  const lang = language === 'hi' ? 'hi' : 'en';
  let message = voiceTranslations[lang][key as keyof typeof voiceTranslations.en] || key;
  
  // Apply replacements
  Object.entries(replacements).forEach(([k, v]) => {
    message = message.replace(`{${k}}`, v);
  });
  
  return message;
}