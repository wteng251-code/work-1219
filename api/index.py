import json
from pathlib import Path

from flask import Flask, jsonify

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
PUBLIC_DIR = BASE_DIR / "public"

app = Flask(__name__, static_folder=str(PUBLIC_DIR), static_url_path="")
app.json.ensure_ascii = False


def load_json(filename: str) -> list[dict]:
    """Load a JSON list from the data directory."""
    file_path = DATA_DIR / filename
    with file_path.open("r", encoding="utf-8") as f:
        return json.load(f)


@app.get("/")
def home():
    """Serve the static index page during local development."""
    return app.send_static_file("index.html")


@app.get("/api/health")
def health():
    """Health check endpoint for deployment verification."""
    return jsonify({"status": "ok"})


@app.get("/api/projects")
def get_projects():
    """Return portfolio projects from data/projects.json."""
    projects = load_json("projects.json")
    return jsonify({"projects": projects, "count": len(projects)})


@app.get("/api/posts")
def get_posts():
    """Return blog posts from data/posts.json."""
    posts = load_json("posts.json")
    return jsonify({"posts": posts, "count": len(posts)})


@app.get("/api/posts/<slug>")
def get_post(slug: str):
    """Return a single blog post by slug."""
    posts = load_json("posts.json")
    post = next((item for item in posts if item.get("slug") == slug), None)
    if post is None:
        return jsonify({"error": "Post not found"}), 404
    return jsonify({"post": post})


if __name__ == "__main__":
    app.run(debug=True)
