# Database Schema Dictionary: Design Intelligence Database

This schema dictionary describes the tables, fields, types, and constraints configured in the Prisma schema.

---

## 1. Core Tables

### Table: `Resource`
Represents the core catalog record for every design element, tool, or library.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String (UUID)` | `PRIMARY KEY` | Unique identifier. |
| `name` | `String` | `INDEX` | Name of the tool or resource. |
| `description` | `String` | | Detailed explanation of the resource. |
| `url` | `String` | `INDEX` | Canonical website link. |
| `popularity` | `Float` | `INDEX`, `DEFAULT 0.0` | Calculated popularity metric (0 to 100). |
| `score` | `Float` | `INDEX`, `DEFAULT 0.0` | AI-evaluated quality score (0 to 100). |
| `useCases` | `String[]` | | Array of target use cases. |
| `categoryId` | `String (UUID)` | `FOREIGN KEY` | Category reference. |
| `createdAt` | `DateTime` | `DEFAULT now()` | Date of resource registration. |
| `updatedAt` | `DateTime` | `UPDATED` | Auto-updating timestamp. |

### Table: `Category`
Broad classifications of resources (e.g., Typography, 3D, Components).

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String (UUID)` | `PRIMARY KEY` | Unique identifier. |
| `name` | `String` | `UNIQUE` | Human-readable name. |
| `description` | `String` | `NULLABLE` | Optional definition. |

### Table: `Tag`
Micro-classification system for filtering resources.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String (UUID)` | `PRIMARY KEY` | Unique identifier. |
| `name` | `String` | `UNIQUE` | Tag label. |

---

## 2. Extension Tables (1-to-1 with `Resource`)

### Table: `Component`
Attributes specific to frontend components.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String (UUID)` | `PRIMARY KEY` | Unique identifier. |
| `resourceId` | `String (UUID)` | `UNIQUE`, `FOREIGN KEY (Cascade)` | Associated Core Resource. |
| `frameworks` | `String[]` | | Target frameworks (e.g., React, Svelte). |
| `isResponsive` | `Boolean` | `DEFAULT true` | Responsive design support flag. |
| `isAccessible` | `Boolean` | `DEFAULT false` | WCAG/a11y support verified. |
| `hasPlayground` | `Boolean` | `DEFAULT false` | Interactive live sandbox exists. |
| `codeSnippet` | `String` | `NULLABLE` | Inline code copy block. |
| `playgroundUrl` | `String` | `NULLABLE` | External playground sandbox link. |
| `dependencies` | `String[]` | | Packages required (e.g., clsx). |

### Table: `Library`
For developer packages.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String (UUID)` | `PRIMARY KEY` | Unique identifier. |
| `resourceId` | `String (UUID)` | `UNIQUE`, `FOREIGN KEY (Cascade)` | Associated Core Resource. |
| `packageManager` | `String` | `NULLABLE` | Target package manager (npm, yarn). |
| `installCommand` | `String` | `NULLABLE` | e.g. `npm install lucide-react`. |
| `license` | `String` | `NULLABLE` | Software distribution license (e.g., MIT). |
| `githubStars` | `Int` | `DEFAULT 0` | GitHub repository stars count. |
| `bundleSizeKb` | `Float` | `NULLABLE` | Library footprint in Kilobytes. |
| `repoUrl` | `String` | `NULLABLE` | Source code link. |

### Table: `Animation`
For motion elements.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String (UUID)` | `PRIMARY KEY` | Unique identifier. |
| `resourceId` | `String (UUID)` | `UNIQUE`, `FOREIGN KEY (Cascade)` | Associated Core Resource. |
| `engine` | `String` | | Underlaying animation engine (GSAP). |
| `isPhysicsBased` | `Boolean` | `DEFAULT false` | Spring or physics simulation flag. |
| `triggerType` | `String` | | Scroll, hover, click, or automatic. |
| `durationMs` | `Int` | `NULLABLE` | Animation cycle duration. |
| `easing` | `String` | `NULLABLE` | Animation curve description. |

### Table: `Icon`
For iconography libraries.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String (UUID)` | `PRIMARY KEY` | Unique identifier. |
| `resourceId` | `String (UUID)` | `UNIQUE`, `FOREIGN KEY (Cascade)` | Associated Core Resource. |
| `formats` | `String[]` | | Export formats (SVG, PNG, font). |
| `iconCount` | `Int` | `NULLABLE` | Total icons in package. |
| `styles` | `String[]` | | Style types (Outline, Solid, Duotone). |
| `isCustomizable` | `Boolean` | `DEFAULT false` | Customizer support verified. |

### Table: `Typography`
For typography and system font stacks.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String (UUID)` | `PRIMARY KEY` | Unique identifier. |
| `resourceId` | `String (UUID)` | `UNIQUE`, `FOREIGN KEY (Cascade)` | Associated Core Resource. |
| `fontType` | `String` | | Serif, Sans-Serif, Monospace, Display. |
| `designer` | `String` | `NULLABLE` | Typeface designer. |
| `isVariable` | `Boolean` | `DEFAULT false` | Variable axis support. |
| `licensing` | `String` | `NULLABLE` | Font license (e.g., SIL OFL). |
| `isSelfHosted` | `Boolean` | `DEFAULT false` | Self-hosting packages available. |

### Table: `ColorPalette`
For colors and mesh gradient designs.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String (UUID)` | `PRIMARY KEY` | Unique identifier. |
| `resourceId` | `String (UUID)` | `UNIQUE`, `FOREIGN KEY (Cascade)` | Associated Core Resource. |
| `hexCodes` | `String[]` | | Array of hex values in the palette. |
| `contrastRatio` | `Float` | `NULLABLE` | Accessibility contrast ratio. |
| `isWCAGCompliant` | `Boolean` | `DEFAULT false` | Passes accessibility checks. |
| `paletteType` | `String` | | Palette strategy (Gradient, Analogous). |

### Table: `MobileUI`
Specific to iOS/Android design resources.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String (UUID)` | `PRIMARY KEY` | Unique identifier. |
| `resourceId` | `String (UUID)` | `UNIQUE`, `FOREIGN KEY (Cascade)` | Associated Core Resource. |
| `platforms` | `String[]` | | e.g. iOS, Android. |
| `screenType` | `String` | | Screentype classification (Checkout). |
| `deviceMockUrl` | `String` | `NULLABLE` | Frame mockup graphic asset. |
| `userFlowSteps` | `String[]` | | Narrative flow breakdown. |

### Table: `Inspiration`
For creative showcases and design layouts.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String (UUID)` | `PRIMARY KEY` | Unique identifier. |
| `resourceId` | `String (UUID)` | `UNIQUE`, `FOREIGN KEY (Cascade)` | Associated Core Resource. |
| `submittedBy` | `String` | `NULLABLE` | Submitter identifier. |
| `inspirationUrl` | `String` | | Link to the live showcase interface. |
| `screenshotUrl` | `String` | `NULLABLE` | Screen capture asset path. |
| `stylesDetected` | `String[]` | | Design styles (e.g. Glassmorphism). |
