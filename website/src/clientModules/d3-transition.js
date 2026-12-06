// Mermaid v11 imports `select` from `d3` (which sets `sideEffects: false`),
// causing bundlers to tree-shake `d3-transition`'s prototype patch
// (`selection.prototype.transition`). Importing `d3-transition` directly
// preserves the side effect so Mermaid flowchart hover/mouseout tooltips work.
import 'd3-transition';
