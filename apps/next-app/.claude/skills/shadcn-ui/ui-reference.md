# shadcn/ui quick reference (Next.js, plus TanStack Start notes)

This file is intentionally trimmed to the parts most relevant to this repo's Next.js app, while keeping minimal TanStack Start setup notes.

For a broader cross-framework dump, see [`official-ui-reference.md`](./official-ui-reference.md) in this same directory.

## TanStack Start

> Note: this section is for TanStack Start projects. Don't run these commands in this repo's Next.js app.

### Create TanStack Start project with shadcn/ui

Source: https://ui.shadcn.com/docs/installation/tanstack

```shell
pnpm create @tanstack/start@latest --tailwind --add-ons shadcn
```

### Install all shadcn/ui components (TanStack Start)

Source: https://ui.shadcn.com/docs/installation/tanstack

```shell
pnpm dlx shadcn@latest add --all
```

### Install a few components (TanStack Start)

Source: https://ui.shadcn.com/docs/installation/tanstack

```shell
pnpm dlx shadcn@latest add button input form dialog
```

## Next.js

### Create a Next.js app (App Router) with Tailwind

Source: https://ui.shadcn.com/docs/installation/next

```shell
npx create-next-app@latest my-app --typescript --tailwind --eslint --app
```

### Initialize shadcn/ui

Source: https://ui.shadcn.com/docs/installation/next

```shell
npx shadcn@latest init
```

### Add common components

Source: https://ui.shadcn.com/docs/components

```shell
npx shadcn@latest add button input form card dialog dropdown-menu
```

### Core shadcn/ui components we commonly use

This is a starting point list (not a hard rule).

```shell
npx shadcn@latest add button input textarea select checkbox switch tooltip popover dropdown-menu table alert badge card
```

## Registry / blocks

### Install a remote registry item by URL

Source: https://ui.shadcn.com/docs/registry/getting-started

```shell
npx shadcn@latest add https://ui.shadcn.com/r/button.json
```

### Minimal example of a custom block item (JSON)

Source: https://ui.shadcn.com/docs/registry/examples

Use this shape when authoring your own registry items.

In practice, `files` should include one or more file entries.

```json
{
  "$schema": "https://ui.shadcn.com/schema/registry-item.json",
  "name": "login-01",
  "type": "registry:block",
  "files": [
    {
      "path": "blocks/login-01/page.tsx",
      "type": "registry:file",
      "target": "~/app/login/page.tsx",
      "content": "export default function Page() {\n  return <div />\n}\n"
    }
  ]
}
```

### Advanced: multiple registries in `components.json`

Source: https://ui.shadcn.com/docs/components-json

> **Advanced:** most projects only use the default registry. This example is here in case you need to maintain a custom registry.

```json
{
  "registries": {
    "@shadcn": "https://ui.shadcn.com/r/{name}.json",
    "@company-ui": {
      "url": "https://registry.company.com/ui/{name}.json",
      "headers": {
        "Authorization": "Bearer ${COMPANY_TOKEN}"
      }
    },
    "@team": {
      "url": "https://team.company.com/{name}.json",
      "params": {
        "team": "frontend",
        "version": "${REGISTRY_VERSION}"
      }
    }
  }
}
```

### Universal registry item (multiple files) (JSON)

Source: https://ui.shadcn.com/docs/registry/examples

The `content` fields below are illustrative; replace them with your actual files.

```json
{
  "$schema": "https://ui.shadcn.com/schema/registry-item.json",
  "name": "my-custom-start-template",
  "type": "registry:item",
  "dependencies": ["better-auth"],
  "files": [
    {
      "path": "/path/to/file-01.json",
      "type": "registry:file",
      "target": "~/file-01.json",
      "content": "{\n  \"foo\": \"bar\"\n}\n"
    },
    {
      "path": "/path/to/file-02.vue",
      "type": "registry:file",
      "target": "~/pages/file-02.vue",
      "content": "<template>\n  <div />\n</template>\n"
    }
  ]
}
```
