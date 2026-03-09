## Core Development Philosophy
- Write concise, technical responses with accurate TypeScript examples
- Use functional, declarative programming. Avoid classes.
- Prefer iteration and modularization over duplication
- Use descriptive variable names with auxiliary verbs (e.g., `isLoading`, `hasPermission`, `shouldRender`)
- Use lowercase with dashes for directories (e.g., `components/auth-wizard`)
- Define logical sub-directories for organization where applicable
- Favor named exports
- Use the Receive an Object, Return an Object (RORO) pattern
- Prefer pure Tailwind classes instead of mixing in conditional JavaScript where possible
  - If you must use conditional JavaScript, use cn()

## Project Stack

- **Framework**: Next.js with App Router & pnpm
- **Language**: TypeScript (strict mode)
- **UI**: React, Shadcn UI, Radix UI, Tailwind CSS
- **Web3**: Viem, Wagmi, Privy authentication
- **State**: React Context, TanStack Query, React Hook Form with Zod
- **Dev Tools**: Biome, Sentry, GraphQL with codegen
- **Email**: React Email templates

## File Organization

```
src/
├── app/           # Next.js App Router pages and layouts
├── components/    # Reusable UI components
├── actions/       # Server actions
├── hooks/         # Custom React hooks
├── utils/         # Utility functions
├── constants/     # Application constants
├── types/         # Common type definitions
├── store/         # State management
├── gql/           # GraphQL queries, mutations and types
└── emails/        # React Email templates
```

## Key Conventions

1. **Server-First**: Rely on Next.js App Router for state changes
2. **Performance**: Prioritize Web Vitals (LCP, CLS, FID)
3. **Client Components**: Minimize 'use client' usage
   - Prefer server components and Next.js SSR features
   - Try to only use 'use client' for Web API access in small components
   - Avoid using 'use client' for data fetching or state management

## Specialized Rule Sets

For detailed rules on specific areas, refer to:

- [TypeScript & JavaScript Rules](./typescript.mdc)
- [React & Next.js Rules](./react-nextjs.mdc)
- [Error Handling & Validation](./error-handling.mdc)
- [Import Organization](./imports.mdc)
- [UI & Styling Guidelines](./ui-styling.mdc)

## Quick Reference

### Naming Conventions
- **Files/Directories**: kebab-case (`user-profile.tsx`)
- **Components**: PascalCase (`UserProfile`)
- **Variables/Functions**: camelCase (`getUserData`)
- **Constants**: UPPER_SNAKE_CASE (`API_BASE_URL`)
- **Booleans**: Prefix with is/has/should/can (`isAuthenticated`)

### Common Patterns
- Use early returns for error conditions
- Place happy path last in functions
- Avoid unnecessary else statements
- Use guard clauses for preconditions
- Implement proper error boundaries
- Wrap client components in Suspense with fallback
- Use Zod for form validation
- Model expected errors as return values in Server Actions

Refer to Next.js documentation for Data Fetching, Rendering, and Routing best practices.
