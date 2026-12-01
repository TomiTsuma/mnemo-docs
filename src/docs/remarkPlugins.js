// remark plugins for the docs renderer.
import { visit } from 'unist-util-visit';
import { createHeadingIds } from './headings.js';

function nodeText(node) {
  if (node.type === 'text' || node.type === 'inlineCode') return node.value;
  return (node.children ?? []).map(nodeText).join('');
}

/**
 * Gives every h1 to h4 its anchor id, computed exactly as scripts/build-docs.mjs does (so links the build
 * validated resolve in the browser): the explicit `{#id}` suffix when there is one, otherwise a GitHub-style slug.
 * The suffix is removed from the rendered text.
 */
export function remarkHeadingIds() {
  return (tree) => {
    const ids = createHeadingIds();
    visit(tree, 'heading', (node) => {
      if (node.depth > 4) return;
      const last = node.children[node.children.length - 1];
      let raw = nodeText(node);
      if (last?.type === 'text') {
        const match = last.value.match(/\s*\{#([A-Za-z0-9_-]+)\}\s*$/);
        if (match) {
          raw = `${nodeText({ children: node.children.slice(0, -1) })}${last.value.slice(0, match.index)} {#${match[1]}}`;
          last.value = last.value.slice(0, match.index);
        }
      }
      node.data = { ...(node.data ?? {}), hProperties: { id: ids.next(raw) } };
    });
  };
}

const ADMONITIONS = new Set(['note', 'tip', 'info', 'warning', 'danger', 'caution']);

/** `:::note[Optional title]` ... `:::` becomes <div class="admonition" data-type data-title>. */
export function remarkAdmonitions() {
  return (tree) => {
    visit(tree, 'containerDirective', (node) => {
      if (!ADMONITIONS.has(node.name)) return;
      let title = '';
      const first = node.children[0];
      if (first?.type === 'paragraph' && first.data?.directiveLabel) {
        title = nodeText(first);
        node.children.shift();
      }
      node.data = {
        ...(node.data ?? {}),
        hName: 'div',
        hProperties: { className: ['admonition'], 'data-type': node.name, 'data-title': title },
      };
    });
  };
}
