# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

This is a 2D exploration game built with Phaser.js and TypeScript. The project features a modular architecture with strict type safety, procedural world generation, infinite exploration, and modern web game development practices.

## Technology Stack

### Core Technologies
- **Phaser.js 3.80.0**: HTML5 game framework with WebGL support
- **TypeScript 5.3+**: Strict type safety and modern JavaScript features
- **ES Modules**: Modern module system with proper imports/exports
- **Node.js 18+**: Package management and build tools

### Development Tools
- **Jest**: Testing framework with TypeScript support  
- **ESLint**: Code quality and style enforcement
- **TypeScript Compiler**: Strict type checking and compilation

## Project Structure

```
src/
├── GameScene.ts              # Main game scene and core logic
├── main.ts                   # Game entry point and Phaser configuration
├── types/
│   └── GameTypes.ts          # Comprehensive type definitions and interfaces
├── systems/                  # Game system modules
│   ├── ItemSystem.ts         # Item collection and inventory management
│   ├── QuestSystem.ts        # Quest generation and tracking
│   ├── ProgressionSystem.ts  # Player leveling and abilities
│   └── DayNightCycle.ts      # Time and lighting system
└── sprites/
    └── SpriteCreator.ts      # Procedural sprite generation

dist/                         # Compiled TypeScript output (generated)
tests/                        # Test files and Jest configuration
node_modules/                 # Dependencies (generated)
```

## Common Development Commands

### Build System
- **Build**: `npm run build` - Compile TypeScript to JavaScript
- **Watch**: `npm run build:watch` - Continuous compilation during development
- **Clean**: `npm run clean` - Remove build artifacts
- **Type Check**: `npm run type-check` - Run TypeScript type checking only

### Development Server
- **Serve**: `npm run serve` - Start local HTTP server on port 8080
- **Serve Alt**: `npm run serve:3000` - Start on port 3000 (if 8080 is busy)
- **Serve Alt**: `npm run serve:5000` - Start on port 5000 (alternative)
- **Dev**: `npm run dev` - Build and serve in one command
- **Custom Port**: `python3 -m http.server [PORT]` - Any custom port

**IMPORTANT**: The user typically has a server already running on port 8080. Do NOT start your own development server. If you need to test and don't find the server running, ask the user to ensure the server is running instead of starting a new one.

**PRE-COMMIT HOOKS**: A git pre-commit hook is now configured at `.git/hooks/pre-commit` to automatically run tests before each commit. This ensures all tests pass before changes are committed to the repository.

### Code Quality
- **Test**: `npm run test` - Run Jest test suite
- **Test Watch**: `npm run test:watch` - Watch mode for test development
- **Lint**: `npm run lint` - Run ESLint (when configured)

### Full Development Workflow
```bash
# 1. Install dependencies (first time)
npm install

# 2. Development with auto-rebuild
npm run build:watch

# 3. In another terminal, serve the game
npm run serve

# 4. Open browser to http://localhost:8080
# If port 8080 is busy, use: npm run serve:3000 or npm run serve:5000
```

## Development Workflow

### Git Workflow
- **CRITICAL**: Always commit changes as you work - after completing any task, creating files, or making meaningful progress
- **Build Before Commit**: Always run `npm run build` and `npm run type-check` before committing
- **Commit Frequently**: Make small, focused commits with clear messages  
- **Never Leave Uncommitted Work**: Always commit before moving to the next task
- **Commit Message Format**: Use descriptive commit messages that explain what was done
- **GPG Signing**: Always attempt to sign commits first (default behavior). If GPG signing fails due to keychain timeout, retry with `--no-gpg-sign` as a one-off solution. The user will manually rewrite and sign the commit later when the keychain is unlocked.

### TypeScript Best Practices
- **Strict Mode**: All TypeScript strict settings are enabled - maintain this standard
- **Type Safety**: Use proper interfaces and enums, avoid `any` type
- **Import Structure**: Use proper ES module imports with explicit type imports
- **Error Handling**: Handle null/undefined cases properly with strict null checks

### Architecture Principles
- **Modular Design**: Each system is self-contained with clear interfaces
- **Dependency Injection**: Systems communicate through well-defined APIs
- **Immutable Data**: Prefer immutable data structures where possible
- **Single Responsibility**: Each class/module has a focused purpose

## Game Architecture

### Core Systems

#### GameScene (src/GameScene.ts)
- Main controller coordinating all game systems
- Handles player input, movement, and game loop
- Manages chunk-based world generation and rendering
- Controls UI elements and game state

#### System Modules (src/systems/)
- **ItemSystem**: Manages item definitions, collection, inventory, and effects
- **QuestSystem**: Generates quests, tracks progress, provides NPC dialog
- **ProgressionSystem**: Handles XP, leveling, abilities, and win conditions
- **DayNightCycle**: Controls time progression and lighting atmosphere

#### Sprite Generation (src/sprites/)
- **SpriteCreator**: Procedural sprite generation using Phaser Graphics API
- No external image assets - all sprites generated programmatically
- Consistent pixel art style across all game elements

#### Type Definitions (src/types/)
- **GameTypes.ts**: Comprehensive interfaces and enums for type safety
- Defines data structures for chunks, NPCs, items, quests, and game state

### Game Features
- **Infinite World**: Procedural chunk-based generation with different biomes
- **Character Progression**: XP system with ability unlocks
- **Interactive NPCs**: Dynamic dialog generation and conversation system
- **Item Collection**: Various item types with different rarities and effects
- **Quest System**: Collection, exploration, and social quest types
- **Day/Night Cycle**: Dynamic lighting and atmospheric changes

## Performance Considerations

### Optimization Strategies
- **Chunk-based Rendering**: Only render visible world areas
- **Object Pooling**: Reuse sprites and containers when possible
- **Efficient Updates**: Systems update only when necessary
- **Memory Management**: Destroy unused objects and clear references

### Build Optimization
- TypeScript compilation produces optimized ES2020 code
- Source maps available for debugging while maintaining performance
- Dead code elimination through proper module boundaries

## Testing Strategy

### Unit Testing
- Jest configured with TypeScript support
- Test game logic and system interactions
- Mock Phaser dependencies for isolated testing

### Integration Testing
- Test system coordination and data flow
- Verify chunk generation and game state management

### Manual Testing
- Browser-based gameplay testing
- Performance monitoring during development
- Cross-browser compatibility verification

## Common Development Patterns

### Adding New Game Systems
1. Create new class in `src/systems/`
2. Add proper TypeScript types in `src/types/GameTypes.ts`
3. Initialize in `GameScene.ts` constructor
4. Connect to game loop if needed
5. Write tests for new functionality

### Adding New Game Content
1. Define data structures in `GameTypes.ts`
2. Update relevant systems (ItemSystem, QuestSystem, etc.)
3. Add sprite generation in `SpriteCreator.ts` if needed
4. Test integration with existing systems

### Debugging Workflow
1. Use `npm run type-check` for type errors
2. Check browser console for runtime errors
3. Use browser DevTools with TypeScript source maps
4. Add strategic console.log statements for data flow

### Test-Driven Bug Fixing (CRITICAL PROCESS)
**IMPORTANT**: Every bug fix MUST be paired with an automated test that reproduces the issue and passes only with the fix.

#### Bug Fix Process:
1. **Reproduce the Issue**: Write a failing test that demonstrates the bug
2. **Verify Test Fails**: Run the test to confirm it fails without the fix
3. **Implement Fix**: Make the minimal code changes to resolve the issue
4. **Verify Test Passes**: Run the test to confirm it now passes
5. **Commit Both**: Commit the test and fix together with descriptive commit message

#### Test Types for Common Issues:
- **Rendering Issues**: Test that visual elements are created (`add.sprite`, `add.rectangle`, etc.)
- **Game Logic Bugs**: Test system behaviors and state changes
- **Integration Problems**: Test that systems work together correctly
- **Performance Issues**: Test that expensive operations stay within bounds
- **Module Loading**: Test that imports and dependencies resolve correctly

#### Example Test Structure:
```typescript
describe('Bug Fix: [Issue Description]', () => {
    test('should reproduce the bug before fix', () => {
        // Arrange: Set up conditions that trigger the bug
        // Act: Execute the problematic code
        // Assert: Verify the bug manifests (this test should fail initially)
    });

    test('should pass after bug fix', () => {
        // Arrange: Same setup as above
        // Act: Execute the fixed code  
        // Assert: Verify the expected behavior (passes after fix)
    });
});
```

#### Benefits:
- **Prevents Regression**: Tests ensure bugs don't come back
- **Documents Behavior**: Tests serve as living documentation of expected behavior
- **Improves Code Quality**: Writing tests often reveals additional issues
- **Facilitates Refactoring**: Tests provide safety net for code changes

## Error Handling

### Build Errors
- **TypeScript Errors**: Must be resolved before successful build
- **Module Resolution**: Check import paths and file existence
- **Dependency Issues**: Run `npm install` to ensure packages are available

### Runtime Errors
- **Phaser Context**: Ensure proper scene lifecycle management
- **Null Checks**: Handle undefined objects gracefully
- **Event Handling**: Verify input listeners are properly attached/detached

## Future Enhancement Areas

### Code Quality
- ESLint configuration for consistent style
- More comprehensive test coverage
- Performance profiling and optimization

### Game Features
- Audio system integration
- Save/load game state
- Multiplayer capabilities
- Enhanced graphics and animations

### Deployment
- Automated build and deployment pipeline
- Multiple platform targets (mobile, desktop)
- Asset optimization and compression