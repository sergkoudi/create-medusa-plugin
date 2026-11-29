import { writeFileSync } from "fs"
import { ReadmeOptions } from "../../types.js"
import { CATEGORIES, QUALITY_SCORE_URL } from "./category.js"

export function createReadme({
  basePath,
  repo,
  plugin,
  category
}: ReadmeOptions) {
  const keyword = CATEGORIES.find((item) => item.id === category)?.keyword
  writeFileSync(`${basePath}/README.md`,
    `# ${repo}\n\n` +
    `This is a monorepo for the \`${plugin.fullName}\` Medusa plugin.\n\n` +
    `## Plugin Catalog\n\n` +
    `The plugin's \`package.json\` carries the \`medusa-v2\`, \`medusa-plugin-integration\` and \`${keyword}\` keywords. ` +
    `The [Gorgo plugin catalog](https://gorgojs.com/medusa/plugins) looks for Medusa plugins on npm by these keywords ` +
    `and files the plugin under its category.\n\n` +
    `The catalog checks every plugin for security, compatibility with the latest Medusa release, ` +
    `maintenance and documentation. [Quality Score](${QUALITY_SCORE_URL}) lists what each check needs.\n`
  )
}
