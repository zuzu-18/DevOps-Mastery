#!/bin/bash

# Exit on error
set -e

echo "Adding Prometheus Community Helm Repo..."
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update

echo "Creating monitoring namespace..."
kubectl create namespace monitoring --dry-run=client -o yaml | kubectl apply -f -

echo "Deploying kube-prometheus-stack..."
helm upgrade --install kube-prometheus-stack prometheus-community/kube-prometheus-stack \
  --namespace monitoring \
  -f values/kube-prometheus-stack.yaml

echo "Applying custom Prometheus Rules..."
kubectl apply -f rules/app-alerts.yaml

echo "Monitoring stack deployed successfully."
echo "Access Grafana by port-forwarding:"
echo "kubectl port-forward svc/kube-prometheus-stack-grafana 8080:80 -n monitoring"
echo "Login with admin:admin"
