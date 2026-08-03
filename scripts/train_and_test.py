# scripts/train_and_test.py
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.classifier import PromptClassifier
from data.training_data import EASY_PROMPTS, HARD_PROMPTS

def main():
    # 1. Initialize classifier
    clf = PromptClassifier()
    
    # 2. Train it (This creates a file called model.joblib in the app/ folder)
    clf.train(EASY_PROMPTS, HARD_PROMPTS)
    
    # 3. Test it with custom prompts
    test_prompts = [
        "What is the speed of light?", # Should be Easy
        "How do I reverse a string in Python?", # Should be Easy
        "Design a caching layer for a distributed database to reduce read latency by 80%.", # Should be Hard
        "Write a sonnet about a robot falling in love." # Tricky! Let's see what it says.
    ]
    
    print("\n--- TEST RESULTS ---")
    for prompt in test_prompts:
        result = clf.predict(prompt)
        print(f"\nPrompt: '{prompt}'")
        print(f"-> Prediction: {result['label'].upper()} (Score: {result['complexity_score']})")

if __name__ == "__main__":
    main()