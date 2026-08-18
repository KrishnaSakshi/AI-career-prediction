# resume_analyzer/recommendations.py

def generate_resume_recommendations(ats_score, ats_feedback, best_match_career):
    """
    Generate recommendations based on analysis
    best_match_career: The best matching career object from career_alignments
    """
    recommendations = []
    
    # ATS recommendations
    if ats_score < 70:
        suggestions = [
            "📧 Add a clear email address at the top of your resume",
            "📱 Include your phone number with country code",
            "📑 Use standard section headings: 'Experience', 'Education', 'Skills'",
            "📊 Avoid tables, columns, and special characters",
            "💾 Save as PDF (not Word) for final submissions"
        ]
        
        if "Email" in str(ats_feedback):
            suggestions.insert(0, "✉️ Add your email address")
        if "Phone" in str(ats_feedback):
            suggestions.insert(1, "📞 Add your phone number")
            
        recommendations.append({
            "area": "ATS Optimization",
            "priority": "High",
            "suggestions": suggestions[:4]
        })
    
    # Career-specific recommendations based on best match
    if best_match_career and best_match_career.get('missing_skills'):
        missing_sample = best_match_career['missing_skills'][:6]
        if missing_sample:
            suggestions = [
                f"🎯 For {best_match_career['career_name']} role, add these skills: {', '.join(missing_sample)}",
                "📝 Create a dedicated 'Technical Skills' section",
                "💡 Include projects demonstrating these skills"
            ]
            
            recommendations.append({
                "area": f"Skills Gap for {best_match_career['career_name']}",
                "priority": "High" if len(best_match_career['missing_skills']) > 5 else "Medium",
                "suggestions": suggestions
            })
    
    # General career alignment (using match_percentage instead of overall_match)
    if best_match_career and best_match_career.get('match_percentage', 0) < 60:
        recommendations.append({
            "area": "Career Alignment",
            "priority": "High",
            "suggestions": [
                f"🎯 Tailor your resume specifically for {best_match_career['career_name']} roles",
                "🔍 Use keywords from job descriptions in your target industry",
                "✍️ Add a career objective/summary matching your target role",
                "🏆 Highlight projects relevant to this career path"
            ]
        })
    
    # Content recommendations based on skills found
    if best_match_career and best_match_career.get('matched_count', 0) < 3:
        recommendations.append({
            "area": "Content Enhancement",
            "priority": "High",
            "suggestions": [
                "📚 Add more technical skills and tools you're familiar with",
                "💼 Include relevant projects and internships",
                "🎓 List certifications and courses completed"
            ]
        })
    
    return recommendations