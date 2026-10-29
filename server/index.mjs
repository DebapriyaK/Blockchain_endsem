import { connected } from "../lib/chain.mjs";
import { openStore } from "./store.mjs";
import { createApp } from "./app.mjs";
const store = openStore(process.env.STORE_DIR ?? ".runtime"),
  server = createApp(connected(), store).listen(
    Number(process.env.PORT ?? 3001),
    "127.0.0.1",
    () =>
      console.log(
        "Tracework API: http://127.0.0.1:" + (process.env.PORT ?? 3001),
      ),
  );
process.on("SIGTERM", () =>
  server.close(() => {
    store.close();
    process.exit();
  }),
);
