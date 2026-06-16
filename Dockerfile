# ---- build stage ----
FROM golang:1.22-alpine AS build
WORKDIR /src

# Module files first (better layer caching). No external deps, but keeps the
# pattern clean if any are added later.
COPY go.mod ./
RUN go mod download

# Source + embedded assets (web/ and config.example.json are go:embed'd).
COPY *.go ./
COPY web ./web
COPY config.example.json ./

# Static binary, no CGO.
RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags "-s -w" -o /out/dashboard .

# ---- runtime stage ----
FROM alpine:3.20
RUN apk add --no-cache ca-certificates tzdata
WORKDIR /data

COPY --from=build /out/dashboard /app/dashboard

EXPOSE 60737
# /data holds the live config.json (+ .bak). Mount it to persist settings.
VOLUME ["/data"]

ENTRYPOINT ["/app/dashboard"]
CMD ["-addr", ":60737", "-config", "/data/config.json"]
