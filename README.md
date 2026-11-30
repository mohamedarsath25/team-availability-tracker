# Team Availability Tracker

A Flask and SQLite dashboard for viewing and updating team members' availability.

## Features
- Team list with name, role, and Available/Busy status
- Toggle updates the database through a PATCH endpoint
- Status and available count update on the frontend
- SQLite persistence

## Run locally
1. Install Python 3.9+
2. Create environment: `python -m venv venv`
3. Activate: Windows `venv\\Scripts\\activate`; macOS/Linux `source venv/bin/activate`
4. Install: `pip install -r requirements.txt`
5. Start: `python app.py`
6. Open http://127.0.0.1:5000

The `team.db` database and initial sample members are created automatically.
