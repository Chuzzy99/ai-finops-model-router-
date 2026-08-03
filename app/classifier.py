# app/classifier.py
import os
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

class PromptClassifier:
    def __init__(self, model_path="app/model.joblib"):
        self.model_path = model_path
        self.pipeline = None
        
        # If a trained model already exists, load it. Otherwise, wait for training.
        if os.path.exists(self.model_path):
            self.load_model()

    def train(self, easy_texts, hard_texts):
        """Trains the TF-IDF + Logistic Regression model."""
        print("Training classifier...")
        
        # Create labels: 0 for Easy, 1 for Hard
        texts = easy_texts + hard_texts
        labels = [0] * len(easy_texts) + [1] * len(hard_texts)
        
        # Create a pipeline: Convert text -> Numbers -> Classify
        self.pipeline = make_pipeline(
            TfidfVectorizer(lowercase=True, stop_words='english'),
            LogisticRegression()
        )
        
        # Train the model
        self.pipeline.fit(texts, labels)
        self.save_model()
        print("Model trained and saved successfully!")

    def predict(self, prompt: str) -> dict:
        """Predicts if a prompt is easy or hard. Returns label and confidence."""
        if not self.pipeline:
            raise ValueError("Model not trained or loaded.")
            
        # Predict the class (0 or 1)
        prediction = self.pipeline.predict([prompt])[0]
        
        # Get the probability of it being class '1' (Hard)
        confidence = self.pipeline.predict_proba([prompt])[0][1]
        
        label = "hard" if prediction == 1 else "easy"
        
        return {
            "label": label,
            "complexity_score": round(float(confidence), 4) # 0.0 (easiest) to 1.0 (hardest)
        }

    def save_model(self):
        """Saves the trained model to a file."""
        joblib.dump(self.pipeline, self.model_path)

    def load_model(self):
        """Loads a pre-trained model from a file."""
        self.pipeline = joblib.load(self.model_path)
        print("Model loaded successfully.")