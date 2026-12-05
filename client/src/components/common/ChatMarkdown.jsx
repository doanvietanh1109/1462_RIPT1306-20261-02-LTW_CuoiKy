import React from "react";
import { isSafeChatLink, parseChatMarkdown } from "../../utils/chatMarkdown";
import { withStableKeys } from "../../utils/stableReactKeys";

const InlineContent = ({ tokens }) => withStableKeys(tokens, (token) => JSON.stringify(token)).map(({ item: token, key }) => {
  if (token.type === "text") return <React.Fragment key={key}>{token.value}</React.Fragment>;
  if (token.type === "code") return <code key={key}>{token.value}</code>;
  if (token.type === "strong") return <strong key={key}><InlineContent tokens={token.children}/></strong>;
  if (token.type === "em") return <em key={key}><InlineContent tokens={token.children}/></em>;
  if (token.type === "del") return <del key={key}><InlineContent tokens={token.children}/></del>;
  if (token.type === "link") {
    if (!isSafeChatLink(token.href)) return <React.Fragment key={key}>{token.label}</React.Fragment>;
    const external = /^https?:/i.test(token.href);
    return <a key={key} href={token.href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{token.label}</a>;
  }
  return null;
});

export const ChatMarkdown = ({ content }) => (
  <div className="chat-markdown">
    {withStableKeys(parseChatMarkdown(content), (block) => JSON.stringify(block)).map(({ item: block, key }) => {
      if (block.type === "p") return <p key={key}><InlineContent tokens={block.children}/></p>;
      if (block.type === "h2") return <h2 key={key}><InlineContent tokens={block.children}/></h2>;
      if (block.type === "h3") return <h3 key={key}><InlineContent tokens={block.children}/></h3>;
      if (block.type === "blockquote") return <blockquote key={key}><InlineContent tokens={block.children}/></blockquote>;
      if (block.type === "ul" || block.type === "ol") {
        const List = block.type;
        return <List key={key}>{withStableKeys(block.items, (item) => JSON.stringify(item)).map(({ item, key: itemKey }) => <li key={itemKey}><InlineContent tokens={item}/></li>)}</List>;
      }
      if (block.type === "codeBlock") return <pre key={key}><code className={block.language ? `language-${block.language}` : undefined}>{block.value}</code></pre>;
      if (block.type === "table") return (
        <div className="chat-table-scroll" key={key} role="region" aria-label="Bảng trong câu trả lời" tabIndex="0">
          <table><thead><tr>{withStableKeys(block.headers, (cell) => JSON.stringify(cell)).map(({ item: cell, key: cellKey }) => <th key={cellKey}><InlineContent tokens={cell}/></th>)}</tr></thead>
            <tbody>{withStableKeys(block.rows, (row) => JSON.stringify(row)).map(({ item: row, key: rowKey }) => <tr key={rowKey}>{withStableKeys(block.headers.map((header, cellIndex) => ({ header, cell: row[cellIndex] || [] })), (cell) => JSON.stringify(cell)).map(({ item: cell, key: cellKey }) => <td key={cellKey}><InlineContent tokens={cell.cell}/></td>)}</tr>)}</tbody>
          </table>
        </div>
      );
      return null;
    })}
  </div>
);
