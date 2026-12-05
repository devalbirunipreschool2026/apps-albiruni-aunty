# Graph Report - albiruni-guru  (2026-12-06)

## Corpus Check
- Corpus is ~4,347 words - fits in a single context window. You may not need a graph.

## Summary
- 177 nodes · 331 edges · 25 communities (10 shown, 15 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17
- Community 18
- Community 19
- Community 20
- Community 21
- Community 22
- Community 23
- Community 24

## God Nodes (most connected - your core abstractions)
1. `react-native` - 17 edges
2. `ThemedText()` - 16 edges
3. `ThemedView()` - 15 edges
4. `expo` - 13 edges
5. `useTheme()` - 9 edges
6. `react` - 7 edges
7. `scripts` - 7 edges
8. `TabTwoScreen()` - 7 edges
9. `HomeScreen()` - 7 edges
10. `WebBadge()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `TabTwoScreen()` --calls--> `ExternalLink()`  [EXTRACTED]
  src/app/explore.tsx → src/components/external-link.tsx
- `TabButton()` --calls--> `ThemedText()`  [EXTRACTED]
  src/components/app-tabs.web.tsx → src/components/themed-text.tsx
- `TabButton()` --calls--> `ThemedView()`  [EXTRACTED]
  src/components/app-tabs.web.tsx → src/components/themed-view.tsx
- `CustomTabList()` --calls--> `ThemedText()`  [EXTRACTED]
  src/components/app-tabs.web.tsx → src/components/themed-text.tsx
- `CustomTabList()` --calls--> `ThemedView()`  [EXTRACTED]
  src/components/app-tabs.web.tsx → src/components/themed-view.tsx

## Import Cycles
- None detected.

## Communities (25 total, 15 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.16
Nodes (26): react-native, styles, TabTwoScreen(), getDevMenuHint(), HomeScreen(), styles, AnimatedIcon(), HintRow() (+18 more)

### Community 1 - "Community 1"
Cohesion: 0.08
Nodes (24): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, reactCompiler, typedRoutes (+16 more)

### Community 2 - "Community 2"
Cohesion: 0.23
Nodes (10): expo-splash-screen@~58.0.15, expo-router, expo-splash-screen, TabLayout(), AnimatedSplashOverlay(), glowKeyframe, keyframe, logoKeyframe (+2 more)

### Community 3 - "Community 3"
Cohesion: 0.15
Nodes (8): exampleAssets, exampleDirPath, fs, oldDirs, path, readline, rl, root

### Community 4 - "Community 4"
Cohesion: 0.17
Nodes (8): expo-image@~58.0.19, react-native-reanimated@4.7.1, expo-image, react-native-reanimated, glowKeyframe, keyframe, logoKeyframe, styles

### Community 5 - "Community 5"
Cohesion: 0.23
Nodes (8): react@19.3.0, react, AppTabs(), CustomTabList(), styles, TabButton(), ExternalLink(), Props

### Community 6 - "Community 6"
Cohesion: 0.24
Nodes (9): devDependencies, @types/react@~19.3.0, typescript@~6.0.3, main, name, private, version, @types/react (+1 more)

### Community 7 - "Community 7"
Cohesion: 0.22
Nodes (9): dependencies, expo-glass-effect@~58.0.6, expo-linking@~58.0.17, expo-router@~58.0.34, react-native@0.88.1, react-native-worklets@0.13.0, expo-glass-effect, expo-linking (+1 more)

### Community 8 - "Community 8"
Cohesion: 0.25
Nodes (7): expo/tsconfig.base, compilerOptions, paths, strict, extends, include, @/assets/*

### Community 9 - "Community 9"
Cohesion: 0.29
Nodes (7): scripts, android, ios, lint, reset-project, start, web

## Knowledge Gaps
- **62 isolated node(s):** `name`, `slug`, `version`, `orientation`, `icon` (+57 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 73 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `Community 7` to `Community 2`, `Community 4`, `Community 5`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **What connects `name`, `slug`, `version` to the rest of the system?**
  _62 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.08 - nodes in this community are weakly interconnected._