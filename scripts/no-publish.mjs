// Hosted publishing is intentionally disabled: the kit is deployed by linking locally.
console.error(
  [
    '',
    'Publishing to a hosted registry is disabled for @proxtractor/uikit.',
    'Deploy locally instead:',
    '  npm run link:local   (npm link every package)',
    '  npm run pack:local   (versioned tarballs in .artifacts/)',
    '',
  ].join('\n'),
)
process.exit(1)
