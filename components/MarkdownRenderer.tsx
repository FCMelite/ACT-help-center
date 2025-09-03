import React from 'react';

// This component now renders an HTML string directly, with optional search term highlighting.
// The name is kept as MarkdownRenderer for simplicity to avoid refactoring all imports.
const MarkdownRenderer: React.FC<{ content: string; highlight?: string }> = ({ content, highlight }) => {
  
  const getHighlightedHTML = (html: string) => {
    if (!highlight || !highlight.trim()) {
        return html;
    }
    
    // This is a simplified approach. A more robust solution would parse the HTML
    // and only replace text within text nodes, but this is sufficient for this app's context.
    const escapedHighlight = highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedHighlight})`, 'gi');
    
    // Avoid highlighting inside HTML tags
    const parts = html.split(/(<[^>]*>)/g);
    const highlightedParts = parts.map(part => {
        if (part.startsWith('<') && part.endsWith('>')) {
            return part; // It's a tag, leave it alone
        }
        return part.replace(regex, '<mark class="bg-cyan-500/30 text-cyan-300 rounded-sm px-1 font-semibold">$1</mark>');
    });

    return highlightedParts.join('');
  };

  return <div dangerouslySetInnerHTML={{ __html: getHighlightedHTML(content) }} />;
};

export default MarkdownRenderer;