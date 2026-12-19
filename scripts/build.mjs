import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter, splitBilingualBody, renderMarkdown } from './markdown.mjs';
import { HERO_SVG, THUMB_SVGS } from '../src/illustrations.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content');
let DIST_DIR = path.join(ROOT, 'dist');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writePage(relPath, html) {
  const full = path.join(DIST_DIR, relPath);
  ensureDir(path.dirname(full));
  fs.writeFileSync(full, html, 'utf8');
}

function loadCollection(subdir) {
  const dir = path.join(CONTENT_DIR, subdir);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((file) => {
      const raw = fs.readFileSync(path.join(dir, file), 'utf8');
      const { meta, body } = parseFrontmatter(raw);
      const slug = meta.slug || file.replace(/\.md$/, '');
      const sections = splitBilingualBody(body);
      return {
        slug,
        meta,
        html_zh: renderMarkdown(sections.zh, 'zh'),
        html_en: renderMarkdown(sections.en, 'en')
      };
    })
    .sort((a, b) => Number(a.meta.order || 99) - Number(b.meta.order || 99));
}

function bi(zh, en, tag = 'span', cls = '') {
  const c = cls ? ` class="${cls}"` : '';
  return `<${tag}${c} data-lang="zh">${zh}</${tag}><${tag}${c} data-lang="en">${en}</${tag}>`;
}

function layoutShell({ titleZh, titleEn, activeNav, rootPrefix, bodyHtml }) {
  const navItems = [
    { id: 'home', href: `${rootPrefix}index.html`, zh: '首页', en: 'Home' },
    { id: 'vision', href: `${rootPrefix}vision/index.html`, zh: '我的理想', en: 'My Ideals' },
    { id: 'disciplines', href: `${rootPrefix}disciplines/index.html`, zh: '学科图解', en: 'Illustrated Notes' },
    { id: 'courses', href: `${rootPrefix}courses/index.html`, zh: '课程记录', en: 'Course Notes' },
    { id: 'bookshelf', href: `${rootPrefix}bookshelf/index.html`, zh: '挚爱书课', en: 'Favorites' },
    { id: 'projects', href: `${rootPrefix}projects/index.html`, zh: '科研与项目', en: 'Research & Projects' },
    { id: 'cv', href: `${rootPrefix}cv/index.html`, zh: '学术简历', en: 'CV' },
    { id: 'faq', href: `${rootPrefix}faq/index.html`, zh: 'FAQ', en: 'FAQ' }
  ];

  const navHtml = navItems
    .map(
      (n) =>
        `<a class="nav-link${activeNav === n.id ? ' active' : ''}" href="${n.href}">${bi(n.zh, n.en)}</a>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="zh-CN" data-active-lang="zh">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title data-title-zh="${titleZh} · 黄旨鹏" data-title-en="${titleEn} · Zhipeng Huang">${titleZh} · 黄旨鹏</title>
  <link rel="stylesheet" href="${rootPrefix}assets/styles.css" />
  <script>
    (function() {
      try {
        var params = new URLSearchParams(window.location.search);
        var qLang = params.get('lang');
        var saved = qLang || localStorage.getItem('chipeng_lang') || 'zh';
        if (saved !== 'zh' && saved !== 'en') saved = 'zh';
        if (qLang) localStorage.setItem('chipeng_lang', saved);
        document.documentElement.setAttribute('data-active-lang', saved);
        document.documentElement.setAttribute('lang', saved === 'en' ? 'en' : 'zh-CN');
      } catch (e) {}
    })();
  </script>
</head>
<body>
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="${rootPrefix}index.html">
        <span class="brand-mark">黄</span>
        <span>${bi('黄旨鹏 · 个人主页与学习笔记', 'Zhipeng Huang · Notes & Portfolio')}</span>
      </a>
      <nav class="nav-wrap" aria-label="Main Navigation">
        ${navHtml}
        <button type="button" class="lang-btn" id="langToggleBtn" aria-label="Switch Language">
          <span data-lang="zh">EN / 英文</span>
          <span data-lang="en">中文 / ZH</span>
        </button>
      </nav>
    </div>
  </header>

  ${bodyHtml}

  <footer class="site-footer">
    <div class="footer-links">
      <a href="mailto:w1262595962@gmail.com">w1262595962@gmail.com</a>
      <span>·</span>
      <a href="https://github.com/chipeng0412" target="_blank" rel="noopener">github.com/chipeng0412</a>
      <span>·</span>
      <a href="${rootPrefix}cv/index.html">${bi('学术简历', 'Academic CV')}</a>
      <span>·</span>
      <a href="${rootPrefix}faq/index.html">FAQ</a>
    </div>
    <div>
      ${bi(
        '黄旨鹏 (Zhipeng Huang) · 北京科技大学 自动化专业 · 记录课程学习与实践思考',
        'Zhipeng Huang · B.Eng. in Automation @ USTB · Coursework, Projects & Study Notes'
      )}
    </div>
  </footer>

  <div class="lightbox-backdrop" id="globalLightbox" role="dialog" aria-label="Image Preview">
    <div class="lightbox-inner">
      <img id="globalLightboxImg" src="" alt="Preview" />
    </div>
  </div>

  <script>
    (function() {
      function syncTitle(lang) {
        var t = document.querySelector('title');
        if (!t) return;
        document.title = lang === 'en' ? t.getAttribute('data-title-en') : t.getAttribute('data-title-zh');
      }
      var current = document.documentElement.getAttribute('data-active-lang') || 'zh';
      syncTitle(current);
      var btn = document.getElementById('langToggleBtn');
      if (btn) {
        btn.addEventListener('click', function() {
          var now = document.documentElement.getAttribute('data-active-lang') === 'en' ? 'zh' : 'en';
          document.documentElement.setAttribute('data-active-lang', now);
          document.documentElement.setAttribute('lang', now === 'en' ? 'en' : 'zh-CN');
          try { localStorage.setItem('chipeng_lang', now); } catch (e) {}
          syncTitle(now);
        });
      }
      var lb = document.getElementById('globalLightbox');
      var lbImg = document.getElementById('globalLightboxImg');
      if (lb && lbImg) {
        document.querySelectorAll('.prose .diagram-box img').forEach(function(img) {
          img.style.cursor = 'zoom-in';
          img.addEventListener('click', function() {
            lbImg.src = img.getAttribute('src');
            lb.classList.add('open');
          });
        });
        lb.addEventListener('click', function() { lb.classList.remove('open'); lbImg.src = ''; });
        document.addEventListener('keydown', function(e) { if (e.key === 'Escape') lb.classList.remove('open'); });
      }
    })();
  </script>
</body>
</html>`;
}

function renderEssayCard(item, rootPrefix) {
  const thumb = THUMB_SVGS[item.meta.thumb] || THUMB_SVGS.contraction;
  const isDraft = item.meta.status === 'draft';
  const statusTag = isDraft
    ? `<span class="draft-pill">${bi('✍️ 已留位 · 撰写中', '✍️ Reserved · Drafting')}</span>`
    : `<span>${item.meta.read_time || '6 min'}</span>`;
  const ctaText = isDraft
    ? bi('查看预留提纲 →', 'View Outline →')
    : bi('阅读图解全文 →', 'Read Note →');
  const href = item.customHref ? `${rootPrefix}${item.customHref}` : `${rootPrefix}disciplines/${item.slug}/index.html`;

  return `<a class="essay-card${isDraft ? ' is-draft' : ''}" data-essay-status="${isDraft ? 'draft' : 'published'}" href="${href}">
    <div class="essay-thumb">${thumb}</div>
    <div class="essay-body">
      <div class="essay-meta">
        <span>${bi(item.meta.category_zh, item.meta.category_en)}</span>
        ${statusTag}
      </div>
      <h3>${bi(item.meta.title_zh, item.meta.title_en)}</h3>
      <p>${bi(item.meta.summary_zh, item.meta.summary_en)}</p>
      <span class="essay-cta">${ctaText}</span>
    </div>
  </a>`;
}

function renderStatusBadge(status) {
  if (status === 'completed') {
    return `<span class="status-badge status-completed">${bi('✓ 已学完', '✓ Completed')}</span>`;
  }
  if (status === 'learning') {
    return `<span class="status-badge status-learning">${bi('⚡ 学习中', '⚡ In Progress')}</span>`;
  }
  return `<span class="status-badge status-university">${bi('🎓 校内课程', '🎓 USTB Course')}</span>`;
}

function renderCourseCard(course, rootPrefix) {
  const topicsZh = Array.isArray(course.meta.topics_zh) ? course.meta.topics_zh : [];
  const topicsEn = Array.isArray(course.meta.topics_en) ? course.meta.topics_en : topicsZh;
  const chipsZh = topicsZh.map((t) => `<span class="topic-chip">${t}</span>`).join('');
  const chipsEn = topicsEn.map((t) => `<span class="topic-chip">${t}</span>`).join('');
  const status = course.meta.status || 'university';
  const hasNotes = String(course.meta.has_notes) !== 'false';
  const targetHref = course.meta.note_url
    ? `${rootPrefix}${course.meta.note_url}`
    : `${rootPrefix}courses/${course.slug}/index.html`;

  const inner = `<div class="course-top">
      ${renderStatusBadge(status)}
      ${course.meta.badge_zh ? `<span class="course-score">${bi(course.meta.badge_zh, course.meta.badge_en || course.meta.badge_zh)}</span>` : ''}
    </div>
    <h3>${bi(course.meta.title_zh, course.meta.title_en)}</h3>
    <div class="course-topics" data-lang="zh">${chipsZh}</div>
    <div class="course-topics" data-lang="en">${chipsEn}</div>
    ${
      hasNotes
        ? `<div class="course-cta">${bi(
            course.meta.note_label_zh || '阅读学习笔记 →',
            course.meta.note_label_en || 'Read Study Notes →'
          )}</div>`
        : ''
    }`;

  if (!hasNotes) {
    return `<div class="course-card no-notes" data-course-status="${status}">${inner}</div>`;
  }
  return `<a class="course-card has-notes" data-course-status="${status}" href="${targetHref}">${inner}</a>`;
}

function collectCourseCategories(courses) {
  const map = new Map();
  for (const c of courses) {
    const zh = c.meta.category_zh || c.meta.module_zh || '其他课程';
    const en = c.meta.category_en || c.meta.module_en || 'Other Courses';
    if (!map.has(zh)) {
      map.set(zh, { key: `cat-${map.size}`, zh, en, items: [] });
    }
    map.get(zh).items.push(c);
  }
  return Array.from(map.values());
}

function renderGroupedCourses(courses, rootPrefix) {
  const groups = collectCourseCategories(courses);
  return groups
    .map(
      (g) => `<div class="course-group" data-group-cat="${g.key}">
        <h3 class="course-group-head">
          ${bi(g.zh, g.en)}
          <span class="course-group-count">${g.items.length}</span>
        </h3>
        <div class="course-grid">
          ${g.items.map((c) => renderCourseCard(c, rootPrefix)).join('')}
        </div>
      </div>`
    )
    .join('');
}

function renderWorksMosaic(rootPrefix) {
  return `<div class="works-mosaic">
    <a class="mosaic-card mosaic-tall" href="${rootPrefix}projects/humanoid-games/index.html">
      <div class="mosaic-img-wrap">
        <img src="${rootPrefix}images/humanoid/adora2-system-overview.svg" alt="2026 世界人形机器人运动会系统总览图" />
      </div>
      <div class="mosaic-caption">${bi(
        '2026 世界人形机器人运动会：双臂巡检硬件与感知闭环 →',
        '2026 World Humanoid Robot Games: Dual-Arm Hardware & VLM/YOLO Loops →'
      )}</div>
    </a>
    <a class="mosaic-card" href="${rootPrefix}courses/cs61a/index.html">
      <div class="mosaic-img-wrap">
        <img src="${rootPrefix}images/cs61a/ants-bee-move.svg" alt="CS 61A Bee 状态移动动画" />
      </div>
      <div class="mosaic-caption">${bi(
        'UC Berkeley CS 61A：对象状态与位置更新动画 →',
        'UC Berkeley CS 61A: Animated Object State & Movement →'
      )}</div>
    </a>
    <a class="mosaic-card" href="${rootPrefix}projects/roboleague/index.html">
      <div class="mosaic-img-wrap">
        <img src="${rootPrefix}images/roboleague/booster-dual-pc-brain.svg" alt="Booster T1 Brain PC 与 ROS 2 节点架构图" />
      </div>
      <div class="mosaic-caption">${bi(
        'RoBoLeague 机器人足球联赛（Booster T1）：Brain PC 与 ROS 2 架构 →',
        'RoBoLeague Robot Soccer (Booster T1): Brain PC & ROS 2 Nodes →'
      )}</div>
    </a>
  </div>`;
}

function renderFavBookCard(b) {
  return `<div class="fav-card">
    <div><span class="pill terra">${bi(b.tag_zh, b.tag_en)}</span></div>
    <h3>${bi(b.title_zh, b.title_en)}</h3>
    <div class="fav-author">${bi(b.author_zh, b.author_en)}</div>
    <p class="fav-note">${bi(b.note_zh, b.note_en)}</p>
    ${
      b.link
        ? `<div style="margin-top:0.75rem;font-size:0.85rem;font-weight:650;"><a href="${b.link}" target="_blank" rel="noopener">${bi('访问原站 →', 'Visit Site →')}</a></div>`
        : ''
    }
  </div>`;
}

function renderFavCourseCard(c, rootPrefix) {
  const targetRel = c.internal_href || (c.internal_slug ? `courses/${c.internal_slug}/index.html` : null);
  return `<div class="fav-card fav-course">
    <div><span class="pill blue">${bi(c.tag_zh, c.tag_en)}</span></div>
    <h3>${bi(c.title_zh, c.title_en)}</h3>
    <div class="fav-author">${bi(c.author_zh, c.author_en)}</div>
    <p class="fav-note">${bi(c.note_zh, c.note_en)}</p>
    ${
      targetRel
        ? `<div style="margin-top:0.75rem;font-size:0.85rem;font-weight:650;"><a href="${rootPrefix}${targetRel}">${bi(
            c.link_label_zh || '查看我的学习记录 →',
            c.link_label_en || 'Read My Study Log →'
          )}</a></div>`
        : ''
    }
  </div>`;
}

export function buildSite() {
  const profile = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'profile.json'), 'utf8'));
  const disciplines = loadCollection('disciplines');
  const courses = loadCollection('courses');
  const projectPages = loadCollection('projects');
  const visionRaw = fs.readFileSync(path.join(CONTENT_DIR, 'vision.md'), 'utf8');
  const visionParsed = parseFrontmatter(visionRaw);
  const visionCleanBody = visionParsed.body.replace(/<!--[\s\S]*?(?!-->\s*$)-->/g, (m) =>
    m === '<!-- lang:zh -->' || m === '<!-- lang:en -->' ? m : ''
  );
  const visionSections = splitBilingualBody(visionCleanBody);
  const vision = {
    meta: visionParsed.meta,
    html_zh: renderMarkdown(visionSections.zh, 'zh'),
    html_en: renderMarkdown(visionSections.en, 'en')
  };

  const faqPath = path.join(CONTENT_DIR, 'faq.md');
  const faqRaw = fs.existsSync(faqPath) ? fs.readFileSync(faqPath, 'utf8') : '';
  const faqParsed = parseFrontmatter(faqRaw);
  const faqSections = splitBilingualBody(faqParsed.body);
  const faq = {
    meta: faqParsed.meta,
    html_zh: renderMarkdown(faqSections.zh, 'zh'),
    html_en: renderMarkdown(faqSections.en, 'en')
  };

  const FINAL_DIST = path.join(ROOT, 'dist');
  const TMP_DIST = path.join(ROOT, `.dist-tmp-${process.pid}`);
  fs.rmSync(TMP_DIST, { recursive: true, force: true });
  DIST_DIR = TMP_DIST;
  ensureDir(path.join(DIST_DIR, 'assets'));
  fs.copyFileSync(path.join(ROOT, 'src', 'styles.css'), path.join(DIST_DIR, 'assets', 'styles.css'));
  const imagesSrcDir = path.join(CONTENT_DIR, 'images');
  for (const sub of ['cs61a', 'projects/ntn', 'projects/humanoid-games', 'projects/roboleague', 'projects/quadrotor']) {
    const subDir = path.join(imagesSrcDir, sub);
    ensureDir(subDir);
  // Auto-convert any .avi or .mov dropped by user into Safari-compatible H.264 .mp4
    for (const f of fs.readdirSync(subDir)) {
      if (/\.(avi|mov)$/i.test(f)) {
        const srcVid = path.join(subDir, f);
        const mp4Name = f.replace(/\.(avi|mov)$/i, '.mp4');
        const dstVid = path.join(subDir, mp4Name);
        if (!fs.existsSync(dstVid) || fs.statSync(srcVid).mtimeMs > fs.statSync(dstVid).mtimeMs) {
          try {
            execFileSync(
              'ffmpeg',
              [
                '-y', '-i', srcVid,
                '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p',
                '-c:v', 'libx264', '-profile:v', 'main', '-level', '4.0',
                '-movflags', '+faststart', '-an', dstVid
              ],
              { stdio: 'ignore' }
            );
            console.log(`[video] Converted ${f} -> ${mp4Name}`);
          } catch (e) {
            console.warn(`[video] Could not auto-convert ${f}: ${e.message}`);
          }
        }
      }
    }
  }
  fs.cpSync(imagesSrcDir, path.join(DIST_DIR, 'images'), {
    recursive: true,
    filter: (src) => !/\.(avi|mov)$/i.test(src)
  });

  // 1. Home Page
  const snapshotHtml = profile.snapshots
    .map(
      (s) => `<div class="snapshot-card">
        <div class="snapshot-label">${bi(s.label_zh, s.label_en)}</div>
        <div class="snapshot-title">${bi(s.title_zh, s.title_en)}</div>
        <p class="snapshot-desc">${bi(s.desc_zh, s.desc_en)}</p>
      </div>`
    )
    .join('');

  const homeHtml = `<main class="container">
    <section class="hero">
      <div>
        <div class="eyebrow">${bi(profile.eyebrow_zh, profile.eyebrow_en)}</div>
        <h1>${bi(profile.headline_zh, profile.headline_en)}</h1>
        <p class="hero-lead">${bi(profile.bio_zh, profile.bio_en)}</p>
        <div class="hero-tags">
          <span class="pill terra">${bi('自动化与控制基础', 'Automation & Control')}</span>
          <span class="pill sage">${bi('机器人竞赛实践', 'Robotics Projects')}</span>
          <span class="pill blue">${bi('空天地非地面网络调研', 'Civil Aviation NTN')}</span>
          <span class="pill amber">${bi('公开课持续自学', 'Open-Course Self-Study')}</span>
        </div>
        <div class="hero-actions">
          <a class="btn btn-primary" href="projects/index.html">${bi('科研与项目 →', 'Research & Projects →')}</a>
          <a class="btn btn-outline" href="disciplines/index.html">${bi('图解学习笔记', 'Illustrated Notes')}</a>
          <a class="btn btn-outline" href="courses/index.html">${bi('知识与课程', 'Knowledge & Courses')}</a>
          <a class="btn btn-outline" href="cv/index.html">${bi('学术简历 (CV)', 'Academic CV')}</a>
        </div>
      </div>
      <div class="hero-diagram-card">
        ${HERO_SVG}
        <div class="hero-diagram-caption">
          ${bi(
            '目前主要接触与学习的三个方向：控制基础、机器人实践与空天地通信网络',
            'Three areas I have been studying and practicing: Control, Robotics, and Air-Ground Networks'
          )}
        </div>
      </div>
    </section>

    <section class="section-block" style="margin-top:2.2rem;">
      <a class="vision-banner" href="vision/index.html">
        <div>
          <span class="pill terra">${bi('个人自述 · Personal Essay', 'Personal Essay')}</span>
          <h3>${bi(vision.meta.title_zh || '我的理想', vision.meta.title_en || 'My Ideals')}</h3>
          <p>${bi(
            vision.meta.subtitle_zh || '关于我想做的事、想成为的人，以及为什么出发。',
            vision.meta.subtitle_en || 'Notes on what I hope to build, who I hope to become, and why I started.'
          )}</p>
        </div>
        <span class="vision-banner-cta">${bi('进入阅读 →', 'Read Essay →')}</span>
      </a>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>${bi('核心背景与能力概览', 'Academic Background & Core Capabilities')}</h2>
        <a class="more-link" href="projects/index.html">${bi('全部科研与工程细节 →', 'Full Research & Project Details →')}</a>
      </div>
      <div class="snapshot-grid">${snapshotHtml}</div>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>${bi('学习思考与图解笔记', 'Study Reflections & Illustrated Notes')}</h2>
        <a class="more-link" href="disciplines/index.html">${bi(
          `查看全部 (${disciplines.filter((d) => d.meta.status !== 'draft').length + 1}) →`,
          `View All (${disciplines.filter((d) => d.meta.status !== 'draft').length + 1}) →`
        )}</a>
      </div>
      <p class="section-sub">${bi(
        '记录在读论文、上公开课或做项目时真正困扰过我的具体问题，尝试用简单的示意图和推导把它们讲清楚。',
        'Notes on specific questions that puzzled me during paper reading, lectures, or projects — explained step by step with simple diagrams.'
      )}</p>
      <div class="essay-grid">
        ${[
          {
            slug: 'cs61a',
            customHref: 'courses/cs61a/index.html',
            meta: {
              thumb: 'oop',
              status: 'published',
              read_time: '5 min',
              category_zh: 'UC Berkeley CS 61A',
              category_en: 'UC Berkeley CS 61A',
              title_zh: '从《植物大战僵尸》看面向对象继承、抽象与接口',
              title_en: 'OOP Inheritance, Method Abstraction & Interfaces via Ants vs. SomeBees',
              summary_zh: '以 CS 61A 的 Ants vs. SomeBees 项目为例，画图拆解子类继承、对象交互，以及如何把底层变量操作封装为方法（Method）与接口（Interface）。',
              summary_en: 'Using CS 61A Ants vs. SomeBees to illustrate subclass inheritance, object interactions, method abstraction, and shared interfaces.'
            }
          },
          ...disciplines.filter((d) => d.meta.status !== 'draft')
        ]
          .map((d) => renderEssayCard(d, ''))
          .join('')}
      </div>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>${bi('课程学习记录', 'Course Learning Logs')}</h2>
        <a class="more-link" href="courses/index.html">${bi(`进入课程专页 (${courses.length}) →`, `Open Course Page (${courses.length}) →`)}</a>
      </div>
      ${renderGroupedCourses(courses, '')}
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>${bi('喜爱的图书与课程', 'Favorite Books & Courses')}</h2>
        <a class="more-link" href="bookshelf/index.html">${bi('查看完整书课清单 →', 'Open Full List →')}</a>
      </div>
      <p class="section-sub">${bi(
        '几本我喜欢读的书与正在跟进的课程。',
        'A few books I genuinely enjoy reading alongside courses I follow.'
      )}</p>
      <div class="fav-grid">
        ${(profile.favorites?.books || []).map((b) => renderFavBookCard(b)).join('')}
      </div>
    </section>
  </main>`;

  writePage(
    'index.html',
    layoutShell({
      titleZh: '个人学术主页',
      titleEn: 'Academic Homepage',
      activeNav: 'home',
      rootPrefix: '',
      bodyHtml: homeHtml
    })
  );

  // 1.5 Vision / My Ideals Page
  const visionPageHtml = `<main class="reading-container">
    <a class="back-crumb" href="../index.html">${bi('← 返回首页', '← Back to Home')}</a>
    <article>
      <header class="article-header">
        <span class="pill terra">${bi('个人自述 · Personal Essay', 'Personal Essay')}</span>
        <h1>${bi(vision.meta.title_zh || '我的理想', vision.meta.title_en || 'My Ideals')}</h1>
        <p class="article-summary">${bi(vision.meta.subtitle_zh || '', vision.meta.subtitle_en || '')}</p>
        ${
          vision.meta.updated
            ? `<div class="article-meta-bar"><span>📅 ${vision.meta.updated}</span><span>✍️ ${bi('黄旨鹏', 'Zhipeng Huang')}</span></div>`
            : ''
        }
      </header>
      <div class="prose" data-lang="zh">${vision.html_zh}</div>
      <div class="prose" data-lang="en">${vision.html_en}</div>
    </article>
  </main>`;

  writePage(
    'vision/index.html',
    layoutShell({
      titleZh: vision.meta.title_zh || '我的理想',
      titleEn: vision.meta.title_en || 'My Ideals',
      activeNav: 'vision',
      rootPrefix: '../',
      bodyHtml: visionPageHtml
    })
  );

  // 1.6 Minimalist FAQ Page (Lil'Log style)
  if (faqRaw) {
    const faqPageHtml = `<main class="reading-container">
      <a class="back-crumb" href="../index.html">${bi('← 返回首页', '← Back to Home')}</a>
      <article>
        <header class="article-header">
          <h1>${bi(faq.meta.title_zh || 'FAQ', faq.meta.title_en || 'FAQ')}</h1>
        </header>
        <div class="prose" data-lang="zh">${faq.html_zh}</div>
        <div class="prose" data-lang="en">${faq.html_en}</div>
      </article>
    </main>`;

    writePage(
      'faq/index.html',
      layoutShell({
        titleZh: faq.meta.title_zh || 'FAQ',
        titleEn: faq.meta.title_en || 'FAQ',
        activeNav: 'faq',
        rootPrefix: '../',
        bodyHtml: faqPageHtml
      })
    );
  }

  // 2. Disciplines Index & Detail Pages (only published essays + CS 61A illustrated note)
  const cs61aEssayCard = {
    slug: 'cs61a',
    customHref: 'courses/cs61a/index.html',
    meta: {
      thumb: 'oop',
      status: 'published',
      read_time: '5 min',
      category_zh: 'UC Berkeley CS 61A',
      category_en: 'UC Berkeley CS 61A',
      title_zh: '从《植物大战僵尸》看面向对象继承、抽象与接口',
      title_en: 'OOP Inheritance, Method Abstraction & Interfaces via Ants vs. SomeBees',
      summary_zh: '以 CS 61A 的 Ants vs. SomeBees 项目为例，画图拆解子类继承、对象交互，以及如何把底层变量操作封装为方法（Method）与接口（Interface）。',
      summary_en: 'Using CS 61A Ants vs. SomeBees to illustrate subclass inheritance, object interactions, method abstraction, and shared interfaces.'
    }
  };
  const publishedDisciplines = [cs61aEssayCard, ...disciplines.filter((d) => d.meta.status !== 'draft')];
  const discIndexHtml = `<main class="container">
    <div class="article-header">
      <div class="eyebrow">${bi('Illustrated Technical Essays', 'Illustrated Technical Essays')}</div>
      <h1>${bi('学习思考 · 图解笔记', 'Study Reflections & Illustrated Notes')}</h1>
      <p class="article-summary">${bi(
        '这里记录我在日常学习、读论文和做实验时真正动手推过或思考过的小问题，尽量用直白的语言和示意图写清楚。',
        'Plain-spoken visual notes on specific questions I worked through during coursework, paper reading, and hands-on projects.'
      )}</p>
    </div>
    <div class="essay-grid" id="essayGrid">
      ${publishedDisciplines.map((d) => renderEssayCard(d, '../')).join('')}
    </div>
  </main>`;

  writePage(
    'disciplines/index.html',
    layoutShell({
      titleZh: '学科图解专栏',
      titleEn: 'Illustrated Essays',
      activeNav: 'disciplines',
      rootPrefix: '../',
      bodyHtml: discIndexHtml
    })
  );

  for (const item of disciplines) {
    const detailHtml = `<main class="reading-container">
      <a class="back-crumb" href="../index.html">${bi('← 返回学科图解专栏', '← Back to Illustrated Essays')}</a>
      <article>
        <header class="article-header">
          <span class="pill terra">${bi(item.meta.category_zh, item.meta.category_en)}</span>
          <h1>${bi(item.meta.title_zh, item.meta.title_en)}</h1>
          <p class="article-summary">${bi(item.meta.summary_zh, item.meta.summary_en)}</p>
          <div class="article-meta-bar">
            <span>📅 ${item.meta.date || '2026'}</span>
            <span>⏱ ${item.meta.read_time || '8 min read'}</span>
            <span>✍️ ${bi('作者：黄旨鹏', 'By Zhipeng Huang')}</span>
          </div>
        </header>
        <div class="prose" data-lang="zh">${item.html_zh}</div>
        <div class="prose" data-lang="en">${item.html_en}</div>
      </article>
    </main>`;

    writePage(
      `disciplines/${item.slug}/index.html`,
      layoutShell({
        titleZh: item.meta.title_zh,
        titleEn: item.meta.title_en,
        activeNav: 'disciplines',
        rootPrefix: '../../',
        bodyHtml: detailHtml
      })
    );
  }

  // 3. Courses Index & Detail Pages (selected project/course visual mosaic + grouped course categories)
  const courseCatGroups = collectCourseCategories(courses);
  const catFilterBtns = courseCatGroups
    .map(
      (g) =>
        `<button type="button" class="filter-btn" data-filter="${g.key}">${bi(`${g.zh} (${g.items.length})`, `${g.en} (${g.items.length})`)}</button>`
    )
    .join('');

  const coursesIndexHtml = `<main class="container">
    <div class="article-header">
      <div class="eyebrow">${bi('Coursework & Self-Study', 'Coursework & Self-Study')}</div>
      <h1>${bi('课程学习记录', 'Course Learning Archive')}</h1>
      <p class="article-summary">${bi(
        '校内自动化专业课与公开课自学分类归档：',
        'Undergraduate Automation coursework and self-studied open courses organized by subject:'
      )}</p>
    </div>

    ${renderWorksMosaic('../')}

    <div class="filter-bar" id="courseFilterBar" style="margin-top:1.8rem;">
      <button type="button" class="filter-btn active" data-filter="all">${bi(`全部类别 (${courses.length})`, `All (${courses.length})`)}</button>
      ${catFilterBtns}
    </div>

    <div id="courseGroupsWrap">
      ${renderGroupedCourses(courses, '../')}
    </div>

    <script>
      (function() {
        var bar = document.getElementById('courseFilterBar');
        var wrap = document.getElementById('courseGroupsWrap');
        if (!bar || !wrap) return;
        bar.addEventListener('click', function(e) {
          var btn = e.target.closest('.filter-btn');
          if (!btn) return;
          var filter = btn.getAttribute('data-filter');
          bar.querySelectorAll('.filter-btn').forEach(function(b) { b.classList.remove('active'); });
          btn.classList.add('active');
          wrap.querySelectorAll('.course-group').forEach(function(grp) {
            var cat = grp.getAttribute('data-group-cat');
            grp.style.display = (filter === 'all' || cat === filter) ? '' : 'none';
          });
        });
      })();
    </script>
  </main>`;

  writePage(
    'courses/index.html',
    layoutShell({
      titleZh: '课程学习记录',
      titleEn: 'Course Notes',
      activeNav: 'courses',
      rootPrefix: '../',
      bodyHtml: coursesIndexHtml
    })
  );

  for (const course of courses) {
    if (course.meta.note_url) {
      const redirTarget = `../../${course.meta.note_url}`;
      writePage(
        `courses/${course.slug}/index.html`,
        `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${redirTarget}"><script>window.location.replace(${JSON.stringify(redirTarget)});</script><title>Redirecting…</title></head><body><a href="${redirTarget}">Redirecting…</a></body></html>`
      );
      continue;
    }
    const detailHtml = `<main class="reading-container">
      <a class="back-crumb" href="../index.html">${bi('← 返回课程档案书架', '← Back to Course Shelf')}</a>
      <article>
        <header class="article-header">
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center;">
            ${renderStatusBadge(course.meta.status || 'university')}
            <span class="pill blue">${bi(course.meta.module_zh, course.meta.module_en)}</span>
            ${course.meta.badge_zh ? `<span class="course-score">${bi(course.meta.badge_zh, course.meta.badge_en || course.meta.badge_zh)}</span>` : ''}
          </div>
          <h1>${bi(course.meta.title_zh, course.meta.title_en)}</h1>
          <p class="article-summary">${bi(course.meta.summary_zh, course.meta.summary_en)}</p>
        </header>
        <div class="prose" data-lang="zh">${course.html_zh}</div>
        <div class="prose" data-lang="en">${course.html_en}</div>
      </article>
    </main>`;

    writePage(
      `courses/${course.slug}/index.html`,
      layoutShell({
        titleZh: course.meta.title_zh,
        titleEn: course.meta.title_en,
        activeNav: 'courses',
        rootPrefix: '../../',
        bodyHtml: detailHtml
      })
    );
  }

  // 3.5 Bookshelf & Favorites Page
  const bookshelfHtml = `<main class="container">
    <div class="article-header">
      <div class="eyebrow">${bi('Bookshelf & Favorite Courses', 'Bookshelf & Favorite Courses')}</div>
      <h1>${bi('我喜爱的图书与课程', 'Favorite Books & Courses')}</h1>
      <p class="article-summary">${bi(
        '记录几本平时喜欢翻阅的图书，以及让我印象深刻的校内与公开课程。',
        'Books I enjoy reading and courses that left a strong impression on me.'
      )}</p>
    </div>

    <section class="section-block" style="margin-top:1.5rem;">
      <h2>${bi('📚 喜爱的图书', '📚 Favorite Books')}</h2>
      <div class="fav-grid">
        ${(profile.favorites?.books || []).map((b) => renderFavBookCard(b)).join('')}
      </div>
    </section>

    <section class="section-block">
      <h2>${bi('🎓 喜爱的课程', '🎓 Favorite Courses')}</h2>
      <div class="fav-grid">
        ${(profile.favorites?.courses || []).map((c) => renderFavCourseCard(c, '../')).join('')}
      </div>
    </section>
  </main>`;

  writePage(
    'bookshelf/index.html',
    layoutShell({
      titleZh: '挚爱书课清单',
      titleEn: 'Favorite Books & Courses',
      activeNav: 'bookshelf',
      rootPrefix: '../',
      bodyHtml: bookshelfHtml
    })
  );

  // 4. Research & Projects Index (clean clickable cards) + Detail Pages (intro + photos/videos)
  function discoverFolderMedia(photoFolder) {
    if (!photoFolder) return [];
    const folderDisk = path.join(CONTENT_DIR, 'images', photoFolder);
    if (!fs.existsSync(folderDisk)) return [];
    return fs
      .readdirSync(folderDisk)
      .filter((f) => /\.(jpe?g|png|webp|gif|mp4|webm|pdf)$/i.test(f))
      .sort()
      .map((f) => ({
        rel: `${photoFolder}/${f}`.replace(/\\/g, '/'),
        isVideo: /\.(mp4|webm)$/i.test(f),
        isPdf: /\.pdf$/i.test(f)
      }));
  }

  const renderExpList = (items) =>
    items
      .map(
        (p) => `<div class="timeline-card">
        <div class="timeline-head">
          <h3>${
            p.internal_url
              ? `<a class="cv-title-link" href="${p.internal_url}">${bi(p.title_zh, p.title_en)} <span class="cv-link-arrow no-print">↗</span></a>`
              : bi(p.title_zh, p.title_en)
          }</h3>
          <span class="timeline-date">${p.date}</span>
        </div>
        <div class="timeline-role">${bi(p.role_zh, p.role_en)}</div>
        <ul data-lang="zh">${p.bullets_zh.map((b) => `<li>${b}</li>`).join('')}</ul>
        <ul data-lang="en">${p.bullets_en.map((b) => `<li>${b}</li>`).join('')}</ul>
        ${
          p.internal_url || p.link_url
            ? `<div class="cv-card-links">
                ${
                  p.internal_url
                    ? `<a class="cv-detail-link no-print" href="${p.internal_url}">📖 ${bi(
                        p.internal_label_zh || '查看项目图文详解',
                        p.internal_label_en || 'View Illustrated Details'
                      )} →</a>`
                    : ''
                }
                ${
                  p.link_url
                    ? `<a class="cv-ext-link" href="${p.link_url}" target="_blank" rel="noopener">${bi(p.link_label_zh, p.link_label_en)} ↗</a>`
                    : ''
                }
              </div>`
            : ''
        }
      </div>`
      )
      .join('');

  function renderProjectEntryCard(item, rootPrefix) {
    const allMedia = discoverFolderMedia(item.meta.photo_folder);
    const pdfs = allMedia.filter((m) => m.isPdf);
    const media = allMedia.filter((m) => !m.isPdf);
    const inlineCount = Number(item.meta.inline_figures || 0);
    const totalCount = media.length + inlineCount;
    const hasVideo = media.some((m) => m.isVideo) || item.meta.has_video === 'true';
    let mediaHint = `<span></span>`;
    if (pdfs.length) {
      mediaHint = `<span class="pill blue">${bi('📄 含论文 PDF 在线预览', '📄 Embedded Paper PDF')}</span>`;
    } else if (totalCount) {
      mediaHint = `<span class="pill sage">${bi(
        hasVideo ? `🎬 含演示视频 / 图表 (${totalCount})` : `📷 含 ${totalCount} 张图表 / 照片`,
        hasVideo ? `🎬 Video & Figures (${totalCount})` : `📷 ${totalCount} Figure${totalCount > 1 ? 's' : ''}`
      )}</span>`;
    }
    return `<a class="timeline-card project-entry-card" href="${rootPrefix}projects/${item.slug}/index.html">
      <div class="timeline-head">
        <h3>${bi(item.meta.title_zh, item.meta.title_en)}</h3>
        <span class="timeline-date">${item.meta.date || ''}</span>
      </div>
      <div class="timeline-role">${bi(item.meta.role_zh || '', item.meta.role_en || '')}</div>
      <p class="project-entry-summary">${bi(item.meta.summary_zh || '', item.meta.summary_en || '')}</p>
      <div class="project-entry-foot">
        ${mediaHint}
        <span>${bi('点击查看项目介绍与演示 →', 'View Project Details & Media →')}</span>
      </div>
    </a>`;
  }

  const researchEntries = projectPages.filter((p) => p.meta.kind === 'research');
  const engineeringEntries = projectPages.filter((p) => p.meta.kind !== 'research');

  const projectsHtml = `<main class="container">
    <div class="article-header">
      <div class="eyebrow">${bi('Research & Engineering', 'Research & Engineering')}</div>
      <h1>${bi('科研论文与机器人系统实践', 'Research Publications & Robotics Engineering')}</h1>
      <p class="article-summary">${bi(
        '点击任意条目即可进入对应详情页，查看具体工作介绍与比赛现场图片。',
        'Click any card below to open its dedicated page with project details and competition photos.'
      )}</p>
    </div>

    <section class="section-block" style="margin-top:1.5rem;">
      <h2>${bi('学术科研与发表论文', 'Academic Research & Publication')}</h2>
      <div class="timeline-list">${researchEntries.map((p) => renderProjectEntryCard(p, '../')).join('')}</div>
    </section>

    <section class="section-block">
      <h2>${bi('机器人与控制工程项目', 'Robotics & Control Systems Projects')}</h2>
      <div class="timeline-list">${engineeringEntries.map((p) => renderProjectEntryCard(p, '../')).join('')}</div>
    </section>

    <section class="section-block">
      <h2>${bi('工程技术栈矩阵', 'Technical Capabilities Matrix')}</h2>
      <div class="snapshot-grid">
        ${profile.skills
          .map(
            (sk) => `<div class="snapshot-card">
            <div class="snapshot-label">${bi(sk.cat_zh, sk.cat_en)}</div>
            <div class="snapshot-title">${bi(sk.title_zh, sk.title_en)}</div>
            <p class="snapshot-desc">${bi(sk.items_zh, sk.items_en)}</p>
          </div>`
          )
          .join('')}
      </div>
    </section>
  </main>`;

  writePage(
    'projects/index.html',
    layoutShell({
      titleZh: '科研与项目',
      titleEn: 'Research & Projects',
      activeNav: 'projects',
      rootPrefix: '../',
      bodyHtml: projectsHtml
    })
  );

  for (const proj of projectPages) {
    const allMedia = discoverFolderMedia(proj.meta.photo_folder);
    const pdfs = allMedia.filter((m) => m.isPdf);
    const media = allMedia.filter((m) => !m.isPdf);
    const singleCls = media.length === 1 ? ' single-photo' : '';
    const gallerySection = media.length
      ? `<section class="section-block" style="margin-top:2rem;">
          <h2>${bi('现场图片与仿真演示', 'Project Photos & Demo Videos')}</h2>
          <div class="project-gallery${singleCls}">
            ${media
              .map((m) => {
                const mediaUrl = `../../images/${m.rel}`;
                if (m.isVideo) {
                  return `<figure class="gallery-item is-video">
                    <video src="${mediaUrl}" controls loop muted playsinline preload="metadata"></video>
                  </figure>`;
                }
                return `<figure class="gallery-item" data-full-src="${mediaUrl}">
                  <img src="${mediaUrl}" alt="${proj.meta.title_zh}" loading="lazy" />
                </figure>`;
              })
              .join('')}
          </div>
        </section>`
      : '';

    const firstPdfUrl = pdfs.length ? `../../images/${pdfs[0].rel}` : null;
    const actionBarHtml =
      firstPdfUrl || proj.meta.link_url
        ? `<div class="pdf-action-bar">
            ${
              firstPdfUrl
                ? `<a class="btn btn-primary" href="${firstPdfUrl}" target="_blank" rel="noopener">${bi(
                    '📄 新分页全屏阅读论文 PDF',
                    '📄 Open Fullscreen Paper PDF'
                  )}</a>`
                : ''
            }
            ${
              proj.meta.link_url
                ? `<a class="btn btn-outline" href="${proj.meta.link_url}" target="_blank" rel="noopener">${bi(
                    proj.meta.link_label_zh || proj.meta.link_url,
                    proj.meta.link_label_en || proj.meta.link_url
                  )} →</a>`
                : ''
            }
          </div>`
        : '';

    const pdfEmbedSection = firstPdfUrl
      ? `<section class="section-block" style="margin-top:1.8rem;">
          <h2>${bi('论文全文在线预览', 'Inline Paper PDF Preview')}</h2>
          <iframe class="pdf-viewer-frame" src="${firstPdfUrl}" title="${proj.meta.title_zh}"></iframe>
        </section>`
      : '';

    const projDetailHtml = `<main class="reading-container">
      <a class="back-crumb" href="../index.html">${bi('← 返回科研与项目列表', '← Back to Research & Projects')}</a>
      <article>
        <header class="article-header">
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center;">
            <span class="pill blue">${bi(proj.meta.role_zh || '项目记录', proj.meta.role_en || 'Project')}</span>
            <span class="timeline-date">${proj.meta.date || ''}</span>
          </div>
          <h1>${bi(proj.meta.title_zh, proj.meta.title_en)}</h1>
          <p class="article-summary">${bi(proj.meta.summary_zh || '', proj.meta.summary_en || '')}</p>
        </header>
        <div class="prose" data-lang="zh">${proj.html_zh}</div>
        <div class="prose" data-lang="en">${proj.html_en}</div>
        ${actionBarHtml}
        ${pdfEmbedSection}
        ${gallerySection}
      </article>
      <div class="lightbox-backdrop" id="projectLightbox" role="dialog" aria-label="Image Preview">
        <div class="lightbox-inner">
          <img id="lightboxImg" src="" alt="Preview" />
        </div>
      </div>
      <script>
        (function() {
          var lb = document.getElementById('projectLightbox');
          var lbImg = document.getElementById('lightboxImg');
          if (!lb || !lbImg) return;
          document.querySelectorAll('.gallery-item:not(.is-video)').forEach(function(fig) {
            fig.addEventListener('click', function() {
              lbImg.src = fig.getAttribute('data-full-src');
              lb.classList.add('open');
            });
          });
          document.querySelectorAll('.prose .diagram-box img').forEach(function(img) {
            img.style.cursor = 'zoom-in';
            img.addEventListener('click', function() {
              lbImg.src = img.getAttribute('src');
              lb.classList.add('open');
            });
          });
          lb.addEventListener('click', function() {
            lb.classList.remove('open');
            lbImg.src = '';
          });
          document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') lb.classList.remove('open');
          });
        })();
      </script>
    </main>`;

    writePage(
      `projects/${proj.slug}/index.html`,
      layoutShell({
        titleZh: proj.meta.title_zh,
        titleEn: proj.meta.title_en,
        activeNav: 'projects',
        rootPrefix: '../../',
        bodyHtml: projDetailHtml
      })
    );
  }

  // 5. Full Academic CV Page
  const publishedEssays = disciplines.filter((d) => d.meta.status === 'published');

  const completedNoteChipsZh = [
    `<a class="cv-essay-chip" href="../courses/cs61a/index.html">📖 UC Berkeley CS 61A：面向对象与接口抽象图解 <span class="no-print">→</span></a>`,
    ...publishedEssays.map(
      (d) =>
        `<a class="cv-essay-chip" href="../disciplines/${d.slug}/index.html">✍️ ${d.meta.title_zh} <span class="no-print">→</span></a>`
    )
  ].join('');

  const completedNoteChipsEn = [
    `<a class="cv-essay-chip" href="../courses/cs61a/index.html">📖 UC Berkeley CS 61A: OOP & Interface Abstraction <span class="no-print">→</span></a>`,
    ...publishedEssays.map(
      (d) =>
        `<a class="cv-essay-chip" href="../disciplines/${d.slug}/index.html">✍️ ${d.meta.title_en} <span class="no-print">→</span></a>`
    )
  ].join('');

  const honorsRowsZh = profile.honors
    .map((h) => `<tr><td><strong>${h.name_zh}</strong></td><td>${h.scope_zh || ''}</td><td>${h.level_zh}</td><td>${h.date}</td></tr>`)
    .join('');
  const honorsRowsEn = profile.honors
    .map((h) => `<tr><td><strong>${h.name_en}</strong></td><td>${h.scope_en || ''}</td><td>${h.level_en}</td><td>${h.date}</td></tr>`)
    .join('');

  const cvHtml = `<main class="container">
    <div class="article-header" style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:1rem;">
      <div>
        <h1 style="margin-top:0;">${bi('黄旨鹏 (Zhipeng Huang)', 'Zhipeng Huang (黄旨鹏)')}</h1>
        <p class="article-summary">${bi(
          '北京科技大学 · 自动化专业 本科（2023.09 – 至今）<br><span style="font-size:0.95rem;color:var(--ink-secondary);">研究兴趣：具身智能（Embodied AI）、机器人三维视觉感知、自主导航与运动控制</span>',
          'B.Eng. Candidate in Automation · University of Science and Technology Beijing (2023.09 – Present)<br><span style="font-size:0.95rem;color:var(--ink-secondary);">Research Interests: Embodied AI, 3D Robot Perception, Autonomous Navigation &amp; Motion Control</span>'
        )}</p>
        <div class="article-meta-bar">
          <span>✉️ <a href="mailto:w1262595962@gmail.com">w1262595962@gmail.com</a></span>
          <span>🌐 <a href="https://chipeng0412.github.io" target="_blank" rel="noopener">chipeng0412.github.io</a></span>
          <span>💻 <a href="https://github.com/chipeng0412" target="_blank" rel="noopener">github.com/chipeng0412</a></span>
        </div>
      </div>
    </div>

    <section class="section-block" style="margin-top:1.5rem;">
      <h2>${bi('教育背景与访学经历', 'Education & Visiting Program')}</h2>
      <div class="timeline-list">${renderExpList(profile.education)}</div>
    </section>

    <section class="section-block">
      <h2>${bi('机器人与控制项目经历', 'Robotics & Control Engineering Experience')}</h2>
      <div class="timeline-list">${renderExpList(profile.projects)}</div>
    </section>

    <section class="section-block">
      <h2>${bi('公开课自学与项目图解', 'Open-Course Self-Study & Illustrated Works')}</h2>
      <div class="timeline-card">
        <p style="margin:0 0 1rem;color:var(--ink-secondary);font-size:0.94rem;">
          ${bi(
            '课余自学 <strong>UC Berkeley CS 61A</strong>、<strong>MIT Missing Semester</strong>、<strong>机器学习基础</strong>、<strong>Stanford CS231n</strong> 与 <strong>《强化学习的数学原理》</strong>，结合机器人实践画图记录：',
            'Self-studied <strong>UC Berkeley CS 61A</strong>, <strong>MIT Missing Semester</strong>, <strong>Machine Learning</strong>, <strong>Stanford CS231n</strong>, and <strong>Mathematical Foundations of RL</strong>, illustrated alongside robotics projects:'
          )}
        </p>
        ${renderWorksMosaic('../')}
        <div class="cv-essays-bar">
          <div class="cv-essays-chips" data-lang="zh">${completedNoteChipsZh}</div>
          <div class="cv-essays-chips" data-lang="en">${completedNoteChipsEn}</div>
        </div>
      </div>
    </section>

    <section class="section-block">
      <h2>${bi('学术论文与科研经历', 'Research & Publication')}</h2>
      <div class="timeline-list">${renderExpList(profile.research)}</div>
    </section>

    <section class="section-block">
      <h2>${bi('教学助教经历', 'Teaching Experience')}</h2>
      <div class="timeline-list">${renderExpList(profile.teaching)}</div>
    </section>

    <section class="section-block">
      <h2>${bi('竞赛获奖与荣誉奖学金', 'Honors, Scholarships & Awards')}</h2>
      <div class="prose" data-lang="zh">
        <div class="table-wrap">
          <table>
            <thead><tr><th>奖项与竞赛名称</th><th>级别</th><th>获奖等级</th><th>时间</th></tr></thead>
            <tbody>${honorsRowsZh}</tbody>
          </table>
        </div>
      </div>
      <div class="prose" data-lang="en">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Competition / Scholarship / Honor</th><th>Level</th><th>Award</th><th>Date</th></tr></thead>
            <tbody>${honorsRowsEn}</tbody>
          </table>
        </div>
      </div>
    </section>
  </main>`;

  writePage(
    'cv/index.html',
    layoutShell({
      titleZh: '学术简历 CV',
      titleEn: 'Academic CV',
      activeNav: 'cv',
      rootPrefix: '../',
      bodyHtml: cvHtml
    })
  );

  const OLD_DIST = path.join(ROOT, `.dist-old-${process.pid}-${Date.now()}`);
  try {
    if (fs.existsSync(FINAL_DIST)) {
      fs.renameSync(FINAL_DIST, OLD_DIST);
    }
    fs.renameSync(TMP_DIST, FINAL_DIST);
  } catch (_) {
    fs.rmSync(FINAL_DIST, { recursive: true, force: true, maxRetries: 5, retryDelay: 60 });
    if (fs.existsSync(TMP_DIST)) fs.renameSync(TMP_DIST, FINAL_DIST);
  } finally {
    fs.rmSync(OLD_DIST, { recursive: true, force: true, maxRetries: 5, retryDelay: 60 });
    fs.rmSync(TMP_DIST, { recursive: true, force: true });
  }
  DIST_DIR = FINAL_DIST;

  return {
    disciplinesCount: disciplines.length,
    coursesCount: courses.length
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const stats = buildSite();
  console.log(`Built academic site -> dist/ (${stats.disciplinesCount} essays, ${stats.coursesCount} courses)`);
}
