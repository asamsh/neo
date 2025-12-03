import globals from 'globals';
import pluginJs from '@eslint/js';
import tseslint from 'typescript-eslint';
import pluginVue from 'eslint-plugin-vue';

export default [
    { files: ['**/*.{js,mjs,cjs,ts,vue}'] },
    { 
        languageOptions: { 
            globals: globals.browser,
            parserOptions: { parser: tseslint.parser }
        }
    },
    {
        // 加载自动导入的全局变量
        languageOptions: {
            globals: {
                ...require('./.eslintrc-auto-import.json').globals
            }
        }
    },
    pluginJs.configs.recommended,
    ...tseslint.configs.recommended,
    ...pluginVue.configs['flat/essential'],
    {
        files: ['**/*.vue'],
    },
];
