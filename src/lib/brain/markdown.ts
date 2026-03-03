import matter from 'gray-matter';

export function parseMarkdown(content: string): {
  frontmatter: Record<string, unknown>;
  body: string;
} {
  const { data, content: body } = matter(content);
  return {
    frontmatter: data as Record<string, unknown>,
    body,
  };
}

export function stringifyMarkdown(
  frontmatter: Record<string, unknown>,
  body: string
): string {
  const hasFrontmatter = Object.keys(frontmatter).length > 0;

  if (!hasFrontmatter) {
    return body;
  }

  return matter.stringify(body, frontmatter);
}
