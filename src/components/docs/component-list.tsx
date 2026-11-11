import Link from 'fumadocs-core/link'

const rawModules = import.meta.glob('/content/components/*.mdx', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

type ComponentEntry = {
  slug: string
  href: string
  title: string
  description?: string
}

const parseFrontmatter = (raw: string): Record<string, string> => {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!match) return {}

  const data: Record<string, string> = {}
  for (const line of match[1]!.split(/\r?\n/)) {
    const index = line.indexOf(':')
    if (index === -1) continue

    const key = line.slice(0, index).trim()
    const value = line
      .slice(index + 1)
      .trim()
      .replace(/^(['"])(.*)\1$/, '$2')
    data[key] = value
  }
  return data
}

const components: ComponentEntry[] = Object.entries(rawModules)
  .map(([path, raw]) => {
    const slug = path
      .split('/')
      .pop()!
      .replace(/\.mdx$/, '')
    const meta = parseFrontmatter(raw)

    return {
      slug,
      href: `/components/${slug}`,
      title: meta.title ?? slug,
      description: meta.description,
    }
  })
  .sort((a, b) => a.slug.localeCompare(b.slug))

export const ComponentList = () => {
  return (
    <ul className=''>
      {components.map((component) => (
        <li key={component.slug}>
          <Link
            href={component.href}
            className='font-medium no-underline hover:underline'
          >
            {component.title}
          </Link>
        </li>
      ))}
    </ul>
  )
}
