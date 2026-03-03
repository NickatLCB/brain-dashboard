import { promises as fs } from 'fs';
import path from 'path';
import type { BrainFileNode, BrainFileContent, BrainSearchResult } from '@/lib/types';
import { parseMarkdown } from './markdown';

const BRAIN_DIR = process.env.BRAIN_DIR || '/brain';

/**
 * Returns the absolute path to a user's brain directory.
 */
export function getUserBrainPath(userDir: string): string {
  return path.join(BRAIN_DIR, userDir);
}

/**
 * Resolves a relative path within a base directory and validates it
 * does not escape via path traversal.
 * Throws if the resolved path is outside the base directory.
 */
export function safePath(basePath: string, relativePath: string): string {
  const resolved = path.resolve(basePath, relativePath);

  // Normalize both paths for consistent comparison
  const normalizedBase = path.normalize(basePath);
  const normalizedResolved = path.normalize(resolved);

  if (!normalizedResolved.startsWith(normalizedBase + path.sep) && normalizedResolved !== normalizedBase) {
    throw new Error('Path traversal detected');
  }

  return normalizedResolved;
}

/**
 * Lists files and directories within a user's brain directory.
 */
export async function listFiles(
  userDir: string,
  relativePath: string = '.',
  recursive: boolean = false
): Promise<BrainFileNode[]> {
  const basePath = getUserBrainPath(userDir);
  const targetPath = safePath(basePath, relativePath);

  const entries = await fs.readdir(targetPath, { withFileTypes: true });
  const nodes: BrainFileNode[] = [];

  for (const entry of entries) {
    // Skip hidden files/dirs like .trash
    if (entry.name.startsWith('.')) continue;

    const fullPath = path.join(targetPath, entry.name);
    const stat = await fs.stat(fullPath);
    const nodeRelativePath = path.relative(basePath, fullPath).replace(/\\/g, '/');

    const node: BrainFileNode = {
      name: entry.name,
      path: nodeRelativePath,
      isDirectory: entry.isDirectory(),
      size: stat.size,
      modifiedAt: stat.mtime.toISOString(),
    };

    if (recursive && entry.isDirectory()) {
      node.children = await listFiles(userDir, nodeRelativePath, true);
    }

    nodes.push(node);
  }

  // Sort: directories first, then alphabetically
  nodes.sort((a, b) => {
    if (a.isDirectory !== b.isDirectory) return a.isDirectory ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  return nodes;
}

/**
 * Reads a file from the user's brain directory, parsing frontmatter if present.
 */
export async function readFile(
  userDir: string,
  relativePath: string
): Promise<BrainFileContent> {
  const basePath = getUserBrainPath(userDir);
  const filePath = safePath(basePath, relativePath);

  const [content, stat] = await Promise.all([
    fs.readFile(filePath, 'utf-8'),
    fs.stat(filePath),
  ]);

  const { frontmatter, body } = parseMarkdown(content);

  return {
    content: body,
    frontmatter,
    path: path.relative(basePath, filePath).replace(/\\/g, '/'),
    size: stat.size,
    modifiedAt: stat.mtime.toISOString(),
  };
}

/**
 * Writes content to a file in the user's brain directory.
 * Creates parent directories if they don't exist.
 */
export async function writeFile(
  userDir: string,
  relativePath: string,
  content: string
): Promise<void> {
  const basePath = getUserBrainPath(userDir);
  const filePath = safePath(basePath, relativePath);

  // Ensure parent directory exists
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, content, 'utf-8');
}

/**
 * Deletes a file by moving it to a .trash directory within the user's brain.
 */
export async function deleteFile(
  userDir: string,
  relativePath: string
): Promise<void> {
  const basePath = getUserBrainPath(userDir);
  const filePath = safePath(basePath, relativePath);

  const trashDir = path.join(basePath, '.trash');
  await fs.mkdir(trashDir, { recursive: true });

  const timestamp = Date.now();
  const fileName = path.basename(filePath);
  const trashPath = path.join(trashDir, `${timestamp}_${fileName}`);

  await fs.rename(filePath, trashPath);
}

/**
 * Searches file contents within a user's brain directory.
 * Optionally filters by file extension.
 */
export async function searchFiles(
  userDir: string,
  query: string,
  ext?: string
): Promise<BrainSearchResult[]> {
  const basePath = getUserBrainPath(userDir);
  const results: BrainSearchResult[] = [];
  const lowerQuery = query.toLowerCase();

  await searchRecursive(basePath, basePath, lowerQuery, ext, results);

  return results;
}

async function searchRecursive(
  rootPath: string,
  currentPath: string,
  query: string,
  ext: string | undefined,
  results: BrainSearchResult[]
): Promise<void> {
  let entries;
  try {
    entries = await fs.readdir(currentPath, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    // Skip hidden files/dirs
    if (entry.name.startsWith('.')) continue;

    const fullPath = path.join(currentPath, entry.name);

    if (entry.isDirectory()) {
      await searchRecursive(rootPath, fullPath, query, ext, results);
      continue;
    }

    // Filter by extension if specified
    if (ext && !entry.name.endsWith(`.${ext}`)) continue;

    try {
      const content = await fs.readFile(fullPath, 'utf-8');
      const lines = content.split('\n');

      for (let i = 0; i < lines.length; i++) {
        if (lines[i].toLowerCase().includes(query)) {
          const relativePath = path.relative(rootPath, fullPath).replace(/\\/g, '/');

          // Gather surrounding context (1 line before and after)
          const contextStart = Math.max(0, i - 1);
          const contextEnd = Math.min(lines.length - 1, i + 1);
          const context = lines.slice(contextStart, contextEnd + 1).join('\n');

          results.push({
            path: relativePath,
            line: i + 1,
            content: lines[i],
            context,
          });
        }
      }
    } catch {
      // Skip files that can't be read (binary files, permission errors, etc.)
    }
  }
}
