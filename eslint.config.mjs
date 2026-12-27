import js from '@eslint/js';
import ts from 'typescript-eslint';
import angular from 'angular-eslint';

export default [
  { ignores: ['dist/**', '.angular/**', 'node_modules/**'] },
  ...[js.configs.recommended, ...ts.configs.recommended, ...angular.configs.tsRecommended].map(
    config => ({ ...config, files: ['src/**/*.ts'] })
  ),
  { files: ['src/**/*.ts'], processor: angular.processInlineTemplates },
  ...[...angular.configs.templateRecommended, ...angular.configs.templateAccessibility].map(
    config => ({ ...config, files: ['**/*.html'], ignores: ['src/index.html'] })
  ),
];
