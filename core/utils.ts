// 智能URL清理策略
export const cleanURL = () => {
  try {
    const url = new URL(window.location.href);
    let hasChanges = false;

    // 1. 定义参数处理规则
    const paramRules = {
      // 完全保留的参数
      keep: [
        'page', 'tab', 'view', 'mode', 'type',
        'id', 'category', 'sort', 'order',
        'limit', 'offset', 'size', 'count',
        'theme', 'locale', 'timezone',
        'amount', 'currency', 'symbol',
        'chain', 'network', 'address'
      ],

      // 需要清理的参数
      remove: [
        'script', 'code', 'js', 'eval', 'function',
        'onload', 'onerror', 'onclick', 'onmouseover',
        'password', 'secret', 'private_key', 'api_secret',
        'token', 'ave-udid', 'typeUpDown', 'lang-zone'
      ],

      // 需要验证的参数（保留但检查值）
      validate: [
        'redirect', 'return', 'callback', 'next',
        'lang', 'ref', 'source'
      ]
    };

    // 2. 处理参数
    url.searchParams.forEach((value, key) => {
      const lowerKey = key.toLowerCase();

      // 完全保留
      if (paramRules.keep.includes(lowerKey)) {
        console.log(`✅ 保留参数: ${key}=${value}`);
        return;
      }

      // 完全移除
      if (paramRules.remove.includes(lowerKey)) {
        console.warn(`⚠️ 移除危险参数: ${key}=${value}`);
        url.searchParams.delete(key);
        hasChanges = true;
        return;
      }

      // 验证参数
      if (paramRules.validate.includes(lowerKey)) {
        if (isValidParamValue(key, value)) {
          console.log(`✅ 验证通过: ${key}=${value}`);
        } else {
          console.warn(`⚠️ 验证失败，移除参数: ${key}=${value}`);
          url.searchParams.delete(key);
          hasChanges = true;
        }
        return;
      }

      // 其他参数：检查是否危险
      if (isDangerousParam(key, value)) {
        console.warn(`⚠️ 移除可疑参数: ${key}=${value}`);
        url.searchParams.delete(key);
        hasChanges = true;
      } else {
        console.log(`✅ 保留参数: ${key}=${value}`);
      }
    });

    if (hasChanges) {
      console.log('🧹 URL清理完成，重定向到安全URL');
      window.history.replaceState({}, '', url.href);
    }

  } catch (error) {
    console.warn('URL清理失败:', error);
  }
};

// 验证参数值是否安全
const isValidParamValue = (key: string, value: string): boolean => {
  // 检查长度
  if (value.length > 500) return false;

  // 检查危险模式
  const dangerousPatterns = [
    /javascript:/i,
    /data:/i,
    /vbscript:/i,
    /on\w+\s*=/i,
    /<script/i,
    /<iframe/i,
    /eval\s*\(/i
  ];

  if (dangerousPatterns.some(pattern => pattern.test(value))) {
    return false;
  }

  // 特殊验证规则
  if (key.toLowerCase() === 'redirect' || key.toLowerCase() === 'return') {
    // 只允许相对路径或同域名的URL
    try {
      const url = new URL(value, window.location.origin);
      return url.origin === window.location.origin;
    } catch {
      return false;
    }
  }

  if (key.toLowerCase() === 'lang') {
    // 只允许简单的语言代码
    return /^[a-z]{2}(-[A-Z]{2})?$/.test(value);
  }

  return true;
};

// 检查参数是否危险
const isDangerousParam = (key: string, value: string): boolean => {
  // 检查参数名
  const dangerousKeys = [
    'password', 'secret', 'key', 'token',
    'script', 'code', 'js', 'eval'
  ];

  if (dangerousKeys.some(danger => key.toLowerCase().includes(danger))) {
    return true;
  }

  // 检查值
  const dangerousPatterns = [
    /javascript:/i,
    /data:/i,
    /vbscript:/i,
    /on\w+\s*=/i,
    /<script/i,
    /<iframe/i,
    /eval\s*\(/i
  ];

  return dangerousPatterns.some(pattern => pattern.test(value));
};

/**
 * 配置被动事件监听器
 * 对滚动相关事件自动设置为被动模式，提高性能
 * 
 * @description 
 * 被动事件监听器不会阻止默认行为，可以提高滚动性能
 * 适用于滚动、触摸等高频事件
 */
export const setupPassiveEventListeners = () => {
  const originalAddEventListener = EventTarget.prototype.addEventListener
  
  EventTarget.prototype.addEventListener = function(
    type: string, 
    listener: EventListenerOrEventListenerObject, 
    options?: boolean | AddEventListenerOptions
  ) {
    // 对于滚动相关事件，默认设置为被动模式
    const passiveEvents = ['scroll', 'touchstart', 'touchmove', 'touchend', 'wheel', 'mousewheel']
    
    if (passiveEvents.includes(type)) {
      if (typeof options === 'boolean') {
        options = { capture: options, passive: true }
      } else if (typeof options === 'object') {
        options = { ...options, passive: true }
      } else {
        options = { passive: true }
      }
    }
    
    return originalAddEventListener.call(this, type, listener, options)
  }
  
  console.log('✅ 被动事件监听器已配置')
};