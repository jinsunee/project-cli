import chalk from 'chalk';
import execa from 'execa';
import { initShadcn } from '../utils/shadcn';
import { setupPlaywright, setupVitest } from '../utils/testing';

export async function scaffoldVite(
  projectName: string,
  projectPath: string,
  setupShadcn: boolean,
  setupTesting: boolean
) {
  console.log(chalk.cyan('\n📦 Creating Vite project...\n'));

  try {
    // Create Vite project with React + TypeScript
    console.log(chalk.dim('Running: pnpm create vite@latest\n'));
    
    await execa('pnpm', [
      'create',
      'vite@latest',
      projectName,
      '--',
      '--template',
      'react-ts',
    ], {
      cwd: process.cwd(),
      stdio: 'inherit',
    });

    console.log(chalk.cyan('\n📦 Installing Tailwind CSS...\n'));

    // Install Tailwind CSS dependencies
    await execa('pnpm', [
      'add',
      '-D',
      'tailwindcss',
      'postcss',
      'autoprefixer',
    ], {
      cwd: projectPath,
      stdio: 'inherit',
    });

    // Initialize Tailwind CSS
    await execa('npx', ['tailwindcss', 'init', '-p'], {
      cwd: projectPath,
      stdio: 'pipe',
    });

    console.log(chalk.green('\n✓ Vite project created\n'));

    if (setupShadcn) {
      await initShadcn(projectPath, 'vite');
    }

    if (setupTesting) {
      await setupVitest(projectPath, 'vite');
      await setupPlaywright(projectPath, 'vite');
    }
  } catch (error: any) {
    console.log(chalk.red('\n✖ Failed to create Vite project\n'));
    console.error(chalk.red('Error details:'));
    console.error(chalk.dim(error.message));
    if (error.stderr) {
      console.error(chalk.dim(error.stderr));
    }
    throw error;
  }
}
