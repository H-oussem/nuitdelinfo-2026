import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['**/dist/**', '**/coverage/**', '**/node_modules/**', 'design_handoff_musee_redesign/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
);
