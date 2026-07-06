#!/bin/bash
set -e

echo "Adding Qdrant Helm Repository..."
helm repo add qdrant https://qdrant.to/helm
helm repo update

echo "Creating namespace 'vector-db'..."
kubectl create namespace vector-db --dry-run=client -o yaml | kubectl apply -f -

echo "Deploying Qdrant Cluster..."
helm upgrade --install qdrant-cluster qdrant/qdrant \
  --namespace vector-db \
  -f values.yaml

echo "Qdrant cluster deployment initiated."
echo "Check status with: kubectl get pods -n vector-db -l app.kubernetes.io/name=qdrant"
