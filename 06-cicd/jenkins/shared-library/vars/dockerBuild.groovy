def call(Map args) {
    def imageName = args.imageName
    def dockerfile = args.dockerfile ?: 'Dockerfile'
    def contextPath = args.contextPath ?: '.'
    
    sh "docker build -t ${imageName} -f ${dockerfile} ${contextPath}"
}
