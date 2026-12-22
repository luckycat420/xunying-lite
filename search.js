// Extend this explicit skill dictionary to cover a new domain.
export const vocabulary = [
  ['Python', 'Python'], ['RAG', 'RAG', '检索增强生成'], ['FastAPI', 'FastAPI'],
  ['检索评估', '检索评估', '检索效果评测', 'retrieval evaluation'],
  ['Docker', 'Docker', 'Docker Compose', '容器化'], ['TypeScript', 'TypeScript', 'TS'],
  ['React', 'React', 'React.js', 'ReactJS'], ['Playwright', 'Playwright'],
  ['无障碍', '无障碍', 'a11y', 'accessibility'], ['SQL', 'SQL'], ['Airflow', 'Airflow'],
  ['数据质量', '数据质量', '数据校验', 'data quality'],
  ['Go', 'Golang', 'Go'], ['Vue', 'Vue', 'Vue.js', 'VueJS'], ['Kubernetes', 'Kubernetes', 'K8s'],
  ['Spark', 'Spark', 'PySpark'], ['PyTorch', 'PyTorch'], ['Java', 'Java'],
];

const escapeRegex = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const matchers = vocabulary.map(([skill, ...aliases]) => ({
  skill,
  patterns: aliases.map(alias => {
    const escaped = escapeRegex(alias);
    return /^[\x00-\x7F]+$/.test(alias)
      ? new RegExp('(?:^|[^a-z0-9_-])' + escaped + '(?=$|[^a-z0-9_-])', 'i')
      : new RegExp(escaped, 'i');
  }),
}));

const sectionHead = /^\s*(?:[-•*]\s*|\d+[.)、]\s*)?(?:【|\[|\*\*)?\s*(必需技能|必备技能|任职要求|岗位要求|必备|必需|必须|加分项|优先条件|加分|岗位职责|工作职责|职责|Requirements|Required|Must[- ]have|Nice[- ]to[- ]have|Preferred|Responsibilities)\s*(?:】|\]|\*\*|[:：]|(?=\s*$))\s*[:：]?\s*/i;
const preferredFirst = /^(?:加分|优先|nice|preferred)/i;
const unclassifiedFirst = /^(?:岗位职责|工作职责|职责|responsibilities)/i;
const preferredPhrase = /(?:优先|加分|preferred|nice[- ]to[- ]have|optional)/i;
const requiredPhrase = /(?:必须|必需|必备|\brequired\b|\bmust\b)/i;
const negative = /(?:无需|不要求|不是必需|非必需|not required|no need)/i;
const strength = { required: 2, preferred: 1, context: 0 };

export function parseJob(text) {
  const result = new Map();
  let active = 'context';
  for (const line of text.normalize('NFKC').split(/\r?\n/)) {
    const header = line.match(sectionHead);
    if (header) active = preferredFirst.test(header[1]) ? 'preferred' : unclassifiedFirst.test(header[1]) ? 'context' : 'required';
    const body = line.slice(header?.[0].length ?? 0);
    // Preserve comma-separated skill lists, while separating obvious new clauses.
    for (const clause of body.split(/[。；;！!?！？]|[,，]\s*(?=(?:但|另需|另外|无需|不要求|but\b|optional\b))/i)) {
      if (!clause.trim()) continue;
      const type = negative.test(clause) ? 'context'
        : requiredPhrase.test(clause) ? 'required'
        : preferredPhrase.test(clause) ? 'preferred' : active;
      for (const { skill, patterns } of matchers) {
        const snippet = clause.trim();
        if (!patterns.some(p => p.test(snippet))) continue;
        if (!result.has(skill) || strength[type] > strength[result.get(skill).type]) {
          result.set(skill, { skill, type, snippet });
        }
      }
    }
  }
  return [...result.values()];
}

// Weight required and bonus coverage separately. Unclassified terms never affect ranking.
export function rankProfiles(profiles, criteria) {
  const required = criteria.filter(term => term.type === 'required').map(term => term.skill);
  const preferred = criteria.filter(term => term.type === 'preferred').map(term => term.skill);
  const requiredWeight = required.length ? (preferred.length ? 0.8 : 1) : 0;
  const preferredWeight = preferred.length ? (required.length ? 0.2 : 1) : 0;
  const ratio = (matched, total) => total ? matched / total : 0;
  return profiles.map(profile => {
    const skillSet = new Set(profile.evidence.flatMap(item => item.skills));
    const requiredMatched = required.filter(term => skillSet.has(term));
    const preferredMatched = preferred.filter(term => skillSet.has(term));
    const requiredMissing = required.filter(term => !skillSet.has(term));
    return {
      ...profile, requiredMatched, preferredMatched, requiredMissing,
      score: requiredWeight * ratio(requiredMatched.length, required.length)
        + preferredWeight * ratio(preferredMatched.length, preferred.length),
    };
  }).filter(profile => profile.score > 0).sort((a, b) => (
    b.score - a.score || b.requiredMatched.length - a.requiredMatched.length
    || a.id.localeCompare(b.id, 'en')
  ));
}
