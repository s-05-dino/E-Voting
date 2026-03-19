# Voice Accessible Online Voting System

A **secure and accessible web-based voting platform** that enables voters to cast their votes using **voice commands**.  
The system is designed to make digital voting **inclusive, secure, and user-friendly**, especially for users with visual or physical accessibility needs.

The platform integrates **React, TypeScript, Supabase, and Voice Interaction APIs** to create a complete voting workflow including registration, OTP verification, ballot selection, and results viewing.

---

#  Features

##  Voice Accessibility
- Voice-guided navigation throughout the application
- Voice prompts assist the user at each step
- Voice commands for selecting candidates and navigating pages
- Accessibility-friendly interaction for visually impaired users

##  Secure Voting Workflow
- One-person-one-vote enforcement
- Secure vote submission

##  Election Management
- Display of active elections
- Candidate listing
- Voting interface
- Election results viewing

##  Vote Verification
- Unique vote receipt generation
- Receipt history access
- Transparent vote confirmation

## Security Features
- Supabase authentication
- Session validation
- Duplicate vote prevention
- Secure database storage

---

#  Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS


### Backend
- Supabase
  - Database
  - Authentication
  - API Integration

### Accessibility
- Web Speech API
- Voice command recognition
- Voice feedback system

---

#  Installation

Clone the repository

```bash
git clone https://github.com/your-username/voice-accessible-voting-system.git
```

Move into the project directory

```bash
cd voice-accessible-voting-system
```

Install dependencies

```bash
npm install
```

---

#  Environment Setup

Create a `.env` file in the root directory.

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

You can obtain these values from your **Supabase Project Settings → API**.

---

# # Running the Application

Start the development server

```bash
npm run dev
```

The application will run at:

```
http://localhost:5173
```

---

#  Database Setup

Refer to the database setup guide:

```
DATABASE_SETUP.md
```

It includes:

- SQL schema  
- Table definitions  
- Supabase configuration  
- Election data setup  

---

#  Screenshots

## Landing page

![Landing Page](ss/ss3.png)

---

## OTP Verification

![OTP Verification](ss/ss2.png)

---

## Voice Command Interface

<div align="center">
  <img src="ss/ss1.png" width="700">
</div>


---
## Voting Receipt 
![Voting Receipt](ss/ss4.png)




#  Voice Commands

Example supported commands:

| Command | Action |
|--------|--------|
| Vote | Navigate to ballot |
| View Results | Show election results |
| View Receipt | View vote receipt |
| Confirm | Confirm vote |
| Change | Change candidate selection |

For a full list of commands, see:

```
VOICE_COMMANDS_QUICK_REFERENCE.md
```

---

# Accessibility Design

This platform is designed with accessibility in mind:

- Voice-guided interaction
- Minimal text input required
- Clear spoken instructions
- Screen-reader friendly interface
- Simple voice command structure

Detailed documentation is available in:

```
VOICE_ACCESSIBILITY_GUIDE.md
```

---

#  Documentation

Additional documentation files included in the repository:

| File | Description |
|-----|-------------|
| VOICE_ACCESSIBILITY_GUIDE.md | User guide for voice mode |
| VOICE_ACCESSIBILITY_IMPLEMENTATION.md | Implementation details |
| VOICE_ACCESSIBILITY_TECHNICAL.md | Technical architecture |
| VOICE_COMMANDS_QUICK_REFERENCE.md | Voice command reference |

---

# Security Considerations

- OTP verification prevents unauthorized login
- Supabase authentication ensures secure user sessions
- Votes are tied to voter IDs to prevent duplication
- Secure storage and database policies ensure vote integrity

---

#  Future Improvements

- Multi-language voice support
- Admin dashboard for election management
- Blockchain-based vote verification
- AI-powered speech recognition improvements


# Acknowledgements

- React
- Supabase
- Web Speech API
- Accessibility design best practices
