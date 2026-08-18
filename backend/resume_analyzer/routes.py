# resume_analyzer/routes.py - COMPLETE FIXED VERSION

import os
from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
from bson import ObjectId

from .extractors import extract_resume_text
from .ats_scorer import calculate_ats_score
from .career_matcher import analyze_resume_vs_multiple_careers
from .recommendtaions import generate_resume_recommendations

resume_bp = Blueprint('resume', __name__, url_prefix='/api/resume')

# Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'pdf', 'docx', 'txt'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@resume_bp.route("/analyze", methods=["POST"])
def analyze_resume():
    """Upload and analyze resume against ML predictions"""
    try:
        # Get database references from blueprint
        db = getattr(resume_bp, 'db', None)
        if not db:
            return jsonify({"error": "Database not configured"}), 500
        
        predictions_col = db['predictions_col']
        plans_col = db['plans_col']
        resume_col = db['resume_col']
        _oid = db['_oid']
        _now = db['_now']
        
        # Get user_id from form data or query param
        user_id = request.form.get('user_id') or request.args.get('user_id')
        if not user_id:
            return jsonify({"error": "user_id required"}), 400
        
        # Check if file is present
        if 'resume' not in request.files:
            return jsonify({"error": "No file uploaded"}), 400
        
        file = request.files['resume']
        if file.filename == '':
            return jsonify({"error": "No file selected"}), 400
        
        # Validate file type
        if not allowed_file(file.filename):
            return jsonify({"error": "Invalid file type. Use PDF, DOCX, or TXT"}), 400
        
        # Save temporarily
        filename = secure_filename(file.filename)
        filepath = os.path.join(UPLOAD_FOLDER, f"{user_id}_{filename}")
        file.save(filepath)
        
        try:
            # Extract text
            resume_text = extract_resume_text(filepath, filename)
            
            if not resume_text or len(resume_text.strip()) < 100:
                return jsonify({
                    "error": "Could not extract sufficient text from resume. Please ensure it's not an image or scanned PDF."
                }), 400
            
            # Get user's latest prediction
            prediction = predictions_col.find_one(
                {"user_id": _oid(user_id)},
                sort=[("created_at", -1)]
            )
            
            if not prediction:
                return jsonify({
                    "error": "No career prediction found. Please get career predictions first from Career Guidance."
                }), 400
            
            # Get ALL predicted careers
            all_predictions = prediction.get("predictions", [])
            
            if not all_predictions:
                return jsonify({
                    "error": "No career predictions found in your profile."
                }), 400
            
            # Get required skills from plan (optional)
            plan = plans_col.find_one({"user_id": _oid(user_id)}, sort=[("created_at", -1)])
            required_skills = []
            if plan and plan.get("skills_to_develop"):
                required_skills = [s["name"] for s in plan.get("skills_to_develop", [])]
            
            # Calculate ATS score
            ats_score, ats_feedback, ats_details = calculate_ats_score(resume_text)
            
            # Calculate career alignment for ALL predicted careers (THIS RETURNS DIFFERENT STRUCTURE)
            career_analysis = analyze_resume_vs_multiple_careers(resume_text, all_predictions, required_skills)
            
            # Get best match for recommendations
            best_match = career_analysis.get('best_match')
            
            # Generate recommendations using best_match (NOT career_analysis directly)
            recommendations = generate_resume_recommendations(ats_score, ats_feedback, best_match)
            
            # Save to database
            analysis_doc = {
                "user_id": _oid(user_id),
                "analyzed_at": _now(),
                "filename": file.filename,
                "ats_score": ats_score,
                "ats_status": ats_details['status'],
                "ats_color": ats_details['color'],
                "ats_feedback": ats_feedback,
                "ats_details": ats_details['details'],
                "career_alignments": career_analysis['all_careers'],  # This is the array
                "best_match": career_analysis['best_match'],
                "skills_summary": {
                    "total_skills_found": career_analysis['total_skills_found'],
                    "skills_found": career_analysis['found_skills']
                },
                "recommendations": recommendations,
                "resume_word_count": ats_details['details']['word_count']
            }
            
            # Keep only latest analysis
            resume_col.delete_many({"user_id": _oid(user_id)})
            result = resume_col.insert_one(analysis_doc)
            
            # Prepare response for frontend
            response = {
                "success": True,
                "analysis_id": str(result.inserted_id),
                "ats": {
                    "score": ats_score,
                    "status": ats_details['status'],
                    "color": ats_details['color'],
                    "is_ats_friendly": ats_details['is_ats_friendly'],
                    "feedback": ats_feedback[:5],
                    "details": ats_details['details']
                },
                "career_alignments": career_analysis['all_careers'],
                "best_match": career_analysis['best_match'],
                "skills_summary": {
                    "total_skills_found": career_analysis['total_skills_found'],
                    "skills_found": career_analysis['found_skills'][:20]
                },
                "recommendations": recommendations,
                "stats": {
                    "resume_word_count": ats_details['details']['word_count']
                }
            }
            
            return jsonify(response), 200
            
        finally:
            # Clean up - delete temporary file
            if os.path.exists(filepath):
                os.remove(filepath)
                
    except Exception as e:
        print(f"Resume analysis error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": f"Failed to analyze resume: {str(e)}"}), 500

@resume_bp.route("/analyses", methods=["GET"])
def get_resume_analyses():
    """Get user's resume analysis history"""
    try:
        db = getattr(resume_bp, 'db', None)
        if not db:
            return jsonify({"error": "Database not configured"}), 500
        
        resume_col = db['resume_col']
        _oid = db['_oid']
        _serialize = db['_serialize']
        
        user_id = request.args.get("user_id")
        if not user_id:
            return jsonify({"error": "user_id required"}), 400
        
        analyses = list(resume_col.find({"user_id": _oid(user_id)}).sort("analyzed_at", -1).limit(5))
        
        return jsonify({
            "analyses": _serialize(analyses),
            "count": len(analyses)
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@resume_bp.route("/latest", methods=["GET"])
def get_latest_analysis():
    """Get user's latest resume analysis"""
    try:
        db = getattr(resume_bp, 'db', None)
        if not db:
            return jsonify({"error": "Database not configured"}), 500
        
        resume_col = db['resume_col']
        _oid = db['_oid']
        _serialize = db['_serialize']
        
        user_id = request.args.get("user_id")
        if not user_id:
            return jsonify({"error": "user_id required"}), 400
        
        analysis = resume_col.find_one({"user_id": _oid(user_id)}, sort=[("analyzed_at", -1)])
        
        if not analysis:
            return jsonify({"has_analysis": False})
        
        # Format response for frontend
        formatted_analysis = {
            "has_analysis": True,
            "ats": {
                "score": analysis.get("ats_score", 0),
                "status": analysis.get("ats_status", ""),
                "color": analysis.get("ats_color", ""),
                "is_ats_friendly": analysis.get("ats_score", 0) >= 60,
                "feedback": analysis.get("ats_feedback", [])
            },
            "career_alignments": analysis.get("career_alignments", []),
            "best_match": analysis.get("best_match", {}),
            "skills_summary": analysis.get("skills_summary", {}),
            "recommendations": analysis.get("recommendations", []),
            "analyzed_at": analysis.get("analyzed_at", "")
        }
        
        return jsonify(formatted_analysis)
    except Exception as e:
        return jsonify({"error": str(e)}), 500