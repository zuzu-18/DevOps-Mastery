# This expands on the previous GKE setup to add a specific GPU node pool
resource "google_container_node_pool" "gpu_nodes" {
  name       = "${var.cluster_name}-gpu-pool"
  location   = var.zone
  cluster    = var.cluster_name
  node_count = 1

  node_config {
    machine_type = "n1-standard-4" # GPUs require N1 or specific A2/G2 machine types
    
    # Attach NVIDIA T4 GPU
    guest_accelerator {
      type  = "nvidia-tesla-t4"
      count = 1
    }

    # GCP automatically installs NVIDIA drivers when this is set for COS
    # Need to deploy DaemonSet for GPU drivers on standard ubuntu
    
    oauth_scopes = [
      "https://www.googleapis.com/auth/logging.write",
      "https://www.googleapis.com/auth/monitoring",
    ]

    labels = {
      env = var.environment
      type = "gpu-node"
    }
    
    # Taint the node so only Pods that specifically request GPU tolerate it
    taint {
      key    = "nvidia.com/gpu"
      value  = "present"
      effect = "NO_SCHEDULE"
    }

    tags = ["gke-gpu-node"]
  }

  management {
    auto_repair  = true
    auto_upgrade = true
  }
}
