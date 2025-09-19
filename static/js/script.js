// Student Performance Predictor - JavaScript Functionality

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('studentForm');
    const loadingDiv = document.getElementById('loading');
    const resultsDiv = document.getElementById('results');
    const predictionContent = document.getElementById('prediction-content');

    // Form submission handler
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Show loading animation
        showLoading();
        
        // Collect form data
        const formData = collectFormData();
        
        // Validate form data
        if (!validateFormData(formData)) {
            hideLoading();
            showError('Please fill in all required fields.');
            return;
        }
        
        try {
            // Send prediction request
            const response = await fetch('/api/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });
            
            const result = await response.json();
            
            hideLoading();
            
            if (result.success !== false) {
                displayResults(result);
            } else {
                showError(result.error || 'Prediction failed. Please try again.');
            }
            
        } catch (error) {
            hideLoading();
            showError('Network error. Please check your connection and try again.');
            console.error('Error:', error);
        }
    });

    // Reset form handler
    form.addEventListener('reset', function() {
        hideResults();
        // Reset all checkboxes to unchecked state
        const checkboxes = form.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            checkbox.checked = false;
        });
        
        // Scroll to top of form
        form.scrollIntoView({ behavior: 'smooth' });
    });

    // Function to collect form data
    function collectFormData() {
        const formData = {};
        
        // Get all form elements
        const elements = form.elements;
        
        for (let element of elements) {
            if (element.name) {
                if (element.type === 'checkbox') {
                    formData[element.name] = element.checked ? 'yes' : 'no';
                } else if (element.type === 'number') {
                    formData[element.name] = parseInt(element.value) || 0;
                } else if (element.value) {
                    formData[element.name] = element.value;
                }
            }
        }
        
        return formData;
    }

    // Function to validate form data
    function validateFormData(data) {
        const requiredFields = [
            'school', 'sex', 'age', 'address', 'famsize', 'Pstatus',
            'Medu', 'Fedu', 'Mjob', 'Fjob', 'reason', 'guardian',
            'traveltime', 'studytime', 'failures', 'famrel', 'freetime',
            'goout', 'Dalc', 'Walc', 'health'
        ];
        
        for (let field of requiredFields) {
            if (!data[field] && data[field] !== 0) {
                return false;
            }
        }
        
        return true;
    }

    // Function to show loading animation
    function showLoading() {
        loadingDiv.style.display = 'flex';
        resultsDiv.style.display = 'none';
        
        // Scroll to loading section
        loadingDiv.scrollIntoView({ behavior: 'smooth' });
    }

    // Function to hide loading animation
    function hideLoading() {
        loadingDiv.style.display = 'none';
    }

    // Function to hide results
    function hideResults() {
        resultsDiv.style.display = 'none';
    }

    // Function to display prediction results
    function displayResults(result) {
        const prediction = result.prediction;
        const confidence = result.confidence || 0;
        
        // Create result HTML
        const resultHtml = `
            <div class="prediction-result ${prediction.toLowerCase()}">
                <i class="fas ${prediction === 'Pass' ? 'fa-check-circle' : 'fa-times-circle'}"></i>
                <h3>Prediction: Student will ${prediction}</h3>
                <p>Based on the provided information, our model predicts that this student will ${prediction.toLowerCase()} their academic performance.</p>
            </div>
            
            <div class="confidence-info">
                <h4><i class="fas fa-chart-bar"></i> Confidence Level</h4>
                <div class="confidence-bar">
                    <div class="confidence-fill" style="width: ${Math.min(confidence * 20, 100)}%"></div>
                </div>
                <p>Model confidence: ${(Math.min(confidence * 20, 100)).toFixed(1)}%</p>
                <small>This prediction is based on machine learning analysis of student data patterns.</small>
            </div>
            
            <div style="margin-top: 30px; text-align: center;">
                <button onclick="scrollToForm()" class="predict-btn" style="display: inline-flex;">
                    <i class="fas fa-edit"></i>
                    Make Another Prediction
                </button>
            </div>
        `;
        
        predictionContent.innerHTML = resultHtml;
        resultsDiv.style.display = 'block';
        
        // Scroll to results
        resultsDiv.scrollIntoView({ behavior: 'smooth' });
        
        // Animate confidence bar
        setTimeout(() => {
            const confidenceFill = document.querySelector('.confidence-fill');
            if (confidenceFill) {
                confidenceFill.style.width = `${Math.min(confidence * 20, 100)}%`;
            }
        }, 500);
    }

    // Function to show error messages
    function showError(message) {
        const errorHtml = `
            <div class="prediction-result fail">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Error</h3>
                <p>${message}</p>
            </div>
            
            <div style="margin-top: 20px; text-align: center;">
                <button onclick="scrollToForm()" class="predict-btn" style="display: inline-flex;">
                    <i class="fas fa-redo"></i>
                    Try Again
                </button>
            </div>
        `;
        
        predictionContent.innerHTML = errorHtml;
        resultsDiv.style.display = 'block';
        
        // Scroll to results
        resultsDiv.scrollIntoView({ behavior: 'smooth' });
    }

    // Form enhancement: Add real-time validation feedback
    const inputs = form.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        input.addEventListener('input', function() {
            clearFieldError(this);
        });
    });

    function validateField(field) {
        if (field.hasAttribute('required') && !field.value) {
            showFieldError(field, 'This field is required');
        } else if (field.type === 'number') {
            const min = parseInt(field.getAttribute('min'));
            const max = parseInt(field.getAttribute('max'));
            const value = parseInt(field.value);
            
            if (min !== null && value < min) {
                showFieldError(field, `Value must be at least ${min}`);
            } else if (max !== null && value > max) {
                showFieldError(field, `Value must be at most ${max}`);
            }
        }
    }

    function showFieldError(field, message) {
        clearFieldError(field);
        
        const errorElement = document.createElement('small');
        errorElement.className = 'field-error';
        errorElement.style.color = '#e74c3c';
        errorElement.style.fontSize = '0.8rem';
        errorElement.style.marginTop = '5px';
        errorElement.textContent = message;
        
        field.parentNode.appendChild(errorElement);
        field.style.borderColor = '#e74c3c';
    }

    function clearFieldError(field) {
        const errorElement = field.parentNode.querySelector('.field-error');
        if (errorElement) {
            errorElement.remove();
        }
        field.style.borderColor = '';
    }

    // Add smooth animations for form sections
    const formSections = document.querySelectorAll('.form-section');
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    formSections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'all 0.6s ease-out';
        observer.observe(section);
    });

    // Progress indicator
    function updateProgress() {
        const totalFields = form.querySelectorAll('input[required], select[required]').length;
        const filledFields = form.querySelectorAll('input[required]:valid, select[required]:valid').length;
        const progress = (filledFields / totalFields) * 100;
        
        // Update progress bar if it exists
        const progressBar = document.querySelector('.progress-bar');
        if (progressBar) {
            progressBar.style.width = `${progress}%`;
        }
    }

    // Add progress tracking
    inputs.forEach(input => {
        input.addEventListener('input', updateProgress);
        input.addEventListener('change', updateProgress);
    });

    // Initialize progress
    updateProgress();

    // Auto-save form data to localStorage
    function saveFormData() {
        const formData = collectFormData();
        localStorage.setItem('student_form_data', JSON.stringify(formData));
    }

    function loadFormData() {
        const savedData = localStorage.getItem('student_form_data');
        if (savedData) {
            try {
                const data = JSON.parse(savedData);
                
                // Populate form with saved data
                Object.keys(data).forEach(key => {
                    const element = form.elements[key];
                    if (element) {
                        if (element.type === 'checkbox') {
                            element.checked = data[key] === 'yes';
                        } else {
                            element.value = data[key];
                        }
                    }
                });
                
                updateProgress();
            } catch (error) {
                console.error('Error loading saved form data:', error);
            }
        }
    }

    // Auto-save on form changes
    inputs.forEach(input => {
        input.addEventListener('change', saveFormData);
    });

    // Load saved data on page load
    loadFormData();

    // Clear saved data on successful submission
    form.addEventListener('submit', function() {
        localStorage.removeItem('student_form_data');
    });
});

// Global function to scroll to form (used by buttons in results)
function scrollToForm() {
    document.getElementById('studentForm').scrollIntoView({ behavior: 'smooth' });
}

// Add keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl+Enter to submit form
    if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        document.getElementById('studentForm').dispatchEvent(new Event('submit'));
    }
    
    // Ctrl+R to reset form
    if (e.ctrlKey && e.key === 'r') {
        e.preventDefault();
        document.getElementById('studentForm').reset();
    }
});

// Add tooltips for better user experience
document.addEventListener('DOMContentLoaded', function() {
    const labels = document.querySelectorAll('label');
    
    const tooltips = {
        'age': 'Student age should be between 15-22 years',
        'failures': 'Number of past class failures (0-4)',
        'absences': 'Number of school absences (0-93)',
        'Medu': 'Mother\'s education level (0=none, 4=higher education)',
        'Fedu': 'Father\'s education level (0=none, 4=higher education)',
        'traveltime': 'Time to travel from home to school',
        'studytime': 'Weekly study time outside of school',
        'famrel': 'Quality of family relationships (1=very bad, 5=excellent)',
        'freetime': 'Free time after school (1=very low, 5=very high)',
        'goout': 'Going out with friends (1=very low, 5=very high)',
        'Dalc': 'Workday alcohol consumption (1=very low, 5=very high)',
        'Walc': 'Weekend alcohol consumption (1=very low, 5=very high)',
        'health': 'Current health status (1=very bad, 5=very good)'
    };
    
    Object.keys(tooltips).forEach(fieldName => {
        const label = document.querySelector(`label[for="${fieldName}"]`);
        if (label) {
            label.title = tooltips[fieldName];
            label.style.cursor = 'help';
        }
    });
});