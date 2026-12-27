# Portfolio: engineering guide

## Business requirements

Hiring teams need to inspect working software and reach its author without installing a development environment.

**Required outcome**: Keep the project list, contact links and demo destinations usable with keyboard navigation.

**Acceptance scenario**: Tab from navigation to a project, open a local showcase and return to the projects section. Check both themes and a narrow viewport.

## Architecture

```mermaid
flowchart LR
    A["Typed project data"] ==> B["React sections"] ==> C["Vite build"] ==> D["Cloudflare Pages"] ==> E["Browser"]
```

**Implementation and design references**: [src/site.ts](src/site.ts) · [src/data.ts](src/data.ts) · [src/sections/ProjectsSection.tsx](src/sections/ProjectsSection.tsx) · [public/_headers](public/_headers)

**Design tradeoff**: Static hosting keeps the site lightweight. A renamed demo directory can break a previously shared URL.

## Software development lifecycle

This is a proposed change and release process. The checks below are acceptance criteria, not a historical test report.

1. **Plan**: Record the affected user journey and a reproducible example of the current behavior. Use the acceptance scenario above as the starting point.
2. **Design**: Identify the boundary that changes in the diagram. Describe the input, expected result and failure behavior before changing the implementation.
3. **Build**: Keep the change and its fixture together. Update the linked reference if the observable behavior changes.
4. **Verify**: Run the test suite, lint and production build. Check the preview deployment for missing assets and blocked scripts before promotion.
5. **Release and maintain**: Record the revision, environment and observed results. Recheck the acceptance scenario after publication. If it regresses, restore the last verified revision and attach the failing example to the follow-up issue.

## Future enhancements

These proposals are outside the current release commitment.

* **Next**: Add a project filter that preserves a shareable category in the URL.
* **Later**: Add deployment checks for every resume, source and demo link.

## Reuse

The [MIT license](LICENSE) covers original contributions by Rupeshwar Rao. Other contributors retain their rights. Third-party code, course materials, datasets, media and dependencies remain subject to their respective terms.
