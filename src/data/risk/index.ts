import { command } from './command';
import { cookieFlags } from './cookie-flags';
import { cors } from './cors';
import { csp } from './csp';
import { csrf } from './csrf';
import { errorLeak } from './error-leak';
import { hsts } from './hsts';
import { idor } from './idor';
import { openRedirect } from './open-redirect';
import { sessionFixation } from './session-fixation';
import { sqlInjection } from './sql-injection';
import type { RiskTopic } from './shared';
import { traversal } from './traversal';

export const RISK_TOPICS: RiskTopic[] = [
  cookieFlags,
  csrf,
  cors,
  hsts,
  csp,
  idor,
  sqlInjection,
  traversal,
  command,
  errorLeak,
  sessionFixation,
  openRedirect,
];

export type { RiskTopic, RiskTopicId } from './shared';
