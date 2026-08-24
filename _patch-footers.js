const fs = require('fs');
const path = require('path');

const CREDIT = `© 2026 Forward Africa. All rights reserved. Designed &amp; Developed By <a class="footer-credit-link" href="https://ftsservices.co/" target="_blank" rel="noopener">FTS Services</a> in Association With <a class="footer-credit-link" href="https://tasmafivesolutions.com/" target="_blank" rel="noopener">Tasmafive Solutions</a>`;

function logoBlock(prefix) {
  return `<a href="${prefix}index.html" class="footer-logo">
        <img src="${prefix}images/logo.png" alt="Forward Africa"/>
      </a>`;
}

function walk(dir, files = []) {
  for (const name of fs.readdirSync(dir)) {
    if (name === 'node_modules') continue;
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, files);
    else if (name.endsWith('.html')) files.push(p);
  }
  return files;
}

const root = __dirname;
for (const file of walk(root)) {
  let html = fs.readFileSync(file, 'utf8');
  const orig = html;
  const rel = path.relative(root, file).replace(/\\/g, '/');
  const prefix = rel.includes('/') ? '../' : '';

  // Mobile drawer: replace SVG+text logo with real PNG
  html = html.replace(
    /(<a href="(?:\.\.\/)?index\.html" class="mobile-nav-logo">)[\s\S]*?<\/a>/,
    `$1\n    <img src="${prefix}images/logo.png" alt="Forward Africa"/>\n  </a>`
  );

  // Footer brand: SVG + "Forward Africa" text
  html = html.replace(
    /<div style="display:flex;align-items:center;gap:10px;margin-bottom:0\.5rem;">[\s\S]*?<\/div>\s*(?=<p>)/,
    logoBlock(prefix) + '\n      '
  );

  html = html.replace(
    /<div class="nav-logo-text"[^>]*>[\s\S]*?<\/div>/g,
    logoBlock(prefix)
  );

  html = html.replace(
    /<div style="font-family:'Playfair Display',serif;font-size:1\.2rem;color:#fff;font-weight:900;">[\s\S]*?<\/div>/g,
    ''
  );

  html = html.replace(
    /<div style="font-family:'Playfair Display',serif;font-size:1\.2rem;color:#fff;font-weight:900;margin-bottom:0\.5rem;">[\s\S]*?<\/div>/g,
    logoBlock(prefix)
  );

  // Region-style text-only footer logos
  html = html.replace(
    /<div class="nav-logo-text"[^>]*>Forward[\s\S]*?<\/div>/g,
    logoBlock(prefix)
  );

  // Remove Topics columns
  html = html.replace(
    /\s*<div class="footer-col">\s*<h4>Topics<\/h4>[\s\S]*?<\/div>/,
    ''
  );
  html = html.replace(
    /\s*<div class="footer-col">\s*<h4>Nigeria Topics<\/h4>[\s\S]*?<\/div>/,
    `\n    <div class="footer-col"><h4>Get Listed</h4>
      <a href="${prefix}contact.html">Contact Us</a>
      <a href="${prefix}contact.html">Business Enquiry</a>
      <a href="${prefix}contact.html">Tourism Enquiry</a>
    </div>`
  );

  // If Get Listed missing after Topics removal on region pages, add it
  if (html.includes('class="footer"') && !html.includes('Get Listed') && !html.includes('Get Involved')) {
    html = html.replace(
      /(<\/div>\s*<div class="footer-bottom">)/,
      `\n    <div class="footer-col"><h4>Get Listed</h4>
      <a href="${prefix}contact.html">Contact Us</a>
      <a href="${prefix}contact.html">Business Enquiry</a>
      <a href="${prefix}contact.html">Tourism Enquiry</a>
    </div>$1`
    );
  }

  // Credit line next to rights
  html = html.replace(
    /©\s*202[56] Forward Africa\.( All rights reserved\.)?/g,
    CREDIT.replace('© 2026 Forward Africa. All rights reserved.', '© 2026 Forward Africa. All rights reserved.')
  );
  html = html.replace(
    /© 2025 Forward Africa/g,
    CREDIT.replace('. All rights reserved.', '')
  );

  // Avoid double credit
  html = html.replace(
    /(Designed &amp; Developed By[\s\S]*?Tasmafive Solutions<\/a>)\s*\. Designed &amp; Developed By[\s\S]*?Tasmafive Solutions<\/a>/g,
    '$1'
  );

  // B2B leftover prices
  html = html.replace(/£200 per year/g, '$200 per year (first year $100)');
  html = html.replace(/Get Started —£200ar/g, 'Get Started — $100 first year');
  html = html.replace(/Business Plan -£200\/yr/g, 'Business listing — $200/yr');
  html = html.replace(/Tourism Plan-£200\/yr/g, 'Tourism listing — $200/yr');
  html = html.replace(/just <strong>£200 peryear>\./g, 'just <strong>$200 per year</strong> (first year $100).');

  if (html !== orig) {
    fs.writeFileSync(file, html);
    console.log('updated', rel);
  } else {
    console.log('unchanged', rel);
  }
}
