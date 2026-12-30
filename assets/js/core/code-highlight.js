// VSCode-style syntax highlighting shared by the Lab code panel and
// the Learn snippets (token classes styled per theme in CSS).
// VSCode-style syntax colors (token classes styled per theme in CSS).
const CODE_KEYWORDS = {
  py: ['def','return','if','elif','else','for','while','in','not','and','or','None','True','False','len','range','class','import','from','break','continue','pass','is'],
  js: ['function','return','if','else','for','while','const','let','var','new','null','undefined','true','false','break','continue','of','in','class','this'],
  java: ['public','private','static','void','int','long','double','boolean','class','new','return','if','else','for','while','null','true','false','break','continue','this','final'],
  cpp: ['int','long','double','bool','void','auto','class','struct','return','if','else','for','while','nullptr','true','false','break','continue','const','using','namespace','std','include','vector','queue','stack','priority_queue','pair','size_t'],
};
const CODE_CONTROL = new Set(['if','elif','else','for','while','return','break','continue','in','of']);
export function highlightCode(line, lang) {
  const esc = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const kw = new Set(CODE_KEYWORDS[lang] || []);
  const re = /(#[^\n]*|\/\/[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g;
  let out = '', last = 0, m;
  while ((m = re.exec(line))) {
    out += esc(line.slice(last, m.index));
    const [tok, comment, str, num, word] = m;
    if (comment && (lang === 'py' ? tok.startsWith('#') : tok.startsWith('//'))) out += `<span class="tok-com">${esc(tok)}</span>`;
    else if (comment && lang === 'cpp' && tok.startsWith('#')) out += `<span class="tok-ctl">${esc(tok.split(' ')[0])}</span>${esc(tok.slice(tok.split(' ')[0].length))}`;
    else if (comment) out += esc(tok);
    else if (str) out += `<span class="tok-str">${esc(tok)}</span>`;
    else if (num) out += `<span class="tok-num">${esc(tok)}</span>`;
    else if (word) {
      const next = line.slice(re.lastIndex).match(/^\s*(\()?/);
      const prev = line.slice(0, m.index).trimEnd().slice(-1);
      if (kw.has(word)) out += `<span class="${CODE_CONTROL.has(word) ? 'tok-ctl' : 'tok-kw'}">${word}</span>`;
      else if (next && next[1]) out += `<span class="tok-fn">${word}</span>`;
      else if (/^[A-Z]/.test(word)) out += `<span class="tok-type">${word}</span>`;
      else if (prev === '.') out += `<span class="tok-prop">${word}</span>`;
      else out += `<span class="tok-var">${word}</span>`;
    }
    last = re.lastIndex;
  }
  return out + esc(line.slice(last));
}
