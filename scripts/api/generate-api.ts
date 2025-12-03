/**
 * API 代码生成脚本（项目级）
 * 
 * 此文件调用通用 api-generator 工具
 * 
 * 功能特性：
 * - 自动备份已生成的 API 文件
 * - 支持 TypeScript 类型生成
 * - 支持 responseType 配置（arraybuffer/text）
 * - 自动清理旧备份文件
 */

import * as fs from 'fs';
import * as path from 'path';
import { generateApiFile, generateIndexFile, type DuplicateInfo } from './api-generator/core/generator.js';
import type { GeneratorConfig } from './api-generator/core/types.js';
import { API_CONFIGS } from './api-configs.js';

/**
 * 备份现有生成的 API 文件到 .backup 目录（带时间戳）
 */
function backupExistingFiles(outputDir: string): void {
  if (!fs.existsSync(outputDir)) return;

  const backupRoot = path.join(outputDir, '.backup');
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').replace('T', '_').slice(0, -5);
  const targetDir = path.join(backupRoot, timestamp);

  if (!fs.existsSync(backupRoot)) fs.mkdirSync(backupRoot, { recursive: true });
  fs.mkdirSync(targetDir, { recursive: true });

  const files = fs.readdirSync(outputDir);
  let count = 0;
  files.forEach((file) => {
    if (file.endsWith('.ts')) {
      const src = path.join(outputDir, file);
      const dst = path.join(targetDir, file);
      fs.copyFileSync(src, dst);
      count++;
    }
  });

  if (count > 0) {
    console.log(`📦 已备份 ${count} 个文件到: ${path.relative(process.cwd(), targetDir)}`);
    cleanupOldBackups(backupRoot, 5);
  }
}

/**
 * 清理旧备份，仅保留最近 N 个
 */
function cleanupOldBackups(backupRoot: string, keep: number = 5): void {
  if (!fs.existsSync(backupRoot)) return;
  const items = fs
    .readdirSync(backupRoot)
    .map((name) => {
      const p = path.join(backupRoot, name);
      return { name, path: p, stat: fs.statSync(p) };
    })
    .filter((x) => x.stat.isDirectory())
    .sort((a, b) => b.stat.mtimeMs - a.stat.mtimeMs);

  if (items.length > keep) {
    items.slice(keep).forEach((item) => {
      fs.rmSync(item.path, { recursive: true, force: true });
      console.log(`🗑️  删除旧备份: ${item.name}`);
    });
  }
}

/**
 * 项目配置
 */
const config: GeneratorConfig = {
  framework: 'axios',
  typescript: true,
  requestModule: '@/utils/http/request',
  requestMethods: {
    get: 'get',
    post: 'post',
    put: 'put',
    delete: 'del',
  },
  output: {
    code: 'src/api',
  },
  jsdoc: true,
};

/**
 * 验证配置
 */
function validateConfig(): void {
  if (!config.output?.code) {
    throw new Error('❌ 配置错误：output.code 未设置');
  }
  
  if (!API_CONFIGS || Object.keys(API_CONFIGS).length === 0) {
    throw new Error('❌ 配置错误：API_CONFIGS 为空');
  }
  
  // 验证 API 配置格式
  let hasErrors = false;
  Object.entries(API_CONFIGS).forEach(([category, apis]) => {
    Object.entries(apis).forEach(([apiName, apiConfig]) => {
      if (!apiConfig.url) {
        console.error(`❌ [${category}.${apiName}] 缺少 url 字段`);
        hasErrors = true;
      }
      if (!apiConfig.method) {
        console.error(`❌ [${category}.${apiName}] 缺少 method 字段`);
        hasErrors = true;
      }
      if (!apiConfig.description) {
        console.warn(`⚠️  [${category}.${apiName}] 缺少 description 字段（建议添加）`);
      }
    });
  });
  
  if (hasErrors) {
    throw new Error('❌ API 配置验证失败，请修复上述错误后重试');
  }
}

/**
 * 统计 API 信息
 */
function getApiStats(): { total: number; withResponseType: number; withLoading: number } {
  let total = 0;
  let withResponseType = 0;
  let withLoading = 0;
  
  Object.values(API_CONFIGS).forEach((apis) => {
    Object.values(apis).forEach((apiConfig) => {
      total++;
      if (apiConfig.responseType && apiConfig.responseType !== 'text') {
        withResponseType++;
      }
      if (apiConfig.loading) {
        withLoading++;
      }
    });
  });
  
  return { total, withResponseType, withLoading };
}

/**
 * 生成 API 代码
 */
function main(): void {
  try {
    console.log('🚀 开始生成 API 代码...\n');
    
    // 验证配置
    validateConfig();
    
    const outputDir = path.join(process.cwd(), config.output!.code!);
    const needBackup = fs.existsSync(outputDir);
    
    // 生成前备份
    if (needBackup) {
      backupExistingFiles(outputDir);
    }
    
    // 确保输出目录存在
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
      console.log('✅ 创建输出目录:', config.output!.code!, '\n');
    }
    
    let totalApis = 0;
    const categories: string[] = [];
    const allDuplicates: DuplicateInfo[] = [];  // 收集所有重复信息
    
    // 为每个分类生成文件（传递所有配置用于检测重复）
    Object.entries(API_CONFIGS).forEach(([category, apis]) => {
      try {
        const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);
        const fileName = capitalize(category) + '.ts';
        const filePath = path.join(outputDir, fileName);
        
        // 生成代码（传递所有配置用于检测重复，并收集重复信息）
        const code = generateApiFile(category, apis, config, API_CONFIGS, allDuplicates);
        
        // 写入文件
        fs.writeFileSync(filePath, code, 'utf-8');
        
        const apiCount = Object.keys(apis).length;
        totalApis += apiCount;
        categories.push(category);
        
        console.log(`✅ 生成 ${category} API：${config.output!.code}/${fileName} (${apiCount} 个接口)`);
      } catch (error: any) {
        console.error(`❌ 生成 ${category} API 失败:`, error.message);
        throw error;
      }
    });
    
    // 生成索引文件
    const indexPath = path.join(outputDir, 'index.ts');
    const indexCode = generateIndexFile(categories);
    fs.writeFileSync(indexPath, indexCode, 'utf-8');
    console.log(`✅ 生成索引文件：${config.output!.code}/index.ts`);
    
    // 输出统计信息
    const stats = getApiStats();
    console.log(`\n📊 统计：`);
    console.log(`   - 分类数：${categories.length}`);
    console.log(`   - 接口总数：${stats.total}`);
    console.log(`   - 使用 responseType：${stats.withResponseType}`);
    console.log(`   - 使用 loading：${stats.withLoading}`);
    
    // 输出重复信息提示
    if (allDuplicates.length > 0) {
      console.log(`\n⚠️  检测到 ${allDuplicates.length} 个重复的函数名（已自动添加分类前缀）：`);
      allDuplicates.forEach((dup, index) => {
        console.log(`\n   ${index + 1}. 函数名 "${dup.functionName}" 重复：`);
        console.log(`      - ${dup.category}.${dup.key} (${dup.url})`);
        console.log(`      - ${dup.duplicateWith.category}.${dup.duplicateWith.key} (${dup.duplicateWith.url})`);
        console.log(`      → 已自动重命名为: ${dup.category.charAt(0).toUpperCase() + dup.category.slice(1)}${dup.functionName}`);
        console.log(`      💡 如需自定义函数名，请在配置中手动指定 key`);
      });
      console.log('');
    }
    
    console.log('\n✨ 生成完成！\n');
  } catch (error: any) {
    console.error('\n❌ 生成失败：', error.message);
    process.exit(1);
  }
}

// 执行
main();

