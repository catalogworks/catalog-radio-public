# catalog-radio-monorepo

```
              __        __                                 ___
  _________ _/ /_____ _/ /___  ____ _      _________ _____/ (_)___
 / ___/ __ `/ __/ __ `/ / __ \/ __ `/_____/ ___/ __ `/ __  / / __ \
/ /__/ /_/ / /_/ /_/ / / /_/ / /_/ /_____/ /  / /_/ / /_/ / / /_/ /
\___/\__,_/\__/\__,_/_/\____/\__, /     /_/   \__,_/\__,_/_/\____/
                            /____/

```


## Info

This repository hosts a monorepo for the Catalog marketplace. 

NextJS Application: [apps/next-app](./apps/next-app/) 

Tracking Proxy: [apps/tracking-proxy](./apps/tracking-proxy)

Catalog Audit DB: [apps/catalog-audit](./apps/catalog-audit)

Applications are organized into the [apps](./apps/) directory. 
Shared, packaged dependencies across applications are organized into the [packages](./packages/) directory. 

The primary package manager used for this monorepo is [pnpm](https://pnpm.io/installation)

The primary tooling used for linting and formatting across workspaces in this monorepo is [Biome](https://biomejs.dev/). It's recommended to install the [Biome VSCode extension](https://marketplace.cursorapi.com/items/?itemName=biomejs.biome) for working in this repository.

Private packages are loaded from the GitHub registry. You will need to authenticate with this service to be able to install these packages.


## Setup

- Install [bun](https://bun.sh/) and [pnpm](https://pnpm.io/installation) on your local machine.  

- Clone the monorepo

- Authenticate with the GitHub registry. Run `npm login --scope=@catalogworks --auth-type=legacy --registry=https://npm.pkg.github.com`

  - Enter your GitHub username when prompted

  - Enter a GitHub personal access token (with packages read access) as your password

- Install dependencies with `pnpm install`

- Run `doppler setup` from the monorepo root. 

## Usage

### NextJS

To start the development server from the monorepo root:

```bash
pnpm next:dev
```

To build the NextJS application from the monorepo root:

```bash
pnpm next:build
```

To start the NextJS application production build from the monorepo root:

```bash
pnpm next:start
```

To autogenerate GraphQL types from the monorepo root:
_generate will only work from the monorepo root using the following command and will not work within the next-app workspace_

```bash
pnpm next:generate
```



## Development

This repository uses [Biome](https://biomejs.dev/) instead of Prettier + ESLint.

All changes should be made via pull requests, which will automatically deploy a preview instance on [Vercel](https://vercel.com). 

Once your changes are accepted, merging will automatically deploy to production on [catalog.works](https://catalog.works) via [Vercel](https://vercel.com).



