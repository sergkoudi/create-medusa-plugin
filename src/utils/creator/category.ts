import fs from "fs"
import path from "path"
import inquirer from "inquirer"
import logMessage from "../log-message.js"
import { Plugin } from "../../types.js"

// The categories of the Gorgo plugin catalog (gorgojs.com/medusa/plugins) and the npm
// keyword that puts a package into each. The catalog finds plugins on npm by `medusa-v2`
// plus one of these keywords, and Medusa's integrations directory asks for
// `medusa-plugin-integration` as well.
export const CATEGORIES: { id: string; name: string; keyword: string }[] = [
  { id: "payment", name: "Payments", keyword: "medusa-plugin-payment" },
  { id: "shipping", name: "Shipping", keyword: "medusa-plugin-shipping" },
  { id: "notification", name: "Notifications", keyword: "medusa-plugin-notification" },
  { id: "cms", name: "CMS", keyword: "medusa-plugin-cms" },
  { id: "search", name: "Search", keyword: "medusa-plugin-search" },
  { id: "analytics", name: "Analytics", keyword: "medusa-plugin-analytics" },
  { id: "auth", name: "Auth", keyword: "medusa-plugin-auth" },
  { id: "erp", name: "ERP", keyword: "medusa-plugin-erp" },
  { id: "crm", name: "CRM", keyword: "medusa-plugin-crm" },
  { id: "catalog", name: "Catalog", keyword: "medusa-plugin-catalog" },
  { id: "marketplace", name: "Marketplaces", keyword: "medusa-plugin-marketplace" },
  { id: "tax", name: "Tax", keyword: "medusa-plugin-tax" },
  { id: "subscriptions", name: "Subscriptions", keyword: "medusa-plugin-subscriptions" },
  { id: "reviews", name: "Reviews", keyword: "medusa-plugin-reviews" },
  { id: "file", name: "Files", keyword: "medusa-plugin-file" },
  { id: "admin", name: "Admin", keyword: "medusa-plugin-admin" },
  { id: "other", name: "Other", keyword: "medusa-plugin-other" },
]

const OTHER = "medusa-plugin-other"
const BASE_KEYWORDS = ["medusa-v2", "medusa-plugin-integration"]

export const QUALITY_SCORE_URL =
  "https://docs.gorgojs.com/resources/plugin-catalog#quality-score"

export async function getCategory(category?: string): Promise<string> {
  if (category) {
    if (CATEGORIES.some((item) => item.id === category)) return category
    logMessage({
      message: `Unknown category \`${category}\`. Pick one of: ${CATEGORIES.map((item) => item.id).join(", ")}`,
      type: "warn",
    })
  }
  const { answer } = await inquirer.prompt([
    {
      type: "list",
      name: "answer",
      message: "Which category of the Gorgo plugin catalog does your plugin belong to?",
      choices: CATEGORIES.map((item) => ({ name: item.name, value: item.id })),
      default: "other",
    },
  ])
  return answer
}

/**
 * Writes `medusa-v2`, `medusa-plugin-integration` and the category keyword into the plugin's
 * `package.json`. The Medusa plugin starter ships `medusa-plugin-other`, which another
 * category replaces.
 */
export function tagPluginCategory({
  plugin,
  basePath,
  category,
}: {
  plugin: Plugin
  basePath: string
  category: string
}) {
  const packageJsonPath = path.join(basePath, plugin.fullName, "package.json")
  if (!fs.existsSync(packageJsonPath)) {
    logMessage({
      message: `├─ No ${packageJsonPath} found, add the ${BASE_KEYWORDS.map((item) => `\`${item}\``).join(", ")} and category keywords yourself`,
      type: "warn",
    })
    return
  }
  const keyword = CATEGORIES.find((item) => item.id === category)?.keyword ?? OTHER
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf8"))
  const keywords: string[] = Array.isArray(packageJson.keywords)
    ? packageJson.keywords.filter((item: string) => keyword === OTHER || item !== OTHER)
    : []
  for (const item of [...BASE_KEYWORDS, keyword]) {
    if (!keywords.includes(item)) keywords.push(item)
  }
  packageJson.keywords = keywords
  fs.writeFileSync(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`)
  logMessage({
    message: `├─ Added the ${[...BASE_KEYWORDS, keyword].map((item) => `\`${item}\``).join(", ")} keywords to ${packageJsonPath}`,
    type: "info",
  })
}
