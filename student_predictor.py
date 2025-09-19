"""
Student Performance Predictor Model
A machine learning model to predict student performance based on various features.
"""

import numpy as np
import pandas as pd
import pickle
import os
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.feature_selection import SelectKBest, chi2
from sklearn.svm import LinearSVC
from sklearn.metrics import accuracy_score

class StudentPerformancePredictor:
    def __init__(self):
        self.model = None
        self.label_encoders = {}
        self.feature_names = []
        self.is_trained = False
        
        # Define categorical columns that need encoding
        self.label_cols = [
            "school", "sex", "address", "famsize", "Pstatus", "Mjob", "Fjob", 
            "reason", "guardian", "schoolsup", "famsup", "paid", "activities", 
            "nursery", "higher", "internet", "romantic"
        ]
    
    def load_and_prepare_data(self, data_path="./data/student-mat.csv"):
        """Load and prepare the dataset for training"""
        try:
            # Load dataset
            df = pd.read_csv(data_path, sep=";")
            
            # Store original data for reference
            self.original_df = df.copy()
            
            # Encode categorical variables
            for col in self.label_cols:
                if col in df.columns:
                    le = LabelEncoder()
                    df[col] = le.fit_transform(df[col])
                    self.label_encoders[col] = le
            
            # Convert G1, G2, G3 to binary: 1 = Pass (>=10), 0 = Fail (<10)
            if "G1" in df.columns:
                df["G1"] = (df["G1"] >= 10).astype(int)
            if "G2" in df.columns:
                df["G2"] = (df["G2"] >= 10).astype(int)
            if "G3" in df.columns:
                df["G3"] = (df["G3"] >= 10).astype(int)
            
            # Features and target
            y = df.pop("G3")
            X = df
            
            # Remove G1 and G2 for prediction without knowing scores
            if "G1" in X.columns:
                X = X.drop(["G1"], axis=1)
            if "G2" in X.columns:
                X = X.drop(["G2"], axis=1)
            
            self.feature_names = list(X.columns)
            
            return X, y
            
        except Exception as e:
            print(f"Error loading data: {e}")
            return None, None
    
    def train_model(self, data_path="./data/student-mat.csv"):
        """Train the student performance prediction model"""
        X, y = self.load_and_prepare_data(data_path)
        
        if X is None or y is None:
            print("Failed to load data")
            return False
        
        # Split the data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=17
        )
        
        # Create pipeline with feature selection and SVM
        self.model = Pipeline([
            ('reduce_dim', SelectKBest(chi2, k=10)),
            ('train', LinearSVC(C=100, max_iter=10000))
        ])
        
        # Train the model
        self.model.fit(X_train, y_train)
        
        # Test accuracy
        y_pred = self.model.predict(X_test)
        accuracy = accuracy_score(y_test, y_pred)
        print(f"Model trained with accuracy: {accuracy:.4f}")
        
        self.is_trained = True
        return True
    
    def save_model(self, model_path="student_model.pkl"):
        """Save the trained model and encoders"""
        if not self.is_trained:
            print("Model is not trained yet!")
            return False
        
        model_data = {
            'model': self.model,
            'label_encoders': self.label_encoders,
            'feature_names': self.feature_names,
            'label_cols': self.label_cols
        }
        
        with open(model_path, 'wb') as f:
            pickle.dump(model_data, f)
        
        print(f"Model saved to {model_path}")
        return True
    
    def load_model(self, model_path="student_model.pkl"):
        """Load a pre-trained model"""
        try:
            with open(model_path, 'rb') as f:
                model_data = pickle.load(f)
            
            self.model = model_data['model']
            self.label_encoders = model_data['label_encoders']
            self.feature_names = model_data['feature_names']
            self.label_cols = model_data['label_cols']
            self.is_trained = True
            
            print("Model loaded successfully")
            return True
            
        except FileNotFoundError:
            print(f"Model file {model_path} not found")
            return False
        except Exception as e:
            print(f"Error loading model: {e}")
            return False
    
    def predict_single(self, student_data):
        """
        Predict performance for a single student
        student_data: dictionary with student features
        """
        if not self.is_trained:
            return {"error": "Model is not trained"}
        
        try:
            # Convert student_data to DataFrame
            df = pd.DataFrame([student_data])
            
            # Encode categorical variables
            for col in self.label_cols:
                if col in df.columns and col in self.label_encoders:
                    # Handle unknown categories
                    try:
                        df[col] = self.label_encoders[col].transform(df[col])
                    except ValueError:
                        # If unknown category, use the most frequent one
                        df[col] = 0
            
            # Ensure all required features are present
            for feature in self.feature_names:
                if feature not in df.columns:
                    df[feature] = 0  # Default value for missing features
            
            # Select only the features used in training
            df = df[self.feature_names]
            
            # Make prediction
            prediction = self.model.predict(df)[0]
            probability = self.model.decision_function(df)[0]
            
            # Convert to readable format
            result = {
                "prediction": "Pass" if prediction == 1 else "Fail",
                "confidence": abs(probability),
                "success": True
            }
            
            return result
            
        except Exception as e:
            return {"error": str(e), "success": False}
    
    def get_feature_info(self):
        """Get information about the features used in the model"""
        feature_descriptions = {
            "school": "Student's school (GP or MS)",
            "sex": "Student's sex (F or M)",
            "age": "Student's age (15-22)",
            "address": "Home address type (U-urban, R-rural)",
            "famsize": "Family size (LE3 or GT3)",
            "Pstatus": "Parent's cohabitation (T-together, A-apart)",
            "Medu": "Mother's education (0-4)",
            "Fedu": "Father's education (0-4)",
            "Mjob": "Mother's job",
            "Fjob": "Father's job",
            "reason": "Reason to choose school",
            "guardian": "Student's guardian",
            "traveltime": "Travel time to school (1-4)",
            "studytime": "Weekly study time (1-4)",
            "failures": "Number of past failures (0-4)",
            "schoolsup": "Extra educational support (yes/no)",
            "famsup": "Family educational support (yes/no)",
            "paid": "Extra paid classes (yes/no)",
            "activities": "Extra-curricular activities (yes/no)",
            "nursery": "Attended nursery school (yes/no)",
            "higher": "Wants higher education (yes/no)",
            "internet": "Internet access at home (yes/no)",
            "romantic": "In a romantic relationship (yes/no)",
            "famrel": "Family relationship quality (1-5)",
            "freetime": "Free time after school (1-5)",
            "goout": "Going out with friends (1-5)",
            "Dalc": "Workday alcohol consumption (1-5)",
            "Walc": "Weekend alcohol consumption (1-5)",
            "health": "Current health status (1-5)",
            "absences": "Number of absences (0-93)"
        }
        
        return feature_descriptions

# Initialize and train the model if this script is run directly
if __name__ == "__main__":
    predictor = StudentPerformancePredictor()
    
    # Check if model exists, if not train it
    if not predictor.load_model():
        print("Training new model...")
        if predictor.train_model():
            predictor.save_model()
        else:
            print("Failed to train model")
    
    # Test prediction
    sample_data = {
        "school": "GP",
        "sex": "F",
        "age": 18,
        "address": "U",
        "famsize": "GT3",
        "Pstatus": "A",
        "Medu": 4,
        "Fedu": 4,
        "Mjob": "at_home",
        "Fjob": "teacher",
        "reason": "course",
        "guardian": "mother",
        "traveltime": 2,
        "studytime": 2,
        "failures": 0,
        "schoolsup": "yes",
        "famsup": "no",
        "paid": "no",
        "activities": "no",
        "nursery": "yes",
        "higher": "yes",
        "internet": "no",
        "romantic": "no",
        "famrel": 4,
        "freetime": 3,
        "goout": 4,
        "Dalc": 1,
        "Walc": 1,
        "health": 3,
        "absences": 6
    }
    
    result = predictor.predict_single(sample_data)
    print(f"Sample prediction: {result}")