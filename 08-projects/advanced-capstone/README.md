# advanced-capstone Architecture Document

## Overview
This capstone project demonstrates an end-to-end production deployment of a Vector Database (Qdrant) alongside a REST API layer, fully automated via CI/CD, orchestrated with Kubernetes, and provisioned using Terraform.

## Architecture Components

1. **Infrastructure as Code (Terraform)**
   - Provisions a managed Kubernetes Cluster (GKE/EKS)
   - Configures Cloud Storage/S3 for Qdrant Snapshots
   - Sets up IAM/Service Accounts for secure access

2. **Kubernetes Resources (Manifests/Helm)**
   - **Qdrant StatefulSet:** Deploy Qdrant in distributed mode.
   - **Persistent Volumes:** SSD-backed storage for fast vector retrieval.
   - **API Deployment:** Stateless API layer to interact with Qdrant.
   - **Ingress/Services:** Expose API via NGINX Ingress controller with TLS.

3. **CI/CD (GitHub Actions)**
   - **Terraform Pipeline:** `terraform plan` on PR, `terraform apply` on merge.
   - **Docker Pipeline:** Build and push the API container image to a registry.
   - **Deployment Pipeline:** Update Kubernetes manifests using GitOps or direct `kubectl` apply.

## Deployment Steps

1. Review and apply Terraform in `terraform/`
2. Configure GitHub Secrets for the CI/CD pipeline
3. Push changes to trigger GitHub Actions in `.github/workflows/`
4. Verify deployments in the Kubernetes cluster
