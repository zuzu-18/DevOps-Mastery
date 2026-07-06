// Groovy script to parse a JSON payload (often used in Jenkins pipelines)
import groovy.json.JsonSlurper

def jsonPayload = '''
{
    "repository": "devops-mastery",
    "branch": "main",
    "commits": [
        {"id": "a1b2c3d", "message": "fix: update db password"},
        {"id": "e4f5g6h", "message": "feat: add groovy script"}
    ],
    "deploy_to_prod": true
}
'''

// 1. Initialize JsonSlurper
def slurper = new JsonSlurper()

// 2. Parse the text into a Groovy Map/Object
def parsedData = slurper.parseText(jsonPayload)

// 3. Access the data easily
println "Repository Name: ${parsedData.repository}"
println "Target Branch: ${parsedData.branch}"

if (parsedData.deploy_to_prod) {
    println "⚠️ Triggering Production Deployment!"
} else {
    println "Skipping production deployment."
}

println "Recent Commits:"
parsedData.commits.each { commit ->
    println " - [${commit.id}] ${commit.message}"
}
