'use strict';

// Auto tests for the /projects/{slug} detail pages (issue #77):
// - the five remaining project pages exist with the required sections
// - the Ecliptica detail page was merged into the original /ecliptica.html
//   hub (EndrII review of PR #87): the duplicate page is gone, the hub
//   keeps its original content plus the unique GitHub block of the detail
//   page (EclipticaPage repository note, cached API values)
// - GitHub API integration block with build-time cache values
//   (data/projects-github.json + scripts/fetch-projects-github.js)
// - YourTimeDelivery: no invented repository, explicit "no public
//   repository" messaging
// - every data-lang key used on the pages exists in all five languages
// - sitemap.xml lists the new pages
// Run with: node --test tests/*.test.js

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const PROJECTS_DIR = path.join(ROOT, 'projects');
const LANGS = ['en', 'ru', 'me', 'de', 'es'];

// The Ecliptica page was merged into the original /ecliptica.html hub
// (EndrII review of PR #87), so the remaining /projects/{slug} detail pages:
const SLUGS = ['cqtdeployer', 'cheatcard', 'yourtimedelivery', 'qtssecret', 'heart', 'mrspawner'];
// Open-source projects with a public QuasarApp repository. YourTimeDelivery
// is a commercial product without a public repository (do not invent one).
// mrspawner: does not have a public GitHub repository (not included in
// the cache).
const OPEN_SOURCE_SLUGS = ['cqtdeployer', 'cheatcard', 'qtssecret', 'heart'];

function pageHtml(slug) {
    const file = path.join(PROJECTS_DIR, slug, 'index.html');
    assert.ok(fs.existsSync(file), `projects/${slug}/index.html is missing`);
    return fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
}

/** The merged Ecliptica hub page (the original page that kept the
 *  duplicate detail page's GitHub block, EndrII review of PR #87). */
function hubHtml() {
    const file = path.join(ROOT, 'ecliptica.html');
    assert.ok(fs.existsSync(file), 'ecliptica.html is missing');
    return fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
}

/** Load js/i18n.js inside a VM sandbox (same pattern as tests/i18n.test.js). */
function loadTranslations() {
    const code = fs.readFileSync(path.join(ROOT, 'js', 'i18n.js'), 'utf8');
    const sandbox = {
        console,
        navigator: { languages: [], language: '' },
        localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
        document: {
            addEventListener: () => {},
            querySelector: () => null,
            querySelectorAll: () => [],
            documentElement: { setAttribute: () => {}, getAttribute: () => null },
        },
    };
    sandbox.window = sandbox;
    vm.createContext(sandbox);
    vm.runInContext(code, sandbox, { filename: 'js/i18n.js' });
    return vm.runInContext('translations', sandbox, { filename: 'js/i18n.js' });
}

function resolvePath(tree, dotPath) {
    let value = tree;
    for (const part of dotPath.split('.')) {
        if (value === null || typeof value !== 'object') return undefined;
        value = value[part];
    }
    return value;
}

test('the five remaining project detail pages exist and the Ecliptica duplicate is merged away', () => {
    for (const slug of SLUGS) pageHtml(slug);
    assert.ok(
        !fs.existsSync(path.join(PROJECTS_DIR, 'ecliptica', 'index.html')),
        'projects/ecliptica/index.html must be gone (merged into the original /ecliptica.html hub, EndrII review of PR #87)'
    );
});

test('qt-secret redirects to the canonical qtssecret page', () => {
    const file = path.join(PROJECTS_DIR, 'qt-secret', 'index.html');
    assert.ok(fs.existsSync(file), 'projects/qt-secret/index.html is missing');
    const html = fs.readFileSync(file, 'utf8');
    assert.match(html, /url=\/projects\/qtssecret/, 'meta refresh must target /projects/qtssecret');
    assert.match(html, /rel="canonical" href="https:\/\/quasarapp\.me\/projects\/qtssecret\/"/, 'canonical URL must point at the qtssecret page');
    assert.match(html, /noindex/, 'redirect stub must not be indexed');
});

test('every project page has the required sections, badges and a language switcher', () => {
    for (const slug of SLUGS) {
        const html = pageHtml(slug);
        for (const id of ['problem', 'value', 'features', 'stack', 'media']) {
            assert.match(html, new RegExp(`<section[^>]+id="${id}"`), `${slug}: missing #${id} section`);
        }
        assert.match(html, /<h1>/, `${slug}: missing <h1>`);
        assert.match(html, /badge-category/, `${slug}: missing category badge`);
        assert.match(html, /os-badges/, `${slug}: missing OS badges`);
        assert.match(html, /stack-tags/, `${slug}: missing technology stack tags`);
        assert.match(html, /id="lang-select"/, `${slug}: missing language switcher`);
        assert.match(html, /<footer/, `${slug}: missing footer`);
    }
});

test('open-source projects show a GitHub block with cached API values', () => {
    for (const slug of OPEN_SOURCE_SLUGS) {
        const html = pageHtml(slug);
        for (const marker of ['stars', 'release', 'updated-date', 'archived-note']) {
            assert.match(html, new RegExp(`data-project-github="${marker}"`), `${slug}: missing data-project-github="${marker}" marker`);
        }
        assert.match(html, /github\.com\/QuasarApp\//, `${slug}: missing repository URL`);
    }
});

test('YourTimeDelivery has no GitHub repository link or block', () => {
    const html = pageHtml('yourtimedelivery');
    assert.match(html, /projectsDetail\.noGithubTitle/, 'missing the "no public repository" heading');
    assert.match(html, /projectsDetail\.yourtimedelivery\.noRepo/, 'missing the no-repository contact copy');
    assert.doesNotMatch(html, /data-project-github=/, 'must not render a GitHub API block');
    assert.doesNotMatch(html, /github\.com\/QuasarApp\/YourTimeDelivery/i, 'must not reference an invented repository');
});

test('the merged /ecliptica.html hub keeps its original content plus the unique GitHub block of the detail page', () => {
    const html = hubHtml();
    // The original hub sections (issue #79) stay untouched:
    for (const id of ['ecliptica-header', 'ecliptica-hero', 'ecliptica-mechanics', 'ecliptica-roadmap', 'ecliptica-requirements', 'ecliptica-community', 'ecliptica-gallery']) {
        assert.match(html, new RegExp(`<section[^>]+id="${id}"`), `hub is missing the original #${id} section`);
    }
    // The Steam store + wishlist actions already live on the original hub:
    assert.match(html, /store\.steampowered\.com\/app\/3723390\//, 'missing the Steam store link');
    assert.match(html, /wishlist\/add\/item\?appid=3723390/, 'missing the Steam wishlist link');
    // The unique GitHub block of the merged detail page (issue #77):
    for (const marker of ['stars', 'release', 'updated-date', 'archived-note']) {
        assert.match(html, new RegExp(`data-project-github="${marker}"`), `missing data-project-github="${marker}" marker`);
    }
    assert.match(html, /github\.com\/QuasarApp\/EclipticaPage/, 'missing the EclipticaPage repository link');
    assert.match(html, /projectsDetail\.ecliptica\.githubNote/, 'missing the note that EclipticaPage is the web page, not the game code');
    assert.match(html, /src="js\/projects-data\.js"/, 'the hub must load js/projects-data.js for the GitHub block');
    // The duplicate detail-page copy must not be duplicated into the hub
    // (the content is used from the original page, EndrII review of PR #87):
    assert.doesNotMatch(html, /project-hero/, 'the hub must not copy the detail page project-hero markup');
    assert.doesNotMatch(html, /data-lang="projectsDetail\.ecliptica\.problem"/, 'the hub must not duplicate the detail page problem copy');
    assert.doesNotMatch(html, /data-lang="projectsDetail\.ecliptica\.value"/, 'the hub must not duplicate the detail page value copy');
});

test('project pages load i18n -> main -> projects-data in order', () => {
    for (const slug of SLUGS) {
        const html = pageHtml(slug);
        const files = ['../../js/i18n.js', '../../js/main.js', '../../js/projects-data.js'];
        const offsets = files.map((file) => html.indexOf(`src="${file}"`));
        assert.ok(offsets.every((i) => i !== -1), `${slug}: missing script references`);
        for (let i = 1; i < offsets.length; i++) {
            assert.ok(offsets[i - 1] < offsets[i], `${slug}: wrong script load order`);
        }
    }
});

test('every data-lang key used on the project pages exists in all languages', () => {
    const translations = loadTranslations();
    let keys = 0;
    for (const slug of SLUGS) {
        for (const key of new Set([...pageHtml(slug).matchAll(/data-lang="([^"]+)"/g)].map((m) => m[1]))) {
            keys += 1;
            for (const lang of LANGS) {
                const value = resolvePath(translations[lang], key);
                assert.equal(typeof value, 'string', `${slug}: data-lang '${key}' does not resolve to a string in '${lang}'`);
                assert.notEqual(value.trim(), '', `${slug}: data-lang '${key}' is empty in '${lang}'`);
            }
        }
    }
    assert.ok(keys >= 25, `expected at least 25 distinct data-lang keys across the pages, found ${keys}`);
});

test('data/projects-github.json is a valid build-time cache for the repositories', () => {
    const file = path.join(ROOT, 'data', 'projects-github.json');
    assert.ok(fs.existsSync(file), 'data/projects-github.json is missing (run scripts/fetch-projects-github.js)');
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(data.org, 'QuasarApp', 'cache must target the QuasarApp org');
    assert.ok(!Number.isNaN(Date.parse(data.fetchedAt)), 'fetchedAt is not a valid date');
    // The merged /ecliptica.html hub renders the EclipticaPage block from
    // the same cache (EndrII review of PR #87):
    const ecliptica = data.projects ? data.projects.ecliptica : null;
    assert.ok(ecliptica, 'cache has no entry for the ecliptica hub');
    assert.match(ecliptica.repoUrl, /^https:\/\/github\.com\/QuasarApp\//, 'ecliptica repoUrl is not a QuasarApp repository');
    assert.match(ecliptica.repoUrl, /EclipticaPage/, 'the ecliptica entry must reference the EclipticaPage repository');
    for (const slug of OPEN_SOURCE_SLUGS) {
        const entry = data.projects ? data.projects[slug] : null;
        assert.ok(entry, `cache has no entry for '${slug}'`);
        assert.match(entry.repoUrl, /^https:\/\/github\.com\/QuasarApp\//, `'${slug}' repoUrl is not a QuasarApp repository`);
        assert.ok(Number.isInteger(entry.stars) && entry.stars >= 0, `'${slug}' stars must be a non-negative integer`);
        assert.equal(typeof entry.archived, 'boolean', `'${slug}' archived must be a boolean`);
        assert.ok(
            entry.latestRelease === null || typeof entry.latestRelease === 'string',
            `'${slug}' latestRelease must be a tag string or null`
        );
    }
    assert.equal(
        data.projects ? data.projects.yourtimedelivery : undefined,
        undefined,
        'YourTimeDelivery has no public repository and must not appear in the cache'
    );
    assert.equal(
        data.projects ? data.projects.mrspawner : undefined,
        undefined,
        'mrspawner has no public repository and must not appear in the cache'
    );
});

test('the build-time projects fetcher exists and writes the cache', () => {
    const script = path.join(ROOT, 'scripts', 'fetch-projects-github.js');
    assert.ok(fs.existsSync(script), 'scripts/fetch-projects-github.js is missing');
    const source = fs.readFileSync(script, 'utf8');
    assert.match(source, /api\.github\.com/, 'fetcher must query the GitHub API');
    assert.match(source, /data[\\/]projects-github\.json/, 'fetcher must write the cache JSON');
});

test('sitemap.xml lists the detail pages and the merged /ecliptica.html hub', () => {
    const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
    for (const slug of SLUGS) {
        assert.match(sitemap, new RegExp(`https://quasarapp\\.me/projects/${slug}/`), `sitemap missing /projects/${slug}/`);
    }
    assert.match(sitemap, /https:\/\/quasarapp\.me\/ecliptica\.html/, 'sitemap missing the merged /ecliptica.html hub');
    assert.doesNotMatch(
        sitemap,
        /https:\/\/quasarapp\.me\/projects\/ecliptica\//,
        'sitemap must not list the removed /projects/ecliptica/ duplicate (merged into the hub, EndrII review of PR #87)'
    );
});