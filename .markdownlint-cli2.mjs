export default {
  config: {
    MD013: false,
    MD024: { siblings_only: true },
    MD033: false,
    // Content pages and records take their title from frontmatter.
    MD041: false,
  },
  globs: ['**/*.md', '!node_modules', '!dist', '!.superpowers'],
};
