# Project Board Example

A real-time collaborative project board demonstrating **multi-entity synchronization** with the Realtime SDK.

## Features

- **Multiple Entity Types**: Projects, Tasks, Comments, Members
- **Multiple Channels**: Each entity type has its own channel
- **Path-Based State**: Efficient updates using path selectors
- **Real-Time Sync**: Changes sync across all connected clients

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend                               │
├─────────────────────────────────────────────────────────────┤
│  ProjectProvider                                            │
│    ├── TasksChannel (project/:id/tasks)                    │
│    ├── CommentsChannel (project/:id/comments)              │
│    └── MembersChannel (project/:id/members)                │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Backend                                │
├─────────────────────────────────────────────────────────────┤
│  Channel Handlers:                                          │
│    - project/:projectId/tasks                               │
│    - project/:projectId/comments                            │
│    - project/:projectId/members                             │
└─────────────────────────────────────────────────────────────┘
```

## Running

```bash
# From this directory
pnpm install
pnpm dev

# Or from the monorepo root
pnpm --filter @realtime-examples/project-board dev
```

## Key Concepts Demonstrated

1. **Multiple Channels per Page**: Subscribe to different entity types independently
2. **Normalized State**: Entities stored by ID for efficient lookups
3. **Cross-Entity References**: Tasks reference members (assignee)
4. **Granular Updates**: Only affected entities trigger re-renders
