import chalk from 'chalk';
import execa from 'execa';
import { initShadcn } from '../utils/shadcn';
import { setupPlaywright, setupVitest } from '../utils/testing';

export async function scaffoldNextJs(
  projectName: string,
  projectPath: string,
  setupShadcn: boolean,
  setupTesting: boolean
) {
  console.log(chalk.cyan('\n📦 Creating Next.js project...\n'));

  try {
    // Create Next.js project with TypeScript
    console.log(chalk.dim('Running: pnpm create next-app@latest\n'));
    
    await execa('pnpm', [
      'create',
      'next-app@latest',
      projectName,
      '--ts',
      '--tailwind',
      '--eslint',
      '--app',
      '--import-alias',
      '@/*',
      '--use-pnpm',
    ], {
      cwd: process.cwd(),
      stdio: 'inherit',
    });

    console.log(chalk.green('\n✓ Next.js project created\n'));

    if (setupShadcn) {
      await initShadcn(projectPath, 'nextjs');
    }

    if (setupTesting) {
      await setupVitest(projectPath, 'nextjs');
      await setupPlaywright(projectPath, 'nextjs');
    }
  } catch (error: any) {
    console.log(chalk.red('\n✖ Failed to create Next.js project\n'));
    console.error(chalk.red('Error details:'));
    console.error(chalk.dim(error.message));
    if (error.stderr) {
      console.error(chalk.dim(error.stderr));
    }
    throw error;
  }
}
