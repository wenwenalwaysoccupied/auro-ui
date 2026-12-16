export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [2, 'always', ['ui', 'utils', 'site', 'docs', 'repo', 'release']],
    'subject-case': [0],
  },
};
