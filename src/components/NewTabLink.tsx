import { Link, type LinkProps } from 'react-router-dom';

/**
 * Internal link that opens in a new tab so the current page keeps its state
 * (reading position, quiz answers, tool inputs, filters, etc.).
 * Use this for reference/related links; keep primary navigation in the same tab.
 */
export function NewTabLink(props: LinkProps) {
  return <Link {...props} target="_blank" rel="noopener noreferrer" />;
}
