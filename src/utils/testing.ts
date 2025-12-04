import chalk from 'chalk';
import execa from 'execa';
import fs from 'fs';
import path from 'path';

export async function setupVitest(projectPath: string, framework: 'nextjs' | 'vite') {
  console.log(chalk.cyan('\n🧪 Setting up Vitest...\n'));

  try {
    await installWithRetry(
      projectPath,
      [
        'vitest',
        '@vitest/ui',
        'jsdom',
        '@testing-library/react',
        '@testing-library/jest-dom',
        '@testing-library/user-event',
      ],
      'Vitest dependencies'
    );

    // Create vitest config
    const vitestConfig = framework === 'nextjs' 
      ? getNextJsVitestConfig() 
      : getViteVitestConfig();
    
    fs.writeFileSync(
      path.join(projectPath, 'vitest.config.ts'),
      vitestConfig
    );

    // Update package.json with test scripts
    updatePackageJsonScripts(projectPath, {
      'test': 'vitest',
      'test:ui': 'vitest --ui',
      'test:coverage': 'vitest --coverage',
    });

    // Create sample test file
    createSampleVitestFile(projectPath, framework);

    console.log(chalk.green('✓ Vitest configured\n'));
  } catch (error: any) {
    console.log(chalk.red('✖ Failed to setup Vitest\n'));
    console.log(chalk.yellow('💡 You can set up Vitest manually later with:'));
    console.log(chalk.dim('  cd ' + path.basename(projectPath)));
    console.log(chalk.dim('  pnpm add -D vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom\n'));
    
    // Don't throw error, just skip testing setup
    console.log(chalk.dim('Continuing without Vitest...\n'));
  }
}

export async function setupPlaywright(projectPath: string, framework: 'nextjs' | 'vite') {
  console.log(chalk.cyan('\n🎭 Setting up Playwright...\n'));

  try {
    await installWithRetry(projectPath, ['@playwright/test'], 'Playwright');

    // Install browsers
    console.log(chalk.dim('\nInstalling Playwright browsers (this may take a while)...\n'));
    await execa('npx', ['playwright', 'install', '--with-deps'], {
      cwd: projectPath,
      stdio: 'inherit',
    });

    // Create playwright config
    const playwrightConfig = getPlaywrightConfig(framework);
    fs.writeFileSync(
      path.join(projectPath, 'playwright.config.ts'),
      playwrightConfig
    );

    // Create e2e directory
    const e2eDir = path.join(projectPath, 'e2e');
    if (!fs.existsSync(e2eDir)) {
      fs.mkdirSync(e2eDir, { recursive: true });
    }

    // Update package.json with e2e scripts
    updatePackageJsonScripts(projectPath, {
      'test:e2e': 'playwright test',
      'test:e2e:ui': 'playwright test --ui',
      'test:e2e:report': 'playwright show-report',
    });

    // Create sample e2e test
    createSamplePlaywrightFile(projectPath, framework);

    console.log(chalk.green('✓ Playwright configured\n'));
  } catch (error: any) {
    console.log(chalk.red('✖ Failed to setup Playwright\n'));
    console.log(chalk.yellow('💡 You can set up Playwright manually later with:'));
    console.log(chalk.dim('  cd ' + path.basename(projectPath)));
    console.log(chalk.dim('  pnpm add -D @playwright/test && pnpm exec playwright install\n'));
    
    // Don't throw error, just skip testing setup
    console.log(chalk.dim('Continuing without Playwright...\n'));
  }
}

async function installWithRetry(
  projectPath: string,
  packages: string[],
  description: string
): Promise<void> {
  console.log(chalk.dim(`Installing ${description}...\n`));
  
  try {
    await execa('pnpm', ['add', '-D', ...packages], {
      cwd: projectPath,
      stdio: 'inherit',
    });
  } catch (pnpmError: any) {
    // Check for cache/permission errors
    if (
      pnpmError.exitCode === 243 || 
      pnpmError.message.includes('EACCES') || 
      pnpmError.message.includes('EEXIST') ||
      pnpmError.message.includes('root-owned files')
    ) {
      console.log(chalk.yellow('\n⚠ pnpm cache/permission issue detected.\n'));
      console.log(chalk.yellow('This is likely due to permission issues.\n'));
      console.log(chalk.cyan('Please run this command in a new terminal:\n'));
      console.log(chalk.white(`  sudo chown -R $(id -u):$(id -g) "$HOME/.pnpm-store"\n`));
      console.log(chalk.dim('Then try creating the project again.\n'));
      
      throw new Error('pnpm permission issue - please fix pnpm cache ownership');
    }
    
    throw pnpmError;
  }
}

function getNextJsVitestConfig(): string {
  return `import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
});
`;
}

function getViteVitestConfig(): string {
  return `import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
  },
});
`;
}

function getPlaywrightConfig(framework: 'nextjs' | 'vite'): string {
  const port = framework === 'nextjs' ? 3000 : 5173;
  
  return `import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:${port}',
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],

  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:${port}',
    reuseExistingServer: !process.env.CI,
  },
});
`;
}

function updatePackageJsonScripts(projectPath: string, newScripts: Record<string, string>) {
  const packageJsonPath = path.join(projectPath, 'package.json');
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));
  
  packageJson.scripts = {
    ...packageJson.scripts,
    ...newScripts,
  };
  
  fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
}

function createSampleVitestFile(projectPath: string, framework: 'nextjs' | 'vite') {
  // Create vitest setup file
  const setupContent = `import '@testing-library/jest-dom';
`;
  fs.writeFileSync(path.join(projectPath, 'vitest.setup.ts'), setupContent);

  // Create sample component test
  let testDir: string;
  
  if (framework === 'nextjs') {
    // Check for src/app first (newer Next.js), then app
    const srcAppDir = path.join(projectPath, 'src', 'app');
    const appDir = path.join(projectPath, 'app');
    
    if (fs.existsSync(srcAppDir)) {
      testDir = srcAppDir;
    } else if (fs.existsSync(appDir)) {
      testDir = appDir;
    } else {
      // Fallback to src if neither exists
      testDir = path.join(projectPath, 'src');
      if (!fs.existsSync(testDir)) {
        fs.mkdirSync(testDir, { recursive: true });
      }
    }
  } else {
    testDir = path.join(projectPath, 'src');
  }

  const testContent = `import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';

describe('Sample Test', () => {
  it('should render', () => {
    const { container } = render(<div>Hello World</div>);
    expect(container).toBeInTheDocument();
  });

  it('should display text', () => {
    render(<div>Hello World</div>);
    expect(screen.getByText('Hello World')).toBeInTheDocument();
  });
});
`;

  fs.writeFileSync(path.join(testDir, 'sample.test.tsx'), testContent);
}

function createSamplePlaywrightFile(projectPath: string, framework: 'nextjs' | 'vite') {
  const e2eDir = path.join(projectPath, 'e2e');
  
  const testContent = `import { test, expect } from '@playwright/test';

test('homepage has title', async ({ page }) => {
  await page.goto('/');
  
  // Expect page to have a heading
  await expect(page.locator('h1, h2').first()).toBeVisible();
});

test('navigation works', async ({ page }) => {
  await page.goto('/');
  
  // Check that the page loaded successfully
  await expect(page).toHaveURL('/');
});
`;

  fs.writeFileSync(path.join(e2eDir, 'example.spec.ts'), testContent);
}
