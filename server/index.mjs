
import { createServer } from "node:http";

const PORT = 3001;
const API_KEY = process.env.GOOGLE_MAPS_SERVER_API_KEY;

if (!API_KEY) {
  console.error("Missing GOOGLE_MAPS_SERVER_API_KEY in .env");
  process.exit(1);
}

const server = createServer(async (req, res) => {
  const origin = req.headers.origin;

  // Development CORS: allow local and StackBlitz previews.
  const allowedOrigin =
    !origin ||
    origin.startsWith("http://localhost:") ||
    origin.endsWith(".boltexpo.dev") ||
    origin.endsWith(".stackblitz.io");

  if (!allowedOrigin) {
    res.writeHead(403);
    res.end("Origin not allowed");
    return;
  }

  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }

  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, OPTIONS"
  );
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type"
  );

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, {
      "Content-Type": "application/json",
    });
    res.end(JSON.stringify({ status: "ok" }));
    return;
  }

  if (req.method !== "POST" || req.url !== "/api/route") {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  try {
    let body = "";

    for await (const chunk of req) {
      body += chunk;

      if (body.length > 10000) {
        res.writeHead(413);
        res.end("Request too large");
        return;
      }
    }

    const { origin: pickup, destination } = JSON.parse(body);

    const validPoint = (point) =>
      point &&
      Number.isFinite(point.lat) &&
      Number.isFinite(point.lng) &&
      point.lat >= -90 &&
      point.lat <= 90 &&
      point.lng >= -180 &&
      point.lng <= 180;

    if (!validPoint(pickup) || !validPoint(destination)) {
      res.writeHead(400, {
        "Content-Type": "application/json",
      });
      res.end(JSON.stringify({
        error: "Valid pickup and destination coordinates are required.",
      }));
      return;
    }

    const googleResponse = await fetch(
      `https://routes.googleapis.com/directions/v2:computeRoutes?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-FieldMask":
            "routes.distanceMeters,routes.duration,routes.polyline.encodedPolyline",
        },
        body: JSON.stringify({
          origin: {
            location: {
              latLng: {
                latitude: pickup.lat,
                longitude: pickup.lng,
              },
            },
          },
          destination: {
            location: {
              latLng: {
                latitude: destination.lat,
                longitude: destination.lng,
              },
            },
          },
          travelMode: "DRIVE",
          routingPreference: "TRAFFIC_AWARE",
          computeAlternativeRoutes: false,
          languageCode: "en",
          units: "METRIC",
        }),
      }
    );

    const data = await googleResponse.json();

    if (!googleResponse.ok) {
      console.error("Google Routes API error:", data);

      res.writeHead(502, {
        "Content-Type": "application/json",
      });
      res.end(JSON.stringify({
        error: "Google Routes API request failed.",
      }));
      return;
    }

    const route = data.routes?.[0];

    if (!route) {
      res.writeHead(404, {
        "Content-Type": "application/json",
      });
      res.end(JSON.stringify({
        error: "No route found between these locations.",
      }));
      return;
    }

    const durationSeconds = Number.parseFloat(
      route.duration.replace("s", "")
    );

    res.writeHead(200, {
      "Content-Type": "application/json",
    });

    res.end(JSON.stringify({
      distanceMeters: route.distanceMeters,
      distanceKm: Number(
        (route.distanceMeters / 1000).toFixed(2)
      ),
      duration: route.duration,
      durationSeconds,
      encodedPolyline: route.polyline?.encodedPolyline,
    }));

  } catch (error) {
    console.error("Route server error:", error);

    res.writeHead(500, {
      "Content-Type": "application/json",
    });

    res.end(JSON.stringify({
      error: "Unable to calculate route.",
    }));
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`DASHGO Route Server running on port ${PORT}`);
});
