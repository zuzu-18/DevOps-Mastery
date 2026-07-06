def call(Map args) {
    def imageName = args.imageName
    def credentialsId = args.credentialsId
    
    if (credentialsId) {
        withCredentials([usernamePassword(credentialsId: credentialsId, usernameVariable: 'USER', passwordVariable: 'PASS')]) {
            // Assuming Docker Hub or similar basic auth registry. Adapt for GCR/ECR as needed.
            def registry = imageName.split('/')[0]
            if (registry.contains('gcr.io')) {
                sh "echo \$PASS | docker login -u _json_key --password-stdin https://${registry}"
            } else if (registry.contains('ecr')) {
                // Requires aws cli plugin/tools installed on agent
                sh "aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin ${registry}"
            } else {
                sh "echo \$PASS | docker login -u \$USER --password-stdin"
            }
            sh "docker push ${imageName}"
        }
    } else {
        // Fallback assuming agent is already authenticated
        sh "docker push ${imageName}"
    }
}
