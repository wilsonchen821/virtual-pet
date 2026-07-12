# 🐾 Virtual Pet

A cute desktop virtual pet app built with Tauri, React, and TypeScript. Your pet lives on your desktop, complete with animations, interactions, and notifications!

## Features

- 🐱 Animated virtual pet with CSS sprite-based Cloud Fox, plus emoji-based Cat, Dog, Bunny, Panda, and Penguin
- 🖥️ Desktop app with Tauri (lightweight, native performance)
- 💾 Persistent state with Tauri Store plugin
- 🎨 Custom pet image upload support
- 🎭 Personality system (lazy, active, playful, curious)
- 📊 Decaying stats (hunger, happiness, energy) with mood indicators
- 🔔 Desktop notifications for low stats
- 🚀 Auto-start on boot option
- 🎨 Modern UI with Tailwind CSS

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Desktop**: Tauri 2.x (Rust backend)
- **State**: Zustand
- **Animations**: CSS transform-based sprite animations
- **Styling**: Tailwind CSS 4.x

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Rust](https://www.rust-lang.org/tools/install)
- [Tauri prerequisites](https://tauri.app/v2/guides/prerequisites/)

### Installation

```bash
# Clone the repo
git clone https://github.com/wilsonchen821/virtual-pet.git
cd virtual-pet

# Install dependencies
npm install

# Run in development mode
npm run tauri dev

# Build for production
npm run tauri build
```

## Development

```bash
# Start dev server
npm run dev

# Start Tauri dev
npm run tauri dev

# Build for production
npm run tauri build
```

## Pet Chat

The dashboard includes a Chat tab that talks to an OpenAI-compatible chat endpoint from the Tauri backend.

Add your provider settings in the app at `Settings > Pet Chat LLM`, or set an API key before launching the desktop app:

```bash
export OPENAI_API_KEY="your-api-key"
npm run tauri dev
```

Optional environment overrides:

```bash
export OPENAI_MODEL="gpt-4o-mini"
export OPENAI_BASE_URL="https://api.openai.com/v1"
```

## Project Structure

```
virtual-pet/
├── src/              # React frontend code
│   ├── Pet.tsx       # Main pet component
│   ├── Pet.css       # Pet styles
│   └── ...
├── src-tauri/        # Rust backend
│   ├── src/          # Rust source
│   └── tauri.conf.json
└── public/           # Static assets
```

## License

MIT

---

Made with ❤️ by [Wilson Chen](https://github.com/wilsonchen821)
