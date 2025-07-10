# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

This is a 2D game development project. The codebase is currently being initialized and will contain game assets, source code, and development tools for building a 2D game.

## Project Structure (To Be Established)

The project structure will depend on the chosen technology stack. Common patterns for 2D game development include:

### Asset Organization
- **sprites/**: Character sprites, backgrounds, UI elements
- **audio/**: Sound effects, music, ambient sounds
- **fonts/**: Custom fonts and text rendering assets
- **data/**: Game data files (levels, configurations, save files)

### Code Architecture
- **core/**: Core game engine components (rendering, input, audio)
- **entities/**: Game objects (player, enemies, items, environment)
- **systems/**: Game logic systems (physics, collision, AI, UI)
- **scenes/**: Different game states (menu, gameplay, settings)

## Technology Stack Options

### JavaScript/TypeScript
- **Setup**: `npm install` or `pnpm install`
- **Development**: `npm run dev` or `pnpm dev`
- **Build**: `npm run build` or `pnpm build`
- **Testing**: `npm test` or `pnpm test`

### Rust (Bevy/Macroquad)
- **Setup**: `cargo build`
- **Development**: `cargo run`
- **Build**: `cargo build --release`
- **Testing**: `cargo test`

### Python (Pygame/Arcade)
- **Setup**: `pip install -r requirements.txt` or `uv sync`
- **Development**: `python main.py`
- **Testing**: `pytest` or `python -m unittest`

### Godot
- **Project File**: `project.godot`
- **Scenes**: `.tscn` files for game scenes
- **Scripts**: `.gd` files for GDScript logic

## Development Workflow

### Git Workflow
- **CRITICAL**: Always commit changes as you work - after completing any task, creating files, or making meaningful progress
- **Commit Frequently**: Make small, focused commits with clear messages
- **Never Leave Uncommitted Work**: Always commit before moving to the next task
- **Commit Message Format**: Use descriptive commit messages that explain what was done
- **GPG Signing**: Always attempt to sign commits first (default behavior). If GPG signing fails due to keychain timeout, retry with `--no-gpg-sign` as a one-off solution. The user will manually rewrite and sign the commit later when the keychain is unlocked.

### Asset Pipeline
- **Sprite Sheets**: Optimize for performance with texture atlases
- **Audio**: Compressed formats for web/mobile deployment
- **Level Data**: JSON or custom formats for level definitions

### Testing Strategy
- **Unit Tests**: Core game logic and utility functions
- **Integration Tests**: Scene transitions and game state management
- **Playtesting**: Manual testing for gameplay mechanics

### Build and Deployment
- **Development Builds**: Fast iteration with debug symbols
- **Release Builds**: Optimized builds for distribution
- **Platform Targets**: Web, desktop, mobile depending on framework

## Performance Considerations

### Rendering
- **Sprite Batching**: Minimize draw calls for better performance
- **Asset Streaming**: Load assets on-demand for larger games
- **Frame Rate**: Target 60fps for smooth gameplay

### Memory Management
- **Object Pooling**: Reuse game objects to reduce garbage collection
- **Asset Caching**: Efficient loading and unloading of game assets
- **Save System**: Serialization for game state persistence

## Common Development Tasks

Tasks will be defined based on the chosen technology stack and project requirements.