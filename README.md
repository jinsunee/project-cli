# create-my-app

A CLI tool to quickly scaffold new projects with Next.js or Vite, pre-configured with TypeScript and shadcn/ui.

## Features

- 🚀 Quick project scaffolding
- ⚡ Choose between Next.js or Vite
- 📘 TypeScript configured by default
- 🎨 shadcn/ui integration
- 🎯 Tailwind CSS included
- 💬 Interactive prompts
- 🧪 Testing setup with Vitest
- 🎭 E2E testing with Playwright

## Installation

### Local Development

```bash
cd project-cli
npm install
npm run build
```

### Usage

```bash
# Interactive mode (recommended)
node dist/index.js create

# With options
node dist/index.js create my-project -t nextjs

# Skip all prompts
node dist/index.js create my-project -t vite -y

# List available templates and options
node dist/index.js list
```

### Available Commands

#### `create [project-name] [options]`
Create a new project

**Options:**
- `-t, --template <template>` - Template to use (nextjs or vite)
- `--no-shadcn` - Skip shadcn/ui setup
- `--no-testing` - Skip testing tools setup
- `-y, --yes` - Skip all prompts and use defaults
- `-o, --open <editor>` - Open in editor after creation (cursor, antigravity, or code)

#### `list` (alias: `ls`)
List available templates and options

```bash
node dist/index.js list
```

### Global Installation (Optional)

```bash
npm link
create-my-app create my-project
```

## What's Included

### Next.js Projects
- Next.js with App Router
- TypeScript
- Tailwind CSS
- ESLint
- shadcn/ui (optional)
- Vitest for unit testing (optional)
- Playwright for e2e testing (optional)

### Vite Projects
- Vite with React
- TypeScript
- Tailwind CSS
- shadcn/ui (optional)
- Vitest for unit testing (optional)
- Playwright for e2e testing (optional)

## Project Structure

```
project-cli/
├── src/
│   ├── commands/
│   │   └── create.ts       # Main create command
│   ├── templates/
│   │   ├── nextjs.ts       # Next.js scaffolding
│   │   └── vite.ts         # Vite scaffolding
│   ├── utils/
│   │   ├── helpers.ts      # Utility functions
│   │   ├── shadcn.ts       # shadcn/ui setup
│   │   └── testing.ts      # Testing setup (Vitest & Playwright)
│   └── index.ts            # CLI entry point
├── package.json
└── tsconfig.json
```

## Development

```bash
# Watch mode for development
npm run dev

# Build
npm run build
```

## License

MIT
