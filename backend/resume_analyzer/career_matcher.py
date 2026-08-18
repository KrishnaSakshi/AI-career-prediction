# resume_analyzer/career_matcher.py
import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Common technical skills database
COMMON_SKILLS = [
    'python', 'java', 'javascript', 'react', 'angular', 'vue', 'node', 'express',
    'django', 'flask', 'spring', 'aws', 'azure', 'gcp', 'docker', 'kubernetes',
    'sql', 'mongodb', 'postgresql', 'mysql', 'tensorflow', 'pytorch', 'scikit-learn',
    'pandas', 'numpy', 'tableau', 'power bi', 'git', 'github', 'html', 'css'
]

CAREER_SKILLS_MAP = {
    "Data Scientist": ["Python", "SQL", "Machine Learning", "Statistics", "Data Visualization", "Pandas", "Scikit-learn", "TensorFlow"],
    "Software Engineer": ["Java", "Python", "Data Structures", "Algorithms", "Git", "SQL", "System Design", "Spring Boot"],
    "Web Developer": ["JavaScript", "React", "HTML", "CSS", "Node.js", "MongoDB", "Express", "REST APIs"],
    "ML Engineer": ["Python", "TensorFlow", "PyTorch", "ML Algorithms", "SQL", "Docker", "AWS", "CI/CD"],
    "DevOps Engineer": ["Docker", "Kubernetes", "Jenkins", "AWS", "Linux", "Terraform", "CI/CD", "Python"],
    "Product Manager": ["Product Strategy", "Agile", "Scrum", "User Research", "Analytics", "Communication", "Leadership", "SQL"],
    "UI/UX Designer": ["Figma", "Adobe XD", "User Research", "Prototyping", "Wireframing", "HTML", "CSS", "Visual Design"],
    "Full Stack Developer": ["JavaScript", "React", "Node.js", "Python", "MongoDB", "SQL", "HTML", "CSS", "Git", "REST APIs"],
    "Cloud Architect": ["AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform", "Networking", "Security", "Linux", "Python"],
    "Data Engineer": ["Python", "SQL", "Spark", "Hadoop", "Airflow", "AWS", "ETL", "Data Warehousing", "Kafka", "MongoDB"]
}

def analyze_resume_vs_multiple_careers(resume_text, predicted_careers, required_skills_from_plan=None):
    """
    Analyze how well resume matches multiple predicted careers
    predicted_careers: List of dicts with 'career' and 'confidence' keys
    """
    resume_lower = resume_text.lower()
    
    # Find all skills in resume
    found_skills = []
    for skill in COMMON_SKILLS:
        if re.search(r'\b' + re.escape(skill) + r'\b', resume_lower):
            found_skills.append(skill)
    
    career_alignments = []
    
    for career_data in predicted_careers:
        career_name = career_data['career']
        confidence = career_data['confidence']
        
        # Get required skills for this career
        if required_skills_from_plan and len(required_skills_from_plan) > 0:
            required_skills = [s.lower() for s in required_skills_from_plan]
        else:
            required_skills = [s.lower() for s in CAREER_SKILLS_MAP.get(career_name, [])]
        
        # Match against required skills
        matched_skills = []
        for skill in required_skills:
            if re.search(r'\b' + re.escape(skill) + r'\b', resume_lower):
                matched_skills.append(skill.title())
        
        missing_skills = [s.title() for s in required_skills if s not in [m.lower() for m in matched_skills]]
        
        # Calculate skill match percentage
        if required_skills:
            skill_match_pct = (len(matched_skills) / len(required_skills)) * 100
        else:
            skill_match_pct = 50
        
        # Calculate content similarity using TF-IDF
        try:
            career_description = f"{career_name} role requires expertise in {', '.join(required_skills[:10])}"
            vectorizer = TfidfVectorizer(stop_words='english', max_features=100)
            tfidf_matrix = vectorizer.fit_transform([resume_text, career_description])
            similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0] * 100
        except Exception:
            similarity = 50
        
        # Combined score (70% skill match, 30% content similarity)
        overall_match = (skill_match_pct * 0.7) + (similarity * 0.3)
        
        # Determine match grade
        if overall_match >= 80:
            match_grade = "Excellent Match"
            match_color = "green"
        elif overall_match >= 60:
            match_grade = "Good Match"
            match_color = "yellow"
        elif overall_match >= 40:
            match_grade = "Moderate Match"
            match_color = "orange"
        else:
            match_grade = "Low Match"
            match_color = "red"
        
        career_alignments.append({
            "career_name": career_name,
            "ml_confidence": confidence,
            "match_percentage": round(overall_match, 1),
            "match_grade": match_grade,
            "match_color": match_color,
            "skill_match": round(skill_match_pct, 1),
            "content_similarity": round(similarity, 1),
            "matched_skills": matched_skills[:15],
            "missing_skills": missing_skills[:15],
            "matched_count": len(matched_skills),
            "missing_count": len(missing_skills)
        })
    
    # Find best matching career
    if career_alignments:
        best_match = max(career_alignments, key=lambda x: x['match_percentage'])
    else:
        best_match = None
    
    return {
        "all_careers": career_alignments,
        "best_match": best_match,
        "total_skills_found": len(found_skills),
        "found_skills": found_skills[:20]
    }

# Keep old function for backward compatibility
def analyze_resume_vs_career(resume_text, predicted_career, required_skills_from_plan=None):
    """Legacy function - use analyze_resume_vs_multiple_careers instead"""
    result = analyze_resume_vs_multiple_careers(
        resume_text, 
        [{"career": predicted_career, "confidence": 100}], 
        required_skills_from_plan
    )
    
    if result['all_careers']:
        career_data = result['all_careers'][0]
        return {
            "predicted_career": predicted_career,
            "overall_match": career_data['match_percentage'],
            "skill_match": career_data['skill_match'],
            "content_similarity": career_data['content_similarity'],
            "match_grade": career_data['match_grade'],
            "match_color": career_data['match_color'],
            "matched_skills": career_data['matched_skills'],
            "missing_skills": career_data['missing_skills'],
            "found_skills": result['found_skills'],
            "total_skills_found": result['total_skills_found'],
            "matched_count": career_data['matched_count'],
            "missing_count": career_data['missing_count']
        }
    else:
        # Return empty structure if no careers found
        return {
            "predicted_career": predicted_career,
            "overall_match": 0,
            "skill_match": 0,
            "content_similarity": 0,
            "match_grade": "No Match",
            "match_color": "red",
            "matched_skills": [],
            "missing_skills": [],
            "found_skills": [],
            "total_skills_found": 0,
            "matched_count": 0,
            "missing_count": 0
        }