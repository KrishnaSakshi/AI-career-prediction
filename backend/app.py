import os
import hashlib
import json
import re
import certifi
from datetime import datetime, timezone
import joblib
import numpy as np
import pandas as pd
from bson import ObjectId
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from google import genai
from pymongo import MongoClient
import requests as http_requests

# Resume Analyzer imports
from resume_analyzer.routes import resume_bp
from resume_analyzer.extractors import extract_resume_text
from resume_analyzer.ats_scorer import calculate_ats_score
from resume_analyzer.career_matcher import analyze_resume_vs_career
from resume_analyzer.recommendtaions import generate_resume_recommendations

load_dotenv()

# ---------------------------------------------------------------------------
# Flask App
# ---------------------------------------------------------------------------
app = Flask(__name__)
CORS(app)
# Resume upload configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'pdf', 'docx', 'txt'}
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS
# ---------------------------------------------------------------------------
# MongoDBclear
# ---------------------------------------------------------------------------
# mongo_client = MongoClient(os.getenv("MONGO_URI"))
mongo_client = MongoClient(
    os.getenv("MONGO_URI"),
    tls=True,
    tlsCAFile=certifi.where()
)
db = mongo_client["AIPowered"]
users_col = db["users"]
predictions_col = db["predictions"]
plans_col = db["plans"]
chat_col = db["chat_history"]
jobs_col = db["jobs"]
resume_col = db["resume_analyses"]  

# ---------------------------------------------------------------------------
# ML Model
# ---------------------------------------------------------------------------
model = joblib.load(os.path.join(os.path.dirname(__file__), "career_model.pkl"))

# ---------------------------------------------------------------------------
# Gemini Client
# ---------------------------------------------------------------------------
gemini = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
GEMINI_MODEL = "gemini-2.5-flash"

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _hash_pw(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()


def _oid(id_str: str) -> ObjectId:
    return ObjectId(id_str)


def _serialize(doc):
    """Convert MongoDB document to JSON-safe dict."""
    if doc is None:
        return None
    if isinstance(doc, list):
        return [_serialize(d) for d in doc]
    if isinstance(doc, dict):
        out = {}
        for k, v in doc.items():
            if isinstance(v, ObjectId):
                out[k] = str(v)
            elif isinstance(v, datetime):
                out[k] = v.isoformat()
            elif isinstance(v, dict):
                out[k] = _serialize(v)
            elif isinstance(v, list):
                out[k] = _serialize(v)
            else:
                out[k] = v
        return out
    return doc


def _now():
    return datetime.now(timezone.utc)


def _parse_gemini_json(text: str):
    """Extract JSON from Gemini response which may contain markdown fences."""
    cleaned = re.sub(r"```(?:json)?\s*", "", text).strip()
    cleaned = re.sub(r"```\s*$", "", cleaned).strip()
    return json.loads(cleaned)


# =========================================================================
# AUTH
# =========================================================================

@app.route("/api/auth/signup", methods=["POST"])
def signup():
    data = request.get_json()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    name = data.get("name", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    if users_col.find_one({"email": email}):
        return jsonify({"error": "Email already registered"}), 409

    first_name = name.split()[0] if name else ""
    last_name = " ".join(name.split()[1:]) if name else ""

    user = {
        "email": email,
        "password_hash": _hash_pw(password),
        "created_at": _now(),
        "profile": {
            "firstName": first_name,
            "lastName": last_name,
            "role": "Student",
            "industry": "technology",
            "experience": "0-1",
            "skills": [],
            "tools": [],
            "certifications": [],
            "education": {
                "institution": "",
                "degree": "",
                "field": "",
                "startYear": "",
                "endYear": "",
            },
            "links": {"linkedin": "", "github": "", "portfolio": ""},
            "phone": "",
            "country": "",
            "city": "",
            "dob": "",
            "nationality": "",
            "bio": "",
        },
    }
    result = users_col.insert_one(user)
    return jsonify({"user_id": str(result.inserted_id), "email": email, "name": name}), 201


@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    user = users_col.find_one({"email": email})
    if not user or user["password_hash"] != _hash_pw(password):
        return jsonify({"error": "Invalid email or password"}), 401

    return jsonify({
        "user_id": str(user["_id"]),
        "email": user["email"],
        "name": f'{user["profile"]["firstName"]} {user["profile"]["lastName"]}'.strip(),
        "profile": _serialize(user["profile"]),
    })


# =========================================================================
# PROFILE
# =========================================================================

@app.route("/api/profile", methods=["GET"])
def get_profile():
    user_id = request.args.get("user_id")
    if not user_id:
        return jsonify({"error": "user_id required"}), 400
    user = users_col.find_one({"_id": _oid(user_id)})
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify({"profile": _serialize(user["profile"]), "email": user["email"]})


@app.route("/api/profile", methods=["POST"])
def update_profile():
    data = request.get_json()
    user_id = data.get("user_id")
    profile = data.get("profile")
    if not user_id or not profile:
        return jsonify({"error": "user_id and profile required"}), 400
    users_col.update_one({"_id": _oid(user_id)}, {"$set": {"profile": profile}})
    return jsonify({"status": "saved"})


# =========================================================================
# ML PREDICT
# =========================================================================

@app.route("/api/predict", methods=["POST"])
def predict():
    data = request.get_json()
    user_id = data.get("user_id")
    skills = data.get("skills", [])
    interests = data.get("interests", [])
    experience_level = data.get("experience_level", "Beginner")

    if not skills or not interests:
        return jsonify({"error": "skills and interests are required"}), 400

    skill_str = "|".join(skills)
    interest_str = "|".join(interests)

    df = pd.DataFrame([{
        "Skill": skill_str,
        "Interest": interest_str,
        "Experience_Level": experience_level,
    }])

    try:
        probabilities = model.predict_proba(df)[0]
        top_indices = np.argsort(probabilities)[-2:][::-1]
        predictions = [
            {"career": model.classes_[i], "confidence": round(float(probabilities[i]) * 100, 1)}
            for i in top_indices
        ]
    except Exception:
        prediction = model.predict(df)[0]
        predictions = [{"career": prediction, "confidence": 100.0}]

    pred_doc = {
        "user_id": _oid(user_id) if user_id else None,
        "created_at": _now(),
        "input_skills": skills,
        "input_interests": interests,
        "input_experience": experience_level,
        "predictions": predictions,
    }
    predictions_col.insert_one(pred_doc)

    return jsonify({"predictions": predictions})


# =========================================================================
# GENERATE PLAN (Gemini)
# =========================================================================

@app.route("/api/generate-plan", methods=["POST"])
def generate_plan():
    data = request.get_json()
    user_id = data.get("user_id")
    predictions = data.get("predictions", [])
    skills = data.get("skills", [])
    interests = data.get("interests", [])
    experience_level = data.get("experience_level", "Beginner")

    if not predictions:
        return jsonify({"error": "predictions required"}), 400

    careers_text = "\n".join(
        f"  {i+1}. {p['career']} ({p['confidence']}% confidence)"
        for i, p in enumerate(predictions)
    )

    prompt = f"""You are a career planning assistant for B.Tech students in India.
Based on an ML model's career predictions, generate a detailed career development plan.

ML Model Predictions:
{careers_text}

Student's Current Skills: {', '.join(skills)}
Student's Interests: {', '.join(interests)}
Experience Level: {experience_level}

Generate a JSON career plan with this EXACT structure (respond ONLY with valid JSON, no markdown):
{{
  "title": "Your Path to [Top Career]",
  "summary": "2-3 sentence summary",
  "predicted_careers": [
    {{"career": "string", "confidence": number, "description": "one line description"}}
  ],
  "goals": [
    {{"goal": "string", "timeline": "e.g. 3 months", "steps": ["step1", "step2", "step3"]}}
  ],
  "skills_to_develop": [
    {{"name": "skill name", "priority": "high/medium/low", "category": "technical/soft"}}
  ],
  "tools_to_learn": [
    {{"name": "tool name", "purpose": "what it's used for"}}
  ],
  "certifications": [
    {{"name": "cert name", "provider": "provider", "timeline": "when to get it"}}
  ],
  "courses": [
    {{"name": "course name", "platform": "Coursera/Udemy/etc", "url": "url or empty", "duration": "4 weeks"}}
  ],
  "milestones": [
    {{"milestone": "description", "deadline": "relative time like Month 3", "phase": 1}}
  ],
  "timeline_phases": [
    {{"phase": 1, "title": "Phase Name", "duration": "3 months", "focus": "what to focus on", "tasks": ["task1", "task2"]}}
  ]
}}

Include 3-4 goals, 6-8 skills, 4-5 tools, 2-3 certifications, 4-5 courses, 4-6 milestones, and 3-4 timeline phases.
Make it realistic and actionable for an Indian B.Tech student."""

    try:
        response = gemini.models.generate_content(model=GEMINI_MODEL, contents=prompt)
        plan_data = _parse_gemini_json(response.text)
    except Exception as e:
        return jsonify({"error": f"Failed to generate plan: {str(e)}"}), 500

    plan_doc = {
        "user_id": _oid(user_id), #,
        "created_at": _now(),
        "updated_at": _now(),
        **plan_data,
        "progress": {
            "completed_skills": [],
            "completed_tools": [],
            "completed_certs": [],
            "completed_milestones": [],
            "completed_courses": []  
        },
    }

    if user_id:
        plans_col.delete_many({"user_id": _oid(user_id)})
    result = plans_col.insert_one(plan_doc)

    plan_data["_id"] = str(result.inserted_id)
    return jsonify({"plan": plan_data})


# =========================================================================
# CHAT (Gemini)
# =========================================================================

@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json()
    user_id = data.get("user_id")
    message = data.get("message", "")

    if not message:
        return jsonify({"error": "message required"}), 400

    # Load user context
    plan = None
    prediction = None
    if user_id:
        plan = plans_col.find_one({"user_id": _oid(user_id)}, sort=[("created_at", -1)])
        prediction = predictions_col.find_one({"user_id": _oid(user_id)}, sort=[("created_at", -1)])

    # Load or create chat history
    chat_doc = None
    if user_id:
        chat_doc = chat_col.find_one({"user_id": _oid(user_id)})

    # messages_history = chat_doc["messages"] if chat_doc else [] if chat_doc else []
    messages_history = chat_doc["messages"] if chat_doc else []
      

    # Build system context
    context_parts = ["You are a professional career guidance counselor for B.Tech students in India. Provide helpful, actionable advice on career planning, skill development, job searching, and professional growth. Be encouraging and specific."]

    if prediction:
        careers = ", ".join(f"{p['career']} ({p['confidence']}%)" for p in prediction.get("predictions", []))
        context_parts.append(f"\nThe student's ML-predicted career paths are: {careers}")
        context_parts.append(f"Their skills: {', '.join(prediction.get('input_skills', []))}")
        context_parts.append(f"Their interests: {', '.join(prediction.get('input_interests', []))}")

    if plan:
        context_parts.append(f"\nThey have a career plan titled: {plan.get('title', 'N/A')}")
        context_parts.append(f"Plan summary: {plan.get('summary', 'N/A')}")

    system_context = "\n".join(context_parts)

    # Build conversation for Gemini
    conversation = f"System Instructions: {system_context}\n\n"
    for msg in messages_history[-20:]:  # Last 20 messages for context
        role = "User" if msg["role"] == "user" else "Assistant"
        conversation += f"{role}: {msg['content']}\n\n"
    conversation += f"User: {message}\n\nAssistant:"

    try:
        response = gemini.models.generate_content(model=GEMINI_MODEL, contents=conversation)
        assistant_message = response.text
    except Exception as e:
        return jsonify({"error": f"Chat failed: {str(e)}"}), 500

    # Update chat history
    now = _now()
    new_messages = [
        {"role": "user", "content": message, "timestamp": now.isoformat()},
        {"role": "assistant", "content": assistant_message, "timestamp": now.isoformat()},
    ]

    if user_id:
        if chat_doc:
            chat_col.update_one(
                {"_id": chat_doc["_id"]},
                {"$push": {"messages": {"$each": new_messages}}},
            )
        else:
            chat_col.insert_one({
                "user_id": _oid(user_id),
                "created_at": now,
                "messages": new_messages,
            })

    return jsonify({
        "response": assistant_message,
        "messages": _serialize(messages_history + new_messages),
    })


@app.route("/api/chat/history", methods=["GET"])
def chat_history():
    user_id = request.args.get("user_id")
    if not user_id:
        return jsonify({"error": "user_id required"}), 400

    chat_doc = chat_col.find_one({"user_id": _oid(user_id)})
    messages = chat_doc["messages"] if chat_doc else []
    return jsonify({"messages": _serialize(messages)})


# =========================================================================
# DASHBOARD
# =========================================================================

@app.route("/api/dashboard", methods=["GET"])
def dashboard():
    user_id = request.args.get("user_id")
    if not user_id:
        return jsonify({"error": "user_id required"}), 400

    user = users_col.find_one({"_id": _oid(user_id)})
    plan = plans_col.find_one({"user_id": _oid(user_id)}, sort=[("created_at", -1)])
    prediction = predictions_col.find_one({"user_id": _oid(user_id)}, sort=[("created_at", -1)])

    if not plan:
        return jsonify({"has_plan": False, "message": "No career plan yet. Visit Career Guidance to get started."})

    progress = plan.get("progress", {})
    profile = user["profile"] if user else {}

    # Skills analysis
    plan_skills = [s["name"] for s in plan.get("skills_to_develop", [])]
    completed_skills = progress.get("completed_skills", [])
    user_skills = profile.get("skills", [])
    all_known_skills = list(set(completed_skills + user_skills))
    total_skills = len(set(plan_skills + all_known_skills))
    skills_coverage = round(len(all_known_skills) / max(total_skills, 1) * 100)

    skill_items = []
    for s in all_known_skills:
        skill_items.append({"name": s, "status": "known"})
    for s in plan_skills:
        if s not in all_known_skills:
            skill_items.append({"name": s, "status": "recommended"})

    # Tools analysis
    plan_tools = [t["name"] for t in plan.get("tools_to_learn", [])]
    completed_tools = progress.get("completed_tools", [])
    user_tools = profile.get("tools", [])
    all_known_tools = list(set(completed_tools + user_tools))
    total_tools = len(set(plan_tools + all_known_tools))
    tools_coverage = round(len(all_known_tools) / max(total_tools, 1) * 100)

    tool_items = []
    for t in all_known_tools:
        tool_items.append({"name": t, "status": "known"})
    for t in plan_tools:
        if t not in all_known_tools:
            tool_items.append({"name": t, "status": "recommended"})

    # Certifications analysis
    plan_certs = [c["name"] for c in plan.get("certifications", [])]
    completed_certs = progress.get("completed_certs", [])
    user_certs = profile.get("certifications", [])
    all_known_certs = list(set(completed_certs + user_certs))
    total_certs = len(set(plan_certs + all_known_certs))
    certs_coverage = round(len(all_known_certs) / max(total_certs, 1) * 100)

    cert_items = []
    for c in all_known_certs:
        cert_items.append({"name": c, "status": "known"})
    for c in plan_certs:
        if c not in all_known_certs:
            cert_items.append({"name": c, "status": "recommended"})

    overall_readiness = round((skills_coverage + tools_coverage + certs_coverage) / 3)

    # Career recommendations from predictions
    career_recs = []
    if prediction:
        for p in prediction.get("predictions", []):
            career_recs.append({
                "title": p["career"],
                "match": p["confidence"],
                "description": f"Based on your skills and interests, {p['career']} is a strong match.",
                "skillsYouHave": all_known_skills[:5],
                "skillsNeeded": [s for s in plan_skills if s not in all_known_skills][:5],
            })

    career_fit_roles = []
    if prediction:
        for p in prediction.get("predictions", []):
            career_fit_roles.append({"name": p["career"], "match": p["confidence"]})

    return jsonify({
        "has_plan": True,
        "user": {
            "name": profile.get("firstName", "User"),
            "lastUpdated": plan.get("updated_at", plan.get("created_at", _now())).strftime("%d/%m/%Y") if isinstance(plan.get("updated_at"), datetime) else str(plan.get("updated_at", "")),
        },
        "overallReadiness": overall_readiness,
        "skills": {
            "coverage": skills_coverage,
            "acquired": len(all_known_skills),
            "total": total_skills,
            "recommended": len(plan_skills),
            "items": skill_items,
        },
        "tools": {
            "coverage": tools_coverage,
            "mastered": len(all_known_tools),
            "total": total_tools,
            "recommended": len(plan_tools),
            "items": tool_items,
        },
        "certifications": {
            "coverage": certs_coverage,
            "earned": len(all_known_certs),
            "total": total_certs,
            "recommended": len(plan_certs),
            "items": cert_items,
        },
        "careerRecommendations": career_recs,
        "careerFit": {"roles": career_fit_roles},
    })


# =========================================================================
# PLAN
# =========================================================================

@app.route("/api/plan", methods=["GET"])
def get_plan():
    user_id = request.args.get("user_id")
    if not user_id:
        return jsonify({"error": "user_id required"}), 400

    plan = plans_col.find_one({"user_id": _oid(user_id)}, sort=[("created_at", -1)])
    if not plan:
        return jsonify({"has_plan": False})

    return jsonify({"has_plan": True, "plan": _serialize(plan)})


@app.route("/api/plan/progress", methods=["POST"])
def update_progress():
    data = request.get_json()
    user_id = data.get("user_id")
    item_type = data.get("type")  # "skill", "tool", "cert", "milestone"
    item = data.get("item")
    completed = data.get("completed", True)

    if not user_id or not item_type or not item:
        return jsonify({"error": "user_id, type, and item required"}), 400

    field_map = {
        "skill": "progress.completed_skills",
        "tool": "progress.completed_tools",
        "cert": "progress.completed_certs",
        "milestone": "progress.completed_milestones",
        "course": "progress.completed_courses",
    }

    field = field_map.get(item_type)
    if not field:
        return jsonify({"error": "Invalid type. Use: skill, tool, cert, milestone,course"}), 400

    plan = plans_col.find_one({"user_id": _oid(user_id)}, sort=[("created_at", -1)])
    if not plan:
        return jsonify({"error": "No plan found"}), 404

    if completed:
        plans_col.update_one({"_id": plan["_id"]}, {"$addToSet": {field: item}, "$set": {"updated_at": _now()}})
    else:
        plans_col.update_one({"_id": plan["_id"]}, {"$pull": {field: item}, "$set": {"updated_at": _now()}})

    updated_plan = plans_col.find_one({"_id": plan["_id"]})
    return jsonify({"status": "updated", "progress": _serialize(updated_plan.get("progress", {}))})


# =========================================================================
# JOBS (Real jobs from JSearch API)
# =========================================================================

JSEARCH_API_KEY = os.getenv("JSEARCH_API_KEY", "")

def _fetch_jsearch_jobs(query, location="India", num_pages=1):
    """Fetch real jobs from JSearch API (RapidAPI)."""
    url = "https://jsearch.p.rapidapi.com/search"
    headers = {
        "X-RapidAPI-Key": JSEARCH_API_KEY,
        "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
    }
    params = {
        "query": f"{query} in {location}",
        "page": "1",
        "num_pages": str(num_pages),
        "date_posted": "month",
    }

    resp = http_requests.get(url, headers=headers, params=params, timeout=15)
    resp.raise_for_status()
    return resp.json().get("data", [])


def _compute_skill_match(job_data, user_skills):
    """Compute how well a job matches user's skills."""
    job_text = (
        (job_data.get("job_title", "") + " " +
         job_data.get("job_description", "") + " " +
         " ".join(job_data.get("job_required_skills") or []))
    ).lower()

    matched = [s for s in user_skills if s.lower() in job_text]
    match_pct = round(len(matched) / max(len(user_skills), 1) * 100) if user_skills else 50
    return matched, max(match_pct, 30)  # Minimum 30% since query already filtered


@app.route("/api/jobs", methods=["GET"])
def get_jobs():
    user_id = request.args.get("user_id")
    refresh = request.args.get("refresh", "false") == "true"

    if not user_id:
        return jsonify({"error": "user_id required"}), 400

    # Check cache first (unless refresh requested)
    if not refresh:
        cached = jobs_col.find_one({"user_id": _oid(user_id)})
        if cached:
            jobs_data = cached["jobs"]
            total = len(jobs_data)
            high_matches = len([j for j in jobs_data if j.get("match", 0) >= 80])
            career_matches = len([j for j in jobs_data if j.get("match", 0) >= 70])
            return jsonify({
                "stats": {"total": total, "career_plan_matches": career_matches, "high_skill_matches": high_matches},
                "jobs": jobs_data,
            })

    # Get user's prediction and skills
    prediction = predictions_col.find_one({"user_id": _oid(user_id)}, sort=[("created_at", -1)])
    user = users_col.find_one({"_id": _oid(user_id)})
    profile = user["profile"] if user else {}

    if not prediction:
        return jsonify({"stats": {"total": 0, "career_plan_matches": 0, "high_skill_matches": 0}, "jobs": []})

    top_career = prediction["predictions"][0]["career"]
    user_skills = list(set(profile.get("skills", []) + prediction.get("input_skills", [])))

    # Fetch real jobs from JSearch API
    jobs_data = []

    if JSEARCH_API_KEY and JSEARCH_API_KEY != "your-rapidapi-key-here":
        try:
            raw_jobs = _fetch_jsearch_jobs(top_career, "India", num_pages=1)

            for idx, job in enumerate(raw_jobs[:15], 1):
                matched_skills, match_pct = _compute_skill_match(job, user_skills)

                # Build apply link
                apply_link = job.get("job_apply_link", "")

                jobs_data.append({
                    "id": idx,
                    "title": job.get("job_title", "N/A"),
                    "company": job.get("employer_name", "N/A"),
                    "location": f"{job.get('job_city', '')} {job.get('job_state', '')}, {job.get('job_country', 'India')}".strip(", "),
                    "type": "Full-time" if job.get("job_employment_type") == "FULLTIME" else job.get("job_employment_type", "Full-time"),
                    "experience": job.get("job_required_experience", {}).get("experience", "Not specified") if isinstance(job.get("job_required_experience"), dict) else "Not specified",
                    "salary": _format_salary(job),
                    "description": (job.get("job_description", "") or "")[:300] + "...",
                    "matchingSkills": matched_skills if matched_skills else user_skills[:3],
                    "match": match_pct,
                    "matchNote": f"This role matches your {top_career} career path." + (f" Your skills in {', '.join(matched_skills[:3])} are relevant." if matched_skills else ""),
                    "apply_link": apply_link,
                    "source": job.get("job_publisher", "JSearch"),
                    "posted_date": job.get("job_posted_at_datetime_utc", ""),
                    "employer_logo": job.get("employer_logo", ""),
                })
        except Exception as e:
            print(f"JSearch API error: {e}")
            # Fallback: generate apply links to real job portals
            jobs_data = _generate_fallback_jobs(top_career, user_skills)
    else:
        # No API key: generate jobs with real portal links
        jobs_data = _generate_fallback_jobs(top_career, user_skills)

    # Cache in MongoDB
    jobs_col.delete_many({"user_id": _oid(user_id)})
    jobs_col.insert_one({
        "user_id": _oid(user_id),
        "generated_at": _now(),
        "career_path": top_career,
        "jobs": jobs_data,
    })

    total = len(jobs_data)
    high_matches = len([j for j in jobs_data if j.get("match", 0) >= 80])
    career_matches = len([j for j in jobs_data if j.get("match", 0) >= 70])

    return jsonify({
        "stats": {"total": total, "career_plan_matches": career_matches, "high_skill_matches": high_matches},
        "jobs": jobs_data,
    })


def _format_salary(job):
    """Format salary from JSearch data."""
    min_sal = job.get("job_min_salary")
    max_sal = job.get("job_max_salary")
    currency = job.get("job_salary_currency", "INR")
    period = job.get("job_salary_period", "YEAR")

    if min_sal and max_sal:
        if currency == "INR" and period == "YEAR":
            return f"{min_sal/100000:.1f}-{max_sal/100000:.1f} LPA"
        return f"{currency} {min_sal:,.0f}-{max_sal:,.0f}/{period.lower()}"
    return "Not disclosed"


def _generate_fallback_jobs(career, user_skills):
    """Generate job entries with real portal apply links when JSearch API key is not available."""
    import urllib.parse

    query = urllib.parse.quote(f"{career} fresher")
    skills_query = urllib.parse.quote(" ".join(user_skills[:3]))

    portals = [
        {"name": "LinkedIn", "base": f"https://www.linkedin.com/jobs/search/?keywords={query}&location=India"},
        {"name": "Naukri", "base": f"https://www.naukri.com/{urllib.parse.quote(career.lower().replace(' ', '-'))}-jobs"},
        {"name": "Indeed", "base": f"https://www.indeed.co.in/jobs?q={query}&l=India"},
        {"name": "Glassdoor", "base": f"https://www.glassdoor.co.in/Job/india-{urllib.parse.quote(career.lower())}-jobs-SRCH_IL.0,5_IN115_KO6,20.htm"},
        {"name": "Internshala", "base": f"https://internshala.com/jobs/{urllib.parse.quote(career.lower().replace(' ', '-'))}-jobs"},
    ]

    jobs = []
    for idx, portal in enumerate(portals, 1):
        jobs.append({
            "id": idx,
            "title": f"{career} Opportunities",
            "company": f"Search on {portal['name']}",
            "location": "India (Multiple Cities)",
            "type": "Full-time",
            "experience": "Fresher / 0-2 years",
            "salary": "Varies",
            "description": f"Browse real {career} job openings on {portal['name']}. Filter by location, experience, and salary to find the perfect match for your skills.",
            "matchingSkills": user_skills[:4],
            "match": 85 - (idx * 3),
            "matchNote": f"Search {portal['name']} for {career} roles matching your skills.",
            "apply_link": portal["base"],
            "source": portal["name"],
            "posted_date": "",
            "employer_logo": "",
        })

    return jobs


# =========================================================================
# TRAIN MODEL (optional utility)
# =========================================================================

@app.route("/api/retrain", methods=["POST"])
def retrain_model():
    """Re-train the ML model from the CSV dataset."""
    global model
    try:
        from sklearn.pipeline import Pipeline
        from sklearn.feature_extraction.text import TfidfVectorizer
        from sklearn.compose import ColumnTransformer
        from sklearn.ensemble import RandomForestClassifier

        csv_path = os.path.join(os.path.dirname(__file__), "career_dataset_1500_pipe.csv")
        df = pd.read_csv(csv_path)

        X = df[["Skill", "Interest", "Experience_Level"]]
        y = df["Career_Path"]

        preprocessor = ColumnTransformer([
            ("skill_tfidf", TfidfVectorizer(token_pattern=r"[^|]+"), "Skill"),
            ("interest_tfidf", TfidfVectorizer(token_pattern=r"[^|]+"), "Interest"),
            ("exp_tfidf", TfidfVectorizer(), "Experience_Level"),
        ])

        pipeline = Pipeline([
            ("preprocessor", preprocessor),
            ("classifier", RandomForestClassifier(n_estimators=200, random_state=42)),
        ])

        pipeline.fit(X, y)

        model_path = os.path.join(os.path.dirname(__file__), "career_model.pkl")
        joblib.dump(pipeline, model_path)
        model = pipeline

        return jsonify({"status": "Model retrained successfully", "samples": len(df)})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ---------------------------------------------------------------------------
# Register Resume Analyzer Blueprint
app.register_blueprint(resume_bp)

resume_bp.db = {
    'predictions_col': predictions_col,
    'plans_col': plans_col,
    'resume_col': resume_col,
    'users_col': users_col,
    '_oid': _oid,
    '_serialize': _serialize,
    '_now': _now
}
#--------------------------------------------------------
if __name__ == "__main__":
    app.run(debug=True, port=5000,use_reloader=False)








