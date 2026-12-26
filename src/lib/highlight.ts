/** A small tokenizer for the languages used on this site. Good enough for docs, about 1 KB. */
export type Token = { text: string; cls?: string };

const KEYWORDS =
  /^(?:import|export|from|const|let|var|function|return|if|else|for|of|in|while|do|try|catch|finally|throw|new|class|extends|implements|interface|type|declare|module|namespace|async|await|typeof|instanceof|as|satisfies|static|readonly|this|void|null|undefined|true|false|default|break|continue|switch|case|keyof|unknown|string|number|boolean|never|any|yield|require)$/;

const TS = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\\n])*'?|"(?:\\.|[^"\\\n])*"?|`(?:\\.|[^`\\])*`?)|(\b\d[\d_]*(?:\.\d+)?n?\b)|([A-Za-z_$][\w$]*)|([^\sA-Za-z_$\d'"`]+?)/g;
const BASH = /(#[^\n]*)|('[^']*'|"[^"]*")|(^\s*[\w-]+)|(\s-{1,2}[\w-]+)/gm;
const PHP = /(\/\/[^\n]*|#[^\n]*)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")|(\b\d[\d.]*\b)|(\$?[A-Za-z_]\w*)|([^\s\w$'"]+?)/g;

function scan(code: string, re: RegExp, classify: (m: RegExpExecArray) => string | undefined): Token[] {
  const out: Token[] = [];
  const push = (text: string, cls?: string) => {
    const last = out.at(-1);
    if (last && last.cls === cls) last.text += text;
    else out.push({ text, cls });
  };
  let at = 0;
  re.lastIndex = 0;
  for (let m = re.exec(code); m; m = re.exec(code)) {
    if (m.index > at) push(code.slice(at, m.index));
    push(m[0], classify(m));
    at = m.index + m[0].length;
  }
  if (at < code.length) push(code.slice(at));
  return out;
}

export function highlight(code: string, lang: string): Token[] {
  if (lang === 'sh' || lang === 'bash') {
    return scan(code, BASH, (m) => (m[1] ? 't-com' : m[2] ? 't-str' : m[3] ? 't-fn' : 't-num'));
  }
  if (lang === 'text') return [{ text: code }];
  const php = lang === 'php';
  return scan(code, php ? PHP : TS, (m) => {
    if (m[1]) return 't-com';
    if (m[2]) return 't-str';
    if (m[3]) return 't-num';
    if (!m[4]) return 't-pun';
    const after = code.slice(m.index + m[0].length);
    if (KEYWORDS.test(m[4]) && code[m.index - 1] !== '.') return 't-key';
    if (/^\s*\(/.test(after)) return 't-fn';
    if (/^[A-Z]/.test(m[4])) return 't-type';
    return undefined;
  });
}
