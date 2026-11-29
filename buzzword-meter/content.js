const buzzwords = [
  "communication",
  "creative",
  "dynamic",
  "fast-paced",
  "innovative",
  "leadership",
  "passionate",
  "self-starter",
  "teamwork",
  " результаты"
];

const counts = Object.fromEntries(buzzwords.map((word) => [word, 0]));
const escapedWords = buzzwords.map((word) =>
  word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
);
const buzzwordPattern = new RegExp(`\\b(${escapedWords.join("|")})\\b`, "gi");
const excludedTags = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "TEXTAREA",
  "INPUT",
  "SELECT",
  "OPTION"
]);

function highlightTextNode(textNode) {
  const text = textNode.nodeValue;
  buzzwordPattern.lastIndex = 0;

  if (!buzzwordPattern.test(text)) return;
  buzzwordPattern.lastIndex = 0;

  const fragment = document.createDocumentFragment();
  let lastIndex = 0;

  for (const match of text.matchAll(buzzwordPattern)) {
    const matchedWord = match[0];
    const start = match.index;
    const end = start + matchedWord.length;
    const key = matchedWord.toLowerCase();

    fragment.append(document.createTextNode(text.slice(lastIndex, start)));

    const mark = document.createElement("mark");
    mark.textContent = matchedWord;
    mark.style.backgroundColor = "#ffeb3b";
    mark.style.color = "#111";
    fragment.append(mark);

    counts[key] += 1;
    lastIndex = end;
  }

  fragment.append(document.createTextNode(text.slice(lastIndex)));
  textNode.replaceWith(fragment);
}

function createBanner() {
  const banner = document.createElement("aside");
  banner.id = "lever-buzzword-meter";
  banner.setAttribute("aria-label", "Buzzword counts for this job posting");
  Object.assign(banner.style, {
    position: "fixed",
    top: "12px",
    right: "12px",
    zIndex: "2147483647",
    maxWidth: "280px",
    maxHeight: "45vh",
    overflowY: "auto",
    padding: "12px 16px",
    border: "1px solid #c8a900",
    borderRadius: "6px",
    background: "#fff8c5",
    color: "#222",
    boxShadow: "0 2px 10px rgba(0, 0, 0, 0.18)",
    font: "13px/1.45 Arial, sans-serif"
  });

  const heading = document.createElement("strong");
  heading.textContent = "Buzzwords: 0";
  banner.append(heading);

  const list = document.createElement("div");
  list.style.marginTop = "6px";
  banner.append(list);
  document.body.append(banner);

  return { banner, heading, list };
}

function updateBanner(heading, list) {
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  heading.textContent = `Buzzwords: ${total}`;
  list.replaceChildren();

  for (const word of buzzwords) {
    const row = document.createElement("div");
    row.textContent = `${word}: ${counts[word]}`;
    list.append(row);
  }
}

function scanPage() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent || parent.closest("#lever-buzzword-meter")) {
        return NodeFilter.FILTER_REJECT;
      }
      if (excludedTags.has(parent.tagName) || parent.isContentEditable) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    }
  });

  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);
  for (const textNode of textNodes) highlightTextNode(textNode);
}

const { heading, list } = createBanner();
scanPage();
updateBanner(heading, list);
