# MLOps & AI Infrastructure Projects

This directory contains 10 modern, production-grade projects focused on the intersection of DevOps and Artificial Intelligence (MLOps/LLMOps). 

## Projects Overview

1. **`01-llm-gateway`**: Centralized AI API Gateway using LiteLLM to manage routing, fallbacks, rate-limiting, and API keys across OpenAI, Anthropic, and local models.
2. **`02-gpu-provisioning-gcp`**: Terraform configurations to dynamically provision GPU-enabled node pools (NVIDIA T4/A100) on GKE, including automated driver installation.
3. **`03-vllm-serving`**: Kubernetes manifests for high-throughput, low-latency open-source LLM serving using vLLM, including GPU resource requests and limits.
4. **`04-rag-infrastructure`**: Docker-compose setup for a complete Retrieval-Augmented Generation (RAG) backend (FastAPI, Redis, Qdrant).
5. **`05-llm-observability`**: Deployment configurations for Langfuse to monitor LLM token usage, latency, and costs.
6. **`06-keda-gpu-autoscaling`**: Event-driven Kubernetes autoscaling (KEDA) rules to scale GPU pods based on incoming prompt queue length (Prometheus metrics) rather than just CPU/Memory.
7. **`07-pr-reviewer-bot`**: A GitHub Actions workflow that uses AI (OpenAI/Claude) to automatically review Pull Requests for security issues, code smells, and best practices.
8. **`08-mlflow-tracking`**: Infrastructure for an MLflow Tracking Server backed by PostgreSQL (metadata) and S3 (artifacts) deployed on Kubernetes.
9. **`09-vector-db-cluster`**: Helm configurations for deploying a highly available, sharded Vector Database (Qdrant/Milvus) for enterprise search capabilities.
10. **`10-ai-cicd-eval`**: A CI/CD pipeline (Jenkins/GitHub Actions) that runs automated evaluation benchmarks (accuracy, toxicity, hallucination) before a model is promoted to production.
