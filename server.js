import express from "express";
import createBareServer from "@tomphttp/bare-server-node";
import { createServer } from "http";
import { publicPath } from "@titaniumnetwork-dev/ultraviolet";
import { join } from "path";
import { fileURLToPath } from "url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

const app = express();
const bare = createBareServer("/bare/");

app.use("/uv/", express.static(publicPath));
app.use(express.static(join(__dirname, "public")));

app.use((req, res, next) => {
  if (bare.shouldRoute(req)) {
    bare.routeRequest(req, res);
  } else {
    next();
  }
});

app.use((req, res) => {
  res.status(404).send("Not found");
});

const server = createServer();

server.on("request", (req, res) => {
  if (bare.shouldRoute(req)) {
    bare.routeRequest(req, res);
  } else {
    app(req, res);
  }
});

server.on("upgrade", (req, socket, head) => {
  if (bare.shouldRoute(req)) {
    bare.routeUpgrade(req, socket, head);
  } else {
    socket.end();
  }
});

server.on("listening", () => {
  const address = server.address();
  console.log(
    `Prozy가 실행 중! → https://${address.family === "IPv6" ? "[" : ""}${
      address.address
    }${address.family === "IPv6" ? "]" : ""}:${address.port}`
  );
});

server.listen(process.env.PORT || 8080);
