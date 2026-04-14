const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const PORT = 5173;
const ROOT = __dirname;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(payload));
}

function fetchTrivia(amount, response) {
  const triviaUrl = `https://opentdb.com/api.php?amount=${amount}&type=multiple&encode=url3986`;

  https
    .get(triviaUrl, (apiResponse) => {
      let body = "";

      apiResponse.on("data", (chunk) => {
        body += chunk;
      });

      apiResponse.on("end", () => {
        response.writeHead(200, {
          "Content-Type": "application/json; charset=utf-8",
        });
        response.end(body);
      });
    })
    .on("error", () => {
      sendJson(response, 502, {
        response_code: 1,
        results: [],
      });
    });
}

http
  .createServer((request, response) => {
    const requestUrl = new URL(request.url, `http://${request.headers.host}`);

    if (requestUrl.pathname === "/api/questions") {
      const amount = Number.parseInt(
        requestUrl.searchParams.get("amount") || "10",
        10,
      );
      fetchTrivia(Number.isNaN(amount) ? 10 : amount, response);
      return;
    }

    const filePath =
      requestUrl.pathname === "/"
        ? path.join(ROOT, "index.html")
        : path.join(ROOT, requestUrl.pathname);

    if (!filePath.startsWith(ROOT)) {
      sendJson(response, 403, { error: "Forbidden" });
      return;
    }

    fs.readFile(filePath, (error, fileContent) => {
      if (error) {
        response.writeHead(404, {
          "Content-Type": "text/plain; charset=utf-8",
        });
        response.end("Not found");
        return;
      }

      const extension = path.extname(filePath).toLowerCase();
      response.writeHead(200, {
        "Content-Type": MIME_TYPES[extension] || "application/octet-stream",
      });
      response.end(fileContent);
    });
  })
  .listen(PORT, () => {
    console.log(`Clout Quest running at http://localhost:${PORT}`);
  });
