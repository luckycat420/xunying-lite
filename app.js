import { examples, profiles } from './demo-data.js';
import { parseJob, rankProfiles } from './search.js';

const get = id => document.getElementById(id);
const make = (tag, className, text) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text != null) element.textContent = text;
  return element;
};
const textarea = get('job');
const feedback = get('draft-hint');
const results = get('results');
const filterButtons = [...get('filters').querySelectorAll('button')];
const flagged = new Set();
const expanded = new Set();
const typeLabels = { required: '必需', preferred: '加分', context: '待复核' };
let filter = 'all';
let criteria = [];
let lastInput = null;
let exampleButtons = [];

function showInputState() {
  get('char-count').textContent = textarea.value.length + ' / ' + textarea.maxLength;
  for (const [index, button] of exampleButtons.entries()) {
    button.setAttribute('aria-pressed', String(textarea.value === examples[index].text));
  }
  feedback.textContent = textarea.value === lastInput
    ? '可试用示例，或粘贴公开 JD'
    : '内容有更新，点击按钮重新检索';
}

function runSearch() {
  if (lastInput !== textarea.value) {
    flagged.clear();
    expanded.clear();
    filter = 'all';
    criteria = parseJob(textarea.value);
    lastInput = textarea.value;
  }
  showInputState();
  renderCriteria();
  renderResults();
}

function renderCriteria() {
  const parent = get('criteria-list');
  parent.replaceChildren();
  if (!criteria.length) {
    parent.append(make('p', 'notice', '没有识别到词典里的技能。试试示例，或在 JD 中写出具体技能。'));
    return;
  }
  for (const term of criteria) {
    const row = make('div', 'criterion');
    const field = make('select');
    field.setAttribute('aria-label', term.skill + ' 分类');
    for (const [value, label] of Object.entries(typeLabels)) {
      const option = make('option', '', label);
      option.value = value;
      field.append(option);
    }
    field.value = term.type;
    field.addEventListener('change', () => {
      term.type = field.value;
      renderResults();
    });
    const snippet = make('small', '', term.snippet);
    snippet.title = 'JD 原文：' + term.snippet;
    row.append(make('strong', '', term.skill), field, snippet);
    parent.append(row);
  }
}

function renderResults() {
  const ranked = rankProfiles(profiles, criteria);
  const available = new Set(ranked.map(profile => profile.id));
  for (const id of flagged) if (!available.has(id)) flagged.delete(id);
  for (const button of filterButtons) button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  get('flagged-count').textContent = String(flagged.size);

  const requiredTotal = criteria.filter(term => term.type === 'required').length;
  const visible = ranked.filter(profile => {
    if (filter === 'required') return requiredTotal > 0 && profile.requiredMissing.length === 0;
    if (filter === 'flagged') return flagged.has(profile.id);
    return true;
  });
  get('result-count').textContent = '显示 ' + visible.length + ' 份 · 共 ' + ranked.length + ' 份匹配';
  results.replaceChildren();
  if (!visible.length) {
    let empty = '模拟档案中没有匹配。可调整技能分类，或试用其他岗位。';
    if (filter === 'flagged') empty = '复核清单为空。可以从“全部”里标记想进一步查看的档案。';
    else if (filter === 'required') empty = requiredTotal ? '没有档案匹配所有必需技能。可查看“全部”中的部分匹配。' : '当前没有必需技能。请在提取结果里设置分类。';
    else if (!criteria.some(term => term.type !== 'context')) empty = '需要至少一个必需或加分技能，才能检索模拟人才池。';
    results.append(make('p', 'notice', empty));
  }
  for (const profile of visible) results.append(renderCard(profile));
}

function renderCard(profile) {
  const card = make('article', 'result-card' + (flagged.has(profile.id) ? ' is-flagged' : ''));
  card.dataset.profile = profile.id;
  const head = make('div', 'result-card-head');
  const avatar = make('span', 'avatar', profile.id.slice(3));
  avatar.setAttribute('aria-hidden', 'true');
  const identity = make('div');
  identity.append(make('h3', '', profile.role), make('p', 'result-id', profile.id + '  /  ' + profile.area));
  const score = make('p', 'score', String(Math.round(profile.score * 100)));
  score.append(make('span', 'score-label', '匹配分 / 100'));
  head.append(avatar, identity, score);
  card.append(head, make('p', 'result-summary', profile.summary));

  const tags = make('div', 'coverage');
  for (const skill of profile.requiredMatched) tags.append(make('span', 'tag', '✓ ' + skill));
  for (const skill of profile.preferredMatched) tags.append(make('span', 'tag bonus', '+ ' + skill));
  for (const skill of profile.requiredMissing) tags.append(make('span', 'tag missing', '待核 ' + skill));
  card.append(tags);

  const actions = make('div', 'card-tools');
  const details = make('div', 'evidence');
  details.id = 'evidence-' + profile.id;
  details.hidden = !expanded.has(profile.id);
  const evidenceButton = make('button', 'evidence-btn');
  evidenceButton.type = 'button';
  evidenceButton.setAttribute('aria-controls', details.id);
  function showEvidenceButton() {
    evidenceButton.setAttribute('aria-expanded', String(!details.hidden));
    evidenceButton.textContent = details.hidden ? '查看匹配证据 ↓' : '收起匹配证据 ↑';
    evidenceButton.setAttribute('aria-label', profile.id + ' ' + evidenceButton.textContent);
  }
  showEvidenceButton();
  evidenceButton.addEventListener('click', () => {
    details.hidden = !details.hidden;
    if (details.hidden) expanded.delete(profile.id);
    else expanded.add(profile.id);
    showEvidenceButton();
  });

  const flagButton = make('button', 'flag-btn');
  flagButton.type = 'button';
  function showFlag() {
    const active = flagged.has(profile.id);
    flagButton.textContent = active ? '✓ 已加入复核' : '加入复核';
    flagButton.setAttribute('aria-label', profile.id + ' ' + (active ? '移出复核清单' : '加入复核'));
    flagButton.setAttribute('aria-pressed', String(active));
    card.classList.toggle('is-flagged', active);
  }
  showFlag();
  flagButton.addEventListener('click', () => {
    if (flagged.has(profile.id)) flagged.delete(profile.id);
    else flagged.add(profile.id);
    if (filter === 'flagged' && !flagged.has(profile.id)) {
      renderResults();
      filterButtons.find(button => button.dataset.filter === 'flagged').focus();
    } else {
      get('flagged-count').textContent = String(flagged.size);
      showFlag();
    }
  });
  actions.append(evidenceButton, flagButton);
  card.append(actions);

  const matches = new Set(profile.requiredMatched.concat(profile.preferredMatched));
  for (const item of profile.evidence) {
    const seen = item.skills.filter(skill => matches.has(skill));
    if (!seen.length) continue;
    const article = make('article');
    article.append(make('h4', '', item.title + '（模拟）'), make('p', '', item.excerpt),
      make('p', 'evidence-tags', '支持匹配 · ' + seen.join('、')));
    details.append(article);
  }
  if (profile.requiredMissing.length) {
    details.append(make('p', 'review-note', '待复核 · 模拟档案中未找到 ' + profile.requiredMissing.join('、') + ' 的证据。'));
  }
  card.append(details);
  return card;
}

exampleButtons = examples.map(example => {
  const button = make('button', '', example.label);
  button.type = 'button';
  button.addEventListener('click', () => {
    textarea.value = example.text;
    runSearch();
  });
  get('examples').append(button);
  return button;
});
get('job-form').addEventListener('submit', event => {
  event.preventDefault();
  runSearch();
});
textarea.addEventListener('input', showInputState);
for (const button of filterButtons) button.addEventListener('click', () => {
  filter = button.dataset.filter;
  renderResults();
});
get('pool-count').textContent = String(profiles.length);
textarea.value = examples[0].text;
runSearch();
