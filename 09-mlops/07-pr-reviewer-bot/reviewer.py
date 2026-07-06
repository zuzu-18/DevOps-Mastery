import os
import requests
from github import Github

# CI/CD Environment Variables
GITHUB_TOKEN = os.getenv('GITHUB_TOKEN')
OPENAI_API_KEY = os.getenv('OPENAI_API_KEY')
REPO_NAME = os.getenv('REPO_NAME')
PR_NUMBER = int(os.getenv('PR_NUMBER', 0))

def get_pr_diff(repo, pr_num):
    """Fetches the raw diff of the pull request."""
    pr = repo.get_pull(pr_num)
    diff_url = pr.diff_url
    headers = {
        'Authorization': f'token {GITHUB_TOKEN}', 
        'Accept': 'application/vnd.github.v3.diff'
    }
    response = requests.get(diff_url, headers=headers)
    return response.text, pr

def review_code_with_ai(diff):
    """Sends the diff to OpenAI for security and best-practice analysis."""
    headers = {
        'Authorization': f'Bearer {OPENAI_API_KEY}',
        'Content-Type': 'application/json'
    }
    
    prompt = (
        "Review the following code changes (git diff). "
        "Provide concise feedback focusing on:\n"
        "1. Security vulnerabilities\n"
        "2. Performance issues\n"
        "3. Architectural flaws\n"
        "4. DevOps/Cloud best practices\n\n"
        f"Diff:\n{diff}"
    )
    
    data = {
        "model": "gpt-4",
        "messages": [
            {
                "role": "system", 
                "content": "You are a Principal DevOps and Security Engineer reviewing a Pull Request. Be strict but constructive."
            },
            {"role": "user", "content": prompt}
        ]
    }
    
    response = requests.post('https://api.openai.com/v1/chat/completions', headers=headers, json=data)
    
    if response.status_code == 200:
        return response.json()['choices'][0]['message']['content']
    return f"AI Review failed. Status Code: {response.status_code}\n{response.text}"

def main():
    if not all([GITHUB_TOKEN, OPENAI_API_KEY, REPO_NAME, PR_NUMBER]):
        print("Missing required environment variables. Exiting.")
        return

    g = Github(GITHUB_TOKEN)
    repo = g.get_repo(REPO_NAME)
    
    diff, pr = get_pr_diff(repo, PR_NUMBER)
    
    if not diff.strip():
        print("No code changes found in diff.")
        return
        
    print("Sending diff to AI for review...")
    feedback = review_code_with_ai(diff)
    
    print("Posting feedback to GitHub PR...")
    pr.create_issue_comment(f"🤖 **Automated AI Code Review**\n\n{feedback}")
    print("Review posted successfully.")

if __name__ == "__main__":
    main()
