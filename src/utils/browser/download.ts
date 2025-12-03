/**
 * 文件下载工具
 * 迁移自: common.ts
 * @module utils/browser/download
 */

/**
 * @description 在新窗口中打开URL
 * @param {string} url 要打开的URL
 * @param {string} target 目标窗口，默认 '_blank'
 * @returns {Window | null} 打开的窗口对象或 null
 * @example
 *   openWindow('https://example.com')
 *   openWindow('/page', '_self')
 */
export function openWindow(url: string, target: string = '_blank'): Window | null {
  if (!url) {
    console.warn('URL is required')
    return null
  }
  
  try {
    return window.open(url, target)
  } catch (error) {
    console.error('Failed to open window:', error)
    return null
  }
}

/**
 * @description 通过URL下载文件
 * @param {string} url 文件URL（可以是普通URL或blob URL）
 * @param {string} fileName 下载的文件名（可选）
 * @returns {void}
 * @example
 *   downloadFile('https://example.com/file.pdf', 'document.pdf')
 *   downloadFile(blobUrl, 'image.png')
 */
export function downloadFile(url: string, fileName?: string): void {
  if (!url) {
    console.warn('File URL is required')
    return
  }
  
  const link = document.createElement('a')
  link.style.display = 'none'
  link.href = url
  
  if (fileName) {
    link.download = fileName
  }
  
  document.body.appendChild(link)
  
  try {
    link.click()
    
    // 如果是 blob URL，释放资源
    if (url.startsWith('blob:')) {
      setTimeout(() => {
        window.URL.revokeObjectURL(url)
      }, 100)
    }
  } catch (error) {
    console.error('Failed to download file:', error)
  } finally {
    document.body.removeChild(link)
  }
}

/**
 * @description 将 File 对象下载到本地
 * @param {File} file File 文件对象
 * @param {string} fileName 下载的文件名称（可选，默认使用文件自身的名称）
 * @returns {void}
 * @example
 *   downloadFileObject(fileObject, 'custom-name.pdf')
 */
export function downloadFileObject(file: File, fileName?: string): void {
  if (!file || !(file instanceof File)) {
    console.warn('Valid File object is required')
    return
  }
  
  const name = fileName || file.name || 'download'
  
  // 创建 blob URL
  const blob = new Blob([file])
  const url = URL.createObjectURL(blob)
  
  // 触发下载
  downloadFile(url, name)
}

/**
 * @description 下载文本内容为文件
 * @param {string} content 文本内容
 * @param {string} fileName 文件名
 * @param {string} mimeType MIME 类型，默认 'text/plain'
 * @returns {void}
 * @example
 *   downloadTextAsFile('Hello World', 'hello.txt')
 *   downloadTextAsFile('{"key":"value"}', 'data.json', 'application/json')
 */
export function downloadTextAsFile(
  content: string,
  fileName: string,
  mimeType: string = 'text/plain'
): void {
  if (!content || !fileName) {
    console.warn('Content and fileName are required')
    return
  }
  
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  
  downloadFile(url, fileName)
}

/**
 * @description 下载 JSON 对象为文件
 * @param {any} data JSON 数据
 * @param {string} fileName 文件名
 * @returns {void}
 * @example
 *   downloadJSON({ name: 'John', age: 30 }, 'user.json')
 */
export function downloadJSON(data: any, fileName: string): void {
  if (data === undefined || data === null) {
    console.warn('Data is required')
    return
  }
  
  try {
    const content = JSON.stringify(data, null, 2)
    downloadTextAsFile(content, fileName, 'application/json')
  } catch (error) {
    console.error('Failed to stringify JSON:', error)
  }
}

/**
 * @description 下载 Canvas 为图片
 * @param {HTMLCanvasElement} canvas Canvas 元素
 * @param {string} fileName 文件名
 * @param {string} type 图片类型，默认 'image/png'
 * @param {number} quality 图片质量（0-1），仅对 jpeg 有效
 * @returns {void}
 * @example
 *   downloadCanvas(canvasElement, 'chart.png')
 *   downloadCanvas(canvasElement, 'photo.jpg', 'image/jpeg', 0.9)
 */
export function downloadCanvas(
  canvas: HTMLCanvasElement,
  fileName: string,
  type: string = 'image/png',
  quality: number = 1
): void {
  if (!canvas || !(canvas instanceof HTMLCanvasElement)) {
    console.warn('Valid Canvas element is required')
    return
  }
  
  try {
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob)
        downloadFile(url, fileName)
      }
    }, type, quality)
  } catch (error) {
    console.error('Failed to download canvas:', error)
  }
}

