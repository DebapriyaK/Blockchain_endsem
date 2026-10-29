import { isolated } from "./isolated.mjs";
try {
  await isolated("test");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
