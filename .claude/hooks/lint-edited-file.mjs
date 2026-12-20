// PostToolUse hook (Edit|Write): runs `eslint --fix` on the edited file.
// Problems that eslint cannot fix are sent back to Claude (exit code 2).
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import path from 'node:path'

const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd()
const input = JSON.parse(readFileSync(0, 'utf8') || '{}')
const file = input.tool_input?.file_path || input.tool_response?.filePath

if (!file || !/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(file)) process.exit(0)

// Lint only files inside this project (never ../paulocesar.github.io).
const rel = path.relative(projectDir, path.resolve(file))
if (rel.startsWith('..') || path.isAbsolute(rel)) process.exit(0)

const eslint = path.join(projectDir, 'node_modules', '.bin', 'eslint')
const result = spawnSync(eslint, ['--fix', '--no-warn-ignored', rel], {
  cwd: projectDir,
  encoding: 'utf8',
})

if (result.error) {
  console.error(`lint hook: could not run eslint: ${result.error.message}`)
  process.exit(1)
}
if (result.status !== 0) {
  console.error(`eslint found problems in ${rel}:\n${result.stdout}${result.stderr}`)
  process.exit(2)
}
