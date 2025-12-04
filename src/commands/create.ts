import chalk from 'chalk';
import execa from 'execa';
import inquirer from 'inquirer';
import path from 'path';
import { scaffoldNextJs } from '../templates/nextjs';
import { scaffoldVite } from '../templates/vite';
import { checkDirectoryExists, validateProjectName } from '../utils/helpers';

interface CreateOptions {
  template?: 'nextjs' | 'vite';
  shadcn?: boolean;
  testing?: boolean;
  yes?: boolean;
  open?: string | boolean;
}

export async function createProject(projectName?: string, options: CreateOptions = {}) {
  console.log(chalk.bold.cyan('\n🚀 Welcome to create-my-app!\n'));

  // Get project name
  let name: string = projectName || '';
  if (!name) {
    if (options.yes) {
      name = 'my-app';
    } else {
      const nameAnswer = await inquirer.prompt([
        {
          type: 'input',
          name: 'projectName',
          message: 'What is your project name?',
          default: 'my-app',
          validate: (input: string) => {
            const validation = validateProjectName(input);
            return validation.valid ? true : validation.error || 'Invalid project name';
          },
        },
      ]);
      name = nameAnswer.projectName;
    }
  }

  const projectPath = path.resolve(process.cwd(), name);

  // Check if directory already exists
  if (checkDirectoryExists(projectPath)) {
    console.log(chalk.red(`\n❌ Directory "${name}" already exists!\n`));
    process.exit(1);
  }

  // Select framework
  let framework: 'nextjs' | 'vite';
  if (options.template) {
    framework = options.template;
    console.log(chalk.dim(`Using template: ${framework}`));
  } else if (options.yes) {
    framework = 'nextjs';
    console.log(chalk.dim('Using default template: nextjs'));
  } else {
    const frameworkAnswer = await inquirer.prompt([
      {
        type: 'list',
        name: 'framework',
        message: 'Which framework would you like to use?',
        choices: [
          { name: 'Next.js', value: 'nextjs' },
          { name: 'Vite (React)', value: 'vite' },
        ],
      },
    ]);
    framework = frameworkAnswer.framework;
  }

  // Ask about shadcn/ui setup
  let setupShadcn: boolean;
  if (options.shadcn === false) {
    setupShadcn = false;
    console.log(chalk.dim('Skipping shadcn/ui setup'));
  } else if (options.yes) {
    setupShadcn = true;
    console.log(chalk.dim('Including shadcn/ui setup'));
  } else {
    const shadcnAnswer = await inquirer.prompt([
      {
        type: 'list',
        name: 'shadcnSetup',
        message: 'How would you like to set up shadcn/ui?',
        choices: [
          { name: 'Initialize configuration only', value: 'init' },
          { name: 'Skip shadcn/ui setup', value: 'skip' },
        ],
      },
    ]);
    setupShadcn = shadcnAnswer.shadcnSetup !== 'skip';
  }

  // Ask about testing setup
  let setupTesting: boolean;
  if (options.testing === false) {
    setupTesting = false;
    console.log(chalk.dim('Skipping testing tools setup'));
  } else if (options.yes) {
    setupTesting = true;
    console.log(chalk.dim('Including testing tools setup'));
  } else {
    const testingAnswer = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'setupTesting',
        message: 'Would you like to set up testing tools (Vitest + Playwright)?',
        default: true,
      },
    ]);
    setupTesting = testingAnswer.setupTesting;
  }

  console.log('');

  // Scaffold the project
  try {
    if (framework === 'nextjs') {
      await scaffoldNextJs(name!, projectPath, setupShadcn, setupTesting);
    } else {
      await scaffoldVite(name!, projectPath, setupShadcn, setupTesting);
    }

    console.log(chalk.bold.green('\n✅ Project created successfully!\n'));
    console.log(chalk.cyan('Next steps:'));
    console.log(chalk.white(`  cd ${name}`));
    console.log(chalk.white(`  pnpm install`));
    console.log(chalk.white(`  pnpm dev\n`));
    
    if (setupTesting) {
      console.log(chalk.cyan('Testing commands:'));
      console.log(chalk.white(`  pnpm test`) + chalk.dim('        # Run unit tests'));
      console.log(chalk.white(`  pnpm test:e2e`) + chalk.dim('    # Run e2e tests\n'));
    }

    // Open in editor if requested
    await openInEditor(projectPath, options);
  } catch (error) {
    console.log(chalk.red('\n❌ Error creating project:'));
    console.log(chalk.red((error as Error).message));
    process.exit(1);
  }
}

async function openInEditor(projectPath: string, options: CreateOptions) {
  let editor: string | undefined;

  // If --open flag was provided with a value, use it
  if (typeof options.open === 'string') {
    editor = options.open;
  }
  // If --open flag was used without value (boolean true), or if in interactive mode
  else if (options.open === true || (!options.open && !options.yes)) {
    const { shouldOpen } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'shouldOpen',
        message: 'Would you like to open the project in an editor?',
        default: false,
      },
    ]);

    if (shouldOpen) {
      const { selectedEditor } = await inquirer.prompt([
        {
          type: 'list',
          name: 'selectedEditor',
          message: 'Which editor would you like to use?',
          choices: [
            { name: 'Cursor', value: 'cursor' },
            { name: 'Antigravity', value: 'antigravity' },
            { name: 'VS Code', value: 'code' },
          ],
        },
      ]);
      editor = selectedEditor;
    }
  }

  if (editor) {
    try {
      console.log(chalk.cyan(`\n🚀 Opening project in ${editor}...\n`));
      
      await execa(editor, [projectPath], {
        stdio: 'inherit',
        detached: true,
      });
      
      console.log(chalk.green(`✓ Opened in ${editor}\n`));
    } catch (error: any) {
      console.log(chalk.yellow(`⚠ Could not open ${editor}. Make sure it's installed and in your PATH.`));
      console.log(chalk.dim(`You can manually open the project: ${editor} ${projectPath}\n`));
    }
  }
}
