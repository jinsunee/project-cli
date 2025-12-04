#!/usr/bin/env node

import { Command } from 'commander';
import { createProject } from './commands/create';

const program = new Command();

program
  .name('create-my-app')
  .description('CLI tool to scaffold Next.js or Vite projects with TypeScript and shadcn/ui')
  .version('1.0.0');

program
  .command('create')
  .description('Create a new project')
  .argument('[project-name]', 'Name of the project')
  .option('-t, --template <template>', 'Template to use (nextjs or vite)')
  .option('--no-shadcn', 'Skip shadcn/ui setup')
  .option('--no-testing', 'Skip testing tools setup')
  .option('-y, --yes', 'Skip all prompts and use defaults')
  .option('-o, --open <editor>', 'Open in editor after creation (cursor or antigravity)')
  .action(async (projectName?: string, options?: any) => {
    await createProject(projectName, options);
  });

// If no command is provided, default to create
if (process.argv.length === 2) {
  program.parse(['', '', 'create']);
} else {
  program.parse(process.argv);
}
