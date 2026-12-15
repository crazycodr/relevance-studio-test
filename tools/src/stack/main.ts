// Pipeline step "Stack healthy": the API and the grid of the pipeline's stack answer.
const services = [
  { name: 'api', url: `${process.env.API_URL ?? 'http://api:3000'}/health` },
  { name: 'web', url: process.env.E2E_BASE_URL ?? 'http://grid-web' },
];
const deadline = Date.now() + 120_000;

async function isAnswering(url: string): Promise<boolean> {
  try {
    const response = await fetch(url);
    return response.ok;
  } catch {
    // Not up yet: the caller asks again until the deadline.
    return false;
  }
}

for (const service of services) {
  while (!(await isAnswering(service.url))) {
    if (Date.now() > deadline) {
      console.error(`${service.name} did not become healthy at ${service.url}.`);
      process.exit(1);
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  console.info(`${service.name} is healthy.`);
}
