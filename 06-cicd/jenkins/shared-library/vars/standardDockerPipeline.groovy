def call(Map config = [:]) {
    pipeline {
        agent any
        
        environment {
            DOCKER_IMAGE = "${config.imageName ?: 'my-app'}"
            DOCKER_REGISTRY = "${config.registry ?: 'gcr.io/my-project'}"
            IMAGE_TAG = "${env.BUILD_NUMBER}-${env.GIT_COMMIT[0..7]}"
            FULL_IMAGE_NAME = "${DOCKER_REGISTRY}/${DOCKER_IMAGE}:${IMAGE_TAG}"
        }
        
        stages {
            stage('Checkout') {
                steps {
                    checkout scm
                }
            }
            
            stage('Lint & Test') {
                steps {
                    script {
                        echo "Running linters and tests..."
                        // Add specific lint/test commands here based on language
                        // sh 'npm ci && npm test'
                    }
                }
            }
            
            stage('Build Docker Image') {
                steps {
                    script {
                        echo "Building image: ${FULL_IMAGE_NAME}"
                        dockerBuild(imageName: FULL_IMAGE_NAME, dockerfile: config.dockerfile ?: 'Dockerfile')
                    }
                }
            }
            
            stage('Push to Registry') {
                steps {
                    script {
                        echo "Pushing image to registry..."
                        dockerPush(imageName: FULL_IMAGE_NAME, credentialsId: config.credentialsId)
                    }
                }
            }
            
            stage('Update Manifests') {
                when {
                    expression { return config.updateManifests == true }
                }
                steps {
                    script {
                        echo "Updating K8s manifests with new image tag: ${IMAGE_TAG}"
                        // Implementation for updating k8s manifests (e.g. kustomize edit set image)
                    }
                }
            }
        }
        
        post {
            always {
                cleanWs()
            }
            success {
                echo "Pipeline completed successfully!"
                // notifySlack(status: 'SUCCESS')
            }
            failure {
                echo "Pipeline failed!"
                // notifySlack(status: 'FAILURE')
            }
        }
    }
}
