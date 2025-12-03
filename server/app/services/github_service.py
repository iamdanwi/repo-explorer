import requests
import base64
import os
from typing import List, Dict

GITHUB_TOKEN = os.getenv("GITHUB_TOKEN")
HEADERS = {"Authorization": f"token {GITHUB_TOKEN}"} if GITHUB_TOKEN else {}

def parse_github_url(url: str):
    # Example: https://github.com/owner/repo
    parts = url.rstrip("/").split("/")
    if len(parts) < 2:
        raise ValueError("Invalid GitHub URL")
    return parts[-2], parts[-1]

def fetch_repo_content(repo_url: str, token: str = None) -> List[Dict[str, str]]:
    owner, repo = parse_github_url(repo_url)
    
    # Use provided token or fallback to env var
    github_token = token or GITHUB_TOKEN
    headers = {"Authorization": f"token {github_token}"} if github_token else {}
    
    api_url = f"https://api.github.com/repos/{owner}/{repo}/git/trees/main?recursive=1"
    
    # Try 'master' if 'main' fails, or fetch default branch first. 
    # For simplicity, let's try fetching default branch info first.
    repo_info = requests.get(f"https://api.github.com/repos/{owner}/{repo}", headers=headers).json()
    default_branch = repo_info.get("default_branch", "main")
    
    api_url = f"https://api.github.com/repos/{owner}/{repo}/git/trees/{default_branch}?recursive=1"
    response = requests.get(api_url, headers=headers)
    
    if response.status_code != 200:
        raise Exception(f"Failed to fetch repo tree: {response.text}")
    
    tree = response.json().get("tree", [])
    files_data = []
    
    for item in tree:
        if item["type"] == "blob":
            path = item["path"]
            # Filter for text files (basic filtering)
            if any(path.endswith(ext) for ext in [".py", ".js", ".ts", ".tsx", ".md", ".txt", ".html", ".css", ".json"]):
                # Fetch content
                blob_url = item["url"]
                blob_resp = requests.get(blob_url, headers=headers)
                if blob_resp.status_code == 200:
                    content = base64.b64decode(blob_resp.json()["content"]).decode("utf-8", errors="ignore")
                    files_data.append({"path": path, "content": content})
                    
    return files_data
