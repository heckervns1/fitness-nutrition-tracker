export async function seed() {
  console.info('No baseline catalog seed has been approved yet.');
}

seed().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
