const fs = require('fs-extra');
const path = require('path');

async function copyExtensionFiles() {
  try {
    console.log('开始复制插件文件...');

    // 确保输出目录存在
    const distDir = path.join(__dirname, '..', 'dist');
    const extensionDir = path.join(distDir, 'extension');
    
    await fs.ensureDir(extensionDir);

    // 复制manifest.json
    await fs.copy(
      path.join(__dirname, '..', 'public', 'manifest.json'),
      path.join(extensionDir, 'manifest.json')
    );

    // 复制popup文件（v2版本）
    await fs.copy(
      path.join(__dirname, '..', 'public', 'popup-v2.html'),
      path.join(extensionDir, 'popup-v2.html')
    );

    await fs.copy(
      path.join(__dirname, '..', 'public', 'popup-v2.js'),
      path.join(extensionDir, 'popup-v2.js')
    );

    await fs.copy(
      path.join(__dirname, '..', 'public', 'popup-v2.css'),
      path.join(extensionDir, 'popup-v2.css')
    );

    // 也复制旧版本popup（向后兼容）
    await fs.copy(
      path.join(__dirname, '..', 'public', 'popup.html'),
      path.join(extensionDir, 'popup.html')
    );

    await fs.copy(
      path.join(__dirname, '..', 'public', 'popup.js'),
      path.join(extensionDir, 'popup.js')
    );

    // 复制文档查看器
    await fs.copy(
      path.join(__dirname, '..', 'public', 'document-viewer.html'),
      path.join(extensionDir, 'document-viewer.html')
    );

    // 编译TypeScript脚本
    await compileScripts(extensionDir);

    // 复制图标文件夹（如果存在且有内容）
    const iconsDir = path.join(__dirname, '..', 'public', 'icons');
    const iconsDirExists = await fs.pathExists(iconsDir);
    let hasIcons = false;
    
    if (iconsDirExists) {
      const iconFiles = await fs.readdir(iconsDir);
      hasIcons = iconFiles.length > 0;
    }
    
    if (hasIcons) {
      await fs.copy(iconsDir, path.join(extensionDir, 'icons'));
    } else {
      // 创建默认图标
      await createDefaultIcons(path.join(extensionDir, 'icons'));
    }

    console.log('插件文件复制完成！');
    console.log(`输出目录: ${extensionDir}`);
    
  } catch (error) {
    console.error('复制插件文件时出错:', error);
    process.exit(1);
  }
}

async function compileScripts(extensionDir) {
  console.log('复制脚本文件...');
  
  const srcDir = path.join(__dirname, '..', 'src', 'scripts');
  const scripts = ['background.js', 'content.js', 'injected.js'];

  for (const script of scripts) {
    const srcPath = path.join(srcDir, script);
    const outputPath = path.join(extensionDir, script);

    if (await fs.pathExists(srcPath)) {
      await fs.copy(srcPath, outputPath);
      console.log(`已复制: ${script}`);
    } else {
      console.warn(`警告: 找不到文件 ${script}`);
    }
  }
}

async function createDefaultIcons(iconsDir) {
  console.log('创建默认图标...');
  
  await fs.ensureDir(iconsDir);
  
  // 创建一个简单的 base64 编码的 PNG 图像
  // 这是一个 16x16 的绿色正方形图标
  const pngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAAAdgAAAHYBTnsmCAAAABl0RVh0U29mdHdhcmUAd3d3Lmlua3NjYXBlLm9yZ5vuPBoAAAFYSURBVDiNpZM9SwNBEIafgwQLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sLwcJCG1sL';

  // 创建一个简单的绿色 SVG 图标
  const svgIcon = `<svg width="128" height="128" xmlns="http://www.w3.org/2000/svg">
  <rect width="128" height="128" rx="16" fill="#0a0a0a"/>
  <rect x="16" y="32" width="96" height="64" rx="8" fill="#22c55e"/>
  <rect x="32" y="48" width="64" height="32" rx="4" fill="#0a0a0a"/>
  <polygon points="48,56 48,72 64,64" fill="#22c55e"/>
  <rect x="68" y="58" width="16" height="2" fill="#22c55e"/>
  <rect x="68" y="62" width="20" height="2" fill="#22c55e"/>
  <rect x="68" y="66" width="12" height="2" fill="#22c55e"/>
</svg>`;

  // 保存 SVG 文件
  await fs.writeFile(path.join(iconsDir, 'icon.svg'), svgIcon);

  // 创建一个基本的 PNG 图标（1x1 绿色像素的 base64）
  const greenPixelPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  
  // 为所有尺寸创建相同的基础图标
  const sizes = [16, 32, 48, 128];
  for (const size of sizes) {
    await fs.writeFile(path.join(iconsDir, `icon${size}.png`), greenPixelPng);
  }

  // 创建图标信息文件
  const iconInfo = {
    note: 'These are placeholder PNG icon files. Replace with proper icon files for production.',
    sizes: ['16x16', '32x32', '48x48', '128x128'],
    colors: {
      background: '#0a0a0a',
      primary: '#22c55e'
    }
  };

  await fs.writeFile(path.join(iconsDir, 'icon-info.json'), JSON.stringify(iconInfo, null, 2));
}

// 运行构建
if (require.main === module) {
  copyExtensionFiles();
}

module.exports = { copyExtensionFiles };