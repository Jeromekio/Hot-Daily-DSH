// 抓一次榜单并注入模板，生成可离线打开的 index.html
// 用法: node build.js [输出路径]   默认写到脚本所在目录的 index.html
const fs = require('fs');
const path = require('path');
const { buildHot } = require('./server.js');

(async () => {
  const out = path.resolve(process.argv[2] || path.join(__dirname, 'index.html'));
  const tpl = fs.readFileSync(path.join(__dirname, 'template.html'), 'utf8');
  if (tpl.indexOf('/*__DATA__*/') < 0 || tpl.indexOf('/*__STAMP__*/') < 0) {
    throw new Error('模板缺少 /*__DATA__*/ 或 /*__STAMP__*/ 占位符');
  }

  const data = await buildHot();
  const json = JSON.stringify(data);
  const stamp = new Date().toLocaleDateString('zh-CN');
  // 用函数做替换，避免标题里的 $& 之类被当成替换模式
  const html = tpl.replace('/*__DATA__*/', () => json).replace('/*__STAMP__*/', () => stamp);
  fs.writeFileSync(out, html, 'utf8');

  let total = 0;
  Object.keys(data).forEach(function (k) {
    if (k === '_stale') return;
    total += data[k].length;
    console.log(k, data[k].length);
  });
  console.log('合计', total, '条 ->', out);
  if (data._stale && data._stale.length) console.log('沿用旧数据:', data._stale.join(','));
})().catch(function (e) {
  console.error('生成失败:', e.message);
  process.exit(1);
});
