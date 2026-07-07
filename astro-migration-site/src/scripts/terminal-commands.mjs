export const JOKES = [
  'why do programmers prefer dark mode? because light attracts bugs.',
  "i'd tell you a UDP joke, but you might not get it.",
  'my kid asked why the computer was cold. i said it left its Windows open.',
  "there are 10 kinds of people: those who get binary and those who don't.",
];

const HELP = 'commands: help · whoami · ls · open <post> · blog · tools · gaming · joke · theme · clear';

export function runCommand(raw, ctx = {}) {
  const posts = ctx.posts ?? [];
  const [cmd, ...rest] = raw.trim().split(/\s+/);
  const arg = rest.join(' ').toLowerCase();

  switch ((cmd || '').toLowerCase()) {
    case 'help':
      return { output: [HELP] };
    case 'whoami':
      return { output: ['dad. ships docs & side quests.'] };
    case 'ls':
      return { output: posts.slice(0, 5).map((p) => `${p.slug}.md`) };
    case 'open': {
      if (!arg) return { output: ['usage: open <part-of-post-name>'] };
      const hit = posts.find(
        (p) => p.slug.toLowerCase().includes(arg) || p.title.toLowerCase().includes(arg)
      );
      return hit
        ? { output: [`opening ${hit.slug}.md ...`], navigate: `/blog/${hit.slug}` }
        : { output: [`no post matching '${arg}'. try 'ls'.`] };
    }
    case 'blog':
      return { output: ['opening BLOG.d ...'], navigate: '/blog' };
    case 'tools':
      return { output: ['opening TOOLS.EXE ...'], navigate: '/tools' };
    case 'gaming':
      return { output: ['opening GAMING.SAV ...'], navigate: '/gaming' };
    case 'joke':
      return { output: [JOKES[Math.floor(Math.random() * JOKES.length)]] };
    case 'theme':
      return { output: ['switching shift ...'], theme: true };
    case 'clear':
      return { output: [], clear: true };
    case 'sudo':
      return { output: ['nice try. this household runs on juice boxes, not privileges.'] };
    default:
      return { output: [`'${cmd}' is not recognized. ${HELP}`] };
  }
}
