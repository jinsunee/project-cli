import fs from 'fs';

export function validateProjectName(name: string): { valid: boolean; error?: string } {
  if (!name || name.trim() === '') {
    return { valid: false, error: 'Project name cannot be empty' };
  }

  if (!/^[a-z0-9-_]+$/i.test(name)) {
    return {
      valid: false,
      error: 'Project name can only contain letters, numbers, hyphens, and underscores',
    };
  }

  if (name.startsWith('-') || name.startsWith('_')) {
    return {
      valid: false,
      error: 'Project name cannot start with a hyphen or underscore',
    };
  }

  return { valid: true };
}

export function checkDirectoryExists(dirPath: string): boolean {
  try {
    return fs.existsSync(dirPath);
  } catch {
    return false;
  }
}

export function ensureDirectoryExists(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}
