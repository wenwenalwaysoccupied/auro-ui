module.exports = {
  disableEmoji: true,
  list: ['feat', 'fix', 'docs', 'refactor', 'test', 'build', 'ci', 'chore', 'perf', 'revert'],
  types: {
    feat: { description: '新增功能', value: 'feat' },
    fix: { description: '修复问题', value: 'fix' },
    docs: { description: '文档更新', value: 'docs' },
    refactor: { description: '代码重构', value: 'refactor' },
    test: { description: '测试调整', value: 'test' },
    build: { description: '构建与依赖调整', value: 'build' },
    ci: { description: '持续集成配置', value: 'ci' },
    chore: { description: '工程维护', value: 'chore' },
    perf: { description: '性能优化', value: 'perf' },
    revert: { description: '回退提交', value: 'revert' },
  },
  scopes: ['ui', 'utils', 'site', 'docs', 'repo', 'release'],
  maxMessageLength: 100,
  minMessageLength: 3,
};
