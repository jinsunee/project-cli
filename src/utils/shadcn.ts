import chalk from 'chalk';
import execa from 'execa';
import fs from 'fs';
import path from 'path';

export async function initShadcn(projectPath: string, framework: 'nextjs' | 'vite') {
  console.log(chalk.cyan('\n🎨 Initializing shadcn/ui...\n'));

  try {
    // For Vite, we need to update tailwind.config.js and add CSS imports first
    if (framework === 'vite') {
      await setupViteTailwind(projectPath);
    }

    // Initialize shadcn/ui with default configuration
    console.log(chalk.dim('Running: pnpm dlx shadcn@latest init\n'));
    await execa('pnpm', [
      'dlx',
      'shadcn@latest',
      'init',
      '-y',
      '-d',
    ], {
      cwd: projectPath,
      stdio: 'inherit',
    });

    console.log(chalk.green('✓ shadcn/ui initialized\n'));
  } catch (error: any) {
    console.log(chalk.yellow('⚠ shadcn/ui initialization skipped or failed\n'));
    console.log(chalk.dim('You can run "pnpm dlx shadcn@latest init" manually later'));
    if (error.message) {
      console.log(chalk.dim(`Reason: ${error.message}\n`));
    }
  }
}

async function setupViteTailwind(projectPath: string) {
  // Update tailwind.config.js
  const tailwindConfigPath = path.join(projectPath, 'tailwind.config.js');
  const tailwindConfig = `/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
`;
  fs.writeFileSync(tailwindConfigPath, tailwindConfig);

  // Update src/index.css
  const indexCssPath = path.join(projectPath, 'src', 'index.css');
  const indexCss = `@tailwind base;
@tailwind components;
@tailwind utilities;
`;
  fs.writeFileSync(indexCssPath, indexCss);
}
