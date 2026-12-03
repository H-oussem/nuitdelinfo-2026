// The reuse API of the rules module (see the spec, "Reuse API of the rules
// module"). It stays in apps/api because features/ is not shipped in the image;
// features/verificateur/README.md points here.
export { countIndependentSources, extract } from './extract.js';
export type { Features, SentenceInfo } from './extract.js';
export { DEMOS, getDemo } from './demos.js';
export { detectMode, evaluate, levelFor, statusFor, RULES, THRESHOLDS } from './rules.js';
export type { ModeDetection } from './rules.js';
export { explainTemplate, renderMethodText, renderVerdictText } from './explain.js';
export { getMethodInfo } from './method.js';
export { buildAnalysis, registerVerificateurRoutes } from './routes.js';
