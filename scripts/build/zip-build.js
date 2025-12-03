/**
 * ============================================================================
 * 构建产物打包脚本
 * ============================================================================
 * 
 * 功能说明：
 * - 将 dist 目录下的构建产物打包成 ZIP 文件
 * - 自动生成带时间戳的文件名（格式：项目名_年月日时分秒.zip）
 * - 自动排除已存在的 ZIP 文件（避免递归压缩）
 * - 使用最高压缩级别（level 9）
 * 
 * 使用方法：
 * - 在 package.json 中已配置: npm run build:zipt
 * - 或单独运行: node scripts/build/zip-build.js（需要先构建）
 * 
 * 输出位置：
 * - dist/{项目名}_{时间戳}.zip
 * 
 * 特性：
 * - ✅ 自动排除 ZIP 文件（避免重复压缩）
 * - ✅ 保留构建历史（每次生成新文件）
 * - ✅ 显示压缩后文件大小
 * 
 * ============================================================================
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import archiver from 'archiver';

// 获取当前文件的目录路径
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, '../../dist');

// 获取package.json中的 name值
const packageJson = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../package.json'), 'utf8'));
const projectName = packageJson.name;

//获取当前日期 如：2024年10月9日122345
function getFormattedTime() {
  // 获取当前时间
  let now = new Date();
  // 减去7个小时
  // now.setHours(now.getHours() - 7);
  // 获取年、月、日、时、分、秒
  let year = now.getFullYear();
  let month = now.getMonth() + 1; // getMonth() 返回 0-11
  let day = now.getDate();
  let hours = now.getHours();
  let minutes = now.getMinutes();
  let seconds = now.getSeconds();
  // 格式化月、日、时、分、秒为两位数
  month = month.toString().padStart(2, '0');
  day = day.toString().padStart(2, '0');
  hours = hours.toString().padStart(2, '0');
  minutes = minutes.toString().padStart(2, '0');
  seconds = seconds.toString().padStart(2, '0');
  // 组合成所需格式
  return `${year}年${month}月${day}日${hours}${minutes}${seconds}`;
}

// 递归读取目录，排除所有 zip 文件
function addDirectoryToArchive(archive, dirPath, basePath = '', excludeZipFile = '') {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    const relativePath = basePath ? path.join(basePath, entry.name) : entry.name;
    
    // 排除所有 zip 文件（包括正在写入的文件和已存在的压缩包）
    if (entry.isFile() && entry.name.toLowerCase().endsWith('.zip')) {
      // 特别排除当前正在写入的 zip 文件
      if (fullPath === excludeZipFile || entry.name === path.basename(excludeZipFile)) {
        console.log(`⏭️  跳过正在写入的压缩文件: ${entry.name}`);
      } else {
        console.log(`⏭️  跳过压缩文件: ${relativePath}`);
      }
      continue;
    }
    
    // 递归处理目录
    if (entry.isDirectory()) {
      addDirectoryToArchive(archive, fullPath, relativePath, excludeZipFile);
    } else {
      // 添加文件到压缩包
      archive.file(fullPath, { name: relativePath });
    }
  }
}

// 创建zip文件
const zipFileName = `${projectName}_${getFormattedTime()}.zip`;
const outputPath = path.join(distPath, zipFileName);
const output = fs.createWriteStream(outputPath);
const archive = archiver('zip', {
  zlib: { level: 9 } // 设置压缩级别
});

output.on('close', function() {
  const sizeInMB = (archive.pointer() / 1024 / 1024).toFixed(2);
  console.log(`✅ 压缩完成！`);
  console.log(`📦 文件大小: ${sizeInMB} MB (${archive.pointer()} bytes)`);
  console.log(`📁 输出路径: ${outputPath}`);
});

archive.on('error', function(err) {
  console.error('❌ 压缩失败:', err);
  throw err;
});

archive.on('warning', function(err) {
  if (err.code === 'ENOENT') {
    console.warn('⚠️  警告:', err);
  } else {
    throw err;
  }
});

archive.pipe(output);

// 检查 dist 目录是否存在
if (!fs.existsSync(distPath)) {
  console.error(`❌ dist 目录不存在: ${distPath}`);
  console.log(`💡 提示: 请先运行 npm run build 生成 dist 目录`);
  process.exit(1);
}

console.log(`🚀 开始压缩 dist 目录...`);
console.log(`📂 源目录: ${distPath}`);
console.log(`📦 输出文件: ${zipFileName}`);

// 将 dist 目录下的文件添加到 zip（排除所有 zip 文件，特别是正在写入的文件）
addDirectoryToArchive(archive, distPath, '', outputPath);

archive.finalize();

