# Solve Anything 🔧

An AI-powered problem-solving app that diagnoses real-world issues from photos or text descriptions. Get step-by-step solutions, visual guides, cost estimates, safety warnings, and connect with local professionals.

## ✨ Features

### Core Diagnosis Engine
- **AI Vision Analysis** - Upload photos or describe problems in text for instant diagnosis
- **Multi-Category Support** - Handles repairs, cooking, gardening, DIY projects, health & wellness, and learning how-tos
- **Confidence Scoring** - Get fix probability percentages, time estimates, and difficulty ratings
- **Smart Follow-Up Questions** - Dynamic questions when more context is needed for accurate diagnosis

### Rich Diagnosis Output
- **Step-by-Step Instructions** - Clear, actionable repair/solution steps
- **Cost Estimates** - DIY vs professional cost comparisons
- **Safety Warnings** - Critical safety information when applicable
- **Tools Required** - Complete list of necessary tools and materials

### External Resources
- **Real Web Content** - Crawled tutorials and guides from Reddit, YouTube, StackExchange, iFixit via Firecrawl
- **Video Tutorials** - Curated YouTube video recommendations
- **Device Manuals** - Automatic brand/model detection with links to official documentation
- **Recall & Warranty Checker** - Automatic search for active recalls and warranty information

### Mobile-First Features
- **Native Camera Integration** - One-tap photo capture using Capacitor
- **Progress Tracker** - Check off completed steps with celebration confetti
- **Find a Pro Near Me** - Location-based local professional discovery
- **Expandable Images** - Lightbox view for detailed visual instructions

### AI Chatbot
- **Context-Aware Assistant** - Follow-up questions specific to your diagnosis
- **Floating Chat Interface** - Accessible from any diagnosis result

### Monetization
- **Lead Generation** - Connect users with local repair professionals
- **Shopping Lists** - Affiliate links to Amazon, Home Depot, Lowe's for tools and parts

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (React)                         │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐            │
│  │ DiagnosisForm│ │DiagnosisResult│ │RepairChatbot │            │
│  └──────────────┘ └──────────────┘ └──────────────┘            │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐            │
│  │ProgressTracker│ │ ShoppingList │ │FindProNearMe │            │
│  └──────────────┘ └──────────────┘ └──────────────┘            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Supabase Edge Functions                       │
│  ┌──────────────────────┐  ┌──────────────────────┐            │
│  │     /diagnose        │  │    /repair-chat      │            │
│  │  - Image analysis    │  │  - Context-aware AI  │            │
│  │  - Web crawling      │  │  - Streaming SSE     │            │
│  │  - Image generation  │  │                      │            │
│  └──────────────────────┘  └──────────────────────┘            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      External Services                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │ Groq/Llama│  │Firecrawl │  │ Supabase │  │OpenStreet│       │
│  │  (Google) │  │(Web Crawl)│  │    DB    │  │   Map    │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
└─────────────────────────────────────────────────────────────────┘
```

### Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS, shadcn/ui |
| State Management | TanStack Query |
| Backend | Supabase (Edge Functions + Postgres) |
| AI/ML | Qwen 3.8 27B via Groq (vision + text) |
| Web Crawling | Firecrawl |
| Mobile | Capacitor (iOS/Android) |
| Maps | OpenStreetMap Nominatim |

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Lovable account (for backend services)

### Installation

```bash
# Clone the repository
git clone <YOUR_GIT_URL>
cd <YOUR_PROJECT_NAME>

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Environment Variables

The following environment variables are automatically configured by Lovable Cloud:

- `VITE_SUPABASE_URL` - Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` - Supabase anon key

### Required Secrets (`supabase secrets set`)

- `GROQ_API_KEY` - Groq API key (free tier at console.groq.com)
- `GROQ_MODEL` / `GROQ_CHAT_MODEL` - optional overrides. Without them the functions try `qwen/qwen3.8-27b`, then `qwen/qwen3.6-27b`, then whatever vision-capable model Groq lists — a retired id or a per-model rate limit falls through to the next (`supabase/functions/_shared/groq.ts`)
- `FIRECRAWL_API_KEY` - optional; without it the external-sources section is empty

## 📱 Mobile Development

### Building for iOS/Android

```bash
# Add platforms
npx cap add ios
npx cap add android

# Build the web app
npm run build

# Sync with native platforms
npx cap sync

# Run on device/emulator
npx cap run ios
# or
npx cap run android
```

### Requirements
- **iOS**: macOS with Xcode installed
- **Android**: Android Studio installed

## 📁 Project Structure

```
src/
├── components/
│   ├── ui/              # shadcn/ui components
│   ├── DiagnosisForm.tsx
│   ├── DiagnosisResult.tsx
│   ├── RepairChatbot.tsx
│   ├── ProgressTracker.tsx
│   ├── ShoppingList.tsx
│   ├── FindProNearMe.tsx
│   ├── FollowUpQuestions.tsx
│   └── ...
├── contexts/
│   └── AuthContext.tsx
├── hooks/
│   ├── useGeolocation.ts
│   ├── useNativeCamera.ts
│   └── useCategoryContent.ts
├── lib/
│   ├── api.ts           # API functions
│   └── utils.ts
├── pages/
│   ├── Index.tsx        # Main diagnosis page
│   ├── History.tsx      # Diagnosis history
│   └── Auth.tsx         # Authentication
└── integrations/
    └── supabase/        # Auto-generated Supabase client

supabase/
└── functions/
    ├── diagnose/        # Main diagnosis edge function
    └── repair-chat/     # AI chatbot edge function
```

## 🗄️ Database Schema

### Tables





- **diagnoses** - Stores diagnosis results with steps, costs, tools, and metadata
- **leads** - Lead generation data for professional referrals
- **profiles** - User profiles with subscription status

## 🔒 Security

- Row Level Security (RLS) enabled on all tables
- User data is protected and isolated
- API keys stored securely as Supabase secrets



## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is proprietary software.

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com) - Beautiful UI components
- [Groq](https://groq.com) - Llama 4 inference, vision and text
- [Firecrawl](https://firecrawl.dev) - Web crawling API