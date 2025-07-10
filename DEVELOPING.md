# Development Guide

This guide provides detailed information for developers working on the Vibe 2D Game project.

## Development Environment

### Prerequisites

- **Node.js 18+**: Required for package management and build tools
- **TypeScript 5.3+**: For static typing and modern JavaScript features
- **Modern browser**: Chrome, Firefox, Safari, or Edge with WebGL support
- **Git**: For version control

### Setup

1. **Clone and install dependencies:**
```bash
git clone <repository-url>
cd vibe-2d-game
npm install
```

2. **Development workflow:**
```bash
# Watch mode for continuous development
npm run build:watch

# In another terminal, start the server
npm run serve

# Run type checking
npm run type-check

# Run tests
npm run test
```

3. **Build for production:**
```bash
npm run build
npm run serve
```

## Project Architecture

### Directory Structure

```
src/
├── GameScene.ts          # Main game scene and core logic
├── main.ts               # Game entry point and Phaser configuration
├── types/
│   └── GameTypes.ts      # Type definitions and interfaces
├── systems/              # Game system modules
│   ├── ItemSystem.ts     # Item collection and inventory management
│   ├── QuestSystem.ts    # Quest generation and tracking
│   ├── ProgressionSystem.ts # Player leveling and abilities
│   └── DayNightCycle.ts  # Time and lighting system
└── sprites/
    └── SpriteCreator.ts  # Sprite generation and asset creation

dist/                     # Compiled TypeScript output
tests/                    # Test files and test setup
```

### Core Systems

#### GameScene (Main Controller)
- Manages game state, player movement, and core game loop
- Handles chunk-based world generation and rendering
- Coordinates between all game systems
- Manages UI elements and user interactions

#### ItemSystem
- Defines item types, rarities, and effects
- Handles item collection and inventory management
- Manages temporary item effects (speed boosts, vision, magnetism)

#### QuestSystem
- Generates dynamic quests (collect, explore, social)
- Tracks quest progress and completion
- Provides random NPC dialog generation

#### ProgressionSystem
- Manages player XP, leveling, and ability unlocks
- Handles win conditions and level-up notifications
- Tracks player abilities and progression state

#### DayNightCycle
- Controls time progression and lighting changes
- Manages visual atmosphere through dynamic overlays

#### SpriteCreator
- Procedurally generates all game sprites using Phaser graphics API
- Creates consistent visual styles for players, NPCs, items, and environment features
- Handles sprite variants and scaling

### Data Flow

1. **Game Initialization**: `main.ts` → `GameScene.ts` → System initialization
2. **Game Loop**: `GameScene.update()` → System updates → Rendering
3. **User Input**: Input handling → Game state changes → System notifications
4. **World Generation**: Chunk system → Biome determination → Feature/NPC/Item placement

## Development Workflow

### Code Organization

#### TypeScript Best Practices
- Strict type checking enabled for all code
- Interface-driven development for game entities
- Enum-based constants for type safety
- Proper error handling and null checks

#### Module Structure
- Each system is self-contained with clear interfaces
- Export only necessary public APIs
- Use dependency injection for system communication
- Maintain immutable data structures where possible

#### Naming Conventions
- Classes: PascalCase (`GameScene`, `ItemSystem`)
- Interfaces: PascalCase with descriptive names (`PlayerState`, `ChunkData`)
- Enums: PascalCase (`BiomeType`, `ItemType`)
- Methods/Variables: camelCase (`updateHUD`, `playerState`)
- Constants: UPPER_SNAKE_CASE (`CHUNK_SIZE`, `RENDER_DISTANCE`)

### Building and Testing

#### Build Process
```bash
# Development build with watch mode
npm run build:watch

# Production build
npm run build

# Type checking only
npm run type-check

# Clean build artifacts
npm run clean
```

#### Testing Strategy
```bash
# Run all tests
npm run test

# Watch mode for test development
npm run test:watch

# Test with coverage
npm run test -- --coverage
```

#### Code Quality
```bash
# Type checking (must pass)
npm run type-check

# Linting (when ESLint is configured)
npm run lint
npm run lint:fix
```

### Debugging

#### Browser DevTools
- Use browser's DevTools for runtime debugging
- Phaser Debug mode can be enabled in `main.ts`
- Source maps are generated for TypeScript debugging

#### Common Debug Techniques
- Console logging with structured data
- Phaser's built-in debug rendering for physics/boundaries
- Performance profiling for frame rate optimization

#### TypeScript Debugging
- VSCode/WebStorm provide excellent TypeScript debugging
- Source maps allow debugging TypeScript directly in browser
- Use `debugger;` statements for breakpoints

## Performance Considerations

### Optimization Strategies
- **Chunk-based rendering**: Only render visible world chunks
- **Object pooling**: Reuse sprites and game objects when possible
- **Efficient collision detection**: Spatial partitioning for nearby entity checks
- **Asset optimization**: Use Phaser's texture atlas features

### Memory Management
- Destroy unused sprites and containers
- Clear references to prevent memory leaks
- Monitor memory usage during long gameplay sessions
- Use `scene.add.existing()` for object reuse

### Profiling Tools
- Browser Performance tab for frame rate analysis
- Phaser's built-in performance monitoring
- Memory tab for leak detection

## Asset Pipeline

### Sprite Generation
- All sprites are procedurally generated using Phaser Graphics API
- No external image assets required
- Consistent pixel art style across all elements
- Scalable vector-based approach

### Audio (Future Enhancement)
- Phaser supports Web Audio API
- Consider using procedural audio for game effects
- Implement audio asset loading system when needed

## Deployment

### Build Configuration
```bash
# Production build
npm run build

# Serve locally for testing
npm run serve
```

### Deployment Options
- Static file hosting (GitHub Pages, Netlify, Vercel)
- CDN deployment for global distribution
- Can be embedded in any web page via iframe

### Browser Compatibility
- Modern browsers with ES2020 support
- WebGL required for optimal performance
- Graceful fallback to Canvas2D if needed

## Troubleshooting

### Common Issues

#### Build Errors
- **TypeScript errors**: Run `npm run type-check` for detailed error messages
- **Module resolution**: Check import paths and ensure files exist
- **Missing dependencies**: Run `npm install` to ensure all packages are installed

#### Runtime Issues
- **Gray screen**: Check browser console for JavaScript errors
- **Performance issues**: Monitor frame rate and memory usage
- **Input not working**: Verify event listeners are properly attached

#### Development Server
- **Port conflicts**: Use alternative ports if 8080 is occupied:
  - `npm run serve:3000` for port 3000
  - `npm run serve:5000` for port 5000  
  - `python3 -m http.server [PORT]` for any custom port
- **CORS issues**: Use the included HTTP server, not file:// protocol
- **Hot reload**: Use `npm run build:watch` for automatic rebuilds

### Getting Help
- Check browser console for error messages
- Use TypeScript compiler output for build issues
- Refer to Phaser.js documentation for game-specific problems
- Review commit history for recent changes that might have introduced issues

## Contributing Guidelines

### Code Standards
- All code must pass TypeScript strict type checking
- Follow established naming conventions
- Add JSDoc comments for public APIs
- Write tests for new functionality

### Git Workflow
- Commit frequently with descriptive messages
- Include file changes in logical, atomic commits
- Use present tense commit messages ("Add feature" not "Added feature")
- Reference issue numbers when applicable

### Pull Request Process
- Ensure all tests pass and types check
- Update documentation for user-facing changes
- Follow the established code review process
- Maintain backwards compatibility when possible