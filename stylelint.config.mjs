export default {
  ignoreFiles: ['**/dist/**', '**/node_modules/**'],
  extends: ['stylelint-config-standard'],
  rules: {
    'selector-class-pattern': [
      '^(au|auro|vp|VP|router-link)[a-zA-Z0-9_-]*$',
      { resolveNestedSelectors: true },
    ],
    'custom-property-pattern': '^(au|auro|vp)-[a-z0-9-]+$',
    'at-rule-no-unknown': [true, { ignoreAtRules: ['tailwind', 'apply'] }],
  },
  overrides: [
    { files: ['**/*.vue'], customSyntax: 'postcss-html' },
    { files: ['**/*.less'], customSyntax: 'postcss-less', rules: { 'at-rule-no-unknown': null } },
  ],
};
