# 0015 — The local stack runs in Docker Compose, reached through a shared proxy, with no fixed ports

Copied from software factory base ADR 0015, base version 1

**Status**: Adopted · **Date**: 2026-12-09 · **Base version**: 1

## Context
Base ADR 0011 makes the whole application run on a workstation, and base ADR 0014 makes every execution of the project's code happen in containers. Base ADR 0012 gives the pipeline a stack of its own, apart from the stacks being developed on or shown. Several projects, several clones of one project and the pipeline therefore run at the same time on one workstation. Fixed host ports collide between them: a second stack fails to start, or a test reaches another project's service. Ports picked at random avoid the collisions but leave nobody able to find a service without looking it up.

## Decision
- **Every project has a Docker Compose file** at its root that declares its whole local stack: the application, its data stores, the services it depends on, and the tools of its development (database consoles, mail catchers, documentation servers). It is the one command of base ADR 0011, and the containers of base ADR 0014.
- **No service publishes a fixed host port.** A service's ports stay inside the Compose network; a port that must reach the host for a tool that cannot go through the proxy is published on a port the engine picks, and read back with `docker compose port`.
- **One shared reverse proxy is the only entry point.** It runs in its own Compose project on the workstation, owns the host's HTTP and HTTPS ports, and joins an external network named `proxy` shared by every project. It routes by host name from labels on each service, so adding a service never edits the proxy. Its Compose file lives in the software factory, `tools/local-proxy/`, and is started from the factory's clone: Traefik, reading the engine through a socket proxy. Projects never copy it; they only join its network.
- **Host names follow one pattern**: `<service>.<compose project>.localhost`, which resolves to the workstation without any DNS setting. The Compose project name comes from the clone's folder unless set, so two clones and the pipeline's stack (base ADR 0012) get different names and never collide.
- **The proxy reads the container engine through a filtering socket proxy, in read only**: it is workstation tooling, not project code, and still never holds the engine's full access (base ADR 0014).
- A project's README lists the host name of each service and tool.

## Consequences
- Any number of projects and clones run side by side, each reachable at a name that says what it is.
- The proxy is installed once per workstation, from the factory's clone, before the first project starts; a new factory version updates it for every project at once.
- Tests reach services by their Compose service name inside the network, and end-to-end tests reach the application through its host name.

## Rejected
- **Fixed host ports per project**: two clones of one project, or the pipeline's stack beside the development stack, cannot run together.
- **Random host ports for everything**: nothing can be found without looking it up, and links in documentation break at every start.
- **A proxy configured by hand per project**: every new service edits a file outside the project.
- **The proxy holding the engine's socket directly**: one flaw in it would give full control of the workstation.

## Left to the project
A later project ADR defines: its services and tools with their host names, any port published for a tool that cannot use the proxy, and HTTPS needs beyond plain HTTP on `localhost`.
