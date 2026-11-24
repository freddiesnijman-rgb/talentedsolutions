const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');

console.log('📦 Starting build for Talented Solutions website...');

// Ensure dist directory exists
if (!fs.existsSync(DIST)) {
  fs.mkdirSync(DIST, { recursive: true });
}

// Helper to copy files
function copyFile(srcRelative, destRelative) {
  const src = path.join(ROOT, srcRelative);
  const dest = path.join(DIST, destRelative || srcRelative);
  if (fs.existsSync(src)) {
    const destDir = path.dirname(dest);
    if (!fs.existsSync(destDir)) {
      fs.mkdirSync(destDir, { recursive: true });
    }
    fs.copyFileSync(src, dest);
    const stats = fs.statSync(dest);
    console.log(`  ✓ Copied ${srcRelative} (${(stats.size / 1024).toFixed(1)} KB)`);
  } else {
    console.warn(`  ⚠️ Warning: ${srcRelative} not found, skipping.`);
  }
}

// Helper to copy entire directory recursively
function copyDir(srcDirRelative) {
  const srcDir = path.join(ROOT, srcDirRelative);
  const destDir = path.join(DIST, srcDirRelative);
  if (!fs.existsSync(srcDir)) return;
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDir(path.join(srcDirRelative, entry.name));
    } else {
      fs.copyFileSync(srcPath, destPath);
      const stats = fs.statSync(destPath);
      console.log(`  ✓ Copied ${path.join(srcDirRelative, entry.name)} (${(stats.size / 1024).toFixed(1)} KB)`);
    }
  }
}

// 1. Copy core HTML pages
const htmlPages = [
  'index.html',
  'about.html',
  'pricing.html',
  'compliance.html',
  'contact.html'
];
console.log('\n📄 Building HTML pages:');
htmlPages.forEach(page => copyFile(page));

// 2. Copy static asset directories
console.log('\n🎨 Copying stylesheets, scripts, and assets:');
copyDir('css');
copyDir('js');
copyDir('assets');

// Minify CSS in dist/css/style.css
const distCssPath = path.join(DIST, 'css', 'style.css');
if (fs.existsSync(distCssPath)) {
  const rawCss = fs.readFileSync(distCssPath, 'utf8');
  const minCss = rawCss
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>~])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
  fs.writeFileSync(distCssPath, minCss, 'utf8');
  console.log(`  ✓ Minified css/style.css (${(rawCss.length / 1024).toFixed(1)} KB → ${(minCss.length / 1024).toFixed(1)} KB)`);
}

// 3. Copy supporting files
console.log('\n⚙️ Copying configuration & metadata files:');
const supportFiles = [
  'contact.php',
  'robots.txt',
  'sitemap.xml',
  'knowledge.txt',
  'herovid1.mp4',
  '.htaccess'
];
supportFiles.forEach(file => copyFile(file));

console.log('\n✅ Build completed successfully! Production bundle ready in /dist.\n');
