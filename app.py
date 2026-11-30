from flask import Flask, render_template, jsonify, request
import sqlite3
from pathlib import Path

app = Flask(__name__)
DB_PATH = Path(__file__).with_name("team.db")

TEAM = [
    ("Alex Rivers", "Senior Developer", 1),
    ("Samantha Chen", "UX Designer", 0),
    ("Jordan Taylor", "Project Manager", 1),
    ("Maria Garcia", "Marketing Lead", 1),
    ("Daniel Brooks", "Data Analyst", 0),
]

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def initialize_db():
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS team_members (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL UNIQUE,
                role TEXT NOT NULL,
                available INTEGER NOT NULL DEFAULT 0
            )
        """)
        for name, role, available in TEAM:
            conn.execute(
                "INSERT OR IGNORE INTO team_members (name, role, available) VALUES (?, ?, ?)",
                (name, role, available)
            )

@app.route("/")
def index():
    return render_template("index.html")

@app.get("/api/team")
def get_team():
    with get_db() as conn:
        rows = conn.execute(
            "SELECT id, name, role, available FROM team_members ORDER BY id"
        ).fetchall()
    return jsonify([dict(row) for row in rows])

@app.patch("/api/team/<int:member_id>/availability")
def update_availability(member_id):
    data = request.get_json(silent=True) or {}
    if "available" not in data or not isinstance(data["available"], bool):
        return jsonify({"error": "The available field must be true or false."}), 400

    with get_db() as conn:
        cur = conn.execute(
            "UPDATE team_members SET available = ? WHERE id = ?",
            (int(data["available"]), member_id)
        )
        if cur.rowcount == 0:
            return jsonify({"error": "Team member not found."}), 404
        row = conn.execute(
            "SELECT id, name, role, available FROM team_members WHERE id = ?",
            (member_id,)
        ).fetchone()
    return jsonify(dict(row))

if __name__ == "__main__":
    initialize_db()
    app.run(debug=True)
