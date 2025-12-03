import type { Plugin } from 'vite';
import fs from 'fs';
import path from 'path';

/**
 * 清理 dist 目录插件
 * 在构建前清理 dist 目录，但保留所有 .zip 文件
 * 优化：先同步扫描，再异步批量删除，减少阻塞时间
 */
export default function createCleanDistPlugin(): Plugin {
  return {
    name: 'clean-dist',
    async buildStart() {
      const distPath = path.resolve(process.cwd(), 'dist');
      
      // 只在构建模式下执行
      if (!fs.existsSync(distPath)) {
        return;
      }

      console.log('🧹 开始清理 dist 目录（保留 .zip 文件）...');
      
      // 第一步：同步快速扫描，收集要删除的文件列表（不阻塞）
      const entries = fs.readdirSync(distPath, { withFileTypes: true });
      const toDelete: string[] = [];
      let keptZipCount = 0;

      for (const entry of entries) {
        const fullPath = path.join(distPath, entry.name);
        
        // 保留所有 .zip 文件
        if (entry.isFile() && entry.name.endsWith('.zip')) {
          keptZipCount++;
          continue;
        }
        
        // 收集要删除的路径
        toDelete.push(fullPath);
      }

      // 如果没有需要删除的文件，直接返回
      if (toDelete.length === 0) {
        if (keptZipCount > 0) {
          console.log(`✅ 清理完成！保留了 ${keptZipCount} 个压缩文件`);
        }
        return;
      }

      // 第二步：异步批量删除，Vite 会等待这个 async 函数完成才继续构建
      // 这样确保在构建开始前，所有旧文件都已删除，不会误删新生成的文件
      const deletePromises = toDelete.map(fullPath => {
        return fs.promises.stat(fullPath).then(stat => {
          if (stat.isDirectory()) {
            return fs.promises.rm(fullPath, { recursive: true, force: true });
          } else {
            return fs.promises.unlink(fullPath);
          }
        }).catch(() => {
          // 忽略删除失败（文件可能已被删除或正在使用）
        });
      });

      await Promise.all(deletePromises);
      
      const cleanedCount = toDelete.length;
      if (cleanedCount > 0 || keptZipCount > 0) {
        console.log(`✅ 清理完成！删除了 ${cleanedCount} 个项目，保留了 ${keptZipCount} 个压缩文件`);
      }
    },
  };
}

