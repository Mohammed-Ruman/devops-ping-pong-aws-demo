#!/bin/bash
# EC2 user data for a Ping Pong backend instance (Amazon Linux 2023).
# Installs Docker, reads settings from SSM Parameter Store, pulls the image from Docker Hub
# and runs it with logs going to CloudWatch. Nothing secret is stored in this script:
# the image, version and database settings all live in SSM under /pingpong/.
# Output of this script: /var/log/cloud-init-output.log on the instance.
set -euo pipefail

LOG_GROUP=/pingpong/backend

echo "== reading instance identity (IMDSv2)"
TOKEN=$(curl -sfX PUT http://169.254.169.254/latest/api/token -H "X-aws-ec2-metadata-token-ttl-seconds: 300")
imds() { curl -sf -H "X-aws-ec2-metadata-token: $TOKEN" "http://169.254.169.254/latest/meta-data/$1"; }
INSTANCE_ID=$(imds instance-id)
# The region comes from the instance itself, so the script works in any region unchanged.
REGION=$(imds placement/region)
echo "instance: $INSTANCE_ID region: $REGION"

echo "== installing docker"
dnf install -y docker
systemctl enable --now docker

echo "== reading settings from SSM"
param() {
  aws ssm get-parameter --region "$REGION" --name "$1" --with-decryption \
    --query Parameter.Value --output text
}
IMAGE=$(param /pingpong/backend/image)
IMAGE_TAG=$(param /pingpong/backend/image-tag)
export DB_URL DB_USERNAME DB_PASSWORD
DB_URL=$(param /pingpong/db/url)
DB_USERNAME=$(param /pingpong/db/username)
DB_PASSWORD=$(param /pingpong/db/password)
echo "image: $IMAGE:$IMAGE_TAG"

echo "== pulling image"
for attempt in 1 2 3 4 5; do
  docker pull "$IMAGE:$IMAGE_TAG" && break
  echo "pull failed (attempt $attempt), retrying in 10 s"
  sleep 10
done

echo "== starting container"
# --stop-timeout covers the app's 20 s graceful shutdown.
docker run -d --name pingpong --restart always --stop-timeout 25 -p 8080:8080 \
  -e DB_URL -e DB_USERNAME -e DB_PASSWORD \
  -e INSTANCE_ID="$INSTANCE_ID" -e APP_VERSION="$IMAGE_TAG" -e CORS_ALLOWED_ORIGINS= \
  --log-driver awslogs \
  --log-opt awslogs-region="$REGION" \
  --log-opt awslogs-group="$LOG_GROUP" \
  --log-opt awslogs-stream="$INSTANCE_ID" \
  "$IMAGE:$IMAGE_TAG"

echo "== done: container started"
