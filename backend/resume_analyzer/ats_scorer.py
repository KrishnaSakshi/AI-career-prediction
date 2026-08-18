# resume_analyzer/ats_scorer.py
import re

def calculate_ats_score(resume_text):
    """
    Calculate ATS (Applicant Tracking System) compatibility score
    Returns: (score, feedback_list, details_dict)
    """
    score = 0
    feedback = []
    details = {}
    
    # 1. Email Check (10 points)
    email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
    has_email = bool(re.search(email_pattern, resume_text))
    if has_email:
        score += 10
        details['has_email'] = True
    else:
        feedback.append("❌ Email address not found")
        details['has_email'] = False
    
    # 2. Phone Number Check (10 points)
    phone_pattern = r'\b\d{10}\b|\b\d{3}[-.]?\d{3}[-.]?\d{4}\b'
    has_phone = bool(re.search(phone_pattern, resume_text))
    if has_phone:
        score += 10
        details['has_phone'] = True
    else:
        feedback.append("❌ Phone number not found")
        details['has_phone'] = False
    
    # 3. Section Headers Check (20 points)
    required_sections = ['experience', 'education', 'skills', 'projects']
    found_sections = []
    for section in required_sections:
        if re.search(r'\b' + section + r'\b', resume_text, re.IGNORECASE):
            found_sections.append(section)
    
    section_score = (len(found_sections) / len(required_sections)) * 20
    score += section_score
    details['found_sections'] = found_sections
    details['missing_sections'] = [s for s in required_sections if s not in found_sections]
    
    if len(found_sections) < 3:
        feedback.append(f"⚠️ Missing standard sections (found {len(found_sections)}/4)")
    
    # 4. Measurable Achievements (15 points)
    number_pattern = r'\b\d+%?\b|\b\d+\s*(?:years?|months?|weeks?|days?)\b'
    numbers_found = len(re.findall(number_pattern, resume_text))
    
    if numbers_found > 10:
        score += 15
        details['achievements_count'] = numbers_found
    elif numbers_found > 5:
        score += 10
        details['achievements_count'] = numbers_found
    elif numbers_found > 0:
        score += 5
        details['achievements_count'] = numbers_found
    else:
        feedback.append("⚠️ Add measurable achievements (use numbers and percentages)")
        details['achievements_count'] = 0
    
    # 5. Action Verbs (15 points)
    action_verbs = [
        'developed', 'created', 'managed', 'led', 'implemented', 
        'designed', 'built', 'improved', 'achieved', 'increased',
        'reduced', 'launched', 'coordinated', 'optimized', 'delivered'
    ]
    found_verbs = []
    for verb in action_verbs:
        if re.search(r'\b' + verb + r'\b', resume_text, re.IGNORECASE):
            found_verbs.append(verb)
    
    verb_score = (len(found_verbs) / len(action_verbs)) * 15
    score += verb_score
    details['action_verbs_found'] = len(found_verbs)
    
    if len(found_verbs) < 3:
        feedback.append("⚠️ Use more action verbs (developed, created, managed, etc.)")
    
    # 6. Resume Length (15 points)
    word_count = len(resume_text.split())
    details['word_count'] = word_count
    
    if 400 <= word_count <= 800:
        score += 15
    elif 250 <= word_count < 400:
        score += 10
        feedback.append("⚠️ Resume could be more detailed (aim for 400-800 words)")
    elif 800 < word_count <= 1000:
        score += 8
        feedback.append("⚠️ Resume is a bit long - consider condensing")
    elif word_count < 250:
        score += 5
        feedback.append("⚠️ Resume too short - add more details about your experience")
    elif word_count > 1000:
        score += 3
        feedback.append("⚠️ Resume too long - keep it to 1-2 pages")
    else:
        score += 10
    
    # 7. Formatting Issues (10 points)
    formatting_issues = 0
    if re.search(r'#{2,}', resume_text):  # Multiple # symbols
        formatting_issues += 1
        feedback.append("⚠️ Remove unnecessary # symbols")
    if re.search(r'\|', resume_text):  # Table formatting
        formatting_issues += 1
        feedback.append("⚠️ Avoid using tables (they confuse ATS)")
    if re.search(r'&[a-z]+;', resume_text):  # HTML entities
        formatting_issues += 1
        feedback.append("⚠️ Remove HTML entities")
    
    score += (3 - formatting_issues) * 3.33  # Max 10 points
    details['formatting_issues'] = formatting_issues
    
    # 8. Keyword Density (5 points)
    words = resume_text.lower().split()
    unique_words = len(set(words))
    total_words = len(words)
    if total_words > 0:
        density = unique_words / total_words
        if 0.3 < density < 0.7:
            score += 5
            details['keyword_density'] = round(density, 2)
        else:
            details['keyword_density'] = round(density, 2)
    
    final_score = min(round(score), 100)
    
    # Determine status
    if final_score >= 80:
        status = "Excellent - Your resume is well-optimized for ATS"
        color = "green"
    elif final_score >= 60:
        status = "Good - Some improvements needed"
        color = "yellow"
    elif final_score >= 40:
        status = "Needs Improvement - Significant changes required"
        color = "orange"
    else:
        status = "Critical - Your resume may be rejected by ATS systems"
        color = "red"
    
    return final_score, feedback[:8], {
        'status': status,
        'color': color,
        'is_ats_friendly': final_score >= 60,
        'details': details
    }