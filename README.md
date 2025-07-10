# Vibe 2D Game

A 2D exploration game built with Phaser.js and TypeScript. Explore an infinite procedurally generated world, collect items, interact with NPCs, complete quests, and experience dynamic day/night cycles.

## Features

- **Infinite World**: Procedurally generated chunks with different biomes (Forest, Plains, Desert, Beach, Mountains)
- **Character Progression**: Level up by collecting items and completing quests to unlock abilities
- **Interactive NPCs**: Talk to randomly generated characters with dynamic dialog
- **Item Collection**: Find gems, coins, crystals, and star fragments with different rarities
- **Day/Night Cycle**: Dynamic lighting that changes over time
- **Quest System**: Complete collection, exploration, and social quests
- **Visual Variety**: Distinctive sprites for all game elements

## Technology Stack

- **Phaser.js 3.80.0**: Modern HTML5 game framework with WebGL support
- **TypeScript**: Strict type safety and modern JavaScript features
- **ES Modules**: Modern module system for better code organization
- **Jest**: Testing framework with TypeScript support
- **ESLint**: Code quality and style enforcement

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd vibe-2d-game
```

2. Install dependencies:
```bash
npm install
```

3. Build the TypeScript project:
```bash
npm run build
```

4. Start the development server:
```bash
npm run serve
```

5. Open your browser and navigate to `http://localhost:8080`

### Development Commands

- `npm run build` - Compile TypeScript to JavaScript
- `npm run build:watch` - Watch for changes and rebuild automatically
- `npm run dev` - Build and start development server
- `npm run serve` - Start local HTTP server on port 8080
- `npm run serve:3000` - Start local HTTP server on port 3000
- `npm run serve:5000` - Start local HTTP server on port 5000
- `npm run type-check` - Run TypeScript type checking without emitting files
- `npm run test` - Run Jest tests
- `npm run clean` - Clean build output directory

### Alternative Ports

If port 8080 is already in use, you can run the development server on alternative ports:

```bash
# Use predefined alternative ports
npm run serve:3000    # Serves on http://localhost:3000
npm run serve:5000    # Serves on http://localhost:5000

# Or use Python directly with any port
python3 -m http.server 9000  # Serves on http://localhost:9000
python -m http.server 4000   # Python 2 fallback on http://localhost:4000
```

**Note**: After changing ports, make sure to open your browser to the correct URL (e.g., `http://localhost:3000` instead of `http://localhost:8080`).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on how to contribute to this project.

## Development

See [DEVELOPING.md](DEVELOPING.md) for detailed development setup and workflow information.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.