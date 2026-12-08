export function setTestEnviorment(variables: Record<string, string>) {
  const originalValues = new Map<string, string | undefined>();

  for (const [key, value] of Object.entries(variables)) {
    originalValues.set(key, process.env[key]);
    process.env[key] = value;
  }

  return () => {
    for (const [key, value] of originalValues) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  };
}
