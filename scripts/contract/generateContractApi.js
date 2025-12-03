/**
 * ============================================================================
 * 智能合约 API 代码生成脚本
 * ============================================================================
 * 
 * 功能说明：
 * - 从 ABI JSON 文件自动生成智能合约的 TypeScript 调用代码
 * - 支持只读方法（view/pure）和写方法（transaction）的区分
 * - 自动处理地址类型参数的默认值
 * - 生成带类型定义和注释的代码
 * 
 * 使用方法：
 * 1. 将 ABI 文件放到 scripts/contract/abi/ 目录
 * 2. 修改下方的 abiFileAndFn 配置
 * 3. 设置合约地址（contractAddress）
 * 4. 运行: node scripts/contract/generateContractApi.js
 * 
 * 输出位置：
 * - src/web3Ethers/{fileName}/abi.json
 * - src/web3Ethers/{fileName}/index.ts
 * 
 * 配置说明：
 * - fileName: ABI 文件名（不含 .json 扩展名）
 * - commentMap: 方法名到中文注释的映射（只生成此配置中的方法）
 * - defaultAddress: 地址类型参数的默认值
 * - addressParamNames: 需要自动赋默认值的参数名列表
 * 
 * ============================================================================
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

/**
 * @name 需要处理的文件及方法
 * @param {string} fileName   abi文件
 * @param {object} commentMap 方法名到中文备注的映射
 */
const abiFileAndFn = {
    fileName: 'pgaBuy',
    commentMap: {
        buied: '获取我是否已购买',
        startbuytime: '开始抢购时间',
        isWhiteList: '判断一个地址是否有资格参与抢购',
        FastBuyPGA: '购买',
        // 其他方法可继续补充
    },
    defaultAddress: 'userAddress.value', // 默认参数值-用户地址
    addressParamNames: ['user', 'account', 'owner', 'to', 'from', 'recipient', 'param0', ''], // 需要自动赋默认值的参数名
};

/**
 * ----------------------------------- 自定义脚本内容 start ------------------------------
 */

// 兼容 __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 固定只处理 单个abi文件
const srcAbiFile = path.join(__dirname, `./abi/${abiFileAndFn.fileName}.json`);
const targetDir = path.join(__dirname, `../../src/web3Ethers/${abiFileAndFn.fileName}`);
const targetAbiFile = path.join(targetDir, 'abi.json');
const targetIndexFile = path.join(targetDir, 'index.ts');
const contractAddress = 'YOUR_CONTRACT_ADDRESS'; // TODO: 替换为实际合约地址

// 创建目标文件夹
if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });

// 复制 abi 文件并重命名
fs.copyFileSync(srcAbiFile, targetAbiFile);

// 读取 ABI
const abi = JSON.parse(fs.readFileSync(targetAbiFile, 'utf-8'));

// 检查 commentMap 中哪些方法在 ABI 里不存在
const abiFunctionNames = abi.filter(item => item.type === 'function').map(item => item.name);
const commentMapKeys = Object.keys(abiFileAndFn.commentMap);
const notInAbi = commentMapKeys.filter(key => !abiFunctionNames.includes(key));
if (notInAbi.length > 0) {
    console.warn('警告：以下方法在 ABI 中不存在，可能是拼写错误或多余：');
    notInAbi.forEach(key => {
        console.warn(`  - ${key}: ${abiFileAndFn.commentMap[key]}`);
    });
}

// 生成 index.ts
let importStr = `import pinia from '@/store';
import { queryTool, executeTool } from '../base/tool';
import { useUserStore } from '@/store/modules/user';
const UserStore = useUserStore(pinia);
const { address: userAddress } = storeToRefs(UserStore);

import abi from './abi.json';
const contractAddress = '${contractAddress}';
const contractObj = {
    contractAbi: abi,
    contractAddress: contractAddress,
};
`;

let methodsArr = [];

abi.forEach(item => {
    if (item.type === 'function' && abiFileAndFn.commentMap[item.name]) {
        const fnName = item.name;
        const commentText = abiFileAndFn.commentMap[fnName];

        // 生成参数声明（带类型和自动默认值）
        const params = item.inputs
            .map((input, idx) => {
                const paramName = input.name || `param${idx}`;
                const tsType = abiTypeToTs(input.type);
                // 如果参数类型为 address 或参数名在 addressParamNames 中，自动赋默认值
                if (input.type === 'address' || abiFileAndFn.addressParamNames.includes(paramName)) {
                    return `${paramName}: string = ${abiFileAndFn.defaultAddress}`;
                }
                return `${paramName}: ${tsType}`;
            })
            .join(', ');

        // 生成参数数组（只参数名）
        const paramsArr = item.inputs.length > 0 ? `[${item.inputs.map((input, idx) => input.name || `param${idx}`).join(', ')}]` : '[]';

        // 参数注释
        let paramComment = '';
        if (item.inputs.length > 0) {
            paramComment = item.inputs
                .map((input, idx) => {
                    const name = input.name || `param${idx}`;
                    const type = input.type || '-';
                    return ` * @param {${type}} ${name}`;
                })
                .join('\n');
        }

        let fnStr = '';
        if (item.stateMutability === 'view' || item.stateMutability === 'pure') {
            // 读方法，单行注释+参数说明
            fnStr = `// ${commentText}${paramComment ? '\n// 参数：\n' + item.inputs.map((input, idx) => `//   - ${input.name || `param${idx}`}: ${input.type || '-'}`).join('\n') : ''}
export const ${fnName} = (${params}) => {
    return queryTool({
        name: '${commentText}',
        ...contractObj,
        fn: '${fnName}',
        params: ${paramsArr},
    });
};`;
        } else {
            // 写方法，多行注释+参数说明（无多余空行）
            if (paramComment) {
                fnStr = `/**
 * ${commentText}
${paramComment}
 **/
export const ${fnName} = (${params}) => {
    return executeTool({
        name: '${commentText}',
        ...contractObj,
        fn: '${fnName}',
        params: ${paramsArr},
    });
};`;
            } else {
                fnStr = `/**
 * ${commentText}
 **/
export const ${fnName} = (${params}) => {
    return executeTool({
        name: '${commentText}',
        ...contractObj,
        fn: '${fnName}',
        params: ${paramsArr},
    });
};`;
            }
        }
        methodsArr.push(fnStr.trim());
    }
});

// 拼接内容，保证方法之间只有一个空行，结尾只有一个换行
const result = importStr.trim() + '\n\n' + methodsArr.join('\n\n') + '\n';

fs.writeFileSync(targetIndexFile, result);

console.log(`abi.json 已复制到：${targetAbiFile}`);
console.log(`index.ts 已自动生成，路径：${targetIndexFile}`);

/**
 * ----------------------------------- 自定义脚本内容 end ------------------------------
 */

// 类型映射函数
function abiTypeToTs(type) {
    if (type.endsWith('[]')) return 'any[]';
    if (type.startsWith('uint') || type.startsWith('int')) return 'string';
    if (type === 'address' || type === 'string' || type === 'bytes') return 'string';
    if (type === 'bool') return 'boolean';
    return 'any';
}

