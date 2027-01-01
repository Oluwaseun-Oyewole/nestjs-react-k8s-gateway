# Demo

A NestJS API and a React web app on Kubernetes (OrbStack). One gateway routes
`/api` to the API and everything else to the web app. Postgres runs in Docker
Compose.

## Setup (first time only)

You need OrbStack with Kubernetes turned on, `kubectl` and `helm`.

1. Create the env files. The user and password must match in both.
   - `.env`: `POSTGRES_USER=postgres`, `POSTGRES_PASSWORD`
   - `api/.env`: `PORT=3000`, `DB_HOST=localhost`, `DB_PORT=5432`,
     `DB_USER=postgres`, `DB_PASSWORD`, `DB_NAME=demo`, `DB_SYNCHRONIZE=true`

2. Run:

   ```sh
   # Database
   docker compose up -d --wait db
   docker compose exec db createdb -U postgres demo

   # Gateway
   helm install eg oci://docker.io/envoyproxy/gateway-helm --version v1.10.1 \
     -n envoy-gateway-system --create-namespace --wait
   kubectl apply -f manifests/cluster/gatewayclass.yaml

   # Namespace and database password
   kubectl apply -f manifests/overlay/staging/namespace.yaml
   kubectl create secret generic demo-secret -n demo \
     --from-literal=DB_PASSWORD="$(grep '^DB_PASSWORD=' api/.env | cut -d= -f2-)"
   ```

## Deploy

```sh
docker build -t demo-api:v1 ./api
docker build -t demo-web:v1 ./web
kubectl apply -k manifests/overlay/staging
```

Open http://demo.k8s.orb.local. To check the API and database, open
http://demo.k8s.orb.local/api/health/ready.

For each new release, use a new image tag and update `image:` in the Deployment.

## Develop

```sh
cd web && npm install && npm run dev   # uses the API in the cluster
docker compose up -d --build           # or run everything without Kubernetes
```
