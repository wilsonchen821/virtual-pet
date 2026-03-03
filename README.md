# 🐾 Virtual Pet

A cute desktop virtual pet app built with Tauri, React, and TypeScript. Your pet lives on your desktop, complete with animations, interactions, and notifications!

## Features

- 🐱 Animated virtual pet using Lottie animations
- 🖥️ Desktop app with Tauri (lightweight, native performance)
- 💾 Persistent state with Tauri Store plugin
- 🔔 Desktop notifications
- 🚀 Auto-start on boot option
- 🎨 Modern UI with Tailwind CSS

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Desktop**: Tauri 2.x (Rust backend)
- **State**: Zustand
- **Animations**: Lottie React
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