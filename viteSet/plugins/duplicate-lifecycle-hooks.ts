/**
 * Vite 插件：检测 Vue 3 组件中重复的生命周期钩子和方法名
 * 在构建过程中检测并报告重复的生命周期钩子定义和方法名
 */

import type { Plugin } from 'vite';
import type { TransformResult } from 'rollup';

interface DetectionInfo {
  name: string;
  line: number;
  column: number;
  file: string;
  type: 'lifecycle' | 'method';
}

export function duplicateLifecycleHooksPlugin(): Plugin {
  const lifecycleHookNames = [
    'onBeforeMount',
    'onMounted',
    'onBeforeUpdate',
    'onUpdated',
    'onBeforeUnmount',
    'onUnmounted',
    'onErrorCaptured',
    'onRenderTracked',
    'onRenderTriggered',
    'onActivated',
    'onDeactivated',
    'onServerPrefetch'
  ];

  return {
    name: 'duplicate-lifecycle-hooks',
    enforce: 'pre',
    transform(code: string, id: string): TransformResult | undefined {
      // 只处理 Vue 文件
      if (!id.endsWith('.vue')) {
        return;
      }

      const lines = code.split('\n');
      const lifecycleHooks: DetectionInfo[] = [];
      const methods: DetectionInfo[] = [];
      const lifecycleDuplicates: DetectionInfo[][] = [];
      const methodDuplicates: DetectionInfo[][] = [];

      // 查找所有生命周期钩子
      lines.forEach((line, index) => {
        lifecycleHookNames.forEach(hookName => {
          const regex = new RegExp(`\\b${hookName}\\s*\\(`, 'g');
          let match;
          while ((match = regex.exec(line)) !== null) {
            lifecycleHooks.push({
              name: hookName,
              line: index + 1,
              column: match.index + 1,
              file: id,
              type: 'lifecycle'
            });
          }
        });
      });

      // 查找所有方法定义
      lines.forEach((line, index) => {
        // 匹配函数声明：const functionName = () => {} 或 function functionName() {}
        const functionRegex = /(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s+)?(?:\([^)]*\)\s*)?(?:=>|function)/g;
        let match;
        while ((match = functionRegex.exec(line)) !== null) {
          const methodName = match[1];
          // 排除生命周期钩子
          if (!lifecycleHookNames.includes(methodName)) {
            methods.push({
              name: methodName,
              line: index + 1,
              column: match.index + 1,
              file: id,
              type: 'method'
            });
          }
        }

        // 匹配传统函数声明：function functionName() {}
        const traditionalFunctionRegex = /function\s+(\w+)\s*\(/g;
        while ((match = traditionalFunctionRegex.exec(line)) !== null) {
          const methodName = match[1];
          // 排除生命周期钩子
          if (!lifecycleHookNames.includes(methodName)) {
            methods.push({
              name: methodName,
              line: index + 1,
              column: match.index + 1,
              file: id,
              type: 'method'
            });
          }
        }
      });

      // 检测重复的生命周期钩子
      const lifecycleGroups = new Map<string, DetectionInfo[]>();
      lifecycleHooks.forEach(hook => {
        if (!lifecycleGroups.has(hook.name)) {
          lifecycleGroups.set(hook.name, []);
        }
        lifecycleGroups.get(hook.name)!.push(hook);
      });

      lifecycleGroups.forEach((hooks) => {
        if (hooks.length > 1) {
          lifecycleDuplicates.push(hooks);
        }
      });

      // 检测重复的方法名
      const methodGroups = new Map<string, DetectionInfo[]>();
      methods.forEach(method => {
        if (!methodGroups.has(method.name)) {
          methodGroups.set(method.name, []);
        }
        methodGroups.get(method.name)!.push(method);
      });

      methodGroups.forEach((methodList) => {
        if (methodList.length > 1) {
          methodDuplicates.push(methodList);
        }
      });

      // 输出重复的生命周期钩子警告
      if (lifecycleDuplicates.length > 0) {
        console.warn(`\n🚨 检测到重复的生命周期钩子:`);
        lifecycleDuplicates.forEach(hooks => {
          console.warn(`\n  文件: ${id}`);
          console.warn(`  钩子: ${hooks[0].name}`);
          hooks.forEach(hook => {
            console.warn(`    - 第 ${hook.line} 行，第 ${hook.column} 列`);
          });
        });
        console.warn(`\n💡 建议：合并这些钩子的逻辑到一个钩子中\n`);
      }

      // 输出重复的方法名警告
      if (methodDuplicates.length > 0) {
        console.warn(`\n🚨 检测到重复的方法名:`);
        methodDuplicates.forEach(methodList => {
          console.warn(`\n  文件: ${id}`);
          console.warn(`  方法: ${methodList[0].name}`);
          methodList.forEach(method => {
            console.warn(`    - 第 ${method.line} 行，第 ${method.column} 列`);
          });
        });
        console.warn(`\n💡 建议：重命名重复的方法或合并方法逻辑\n`);
      }

      return undefined;
    }
  };
}
