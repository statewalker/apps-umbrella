// Minimal apps-umbrella: the parent builds the chat + wiki apps, not the internal
// test suites of dependency packages. Strip test-only devDeps that point at packages
// outside the public checkout set (private / unpublished), so a public HTTPS clone installs.
const STRIP = new Set([
  "@statewalker/fsm-validator", // private repo, not on npm; only used by ai-agent.core's fsm tests
]);
function readPackage(pkg) {
  if (pkg.devDependencies) {
    for (const name of STRIP) delete pkg.devDependencies[name];
  }
  return pkg;
}
module.exports = { hooks: { readPackage } };
