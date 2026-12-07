const { createServer } = require("http");
const next = require("next");
const fs = require("fs");
const path = require("path");

const port = Number(process.env.PORT || 30000);
const hostname = "0.0.0.0";
const dev = false;

const app = next({
  dev,
  hostname,
  port,
});

const handle = app.getRequestHandler();

const UPLOADS_DIR = path.resolve(process.cwd(), "public", "uploads");

// Supported MIME types
const MIME_TYPES = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
  ".bmp": "image/bmp",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".ogg": "video/ogg",
  ".mov": "video/quicktime",
  ".pdf": "application/pdf",
  ".txt": "text/plain",
};

function serveUpload(req, res, pathname) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    res.statusCode = 400;
    res.end("Bad Request");
    return;
  }

  // Remove leading /uploads/
  const relativePath = decodedPath.replace(/^\/uploads\/?/, "");
  const resolvedPath = path.resolve(UPLOADS_DIR, relativePath);

  // Prevent directory traversal attacks
  if (!resolvedPath.startsWith(UPLOADS_DIR)) {
    res.statusCode = 403;
    res.end("Forbidden");
    return;
  }

  fs.stat(resolvedPath, (err, stats) => {
    if (err || !stats.isFile()) {
      return handle(req, res);
    }

    const ext = path.extname(resolvedPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const totalSize = stats.size;

    const etag = `W/"${totalSize}-${stats.mtime.getTime()}"`;
    const lastModified = stats.mtime.toUTCString();

    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Last-Modified", lastModified);
    res.setHeader("ETag", etag);
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");

    // Browser cache check (304 Not Modified)
    if (
      req.headers["if-none-match"] === etag ||
      req.headers["if-modified-since"] === lastModified
    ) {
      res.statusCode = 304;
      res.end();
      return;
    }

    if (req.method === "HEAD") {
      res.statusCode = 200;
      res.setHeader("Content-Type", contentType);
      res.setHeader("Content-Length", totalSize);
      res.end();
      return;
    }

    if (req.method !== "GET") {
      res.statusCode = 405;
      res.setHeader("Allow", "GET, HEAD");
      res.end("Method Not Allowed");
      return;
    }

    // Support video/audio streaming and range requests
    const range = req.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : totalSize - 1;

      if (
        isNaN(start) ||
        isNaN(end) ||
        start >= totalSize ||
        end >= totalSize ||
        start > end
      ) {
        res.statusCode = 416;
        res.setHeader("Content-Range", `bytes */${totalSize}`);
        res.end();
        return;
      }

      const chunkSize = end - start + 1;
      res.statusCode = 206;
      res.setHeader("Content-Range", `bytes ${start}-${end}/${totalSize}`);
      res.setHeader("Content-Length", chunkSize);
      res.setHeader("Content-Type", contentType);

      const stream = fs.createReadStream(resolvedPath, { start, end });
      stream.on("error", () => {
        if (!res.headersSent) {
          res.statusCode = 500;
          res.end("Server Error");
        }
      });
      stream.pipe(res);
      return;
    }

    // Serve full image
    res.statusCode = 200;
    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Length", totalSize);

    const stream = fs.createReadStream(resolvedPath);
    stream.on("error", () => {
      if (!res.headersSent) {
        res.statusCode = 500;
        res.end("Server Error");
      }
    });
    stream.pipe(res);
  });
}

async function startServer() {
  try {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });

    await app.prepare();

    const server = createServer((req, res) => {
      const parsedUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
      
      // Serve runtime uploads immediately from disk
      if (parsedUrl.pathname.startsWith("/uploads/")) {
        return serveUpload(req, res, parsedUrl.pathname);
      }
      
      handle(req, res);
    });

    server.on("error", (error) => {
      console.error("Server error:", error);
      process.exit(1);
    });

    server.listen(port, hostname, () => {
      console.log(`Next.js ready on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start Next.js:", error);
    process.exit(1);
  }
}

startServer();