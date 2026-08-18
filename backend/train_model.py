"""
Train the career prediction ML model from the CSV dataset.
Run: python train_model.py
"""

import os
import joblib
import pandas as pd
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split, cross_val_score

csv_path = os.path.join(os.path.dirname(__file__), "career_dataset_1500_pipe.csv")
df = pd.read_csv(csv_path)

print(f"Dataset: {len(df)} rows")
print(f"Career paths: {df['Career_Path'].nunique()} unique")
print(f"Careers: {df['Career_Path'].unique().tolist()}")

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

# Cross-validation
scores = cross_val_score(pipeline, X, y, cv=5, scoring="accuracy")
print(f"\nCross-validation accuracy: {scores.mean():.3f} (+/- {scores.std():.3f})")

# Train on full dataset
pipeline.fit(X, y)

# Test prediction
test_input = pd.DataFrame([{
    "Skill": "Python|SQL|Machine Learning",
    "Interest": "Data Science|AI",
    "Experience_Level": "Intermediate",
}])

prediction = pipeline.predict(test_input)[0]
probas = pipeline.predict_proba(test_input)[0]
top2 = probas.argsort()[-2:][::-1]

print(f"\nTest prediction: {prediction}")
print("Top 2 predictions:")
for i in top2:
    print(f"  {pipeline.classes_[i]}: {probas[i]*100:.1f}%")

# Save model
model_path = os.path.join(os.path.dirname(__file__), "career_model.pkl")
joblib.dump(pipeline, model_path)
print(f"\nModel saved to {model_path}")
