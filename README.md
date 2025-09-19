# Student Performance Predictor

A machine learning-powered web application that predicts student academic performance based on various personal, family, and academic factors.

## Features

- **Interactive Web Interface**: User-friendly form to input student information
- **Machine Learning Prediction**: Uses Support Vector Machine (SVM) with feature selection
- **Real-time Results**: Instant predictions with confidence levels
- **Responsive Design**: Works on desktop and mobile devices
- **Data Validation**: Form validation and error handling
- **Auto-save**: Saves form data locally to prevent data loss

## Technologies Used

- **Backend**: Python, Flask, Scikit-learn
- **Frontend**: HTML5, CSS3, JavaScript
- **Machine Learning**: Support Vector Machine (SVM) with feature selection
- **Data Processing**: Pandas, NumPy
- **Visualization**: Matplotlib, Seaborn

## Installation

1. **Clone or download the project files**

2. **Navigate to the project directory**
   ```bash
   cd "ML MINI PROJECT"
   ```

3. **Install required Python packages**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the application**
   ```bash
   python app.py
   ```

5. **Access the application**
   Open your web browser and go to: `http://localhost:5000`

## How to Use

1. **Fill out the student information form** with the following details:
   - Personal Information (school, gender, age, address)
   - Family Information (family size, parents' status, education, jobs)
   - Academic Information (travel time, study time, past failures, absences)
   - Support & Activities (educational support, activities, etc.)
   - Personal Ratings (family relationships, free time, health, etc.)

2. **Click "Predict Performance"** to get the prediction

3. **View Results**: The system will display:
   - Prediction (Pass/Fail)
   - Confidence level
   - Visual indicators

## Model Information

The machine learning model uses the following approach:

- **Algorithm**: Support Vector Machine (SVM) with Linear kernel
- **Feature Selection**: SelectKBest with Chi-squared test (top 10 features)
- **Data Preprocessing**: Label encoding for categorical variables
- **Target Variable**: Binary classification (Pass ≥ 10/20, Fail < 10/20)
- **Accuracy**: Approximately 70% on test data

### Input Features

The model considers 30+ features including:

- **Demographics**: School, gender, age, address type
- **Family**: Family size, parents' status, education levels, jobs
- **Academic**: Study time, past failures, travel time, absences
- **Social**: Extra activities, educational support, relationships
- **Personal**: Health, free time, social life, alcohol consumption

### Model Training

The model is trained on the UCI Student Performance dataset, which contains information about Portuguese high school students' academic performance.

## Project Structure

```
ML MINI PROJECT/
├── app.py                 # Flask web application
├── student_predictor.py   # ML model class
├── requirements.txt       # Python dependencies
├── model.ipynb           # Original Jupyter notebook
├── data/                 # Dataset files
│   ├── student-mat.csv
│   ├── student-por.csv
│   └── student.txt
├── templates/            # HTML templates
│   └── index.html
├── static/              # Static files
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── script.js
└── README.md           # This file
```

## API Endpoints

- `GET /` - Main application page
- `POST /api/predict` - Prediction endpoint (accepts JSON)
- `GET /api/features` - Get feature information
- `GET /api/health` - Health check endpoint

## Troubleshooting

### Common Issues

1. **Port already in use**: Change the port in `app.py` or stop other applications using port 5000

2. **Missing dependencies**: Run `pip install -r requirements.txt`

3. **Model not found**: The app will automatically train a new model on first run

4. **Form validation errors**: Ensure all required fields are filled

### Browser Compatibility

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support
- Internet Explorer: Not supported

## Contributing

To contribute to this project:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Dataset Attribution

This project uses the Student Performance dataset from:
- **Source**: UCI Machine Learning Repository
- **Citation**: P. Cortez and A. Silva. Using Data Mining to Predict Secondary School Student Performance. In A. Brito and J. Teixeira Eds., Proceedings of 5th FUture BUsiness TEChnology Conference (FUBUTEC 2008) pp. 5-12, Porto, Portugal, April, 2008, EUROSIS, ISBN 978-9077381-39-7.

## License

This project is for educational purposes. Please refer to the dataset's original license for usage restrictions.

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the terminal output for error messages
3. Ensure all dependencies are properly installed
4. Verify that the dataset files are in the correct location

## Future Enhancements

- Add more ML algorithms for comparison
- Implement batch prediction for multiple students
- Add data visualization charts
- Export prediction results to PDF/CSV
- Add user authentication and history
- Deploy to cloud platforms